import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js'
import {Pass} from 'three/addons/postprocessing/Pass.js'
import {crosswind} from './crosswind'
import {cloudMarch,weatherVolume} from './cloud-sea'
import * as T from 'three'
import {trails,grainHash} from './night-trails'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js'

// Reuse the resolved depth buffer so alpha-tested hairs, transparent glass and
// reflected skies keep precisely the silhouettes from the original draw.
class RainBokeh extends BokehPass {
 constructor(scene,camera){
   super(scene,camera,{focus:6.7,aperture:.00031,maxblur:.006})
   this.materialBokeh.defines.DEPTH_PACKING=0
   this.materialBokeh.fragmentShader=this.materialBokeh.fragmentShader.replace('float factor = ( focus + viewZ );',`
     float factor=(focus+viewZ);
     if(abs(factor)*aperture<.00036){gl_FragColor=texture2D(tColor,vUv);return;}
   `)
 }
 render(renderer,writeBuffer,readBuffer){
   const u=this.uniforms
   u.tDepth.value=readBuffer.depthTexture
   u.tColor.value=readBuffer.texture
   u.aspect.value=this.camera.aspect
   u.nearClip.value=this.camera.near;u.farClip.value=this.camera.far
   renderer.setRenderTarget(writeBuffer)
   this.fsQuad.render(renderer)
 }
}
const screenVS=`
varying vec2 uv0;
void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}
`
// Full resolution depth resolve before the light extraction. Both the sky
// and the cloud-occluded city reach the lens through the same optical chain.
const cloudResolve=`
varying vec2 uv0; uniform sampler2D sceneColor,sceneDepth,cloudDeck;
uniform mat4 rays;uniform vec3 eye;uniform vec2 nearFar;
void main(){
 vec2 uv=uv0;
 vec3 base=texture2D(sceneColor,uv).rgb;
 vec3 ray=(rays*vec4(uv*2.-1.,1.,1.)).xyz;
 float z=texture2D(sceneDepth,uv).x;
 float depth=nearFar.x*nearFar.y/(nearFar.y-z*(nearFar.y-nearFar.x));
 if(normalize(ray).y<.077){
   // Apply the resolved depth again at full resolution. Hairline gaps
   // between sleepers and wheel spokes reveal the cloud instead of a fringe.
   float reach=depth*length(ray);
   float below=-normalize(ray).y;
   float distanceBank=smoothstep(66.,138.,reach)*smoothstep(.016,.102,below);
   vec3 bankColor=mix(vec3(.007,.011,.042),vec3(.157,.111,.223),smoothstep(.038,.33,below));
   bankColor+=vec3(.04,.012,.008)*smoothstep(.0,.53,below);
   base=mix(base,bankColor,distanceBank);
   // Discard samples lying on the other side of a pier or a rail.
   // The march itself already terminates at the captured surface.
   vec2 texel=1./vec2(textureSize(cloudDeck,0));
   vec2 px=uv/texel-.5,f=fract(px);
   vec4 vapor=vec4(0.);
   float weight=0.;
   for(int i=0;i<4;i++){
     vec2 corner=vec2(i%2,i/2);
     vec2 tap=(floor(px)+.5+corner)*texel;
     float zz=texture2D(sceneDepth,tap).r;
     float sampleDepth=nearFar.x*nearFar.y/(nearFar.y-zz*(nearFar.y-nearFar.x));
     vec2 cell=mix(1.-f,f,corner);
     float similarity=1.-smoothstep(.12,.41,abs(sampleDepth-depth)/max(.05,depth));
     float w=cell.x*cell.y*similarity;
     vapor+=texture2D(cloudDeck,tap)*w;
     weight+=w;
   }
   if(weight>.0001)vapor/=weight;
   else if(depth>36.)vapor=texture2D(cloudDeck,uv);
   else vapor=vec4(0.);
   base=base*(1.-vapor.a)+vapor.rgb;

 }

 gl_FragColor=vec4(base,1.);
}`
const lens=`
#include <tonemapping_pars_fragment>
uniform sampler2D sceneColor,sceneDepth,inside,glow,previous,portraitLayer;
uniform float portraitDistance,longLens,twilight;
uniform vec2 portraitAnchor;
uniform float t,energy,beat,car,transition,focus,rain,aperture,dropTime;
uniform vec2 px,nearFar;
uniform vec3 eye,air;
uniform sampler2D veil;
uniform mat4 rays;
varying vec2 uv0;
${grainHash}
vec4 beads(vec2 p,float size,float rate,float salt){
 vec2 st=p*size;
 st.x+=.013*sin(st.y*1.86+salt)+.033*sin(st.y*4.);
 st.y*=rate>0.?.276:.87;
 st.y+=rate*t;
 if(rate>0.)st.y+=.085*sin(t*1.34+floor(st.x)*19.4)+.018*sin(t*2.7+st.x*1.8);
 vec2 cell=floor(st);
 vec2 pt=fract(st)-.5;
 float r=hash(cell+salt),a=hash(cell-salt+6.52);
 pt.x-=(r-.5)*.65;
 pt.y-=(a-.5)*.67;
 float run=0.;
 if(rate>0.){
   pt.y+=sin(t*2.4+cell.x*12.6)*.046;
   pt.x+=sin(p.y*30.+r*9.7)*.037+sin(p.y*152.)*.009;
   run=(1.-smoothstep(.017,.08,abs(pt.x)))*smoothstep(0.,.05,pt.y)*(1.-smoothstep(.08,.46,pt.y))*smoothstep(.3,.54,r+.22*rain);
   pt.y*=2.32;
 }
 float rad=.051+.095*a*a;
 pt.y*=1.-.21*max(0.,sign(rate))*smoothstep(.0,.081,pt.y);
 pt/=rad;
 float d=length(pt);
 float mask=(1.-smoothstep(.86,1.07,d))*smoothstep(.33,.45,rain*.22+r);
 float shine=mask*(.92*exp(-7.*length(pt-vec2(.25,-.58)))+.38*smoothstep(.4,.93,d)*max(.0,-pt.y)+.036*smoothstep(.65,.86,d));
 float edge=-.019*smoothstep(.62,1.,d)*mask;
 return vec4(pt*mask+vec2(run*pt.x*.075,0.),shine+edge+run*.021,mask+run*.11);
}
float depthAt(vec2 p){
 float d=texture2D(sceneDepth,p).x;
 return nearFar.x*nearFar.y/(nearFar.y-d*(nearFar.y-nearFar.x));
}
${trails}
void main(){
 vec2 uv=uv0;
 vec2 offset=uv-.5;
 vec3 ray=(rays*vec4(uv*2.-1.,1.,1.)).xyz;
 float depth=depthAt(uv);
 vec4 water=vec4(0.);
 vec2 delta=vec2(0.);
 float windowMask=0.;
 float blur=aperture*min(6.,abs(1.-focus/depth));
 // Narrow focus falloff in the rain, leaving lettering at the focus plane.
 float hazeDistance=1.-exp(-max(0.,depth-1.25)*.065);
 float mistFocus=air.z*(.63+.67*hazeDistance);
 blur=sqrt(blur*blur+mistFocus*mistFocus+5.55*longLens*smoothstep(48.,105.,depth));
 if(car>.5)blur=max(blur,.57*(1.-smoothstep(1.23,1.84,depth)));
 float side=ray.x<0.?-1.:1.;
 float along=(1.425-side*eye.x)/max(abs(ray.x),.001);
 vec2 pane=eye.zy+ray.zy*along;
 pane.x=-pane.x;
 // The frame geometry trims the rounded corners and mullions in depth.
 float bay=abs(mod(pane.x+2.425,4.85)-2.425);
 float door=abs(2.425-bay-.33);
 bool endSeat=abs(pane.x)>7.935;
 float lateral=endSeat?abs(abs(pane.x)-8.786):bay;
 float halfW=endSeat?.545:1.375;
 bool doorLight=door<.208 && abs(pane.y-1.413)<.421;
 bool seatLight=lateral<halfW+.005 && abs(pane.y-1.457)<.517;
 if(car>.5&&depth>along+.025&&abs(pane.x)<9.59&&(doorLight||seatLight)){
   water=beads(pane,7.3,.22,4.)+beads(pane,12.5,.18,16.)*.85+beads(pane,20.,0.,21.)*.71+beads(pane,51.,0.,2.)*.42;
   // Thin, slowly descending runoff, phase shifted from window to window.
   float channel=floor(pane.x*3.6);
   float drift=hash(vec2(67.,channel));
   float trail=fract(.54*pane.y+t*(.046+.069*drift)+drift);
   float span=fract(pane.x*3.6)-.18-.63*drift+.009*sin(14.*pane.y+channel)+.006*sin(31.*pane.y);
   float thread=exp(-abs(span)*89.)*smoothstep(.0,.03,trail)*(1.-smoothstep(.043,.27,trail));
   water.x+=thread*sign(span)*.037;
   water.z+=thread*.075;water.a+=.58*thread;
   float streak=sin(pane.x*193.+cos(pane.y*24.))*sin(pane.x*34.);
   vec3 surface=normalize(vec3(water.xy*.75,1.));
   vec3 lensRay=refract(vec3(0.,0.,-1.),surface,.751);
   delta=lensRay.xy*vec2(-.125,-.205)+vec2(streak*.00066,.00025);
   windowMask=1.;
   blur=.78*(1.-clamp(water.w*.7,.0,.8));
 }
 float glint=0.;
 if(dropTime>0.){
   vec2 aspect=vec2(px.y/px.x,1.);
   vec2 p=(uv-vec2(.558,.575))*aspect;
   float r=length(p),d=r-.89*dropTime;
   float ring=exp(-abs(d)*25.)*smoothstep(0.,.085,dropTime)*(1.-smoothstep(.22,.96,dropTime));
   delta+=p/(.01+r)/aspect*ring*.044*cos(d*81.);
   glint=ring*(.122+.079*sin(d*81.))*abs(dot(p/(.01+r),vec2(.75,.67)));
   blur+=ring*2.;
 }
 uv+=delta;
 vec2 pixel=px*blur;
 vec3 base=texture2D(sceneColor,uv).rgb;
 if(blur>.55){
   vec3 blurred=base;float weights=1.;
   vec2 d=vec2(.0,1.);
   for(int i=0;i<12;i++){
     d=mat2(-.7374,-.6755,.6755,-.7374)*d;
     vec3 sampleC=texture2D(sceneColor,uv+pixel*d*sqrt(float(i+1)/12.)).rgb;
     float w=1.+1.4*max(max(sampleC.r,sampleC.g),sampleC.b);
     blurred+=sampleC*w;weights+=w;
   }
   base=mix(base,blurred/weights,smoothstep(.55,1.7,blur));
 }
 // Light scattered through a low rain bank. Sample the ray near the
 // middle of its visible length, so the vapour does not stick to the lens.
 vec3 mistPoint=eye+ray*min(38.,depth*.56);
 float wind=mistPoint.x*.67+mistPoint.z*.42+t*.35;
 float layer=sin(wind+.8*sin(mistPoint.z*.4+t*.19)+mistPoint.y*1.8);
 float damp=exp(-max(mistPoint.y-1.,0.)*.29)*(.78+.13*layer+.09*sin(wind*.47+t*.22));
 float density=air.x*hazeDistance*(.38+.9*damp)*(.82+.18*rain);
 vec3 diffuse=texture2D(veil,uv).rgb;
 vec3 mistTint=mix(vec3(.024,.046,.115),vec3(.052,.122,.205),damp);
 base=mix(base,mistTint,min(.46,density));
 // Soft diffusion under the optical bloom. The broad glow borrows
 // hue from the local light, including amber lamps on blue façades.
 base+=air.y*(.52+.48*hazeDistance)*(diffuse-base*.43);
 float portrait=0.;
 float fleck=0.;
 vec3 bloom=texture2D(glow,uv).rgb;
 if(portraitDistance>0. && depth>portraitDistance-.83){
   vec4 spirit=horizontal(uv,fleck);
   portrait=spirit.a;
   base=base*(1.-portrait)+spirit.rgb;
   bloom*=1.-portrait*.77;
 }
 // Forward scatter from a wet lens. Keep the halo amber on tungsten
 // sources, and cobalt in the thinner blue spill around white LEDs.
 float lift=energy*(.045+.115*beat);
 vec3 source=max(diffuse-.132,vec3(0.));
 vec3 flare=source*vec3(1.18,.88,.76)/(.42+source);
 float distanceGlow=mix(.1,1.,hazeDistance);
 base+=distanceGlow*(.038+lift*.32)*flare;
 vec3 col=base+bloom*(1.+lift)/(1.+.42*bloom)+vec3(.62,.75,1.)*glint;
 if(windowMask>.5){
    vec2 reflectUV=vec2(1.-uv.x,uv.y)+delta*.14;
    vec3 back=texture2D(inside,reflectUV).rgb;
    vec3 ghost=texture2D(inside,reflectUV+vec2(.0025,.004)).rgb;
    float viewAngle=1.-abs(normalize(ray).x);
    float ghostMix=side<0.?0.:.085+.137*viewAngle+.009*sin(t*1.88+pane.x*2.);
    float edgeCondensation=smoothstep(.30,.517,abs(pane.y-1.457))+.4*smoothstep(halfW-.31,halfW,lateral);
    // In the cloud passage the brighter exterior brings out the amber
    // interior along the window seal rather than tinting the whole sky.
    vec3 transmit=mix(vec3(.774,.908,.985),vec3(.957,.933,.975),twilight);
    col=col*transmit+mix(back,ghost,.16)*vec3(1.12,.886,.719)*ghostMix+vec3(.002,.004,.011);
    col+=vec3(.095,.049,.024)*twilight*edgeCondensation*min(.75,bloom.r+diffuse.r);
    col+=vec3(.023,.027,.041)*edgeCondensation;
    col*=1.-clamp(water.a,0.,1.)*.34;
    col+=water.z*vec3(.84,.95,1.16)+max(water.z,0.)*bloom*1.53;
 }
 col=max(col,vec3(.0));
 float l=dot(col,vec3(.2126,.7152,.0722));
 // Split the negative into cool shadows and restrained warm highlights.
 float shadow=1.-smoothstep(.017,.236,l);
 vec3 toe=vec3(.0034,.0062,.0133)*(1.-smoothstep(.0,.24,l));
 vec3 blue=mix(vec3(.81,.939,1.018),vec3(.945,.94,.982),twilight);
 col=(col+.036*sqrt(col)+toe)*mix(vec3(1.012,.995,.972),blue,shadow);
 col*=1.-.066*twilight;
 col+=vec3(.037,.016,.005)*max(0.,col.r-col.b)*smoothstep(.13,.6,l);
 vec3 mapped=ACESFilmicToneMapping(col);
 float y=dot(mapped,vec3(.2126,.7152,.0722));
 mapped=mix(vec3(y),mapped,1.084);
 // A gentle toe and shoulder, retaining the hue of the small red LEDs.
 mapped*=.962+.06*smoothstep(.007,.29,y);
 vec3 hue=col/max(.001,max(col.r,max(col.g,col.b)));
 mapped*=mix(vec3(1.),hue,.23*smoothstep(.53,1.48,l));
 float pupil=smoothstep(.069,.505,dot(offset,offset));
 // Subpixel lateral colour only at the outer field. Use differences so the
 // aperture blur, low light grain and the luma of the centre stay unchanged.
 vec2 shift=px*offset*(.93*pupil);
 vec3 focusCol=texture2D(sceneColor,uv).rgb;
 vec2 deltaRB=vec2(texture2D(sceneColor,uv+shift).r,texture2D(sceneColor,uv-shift).b)-focusCol.rb;
 mapped.rb+=clamp(deltaRB/(.27+focusCol.rb),vec2(-.23),vec2(.23))*.093*(1.-portrait);
 mapped*=1.-.265*pupil;
 col=sRGBTransferOETF(vec4(max(mapped,vec3(0.)),1.)).rgb;
 col+=vec3(.021,.024,.042)*(1.-smoothstep(.0,.31,col.g));
 col+=.019*fleck;
 col=mix(col,floor(col*44.+.5)/44.,.19*portrait);
 // Soft-grain emulsion at 24 Hz. Retain grain size at 2x resolution.
 vec2 grainCell=floor(uv0/px)+vec2(41.,113.)*mod(floor(t*24.),997.);
 float grain=hash(grainCell)-.5;
 col+=.03*grain*(.52+.48*smoothstep(.004,.19,y))*(1.-.73*smoothstep(.51,.94,y));
 if(transition<1.)col=mix(texture2D(previous,uv0).rgb,col,transition);
 gl_FragColor=vec4(col,1.);
}
`
function shader(fragmentShader,values){
 const uniforms={}
 for(const key in values)uniforms[key]={value:values[key]}
 return new T.ShaderMaterial({vertexShader:screenVS,fragmentShader,uniforms,depthTest:false,depthWrite:false})
}
// A low-resolution two-stage tent filter keeps rain diffusion independent
// of the bloom threshold. Restrict only the scattered light, never the source.
const scatter=`
varying vec2 uv0;
uniform sampler2D source;
uniform vec2 stepUV;
uniform float scatterRadius;
void main(){
  vec2 s=stepUV*scatterRadius;
  vec4 sum=4.*texture2D(source,uv0);
  sum+=2.*(texture2D(source,uv0+vec2(s.x,0.))+texture2D(source,uv0-vec2(s.x,0.))
      +texture2D(source,uv0+vec2(0.,s.y))+texture2D(source,uv0-vec2(0.,s.y)));
  sum+=texture2D(source,uv0+s)+texture2D(source,uv0-s)
      +texture2D(source,uv0+vec2(s.x,-s.y))+texture2D(source,uv0+vec2(-s.x,s.y));
  vec3 light=max(vec3(0.),sum.rgb*.0625);
  float peak=max(light.r,max(light.g,light.b));
  gl_FragColor=vec4(light/(1.+.23*peak)*mix(.71,1.03,smoothstep(.045,.42,peak)),1.);
}`
export function film(renderer,scene,camera,models,urban,sky,slow,integrated=false){
 const half=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
 const target=(type,depth=false)=>new T.WebGLRenderTarget(2,2,{type,depthBuffer:depth})
 // Only the first HDR buffer needs MSAA and a resolved depth attachment.
 // The second is shared by the cloud and bokeh passes on mutually exclusive shots.
 const composer=new EffectComposer(renderer,target(half))
 const main=composer.renderTarget2,spare=composer.renderTarget1,reflection=target(half,true)
 main.depthBuffer=true
 main.samples=slow?0:Math.min(integrated?2:4,renderer.capabilities.maxSamples)
 main.depthTexture=new T.DepthTexture(2,2)
 // Only on character shots, isolate the animated skin in a small colour
 // buffer. The camera mask excludes glass, rain, umbrella and architecture.
 const portrait=target(half,true),anchor=new T.Vector3()
 portrait.samples=main.samples
 portrait.texture.generateMipmaps=true
 portrait.texture.minFilter=T.LinearMipmapLinearFilter
 const flat=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2))
 quad.frustumCulled=false;flat.add(quad)
 const bokeh=new RainBokeh(scene,camera)
 bokeh.needsSwap=true
 const bloom=new UnrealBloomPass(new T.Vector2(32,32),.415,.79,.96)
 const bloomSize=bloom.setSize.bind(bloom)
 bloom.setSize=(w,h)=>{
   const factor=slow?.52:integrated?.61:.84
   bloomSize(Math.max(48,Math.round(w*factor)),Math.max(48,Math.round(h*factor)))
 }
 for(const tgt of [bloom.renderTargetBright,...bloom.renderTargetsHorizontal,...bloom.renderTargetsVertical]){
   tgt.texture.type=half;tgt.depthBuffer=false
 }
 bloom.highPassUniforms.smoothWidth.value=.19
 // Keep a single degenerate normal from contaminating every bloom mip.
 bloom.materialHighPassFilter.fragmentShader=bloom.materialHighPassFilter.fragmentShader.replace(
   'float v = luminance( texel.xyz );',
   'if(any(isnan(texel))||any(isinf(texel)))texel=vec4(0.); float v = mix(luminance(texel.rgb),max(texel.r,max(texel.g,texel.b)),.69);')
 // Composite in the lens with the same refraction as the bright source.
 bloom.blendMaterial.visible=false
 const out=target(T.UnsignedByteType),prev=target(T.UnsignedByteType)
 const fine=target(half),coarse=target(half),veil=target(half)
 const diffuse=(tex,r)=>shader(scatter,{source:tex,stepUV:new T.Vector2(),scatterRadius:r})
 const scatterA=diffuse(main.texture,1.18),scatterB=diffuse(fine.texture,1.62),scatterC=diffuse(coarse.texture,1.26)
 const cloudBuffer=target(half)
 let march,mist
 const final=shader(lens,{veil:veil.texture,twilight:0,air:new T.Vector3(),portraitLayer:portrait.texture,longLens:0,portraitDistance:0,portraitSpan:0,portraitAnchor:new T.Vector2(),sceneColor:main.texture,sceneDepth:main.depthTexture,inside:reflection.texture,
   glow:bloom.renderTargetsHorizontal[0].texture,toneMappingExposure:renderer.toneMappingExposure,
   px:new T.Vector2(),nearFar:new T.Vector2(camera.near,camera.far),car:0,energy:0,t:0,beat:0,rain:0,transition:1,focus:7,aperture:1.15,
   eye:new T.Vector3(),rays:new T.Matrix4(),previous:prev.texture,dropTime:-1})
 final.toneMapped=false
 const blit=shader('varying vec2 uv0;uniform sampler2D frame;void main(){gl_FragColor=texture2D(frame,uv0);}',{frame:out.texture})
 function pass(shader,target){
   if(shader===final){renderer.setRenderTarget(target);grade.fsQuad.render(renderer);return}
   quad.material=shader;renderer.setRenderTarget(target);renderer.render(flat,screen)
 }
 const u=final.uniforms
 const cloudMix=shader(cloudResolve,{sceneColor:main.texture,sceneDepth:main.depthTexture,
   cloudDeck:cloudBuffer.texture,rays:u.rays.value,eye:u.eye.value,nearFar:u.nearFar.value})
 const world=new RenderPass(scene,camera)
 const cloudPass=new Pass()
 cloudPass.render=(renderer,write)=>{
   pass(march,cloudBuffer)
   pass(cloudMix,write)
   mist(renderer,camera,march.uniforms.travel.value)
 }
 const vapour=new Pass()
 vapour.needsSwap=false
 vapour.render=(renderer,write,read)=>{
   scatterA.uniforms.source.value=read.texture
   pass(scatterA,fine);pass(scatterB,coarse);pass(scatterC,veil)
 }
 const grade=new ShaderPass(final,'sceneColor')
 grade.needsSwap=false
 grade.render=(renderer,write,read)=>{
   u.sceneColor.value=read.texture
   pass(final,out);pass(blit,null)
 }
 // Bloom produces a separate HDR pyramid. Final composite refracts that light
 // with the scene, applies ACES exactly once, and encodes the transition in sRGB.
 for(const stage of [world,cloudPass,bloom,vapour,bokeh,grade])composer.addPass(stage)
 function resize(w,h){
   composer.setSize(w,h)
   for(const f of [out,prev])f.setSize(w,h)
   portrait.setSize(Math.max(32,Math.ceil(w*.5)),Math.max(32,Math.ceil(h*.5)))
   reflection.setSize(Math.ceil(w*.73),Math.ceil(h*.73))
   final.uniforms.px.value.set(1/w,1/h)
   const cloudScale=slow?.33:integrated?.44:.59
   cloudBuffer.setSize(Math.ceil(w*cloudScale),Math.ceil(h*cloudScale))
   fine.setSize(Math.ceil(w/3),Math.ceil(h/3))
   coarse.setSize(Math.ceil(w/8),Math.ceil(h/8))
   veil.setSize(coarse.width,coarse.height)
   for(const [stage,source] of [[scatterA,main],[scatterB,fine],[scatterC,coarse]])
     stage.uniforms.stepUV.value.set(1/source.width,1/source.height)
 }
 const mirrored=new T.PerspectiveCamera(),dir=new T.Vector3()
 function cabinMirror(){
   mirrored.copy(camera)
   mirrored.position.x=2.85-camera.position.x
   camera.getWorldDirection(dir);dir.x*=-1
   mirrored.lookAt(dir.add(mirrored.position))
   // Clip flush to the glass even while looking lengthways down the aisle.
   mirrored.updateMatrixWorld()
   const plane=new T.Plane(new T.Vector3(-1,0,0),1.291).applyMatrix4(mirrored.matrixWorldInverse)
   const v=new T.Vector4(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
   const proj=mirrored.projectionMatrix.elements
   const far=new T.Vector4(Math.sign(v.x)/proj[0],Math.sign(v.y)/proj[5],-1,(1+proj[10])/proj[14])
   v.multiplyScalar(2/v.dot(far))
   proj[2]=v.x;proj[6]=v.y;proj[10]=v.z+1;proj[14]=v.w
   mirrored.projectionMatrixInverse.copy(mirrored.projectionMatrix).invert()
   let old=[sky.dome,sky.drops,urban.city,models.station,sky.plat,sky.road].map(o=>[o,o.visible])
   for(const [o] of old)o.visible=false
   renderer.setRenderTarget(reflection);renderer.render(scene,mirrored)
   for(const [o,v] of old)o.visible=v
 }
 function prepareCloud(warmup=false){
   if(march)return
   const field=weatherVolume()
   march=shader(cloudMarch,{field,rays:u.rays.value,eye:u.eye.value,travel:0,
     sceneDepth:main.depthTexture,nearFar:u.nearFar.value})
   mist=crosswind(main.depthTexture,field)
   march.defines={STEPS:slow?14:integrated?20:30,FAR_STEPS:slow?10:integrated?15:24}
   if(warmup){
     // Pay texture upload and first compilation during scene preparation.
     // Neither target is being displayed, so no cut or history is advanced.
     const old=renderer.getRenderTarget()
     try{
       renderer.initTexture(field)
       cloudPass.render(renderer,spare)
     }finally{renderer.setRenderTarget(old)}
   }
 }
 let current,cut=-5
 function render(t,state){
   if(state.shot!==current){
     if(current!=null){pass(blit,prev);cut=t}
     current=state.shot
   }
   if(state.cabin)cabinMirror()
   const optics=final.uniforms
   optics.portraitDistance.value=0
   const visibleLayers=camera.layers.mask
   if(state.portrait){
     camera.updateMatrixWorld()
     anchor.copy(state.portrait.position)
     anchor.y+=1.04
     anchor.applyMatrix4(camera.matrixWorldInverse)
     optics.portraitDistance.value=-anchor.z
     optics.portraitSpan.value=Math.min(.61,.5*camera.projectionMatrix.elements[5]/Math.max(.35,-anchor.z))
     anchor.applyMatrix4(camera.projectionMatrix)
     optics.portraitAnchor.value.set(.5+.5*anchor.x,.5+.5*anchor.y)
     const alpha=renderer.getClearAlpha()
     camera.layers.set(7)
     renderer.setClearAlpha(0)
     renderer.setRenderTarget(portrait)
     renderer.render(state.scene,camera)
     renderer.setClearAlpha(alpha)
     camera.layers.set(8)
   }
   world.scene=state.scene||scene
   cloudPass.enabled=state.section==='air'
   u.twilight.value=+(cloudPass.enabled||state.section==='hill'||state.section==='room')
   const airWindow=state.shot==='air-window'
   const useBokeh=(state.cabin&&!airWindow)||state.shot==='platform'
   bloom.threshold=cloudPass.enabled?1.23:state.section==='streets'?1.14:1.075
   bloom.strength=.354+state.intensity*.096+state.beat*.063
   bokeh.enabled=useBokeh
   if(useBokeh){
     const lens=bokeh.uniforms
     lens.focus.value=state.cabin?state.focus:7.31
     lens.aperture.value=state.shot==='close'?.00133:state.cabin?.00055:.00032
     lens.maxblur.value=(state.cabin?.015:.0069)/Math.max(1.06,camera.aspect)
   }
   const air=u.air.value
   if(state.section==='room')air.set(.117,.125,.39)
   else if(airWindow)air.set(.079,.163,.61)
   else if(state.section==='air'||state.section==='hill')air.set(.091,.118,.58)
   else if(state.shot==='streets-8')air.set(.42,.37,1.04)
   else if(state.shot==='streets-3'||state.shot==='streets-5')air.set(.23,.16,.47)
   else if(state.section==='streets')air.set(.335,.298,.947)
   else if(state.cabin)air.set(.14,.172,.4)
   else if(state.section==='lake')air.set(.195,.194,.557)
   else if(state.shot==='chase'||state.shot==='high')air.set(.238,.221,.717)
   else air.set(.208,.203,.621)
   air.y*=.94+.13*state.intensity+.04*state.beat
   u.longLens.value=+(state.shot==='chase'||state.shot==='high'||state.shot==='ending')
   u.toneMappingExposure.value=renderer.toneMappingExposure
   u.energy.value=state.intensity;u.beat.value=state.beat;u.t.value=t;u.car.value=+state.cabin;u.rain.value=state.rain
   u.eye.value.copy(camera.position);if(state.cabin)u.eye.value.z-=models.interior.position.z
   u.rays.value.copy(camera.matrixWorld).setPosition(0,0,0).multiply(camera.projectionMatrixInverse)
   if(cloudPass.enabled){
     prepareCloud()
     march.uniforms.travel.value=state.t-97.71
   }
   u.focus.value=state.focus;u.aperture.value=useBokeh?0:state.aperture
   u.dropTime.value=state.section==='hill'?state.t-154.48:-1
   u.transition.value=T.MathUtils.smoothstep(t-cut,0,state.manual?.42:state.fadeTime??(state.impact?.27:.87))
   // A new frame always starts on the buffer that owns depth.
   composer.readBuffer=main;composer.writeBuffer=spare
   renderer.setRenderTarget(null)
   // The depth-resolved cloud pass must see the actual opaque window trim.
   if(airWindow)world.scene.add(models.interior)
   try{composer.render(0)}finally{
     if(airWindow)scene.add(models.interior)
     camera.layers.mask=visibleLayers
   }
 }
 return {render,resize,prepareCloud}
}
