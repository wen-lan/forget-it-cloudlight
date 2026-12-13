import {skyProbes} from './sky-probes'
import * as T from 'three'

// Capture a surrounding city once, in linear light. Tall vertical light boxes,
// warm road bounce and the strip lamps under the eaves occupy different lobes.
export function nightLighting(renderer){

 const room=new T.Mesh(new T.SphereGeometry(12,40,24),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,toneMapped:false,transparent:true,blending:T.AdditiveBlending,
   vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`
    varying vec3 ray;
    float hash(float x){return fract(sin(x*53.57)*1143.51);}
    void main(){
      vec3 d=normalize(ray);
      float phi=atan(d.z,d.x)/6.283185+.5;
      float pitch=asin(d.y);
      float street=phi*40.;
      float id=floor(street);
      float r=hash(id);
      vec3 col=mix(vec3(.27,.136,.079),vec3(.015,.024,.085),smoothstep(-.7,.56,pitch));
      col+=vec3(.04,.08,.18)*exp(-abs(pitch+.02)*4.);
      vec3 tint=mix(vec3(.24,.6,1.),vec3(1.,.51,.24),step(.48,hash(id+4.)));
      if(r>.86)tint=vec3(.88,.16,.36);
      float box=1.-smoothstep(.20,.23,abs(fract(street)-.5));
      float row=1.-smoothstep(.14,.25,abs(fract(pitch*15.+r)-.5));
      float wall=1.-smoothstep(.13+r*.25,.16+r*.25,abs(pitch-.03));
      col+=tint*box*wall*(.05+row*(.27+r*1.45));
      col+=tint*(.56+1.6*r)*box*exp(-abs(pitch+.13)*33.);
      col+=tint*box*wall*step(.8,r)*3.1;
      col+=vec3(1.,.79,.54)*smoothstep(.32,.53,d.y)*(1.-smoothstep(.011,.036,abs(abs(d.x)-.41)))*4.4;
      col+=vec3(.26,.45,.69)*exp(-abs(pitch-.61)*33.);
      gl_FragColor=vec4(col*(.88-.62*smoothstep(.17,.69,d.y)),1.);
    }`
 }))
 const capture=skyProbes(renderer,room)
 return function apply(scene,role='rain',dome){
   const air=role==='air',sunset=air||role==='hill'
   const interpolate=capture(scene,role,dome)
   scene.environmentIntensity=sunset?.86:.59
   const hemi=sunset?new T.HemisphereLight(0x999de8,0x67528d,.88):
     new T.HemisphereLight(0xabcaff,0xe88e73,1.51)
   const key=new T.DirectionalLight(sunset?0xff9146:0xffb366,sunset?3.08:1.06)
   const edge=new T.DirectionalLight(sunset?0x978fef:0x7dcaff,sunset?.12:.73)
   if(sunset)key.position.set(10.55,1.28,-28)
   else key.position.set(6,8,-5)
   edge.position.set(-9,2.1,-5.4)
   scene.add(hemi,key,edge)
   if(air)return t=>{
     interpolate?.(t)
     const u=T.MathUtils.smoothstep(t,98,125)
     key.intensity=3.08-.72*u
     scene.environmentIntensity=.86-.12*u
     hemi.intensity=.88+.24*u
   }
 }
}

// Metalwork and glass use the illustrated diffuse plates as local lightmaps.
// Their specular response still comes from the filtered environment and lights.
export function enamel(map,kind){
 const train=kind==='cab'||kind==='side',steel=kind==='metal',city=kind==='facade'
 const mat=new T.MeshPhysicalMaterial({map,vertexColors:true,side:T.DoubleSide,
   clearcoat:city?.28:steel?.13:.22,clearcoatRoughness:city?.18:.205,
   roughness:train?.23:steel?.29:city?.36:.63,metalness:train?.38:steel?.45:.12,
   envMapIntensity:train?.66:steel?.53:.26,flatShading:true})
 mat.onBeforeCompile=sh=>{
   const glaze=kind==='cab'?'step(.043,vMapUv.x)*step(vMapUv.x,.96)*step(.384,vMapUv.y)*step(vMapUv.y,.816)':
      kind==='side'?'step(.42,vMapUv.x)*step(vMapUv.x,.95)*step(.458,vMapUv.y)*step(vMapUv.y,.806)':
      city?'smoothstep(.115,.36,max(diffuseColor.r,diffuseColor.b))': '0.'
   sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     float glassMask=${glaze};
     roughnessFactor=mix(roughnessFactor,.108,glassMask);
   `).replace('#include <opaque_fragment>',`
     float bright=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
     float lit=smoothstep(.34,.86,bright);
     vec3 pigment=mix(diffuseColor.rgb*.91+totalDiffuse*.14,diffuseColor.rgb*(1.+.16*lit),lit);
     vec3 coat=(clearcoatSpecularDirect+clearcoatSpecularIndirect)*material.clearcoat;
     vec3 sheen=(totalSpecular+coat)*(${city?'.12':steel?'.37':'.3'}+.29*glassMask);
     outgoingLight=pigment+sheen/(1.+4.6*sheen);
     #include <opaque_fragment>`)
 }
 mat.customProgramCacheKey=()=>'enamel-'+kind
 return mat
}

// Falloff through a tapered column, not a screen-aligned flare. A back face
// supplies a soft silhouette and keeps the beam visible from under the lamp.
const mistGeometry=new T.CylinderGeometry(.13,1,1,24,1,true)
const shaftVS=`
 varying vec3 incident,norm;varying float height;
 void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);
   norm=normalMatrix*normal;incident=-v.xyz;height=position.y+.5;
   gl_Position=projectionMatrix*v;
 }`
const shaftFS=`
 varying vec3 incident,norm;varying float height;uniform vec3 tint;uniform float opacity;
 void main(){
   float fresnel=pow(1.-abs(dot(normalize(incident),normalize(norm))),2.);
   float h=smoothstep(.01,.91,height);
   float a=opacity*h*h*(1.-fresnel)*(1.-smoothstep(.955,1.,height));
   a*=1.-smoothstep(9.,48.,length(incident));
   gl_FragColor=vec4(tint,a);
 }`
const haze=new Map()
export function shafts(parent,x,top,z,w,h,depth,color,intensity){
 const id=color+'-'+intensity
 if(!haze.has(id))haze.set(id,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,
   uniforms:{tint:{value:new T.Color(color)},opacity:{value:intensity}},blending:T.AdditiveBlending,vertexShader:shaftVS,fragmentShader:shaftFS}))
 const mesh=new T.Mesh(mistGeometry,haze.get(id))
 mesh.scale.set(w,h,depth);mesh.position.set(x,top-h/2,z);mesh.renderOrder=24
 parent.add(mesh)
}
export function streetLamps(scene){
 const [cross,shop,level,square,bar,home]=scene.children.filter(g=>g.isGroup&&g.userData.streetSet)
 if(!cross)return
 for(const k of [1,-1]){
   shafts(cross,6.76*k,7.8,-2.34,3.1,7.8,3.3,0xffb672,.056)
   shafts(square,10*k,6.04,-2.045,2.95,6.08,3.2,0xffcbac,.056)
 }
 for(let i=0;i<5;i++)shafts(shop,-6.32+i*3.158,3.05,-.37,1.9,3.05,1.2,0xffce99,.05)
 shafts(home,.987,4.77,-6.013,1.8,4.75,1.76,0xfdb471,.071)
}

// A single instanced set of soft occlusion patches per moving parent.
export function contactShadows(parent,spots){
 if(!spots.length)return
 const g=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
   vertexShader:`attribute float density;varying float opacity;varying vec2 p;
    void main(){opacity=density;p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying float opacity;varying vec2 p;
    void main(){
      float d=dot(p,p);
      float v=1.-smoothstep(.05,.98,d);
      gl_FragColor=vec4(.002,.003,.011,opacity*v*(.48+.52*exp(-d*5.)));
    }`
 })
 const m=new T.InstancedMesh(g,mat,spots.length)
 const matrix=new T.Matrix4()
 spots.forEach(([x,y,z,w,h],i)=>m.setMatrixAt(i,matrix.makeScale(w,1,h).setPosition(x,y,z)))
 g.setAttribute('density',new T.InstancedBufferAttribute(new Float32Array(spots.map(v=>v[5])),1))
 m.renderOrder=2;parent.add(m)
}
