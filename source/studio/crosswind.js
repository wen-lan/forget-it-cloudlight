import * as T from 'three'

// Integrate the last thin wisps at full resolution, stopping at the wheels,
// rails or the bridge. No billboards rotate with a departing camera.
export function crosswind(depth,field){
 const group=new T.Scene()
 const material=new T.ShaderMaterial({
   depthTest:false,depthWrite:false,transparent:true,toneMapped:false,premultipliedAlpha:true,
   uniforms:{depth:{value:depth},volume:{value:field},time:{value:0},nearFar:{value:new T.Vector2()},rays:{value:new T.Matrix4()}},
   vertexShader:`varying vec2 point;
    void main(){point=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`
    uniform sampler2D depth;uniform highp sampler3D volume;
    uniform vec2 nearFar;uniform mat4 rays;uniform float time;varying vec2 point;
    void main(){
      vec3 ray=(rays*vec4(point*2.-1.,1.,1.)).xyz;
      vec3 dir=normalize(ray);
      float z=texture2D(depth,point).r;
      float reach=nearFar.x*nearFar.y/(nearFar.y-z*(nearFar.y-nearFar.x))*length(ray);
      vec3 o=cameraPosition;
      vec3 a=(vec3(-18.,-5.11,-102.)-o)/(dir+vec3(.0000001));
      vec3 b=(vec3(18.,1.71,16.)-o)/(dir+vec3(.0000001));
      vec3 l=min(a,b),h=max(a,b);
      float start=max(0.,max(l.x,max(l.y,l.z)));
      float stop=min(reach,min(h.x,min(h.y,h.z)));
      if(stop<=start)discard;
      float stepSize=(stop-start)/13.;
      float offset=.32+.36*fract(dot(gl_FragCoord.xy,vec2(.754877,.56984)));
      vec4 fog=vec4(0.);
      for(int i=0;i<13;i++){
        float d=start+stepSize*(float(i)+offset);
        vec3 p=o+dir*d;
        vec3 q=(p-vec3(.184,0.,2.55)*time)*vec3(.026,.086,.018);
        vec4 bank=texture(volume,q+vec3(.244,.365,.129));
        vec4 edge=texture(volume,q.zxy*2.41+.12*bank.r+vec3(.0021*time,.07,.216));
        float far=smoothstep(41.,84.,-p.z);
        float y=(p.y+2.99-.76*far-2.68*(bank.g-.476))*.433;
        float strength=smoothstep(.436,.697,bank.r+.126*(edge.b-.48)+.2*(edge.r-.49)-y*y*.256);
        strength*=1.-smoothstep(12.,18.,abs(p.x));
        strength*=smoothstep(-102.,-82.,p.z)*(1.-smoothstep(6.,16.,p.z));
        strength*=smoothstep(-5.11,-4.08,p.y)*(1.-smoothstep(.11,1.71,p.y));
        strength*=smoothstep(1.7,6.1,d);
        float alpha=1.-exp(-strength*stepSize*(.111+.144*far));
        float sun=clamp(.35+.46*y+.76*(edge.b-.46),0.,1.);
        vec3 col=mix(vec3(.107,.095,.214),vec3(.492,.271,.321),sun);
        fog+=vec4(col,1.)*alpha*(1.-fog.a);
      }
      gl_FragColor=fog;
    }`
 })
 const mist=new T.Mesh(new T.PlaneGeometry(2,2),material);mist.frustumCulled=false;group.add(mist)
 return (renderer,camera,t)=>{
   const u=material.uniforms
   u.time.value=t
   u.nearFar.value.set(camera.near,camera.far)
   u.rays.value.copy(camera.matrixWorld).setPosition(0,0,0).multiply(camera.projectionMatrixInverse)
   const clear=renderer.autoClear
   try{renderer.autoClear=false;renderer.render(group,camera)}
   finally{renderer.autoClear=clear}
 }
}
