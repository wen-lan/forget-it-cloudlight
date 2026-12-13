import {starGlare} from './star-glare'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
// Seeking directly into a later scene must not change its puddle pattern.
function weatherRandom(kind){
 let seed=({streets:1372225767,lake:1119388887,air:3278523591,room:1757337783,hill:1540696231})[kind]??82167
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const hash=`
float h(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
`
function noiseMap(rand){
 const data=new Uint8Array(256*256*4)
 for(let i=0;i<data.length;i++)data[i]=rand()*256
 const n=new T.DataTexture(data,256,256)
 n.wrapS=n.wrapT=T.RepeatWrapping;n.generateMipmaps=true;n.minFilter=T.LinearMipmapLinearFilter;n.magFilter=T.LinearFilter;n.needsUpdate=true
 return n
}
function sky(scene,n,clock){
 const mat=new T.ShaderMaterial({
  uniforms:{n:{value:n},t:clock},side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 dir;
  void main(){dir=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`
   varying vec3 dir;
   uniform sampler2D n;
   uniform float t;
   float cloud(vec2 p){
    mat2 spin=mat2(1.73,-1.03,1.03,1.73);
    float sum=.0,weight=.532;
    for(int i=0;i<6;i++){
     vec2 cell=floor(p),f=fract(p);
     float sampleN=texture2D(n,(cell+f*f*(3.-2.*f)+.5)/256.).r;
     sum+=weight*sampleN;weight*=.477;
     p=spin*p+vec2(23.42,17.62);
    }
    return sum;
   }
   void main(){
    vec3 d=normalize(dir);
    float y=max(.0,d.y);
    // Distinct altitudes, azimuths and wind speeds for the three layers.
    vec2 p=d.xz/(y+.155);
    float high=cloud(p*1.02+vec2(-.018,.006)*t+14.);
    float mid=cloud(p*1.54+vec2(-.038,-.019)*t+high*1.53);
    float low=cloud(p*2.23+vec2(-.085,.029)*t+vec2(mid,high)*1.37+33.);
    float skyGlow=exp(-y*5.32);
    float city=pow(max(dot(d,normalize(vec3(-.41,.05,-1.))),.0),6.);
    vec3 light=vec3(.033,.046,.135)+skyGlow*vec3(.093,.064,.127);
    light+=skyGlow*city*vec3(.083,.018,.081);
    light*=.48+.86*high;
    // Diffuse city light grazes the underside of the cloud deck.
    float depth=.34*high+.74*mid+.22*low;
    float blanket=smoothstep(.43,.78,depth);
    float silver=exp(-abs(depth-.527)*21.)*(.26+.64*low);
    vec3 dense=mix(vec3(.013,.026,.083),vec3(.0032,.0068,.024),smoothstep(.54,.92,depth));
    vec3 col=mix(light,dense,blanket*.94);
    col+=vec3(.041,.039,.101)*silver;
    float scud=smoothstep(.46,.77,low*.84+mid*.28);
    col=mix(col,vec3(.003,.005,.022)+skyGlow*vec3(.035,.018,.06),scud*.69);
    col*=.43+.57*exp(-1.43*y);
    col=mix(vec3(.081,.077,.187),col,smoothstep(-.03,.14,y));
    gl_FragColor=vec4(col,1.);
   }`
 })
 const dome=new T.Mesh(new T.SphereGeometry(110,36,24),mat)
 dome.renderOrder=100;dome.frustumCulled=false;scene.add(dome);return dome
}
// The heightfield is world-locked. Moving a finite road plane under the train
// therefore cannot make puddles, the asphalt aggregate or tile joints swim.
const wetPars=`
 uniform sampler2D pondField,planeMirror;
 uniform mat4 planeProject;
 uniform float waterTime,rainLevel,forecourt;
 varying vec4 vPlaneRef;
 varying vec3 vWetPos;
 ${hash}
 float rainPerlin(vec2 p){
   vec2 k=floor(p),z=fract(p);
   vec2 u=z*z*z*(z*(z*6.-15.)+10.);
   vec2 gx=vec2(1.,0.),gy=vec2(0.,1.);
   // Lattice gradients are fixed. Implicit mip selection at a floor() seam
   // changes a whole cell's hue as the camera glides over the street.
   vec2 a=textureLod(pondField,(k+.5)/256.,0.).gb-.5;
   vec2 b=textureLod(pondField,(k+.5+gx)/256.,0.).gb-.5;
   vec2 c=textureLod(pondField,(k+.5+gy)/256.,0.).gb-.5;
   vec2 d=textureLod(pondField,(k+1.5)/256.,0.).gb-.5;
   return mix(mix(dot(a,z),dot(b,z-gx),u.x),mix(dot(c,z-gy),dot(d,z-1.),u.x),u.y);
 }
 float waterFBM(vec2 p){
  float a=.52,s=0.;
  for(int i=0;i<5;i++){
   vec2 cell=floor(p),f=fract(p);
   s+=a*texture2D(pondField,(cell+f*f*(3.-2.*f)+.5)/256.).r;
   if(i<3)s+=a*.23*rainPerlin(p*1.6)*(1.-smoothstep(.19,.75,length(fwidth(p))));
   a*=.492;
   p=mat2(1.73,-1.12,1.12,1.73)*p+vec2(13.57,29.73);
  }
  return s;
 }
 float marking(float d,float radius){
  float aa=clamp(fwidth(d)*.63,.00035,.17);
  return 1.-smoothstep(radius-aa,radius+aa,abs(d));
 }
 // Derivative of a dispersing capillary wave packet. No emissive or diffuse
 // terms depend on the impact. The reflected ray and shading normal do.
 vec2 impactSlope(vec2 p,float rate){
  vec2 id=floor(p);
  float seed=h(id+19.48);
  float phase=fract(waterTime*rate*(.67+.48*seed)+h(id)*4.6);
  vec2 delta=fract(p)-.322-.356*vec2(h(id+7.),h(id-6.));
  float r=length(delta);
  float d=r-.291*phase;
  float aa=length(fwidth(p));
  float attenuation=(1.-smoothstep(.016,.086,aa))*(1.-smoothstep(.1,.97,phase));
  float envelope=exp(-abs(d+.012)*28.)*smoothstep(.0,.13,phase);
  float profile=sin(97.*d)*envelope*(.32+.85*seed)*attenuation*(1.-smoothstep(.266,.32,r));
  return delta*(profile/max(.005,r));
 }
 vec3 localReflection(vec3 surfaceN,float rough){
  vec3 look=vWetPos-cameraPosition;
  float distanceToPlane=length(look);
  vec3 ray=look/max(.001,distanceToPlane);
  vec3 shift=reflect(ray,surfaceN)-reflect(ray,vec3(.0,1.,.0));
  // Planes are rotated by -pi/2 about x. Transform the ray delta back to
  // plane-local space before projection by the mirror camera.
  float path=distanceToPlane*clamp(11./(11.+distanceToPlane),.16,.68);
  vec4 q=vPlaneRef+planeProject*vec4(shift.x,-shift.z,shift.y,0.)*path;
  vec2 uv0=vPlaneRef.xy/vPlaneRef.w;
  vec2 uv=uv0+clamp(q.xy/max(.001,q.w)-uv0,vec2(-.068),vec2(.068));
  float lod=clamp(rough*rough*13.6,.0,6.4);
  return textureLod(planeMirror,clamp(uv,vec2(.001),vec2(.999)),lod).rgb;
 }
`
const wetLayer=`
 vec2 wp=vWetPos.xz;
 vec4 aggregate=texture2D(pondField,wp*.238);
 vec4 micro=texture2D(pondField,wp*.049);
 vec2 wave=impactSlope(wp*1.47,.92)+impactSlope(wp.yx*2.64+7.,1.15).yx+
           impactSlope(wp*3.9-9.6,1.29)*.61;
 float exposure=1.;
 float coverage=1.;
 float localOcclusion=1.;
 vec2 slope=vec2(0.);
 #ifdef WET_LAKE
  vec2 drift=vec2(.35,1.13)*waterTime;
  vec2 swell=texture2D(pondField,(wp*vec2(1.74,5.53)+drift)/256.).rg-.5;
  vec2 wake=texture2D(pondField,(wp*vec2(4.7,19.7)-drift+swell*1.8)/256.).ba-.5;
  vec2 chop=texture2D(pondField,(wp*vec2(17.,72.)+drift+wake)/256.).ga-.5;
  slope=(swell*.61+wake*.82+chop)*vec2(.012,.039);
  vec2 offsetUmbrella=wp-vec2(.61,-8.72);
  float radiusU=length(offsetUmbrella);
  slope+=offsetUmbrella/max(.005,radiusU)*sin(radiusU*21.-8.*waterTime)*exp(-radiusU*1.15)*.046;
  slope*=.94+smoothstep(5.8,6.86,waterTime);
  diffuseColor.rgb=vec3(.008,.026,.062);
  roughnessFactor=.05+.051*abs(chop.y);
 #else
  float basin=waterFBM(wp*vec2(.69,.57)+vec2(44.1,31.2));
  float waterTable=basin+.079*(micro.b-.5)+.07*(aggregate.g-.5)+.043*rainLevel;
  #ifdef WET_CROSSING
   // A shallow depression in front of the crosswalk holds the two figures.
   vec2 depression=(wp-vec2(-.35,2.32))*vec2(.35,.79);
   waterTable+=.027+.258*exp(-dot(depression,depression));
  #endif
  coverage=smoothstep(.367,.554,waterTable);
  #ifdef WET_CROSSING
   // The shop overhang displaces the rain line. Trapped water just outside
   // the lip is darker than the gritty stone beneath the canopy.
   float shopZone=step(1.5,forecourt);
   float pavingMask=step(.5,forecourt)*mix(smoothstep(-10.40,-10.33,wp.y),
      smoothstep(-1.94,-1.90,wp.y)*(1.-smoothstep(1.74,1.81,wp.y)),shopZone);
   float dry=shopZone*(1.-smoothstep(-.46,.13,wp.y+.079*(micro.r-.5)));
   exposure*=1.-dry;
   coverage*=1.-dry*.93;
   vec2 courses=(wp+vec2(.07,1.02))/mix(vec2(.71,.36),vec2(.48,.48),shopZone);
   courses.x+=mix(.5,0.,shopZone)*mod(floor(courses.y),2.);
   vec2 joint=fract(courses)-.5;
   vec2 band=.5-abs(joint);
   vec2 feather=clamp(fwidth(wp)*vec2(1.6,2.3),vec2(.001),vec2(.25));
   vec2 grooves=1.-smoothstep(vec2(.005)-feather,vec2(.005)+feather,band);
   float seam=max(grooves.x,grooves.y)*pavingMask;
   float slab=h(floor(courses)+44.);
   coverage*=1.-pavingMask*(.13+.38*seam+.16*slab)*(1.-exp(-dot(depression,depression)));
  #endif
  roughnessFactor=mix(.70,.182,coverage);
  vec2 textureSlope=(micro.rg-.5)*.42+(aggregate.ba-.5)*.87;
  slope=textureSlope*mix(.095,.007,coverage);
  #ifdef WET_CROSSING
   float standingWater=exp(-dot(depression,depression));
   slope*=1.-.47*standingWater;
   exposure*=1.-.27*standingWater;
  #endif
  diffuseColor.rgb=vec3(.042,.051,.087)*(.58+.55*aggregate.r+.23*micro.a);
  #ifdef WET_CROSSING
   float coating=pavingMask*(1.-standingWater);
   vec3 granite=mix(vec3(.055,.065,.099),vec3(.114,.111,.138),slab);
   diffuseColor.rgb=mix(diffuseColor.rgb,granite*(.83+.34*aggregate.r)*(1.-.63*seam),coating);
   slope+=sign(joint)*grooves*.037*coating*(1.-coverage);
  #endif
  #ifdef WET_PLATFORM
   exposure=1.-.92*smoothstep(2.08,4.21,wp.x);
   vec2 tile=(wp-vec2(1.75,.0))/vec2(.595,.603);
   vec2 d=fract(tile+.5)-.5;
   vec2 aa=min(vec2(.27),.58*fwidth(tile));
   vec2 joint=vec2(1.)-smoothstep(vec2(.003)-aa,vec2(.011)+aa,abs(d));
   float grout=max(joint.x,joint.y);
   float white=marking(wp.x-1.898,.056);
   float curb=1.-smoothstep(2.033,2.05,wp.x);
   float paving=marking(wp.x-2.564,.191);
   vec3 stone=vec3(.099,.115,.158)*(.805+.22*h(floor(tile))+.12*micro.r);
   stone+=vec3(.054,.061,.087)*curb;
   stone=mix(stone,vec3(.72,.71,.65),white);
   // Truncated domes 5 mm high on 63 mm centers. The radial derivative of
   // the bevel supplies real view-space normals for both GGX and reflection.
   vec2 grid=(wp-vec2(2.375,.0))/.063;
   vec2 bead=fract(grid)-.5;
   float r=length(bead);
   float fade=1.-smoothstep(.14,.78,length(fwidth(grid)));
   float crown=(1.-smoothstep(.161,.288,r))*paving*fade;
   float edge=smoothstep(.127,.211,r)*(1.-smoothstep(.211,.293,r));
   vec2 beadNormal=bead/max(.001,r)*edge*fade*paving;
   float groove=marking((fract(wp.y/.378+.5)-.5)*.378,.004);
   float rib=marking(wp.x-2.366,.008)+marking(wp.x-2.762,.008);
   float footAO=1.-.28*fade*smoothstep(.222,.275,r)*(1.-smoothstep(.284,.377,r));
   vec3 amber=vec3(.80,.389,.037)*(.76+.28*crown+.15*micro.g)*footAO;
   stone=mix(stone,amber,paving);
   float join=mix(grout,groove,paving)+rib;
   localOcclusion=1.-min(.73,.59*join);
   stone*=localOcclusion;
   diffuseColor.rgb=stone*(.89+.17*aggregate.r);
   slope+=-.097*sign(d)*joint*(1.-paving)*(1.-.77*coverage);
   slope+=beadNormal*.84;
   roughnessFactor=mix(roughnessFactor,.264+.21*(1.-coverage),paving);
   roughnessFactor=mix(roughnessFactor,.65,min(1.,join));
   coverage*=1.-paving*.79;
  #else
   float stripe=marking(abs(wp.x)-11.53,.06)*smoothstep(.49,.51,fract(wp.y*.18));
   diffuseColor.rgb+=vec3(.41,.39,.37)*stripe;
  #endif
  diffuseColor.rgb*=1.-.69*coverage;
 #endif
 slope+=wave*coverage*exposure*(.017+.023*max(.0,rainLevel));
 vec3 waterNormal=normalize(vec3(slope.x,1.,slope.y));
`
const mirrorBounce=`
 // Supply the local incident radiance before the split-sum environment BRDF.
 // The PMREM still lights the diffuse lobe and the unresolved rough material.
 float reflectionRoughness=material.roughness;
 #ifdef USE_CLEARCOAT
  reflectionRoughness=mix(material.roughness,material.clearcoatRoughness,material.clearcoat);
 #endif
 vec3 planarSample=localReflection(waterNormal,reflectionRoughness);
 float facing=max(.0,dot(geometryNormal,geometryViewDir));
 float edgeWeight=mix(.09,.89,coverage)*localOcclusion;
 float captureScale=mix(1.22,9.45,smoothstep(.06,.83,facing));
 #ifdef WET_LAKE
  captureScale*=1.18;
 #endif
 #ifdef WET_CROSSING
  // Preserve dim silhouettes alongside HDR shop lights in a single puddle.
  float reflectedY=dot(planarSample,vec3(.2126,.7152,.0722));
  captureScale*=1.10+.62*exp(-9.*reflectedY);
  edgeWeight=mix(.105,.965,coverage);
 #endif
 vec3 incident=planarSample*captureScale;
 #ifdef USE_CLEARCOAT
  // Share the one HDR capture between the wet aggregate and its water film.
  // The physical shader applies its own Fresnel term to each specular lobe.
  float peak=max(incident.r,max(incident.g,incident.b));
  incident*=1./(1.+.019*max(0.,peak-7.));
  float grazing=pow(1.-saturate(facing),5.);
  clearcoatRadiance=mix(clearcoatRadiance,incident*mix(.88,1.,grazing),edgeWeight);
  incident*=1.-.86*material.clearcoat;
 #endif
 radiance=mix(radiance,incident,edgeWeight);
`
export function wetReflector(geometry,kind,n,clock,rain,w,h){
 const surface=new Reflector(geometry,{textureWidth:w,textureHeight:h,multisample:0,clipBias:.00016})
 const target=surface.getRenderTarget()
 target.texture.generateMipmaps=true
 target.texture.minFilter=T.LinearMipmapLinearFilter
 // Keep the addon's own matrix, texture and onBeforeRender callback intact:
 // the crossing wraps that callback to draw a second person only in the mirror.
 const proxy=surface.material.uniforms
 const mat=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.7,metalness:0,ior:kind==='lake'?1.333:1.49,
  clearcoat:kind==='lake'?0:1,clearcoatRoughness:.091})
 mat.name='Rain · '+kind
 mat.defines['WET_'+kind.toUpperCase()]=1
 const uniforms={
  pondField:{value:n},waterTime:clock,rainLevel:rain,forecourt:{value:0},
  planeMirror:proxy.tDiffuse,planeProject:proxy.textureMatrix
 }
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader=`
   varying vec4 vPlaneRef;varying vec3 vWetPos;uniform mat4 planeProject;
  `+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vPlaneRef=planeProject*vec4(transformed,1.);
   vWetPos=(modelMatrix*vec4(transformed,1.)).xyz;`)
  shader.fragmentShader=wetPars+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+wetLayer)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize(mat3(viewMatrix)*waterNormal);')
   .replace('#include <clearcoat_normal_fragment_maps>',`
    #include <clearcoat_normal_fragment_maps>
    #ifdef USE_CLEARCOAT
     clearcoatNormal=normal;
    #endif`)
   .replace('#include <lights_physical_fragment>',`
    #include <lights_physical_fragment>
    #ifdef USE_CLEARCOAT
     float film=smoothstep(.12,.94,coverage)*localOcclusion;
     material.clearcoat*=film;
     material.clearcoatRoughness=mix(.33,material.clearcoatRoughness,film);
    #endif`)
   .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n'+mirrorBounce)
 }
 mat.customProgramCacheKey=()=>'rain-surface-'+kind
 surface.userData.forecourt=uniforms.forecourt
 surface.material=mat
 surface.receiveShadow=true
 const destroy=surface.dispose
 surface.dispose=()=>{mat.dispose();destroy()}
 surface.rotation.x=-Math.PI*.5
 return surface
}
export function memoryWeather(scene,kind){
 const random=weatherRandom(kind),n=noiseMap(random),clock={value:0},rain={value:0}
 const dome=sky(scene,n,clock),drops=rainField(scene,clock,rain,random)
 drops.material.uniforms.station.value=0
 if(kind==='room')drops.material.uniforms.indoor.value=1
 let ground=null
 if(kind==='streets'){
   ground=wetReflector(new T.PlaneGeometry(155,244),'crossing',n,clock,rain,2048,1152)
   const render=ground.onBeforeRender
   ground.onBeforeRender=(...args)=>{
    const visible=drops.visible;drops.visible=false
    try{render(...args)}finally{drops.visible=visible}
   }
   scene.add(ground)
 }
 return {sky:dome,rain:drops,ground,tick(t,energy,speed=0){clock.value=t;rain.value=energy;drops.material.uniforms.speed.value=speed}}
}
function rainField(scene,clock,rain,rand){
 // One instanced draw, three overlapping spatial shells, each advected by
 // its own integrated wind. Gusts do not teleport drops when the beat changes.
 const count=37500,geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 geo.setIndex([0,1,2,0,2,3])
 const seeds=new Float32Array(count*4)
 for(let i=0;i<seeds.length;i++)seeds[i]=rand()
 geo.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4))
 geo.instanceCount=count
 const mat=new T.ShaderMaterial({
  uniforms:{t:clock,energy:rain,speed:{value:0},inCar:{value:0},station:{value:1},indoor:{value:0},shop:{value:0}},
  transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute vec4 seed;
   uniform float t,energy,speed,inCar,station,indoor,shop;
   varying vec2 v;
   varying float a;
   varying vec3 tint;
   varying float softness;
   void main(){
    float k=seed.w;
    float nearField=1.-step(1480.,float(gl_InstanceID));
    float distant=step(18400.,float(gl_InstanceID));
    float mid=1.-nearField-distant;
    float size=12.*nearField+37.*mid+86.*distant;
    vec3 extent=vec3(size,.78*size,size);
    float terminal=(6.2+3.88*k)*(1.+.085*nearField-.14*distant);
    float speedX=(1.18*nearField+1.59*mid+2.22*distant)*(.87+.26*seed.z);
    float speedZ=.54*nearField-.29*mid-1.27*distant;
    float freq=.86*nearField+.58*mid+.41*distant;
    float phase=t*freq+seed.y*.61+2.46*distant+.88*mid;
    vec3 drift=vec3(speedX*t-.55*cos(phase)/freq,-terminal*t,speedZ*t+.21*sin(phase)/freq);
    vec3 pos=mod(seed.xyz*extent+drift-cameraPosition+.5*extent,extent)-.5*extent;
    vec3 world=cameraPosition+pos;
    vec3 mv=mat3(viewMatrix)*pos;
    float z=-mv.z;
    float dist=length(pos);
    float outer=1.-smoothstep(.367*size,.5*size,dist);
    float inner=smoothstep(.68*nearField+2.9*mid+11.5*distant,1.8*nearField+6.4*mid+18.5*distant,dist);
    // Vertical extent is shorter than horizontal. Hide the wrap on the
    // upper/lower faces too, including when looking directly up or down.
    outer*=1.-smoothstep(.402,.499,abs(pos.y)/extent.y);
    float density=.455+.545*energy;
    float activeDrop=smoothstep(-.077,.077,density-fract(k*25.43))*smoothstep(-.03,.08,density);
    a=outer*inner*activeDrop*(.18+.82*k*k)*(.40+.18*max(0.,energy));
    a*=.60*nearField+mid+.61*distant;
    if(station>.5&&world.z>=-72.&&world.z<=10.&&world.x>1.64&&world.x<10.36&&world.y<4.55){
     a*=mix(.89,.045,smoothstep(1.65,3.48,world.x));
    }
    if(indoor>.5)a*=1.-smoothstep(-2.21,-2.,world.z);
    if(shop>.5&&abs(world.x)<8.&&world.y<3.15&&world.z> -9.)a*=smoothstep(-.13,.13,world.z);
    if(inCar>.5)a*=smoothstep(1.57,1.88,abs(world.x));
    if(a<.002||z<.5){gl_Position=vec4(5.,5.,5.,1.);return;}
    // Integrate one short exposure in camera space. Project its endpoints
    // independently, including depth travel along a moving train window.
    vec3 motion=mat3(viewMatrix)*vec3(speedX+.55*sin(phase),-terminal,speedZ+.21*cos(phase)+speed*.86);
    vec2 tangent=motion.xy+motion.z*mv.xy/z;
    vec2 d=normalize(tangent+vec2(.0002));
    float shutter=(.014+.012*k)*(.76*nearField+mid+1.11*distant);
    float halfTime=min(.5*shutter,.092*z/max(.001,length(tangent)));
    mv+=motion*(position.y*halfTime);
    float pixelCone=-mv.z/max(.6,projectionMatrix[1][1]);
    softness=1.-smoothstep(1.6,5.9,dist);
    float halfWidth=.00185+(.00215+.00120*k-.00039*distant)*pixelCone+.0041*softness;
    mv.xy+=vec2(d.y,-d.x)*position.x*halfWidth;
    v=position.xy;
    float glint=.5+.5*sin(dot(world,vec3(.575,.153,.304)));
    tint=mix(vec3(.36,.56,.91),vec3(.91,.79,.66),(.13+.31*glint)*seed.x*seed.x);
    gl_Position=projectionMatrix*vec4(mv,1.);
   }`,
  fragmentShader:`
   varying vec2 v;varying float a,softness;varying vec3 tint;
   void main(){
    // Longitudinal shutter fade, a fine core and a soft defocused halo.
    float x2=v.x*v.x;
    float profile=mix(exp(-7.3*x2),exp(-3.14*x2),.20+.63*softness);
    float exposure=smoothstep(-1.,-.15,v.y)*(1.-smoothstep(.30,1.,v.y));
    float shape=profile*exposure*(.95+.22*v.y);
    gl_FragColor=vec4(tint,shape*a);
   }`
 })
 const obj=new T.Mesh(geo,mat);obj.frustumCulled=false;obj.renderOrder=50;scene.add(obj)
 return obj
}
function addGlares(models){
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d'),a=g.createRadialGradient(64,64,0,64,64,64)
 for(const [p,v] of [[0,1],[.054,.72],[.15,.39],[.33,.14],[.59,.037],[1,0]])a.addColorStop(p,'rgba(255,255,255,'+v+')')
 g.fillStyle=a;g.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(c)
 for(const name of ['station','train']){
   const train=name==='train'
   for(const [x,y,z,color] of models.lights[name]){
    let s=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,opacity:train?.94:y===2.99?.035:.29,depthWrite:false,color}))
    s.scale.set(train?2:y===2.99?4:2.6,train?1.65:y>3?1:2.6,1)
    s.position.set(x,y-.024,z+.07);models[name].add(s)
    if(train){
     s=s.clone();s.scale.set(2.68,.062,1);s.material=s.material.clone();s.material.opacity=.58;models[name].add(s)
     starGlare(models[name],x,y,z+.038,0xff7657,2.31,.79)
    }else if(y===3.62 && x<4){
     starGlare(models[name],x,y-.047,z+.084,0xffdba7,1.64,.49)
    }
   }
 }
}
export function weather(scene,models){
 const random=weatherRandom(),n=noiseMap(random),clock={value:0},rain={value:0},dome=sky(scene,n,clock),drops=rainField(scene,clock,rain,random)
 addGlares(models)
 const plat=wetReflector(new T.PlaneGeometry(8.25,84),'platform',n,clock,rain,960,540)
 const road=wetReflector(new T.PlaneGeometry(155,244),'road',n,clock,rain,768,432)
 plat.position.set(5.875,models.station.position.y,-30);road.position.set(0,-8,0)
 const slab=new T.Mesh(new T.BoxGeometry(8.25,.93,84),new T.MeshBasicMaterial({color:0x212d4d}))
 slab.position.set(5.875,-.475,-30);models.station.add(slab)
 for(const obj of [road,plat]){
   scene.add(obj)
   const render=obj.onBeforeRender
   obj.onBeforeRender=(...args)=>{
     const other=obj===road?plat:road,save=other.visible
     const visible=drops.visible
     other.visible=false;drops.visible=false
     try{render(...args)}finally{drops.visible=visible;other.visible=save}
   }
 }
 return {dome,road,plat,drops,update(t,e,trainZ,station,cabin,speed,cam){
  rain.value=e;clock.value=t
  const u=drops.material.uniforms;u.inCar.value=+cabin;u.speed.value=speed;u.station.value=+station
  plat.visible=station;road.position.z=cam.position.z
  road.visible=!cabin&&(!station||cam.position.y>2.25||cam.position.x<1.6||cam.position.x>6||cam.position.z<-71||cam.position.z>10)
 }}
}
