import * as T from 'three'
import {installPuddleExposure} from './night-trails'
import {makeGirl} from './mem-girl'
import {makeStreets} from './mem-streets'
import {makeLake} from './mem-lake'
import {makeRoom} from './mem-room'
import {makeDusk} from './dusk'
import {memoryWeather} from './weather'
import {streetLamps,enamel} from './cinema'

export function createMemories(models,illuminate){
 const cache=new Map()
 function prepare(role){
   const scene=new T.Scene()
   scene.fog=new T.FogExp2(0x373766,.0175)
   let kit=memoryWeather(scene,role),animate=null,backdrop=null
   if(['streets','lake','hill'].includes(role)){
     const m=makeGirl(role)
     kit={...kit,...m}
     scene.add(m.girl)
     if(role==='lake'){
       // Keep the bridge canopy attached to the hand. The submerged prop only
       // shares the geometry and material, never the wrist transform.
       const drift=m.umbrella.clone()
       drift.position.set(0,0,0);drift.quaternion.identity();drift.scale.setScalar(1)
       drift.visible=false
       scene.add(drift);kit.umbrella=drift
     }
     animate=m.animate
   }
   let director
   if(role==='streets'){
     director=makeStreets(scene,kit)
     kit.puddleTime=installPuddleExposure(kit.ground,kit.girl)
     streetLamps(scene)
     const atlas=new Map()
     scene.traverse(o=>{
       const m=o.material
       if(!m?.isMeshBasicMaterial||m.transparent||m.map?.image?.width!==4096||!m.vertexColors)return
       if(!atlas.has(m))atlas.set(m,enamel(m.map,'facade'))
       o.material=atlas.get(m)
     })
   }
   if(role==='lake')director=makeLake(scene,kit)
   if(role==='room'){
     backdrop=makeDusk(scene,kit,role)
     director=makeRoom(scene,kit)
   }
   if(role==='air'||role==='hill')director=makeDusk(scene,kit,role,models.train)
   const light=illuminate(scene,role,kit.horizon||kit.sky)
   // Layer 0 is the full view. Layer 7 is the heroine alone. Layer 8
   // is the clean background, with the glass umbrella and its metal ribs.
   if(kit.girl)scene.traverse(o=>{if(!o.layers.isEnabled(7))o.layers.enable(8)})
   cache.set(role,{scene,kit,director,animate,backdrop,light})
 }
 function visit(camera,s,clock){
   const key=s.section
   if(!cache.has(key))prepare(key)
   const {scene,kit,director,animate,backdrop,light}=cache.get(key)
   s.scene=scene
   if(kit.puddleTime)kit.puddleTime.value=clock
   if(key==='streets'){
     const id=Number(s.shot.split('-')[1])
     kit.ground.userData.forecourt.value=id<=3?1:id<=6?2:0
   }
   const t=s.t
   light?.(t)
   const wind=key==='hill'?.93:key==='lake'?.61:s.rain
   kit.tick(key==='hill'?143.134+3*(1-Math.exp(-.4*(t-143.134))):clock,s.rain,key==='air'?13:0)
   if(key==='hill')kit.rain.material.uniforms.energy.value=-.88*T.MathUtils.smoothstep(t,143.2,148.)
   if(key==='air')kit.rain.material.uniforms.energy.value=-.47+.18*s.beat
   backdrop?.(s.cityTime??t)
   camera.up.set(0,1,0)
   camera.fov=49
   director(t,camera,s)
   if(key==='air'){
     // View through the same real carriage and cut glass used in the night shots.
     const inside=s.shot==='air-window'
     kit.airCar.visible=!inside
     kit.rain.material.uniforms.inCar.value=+inside
     if(inside){
       const k=T.MathUtils.smootherstep(t,108.05,111.85)
       const sway=.012*Math.sin(2.72*t)+.006*s.beat
       camera.position.set(.024+.24*k,1.52+.036*k+sway,.78-.39*k)
       camera.lookAt(1.425,1.357-.087*k+sway*.46,-.153-.027*k)
       camera.rotateZ(.006*Math.sin(2.08*t)+.004*s.beat)
       camera.fov=52-4*k+(camera.aspect<1?13:0)
       s.focus=1.68-.17*k;s.aperture=.73;s.cabin=true
       models.station.visible=false;models.train.visible=false
       models.interior.visible=true
       models.interior.position.z=-16.2*t
       models.update(clock,s.rain)
       models.interior.position.z=0
     }
   }
   animate?.(clock,wind,t)
   s.portrait=kit.girl?.visible?kit.girl:null
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld()
 }
 // Compile the next sets offscreen. Keep that camera out of the live orbit.
 visit.prime=(renderer,view,section,t,shot=section)=>{
   if(cache.has(section))return
   const sample={section,t,shot,rain:.65,beat:.17,intensity:.84}
   const camera=view.clone()
   visit(camera,sample,t)
   const target=new T.WebGLRenderTarget(80,45,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
   const previous=renderer.getRenderTarget()
   try{
     renderer.setRenderTarget(target)
     renderer.render(sample.scene,camera)
   }finally{
     renderer.setRenderTarget(previous)
     target.dispose()
   }
 }
 return visit
}
