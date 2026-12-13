import * as T from 'three'

export const grainHash=`
float hash(vec2 v){
 vec3 p=fract(v.xyx*vec3(.1031,.0973,.103));
 p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
`
// In lens space. The isolated layer contains only the skinned figure,
// on transparent black. Its RGB and coverage travel together. Each row
// gets a different width and a slow phase, without per-frame white noise.
export const trails=`
uniform float portraitSpan;
// Several adjacent lines move together. A finer counter-wave prevents the
// whole edge from oscillating like a single solid part. Signed in metres.
float broadcast(float row,float seed,float sec){
  float phase=row*.154+sec*5.86+.72*sin(.072*row-sec*2.19);
  float carrier=.0115*sin(phase)+.0062*sin(.386*row-sec*8.31+.36*seed);
  float flutter=.0048*sin(10.53*sec+6.283*seed+row*.41);
  return carrier+flutter;
}
vec4 lineAt(vec2 p,float mip){
  return textureLod(portraitLayer,p,mip)*step(0.,p.x)*step(p.x,1.);
}
vec4 horizontal(vec2 uv,out float grain){
  grain=0.;
  float pitch=clamp(.00226/px.y,1.,4.);
  vec2 coord=(uv-portraitAnchor)/(px*pitch);
  float row=floor(coord.y);
  vec3 seeds=vec3(hash(vec2(57.,row)),hash(vec2(row,2.)),hash(vec2(74.,floor(row/3.))));
  float phase=.5+.5*sin(4.14*t+6.283*seeds.y+row*.072);
  float flutter=.58*sin(t*8.2+row*.195+seeds.z*2.8)+.42*sin(t*12.13+seeds.y*6.28);
  float longLine=smoothstep(.59,.98,seeds.x)*(.42+.58*phase);
  float signal=broadcast(row,seeds.y,t);
  float delay=broadcast(row,seeds.y,t-.145);
  float radius=portraitSpan*px.x/px.y;
  // Keep the joint silhouette between shoulders and hips. Restrict the
  // wider exposure to the flickering ends of isolated scan lines.
  float height=(uv.y-portraitAnchor.y)/max(.001,portraitSpan);
  float torso=1.-smoothstep(.25,.62,abs(height-.09));
  float spread=radius*(.041+.030*seeds.y+.025*seeds.z+.082*longLine+.006*flutter)*(1.-.17*torso);
  float shear=(seeds.x-.5)*.028+(seeds.z-.5)*.017;
  float wake=longLine*(.015+.031*sin(t*4.7+row*.23));
  vec2 center=portraitAnchor+(floor(coord)+.5)*px*pitch;
  center=mix(uv,center,vec2(.5,.86));
  vec2 local=center+vec2(radius*(shear*.21+signal*.47),0.);
  vec2 echo=center+vec2(radius*(2.26*delay-.67*signal+shear),0.);
  center.x+=radius*(shear+wake+1.38*signal);
  float cell=clamp(3.35+log2(max(.16,spread/(px.x*39.))),1.65,4.4);
  vec2 stepX=vec2(spread,0.);
  float test=lineAt(center,cell).a+lineAt(center-stepX*.73,cell).a+lineAt(center+stepX*.73,cell).a;
  if(test<.0001)return vec4(0.);
  vec4 accum=vec4(0.);
  float total=0.;
  float lod=clamp(log2(max(.5,spread/(14.*px.x))),.28,1.95);
  // Feathered box with a slightly wider, low-energy tail.
  for(int j=-7;j<=7;j++){
    float x=float(j)/7.;
    float w=(1.-.87*x*x)*(.9-.17*x);
    accum+=lineAt(center+stepX*x,lod)*w;
    total+=w;
  }
  accum/=total;
  // A shorter horizontal exposure under the long one preserves just
  // the bends in the elbow and the head against dark foliage.
  vec4 body=vec4(0.);
  vec2 narrow=vec2(radius*(.009+.011*seeds.y+.029*longLine),0.);
  for(int i=-3;i<=3;i++){
    body+=lineAt(local+narrow*(float(i)/3.),.79);
  }
  body/=7.;
  accum=mix(accum,body,.69+.07*torso-.37*longLine);
  // Keep a soft underdrawing inside the moving strokes. The lower,
  // windblown hem dissolves further than the waist and shoulders.
  float spine=smoothstep(-.78,-.27,height)*(1.-.69*longLine);
  vec4 core=lineAt(mix(uv,local,.55),.37);
  accum=mix(accum,core,.36*spine);
  // Re-evaluate the wave 145 ms earlier instead of holding a previous
  // screen frame. The echo stays attached on a moving camera or a seek.
  vec4 ghost=(lineAt(echo-narrow*.87,1.34)+2.*lineAt(echo,1.34)+lineAt(echo+narrow*.87,1.34))*.25;
  float glimmer=.062+.04*phase+.026*flutter;
  ghost.rgb*=mix(vec3(.55,.81,1.42),vec3(1.35,.77,.61),smoothstep(-.025,.025,delay-signal));
  accum=mix(accum,ghost,glimmer);
  float edgeEcho=max(0.,ghost.a-body.a);
  accum.rgb+=vec3(.088,.168,.278)*edgeEcho*glimmer;
  float trail=clamp(accum.a,0.,1.);
  float stamp=.82+.104*seeds.y+.053*seeds.z+.06*phase+.082*flutter;
  float pulse=.983-.103*longLine+.016*flutter;
  accum.rgb*=stamp*vec3(1.23,1.226,1.28)+vec3(.29,.23,.27)*longLine;
  // Let a few short ribbons of reflected light run through the darker hair.
  float hair=1.-smoothstep(.074,.157,accum.b);
  accum.rgb+=vec3(.052,.090,.147)*longLine*pow(trail,.67)*(.9+.31*flutter);
  accum.rgb+=vec3(.009,.013,.031)*trail*hair;
  float coverage=1.-pow(1.-trail,1.53);
  accum.rgb*=mix(.98,1.09,trail);
  accum.a=coverage*min(.998,.76+.30*stamp)*pulse;
  grain=(hash(floor(coord)+11.3)-.5)*trail;
  return accum;
}
`

// Composite the same trail *before* the pavement distorts its reflected
// image. Do not include the umbrella, the memory of the other person, or
// shop windows in the moving layer.
export function installPuddleExposure(surface,girl){
  const old=surface.onBeforeRender,mirror=surface.getRenderTarget(),virtual=surface.camera
  const image=new T.WebGLRenderTarget(mirror.width>>1,mirror.height>>1,{
    type:mirror.texture.type,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true
  })
  const anchor=new T.Vector3(),clock={value:0}
  const uniforms={
    t:clock,portraitLayer:{value:image.texture},portraitSpan:{value:0},
    px:{value:new T.Vector2(1/mirror.width,1/mirror.height)},portraitAnchor:{value:new T.Vector2()}
  }
  const pass=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const veil=new T.ShaderMaterial({
    uniforms,transparent:true,premultipliedAlpha:true,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      uniform float t;
      uniform vec2 px,portraitAnchor;
      uniform sampler2D portraitLayer;
      varying vec2 st;
      ${grainHash}
      ${trails}
      void main(){
        float grain;
        gl_FragColor=horizontal(st,grain);
      }`
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),veil)
  quad.frustumCulled=false;pass.add(quad)
  virtual.layers.set(8)
  surface.onBeforeRender=function(renderer,scene,...args){
    old.call(this,renderer,scene,...args)
    if(!girl.visible)return
    anchor.copy(girl.position)
    anchor.y+=1.04
    anchor.applyMatrix4(virtual.matrixWorldInverse)
    if(anchor.z>=-.01)return
    const meters=.5*Math.abs(virtual.projectionMatrix.elements[5])/-anchor.z
    anchor.applyMatrix4(virtual.projectionMatrix)
    const u=.5+.5*anchor.x,v=.5+.5*anchor.y
    if(v>1.+meters*1.25||v<-meters*1.25||u>1.+meters||u<-meters)return
    uniforms.portraitAnchor.value.set(u,v)
    uniforms.portraitSpan.value=Math.min(.5,.83*meters)
    const target=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),auto=renderer.autoClear
    try{
      renderer.setClearAlpha(0)
      renderer.setRenderTarget(image)
      // RenderPass disables autoClear while drawing nested mirrors. Clear
      // colour and depth explicitly or the previous pose remains in puddles.
      renderer.clear(true,true,false)
      virtual.layers.set(7)
      renderer.render(scene,virtual)
      renderer.autoClear=false
      renderer.setRenderTarget(mirror)
      renderer.render(pass,lens)
    }finally{
      renderer.setClearAlpha(alpha)
      renderer.autoClear=auto
      virtual.layers.set(8)
      renderer.setRenderTarget(target)
    }
  }
  return clock
}
