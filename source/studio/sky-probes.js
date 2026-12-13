import * as T from 'three'

// Prefilter the actual animated dome, without train, rain, city or camera effects.
// The probe is in world axes. Train travel is -Z, the sunset is at azimuth .36.
export const glassSky=`
 #ifdef REFLECT_CITY
   uniform sampler2D skyAtlas;
   #include <cube_uv_reflection_fragment>
 #endif
 vec3 cityReflection(vec3 world){
   #ifdef REFLECT_CITY
     vec3 n=cross(dFdx(world),dFdy(world));
     n*=inversesqrt(max(dot(n,n),1.e-18));
     vec3 direction=normalize(world-cameraPosition);
     vec3 horizon=textureCubeUV(skyAtlas,reflect(direction,n),.215).rgb;
     float edge=pow(clamp(1.-abs(dot(n,direction)),0.,1.),3.);
     return horizon*(.074+.28*edge)/(1.+1.4*horizon);
   #else
     return vec3(0.);
   #endif
 }`
function bindWindows(scene){
 const atlas=scene.environment
 const {width,height}=atlas.image
 scene.traverse(o=>{
   const mat=o.material
   if(!mat?.uniforms?.skyAtlas)return
   mat.uniforms.skyAtlas.value=atlas
   Object.assign(mat.defines,{REFLECT_CITY:1,ENVMAP_TYPE_CUBE_UV:1,
     CUBEUV_MAX_MIP:Math.log2(height/4).toFixed(1),CUBEUV_TEXEL_WIDTH:1/width,CUBEUV_TEXEL_HEIGHT:1/height})
 })
}
export function skyProbes(renderer,nightBounce){
 const cache=new Map()
 function capture(key,dome,at,night){
   if(cache.has(key))return cache.get(key)
   const probe=new T.Scene(),sky=dome.clone()
   sky.visible=true;sky.renderOrder=0
   probe.add(sky)
   if(night)probe.add(nightBounce)
   const time=sky.material.uniforms.t,restore=time.value
   const pmrem=new T.PMREMGenerator(renderer)
   try{
     time.value=at
     const target=pmrem.fromScene(probe,.012,.1,180)
     target.texture.name='Kichijoji / '+key
     cache.set(key,target)
     return target
   }finally{
     time.value=restore
     pmrem.dispose()
   }
 }
 function blend(scene,a,b){
   // Each roughness mip occupies the same tile in both linear HDR probes.
   // Interpolating them costs one small draw, without per-frame cubemap capture.
   const tex=new T.WebGLRenderTarget(a.width,a.height,{type:T.HalfFloatType,depthBuffer:false})
   tex.texture.mapping=T.CubeUVReflectionMapping
   tex.texture.name='Sunset / moving banks'
   const light=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,2)
   const mix={value:-1}
   const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
     uniforms:{low:{value:a.texture},high:{value:b.texture},phase:mix},
     depthTest:false,depthWrite:false,toneMapped:false,
     vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
     fragmentShader:'varying vec2 st;uniform sampler2D low,high;uniform float phase;void main(){gl_FragColor=mix(texture2D(low,st),texture2D(high,st),phase);}'
   }))
   quad.frustumCulled=false;light.add(quad)
   scene.environment=tex.texture
   bindWindows(scene)
   return t=>{
     const phase=T.MathUtils.smoothstep(t,97.71,125.57)
     if(Math.abs(mix.value-phase)<.002)return
     mix.value=phase
     const old=renderer.getRenderTarget()
     try{renderer.setRenderTarget(tex);renderer.render(light,camera)}
     finally{renderer.setRenderTarget(old)}
   }
 }
 return (scene,role,dome)=>{
   if(!renderer.extensions.has('EXT_color_buffer_float')||!dome)return
   if(role==='air'){
     return blend(scene,capture('amber',dome,98.1,false),capture('violet',dome,124.9,false))
   }
   const night=role!=='hill'&&role!=='room'
   scene.environment=capture(night?'rain':role,dome,night?12:role==='room'?140:146,night).texture
   if(!night)bindWindows(scene)
 }
}
