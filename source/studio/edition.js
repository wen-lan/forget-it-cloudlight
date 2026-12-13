import * as T from 'three'
import {makeCity} from './city'
import {makeModels} from './models'
import {weather} from './weather'
import {film} from './film'
import {createPlayer,toast} from './player'
import {createMemories} from './memories'
import {nightLighting} from './cinema'
import {cameraRig} from './rig'
const canvas=document.getElementById('stage'),screenCover=document.getElementById('loading')
const clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp, ss=T.MathUtils.smoothstep
const sin=Math.sin,cos=Math.cos
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const read=createPlayer()
function direct(camera){
 let mode=-1,wander=false,pointer=new T.Vector2(),target=new T.Vector2(),lastX,lastY,pinchD=0
 const touches=new Map(),keys=new Set(),v=vec(0,0,0)
 let yaw=0,pitch=0,walk=0,travel=0,prevT=-1
 const pilot=new T.Vector3()
 addEventListener('keydown',e=>keys.add(e.code));addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>{keys.clear();wander=false;touches.clear()})
 canvas.onpointerdown=e=>{
   if(mode!==4)return
   canvas.setPointerCapture(e.pointerId)
   touches.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));wander=true;lastX=e.clientX;lastY=e.clientY
 }
 canvas.onpointermove=e=>{
   target.set(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5)
   if(mode!==4||!wander)return
   touches.get(e.pointerId)?.set(e.clientX,e.clientY)
   if(touches.size>1){
     const [a,b]=[...touches.values()],d=a.distanceTo(b)
     if(pinchD)walk+=(d-pinchD)*.025
     pinchD=d
   }else{
     yaw-=(e.clientX-lastX)*.0034;pitch=clamp(pitch-(e.clientY-lastY)*.0034,-1.48,1.48)
   }
   lastX=e.clientX;lastY=e.clientY
 }
 canvas.onpointercancel=canvas.onpointerup=e=>{
   touches.delete(e.pointerId);wander=touches.size>0;pinchD=0
   for(const p of touches.values()){lastX=p.x;lastY=p.y}
 }
 canvas.onwheel=e=>{if(mode===4){e.preventDefault();walk-=clamp(e.deltaY*.018,-4,4)}}
 function fly(dt,enter){
   if(enter){pilot.set(3.35,1.61,5.85);pitch=.001;yaw=.135;walk=0}
   camera.position.copy(pilot)
   camera.rotation.set(pitch,yaw,0,'YXZ')
   let step=dt*(keys.has('ShiftLeft')?16:4.25)
   const jump=walk*(1-Math.exp(-dt*10));walk-=jump
   camera.getWorldDirection(v)
   camera.position.addScaledVector(v,step*(keys.has('KeyW')-keys.has('KeyS'))+jump)
   camera.position.addScaledVector(v.cross(camera.up).normalize(),step*(keys.has('KeyD')-keys.has('KeyA')))
   camera.position.y+=step*(keys.has('KeyE')-keys.has('KeyQ'))
   camera.position.clamp(vec(-64,-7.55,-3000),vec(64,53,3000))
   pilot.copy(camera.position)
 }
 const cuts=[[0,'platform'],[12.621,'window'],[28.26,'chase'],[41,'streets-1',.62],[49.06,'streets-2',.24],[52.715,'streets-3',.24],[56.08,'streets-4',.53],[62.95,'streets-5',.27],[66.45,'streets-6',.24],[69.933,'streets-7',.17],[73.439,'streets-8',.17],[76.767,'streets-9',.17],[80.341,'streets-10',.17],[83.749,'lake',.7],[97.71,'air-rise',.42],[104.68,'air-side',.34],[108.18,'air-window',.31],[111.65,'air-glide',.47],[125.57,'room',.77],[143.134,'hill',.84],[155.22,'chase',.27],[169.03,'close'],[176.0,'high'],[183.04,'ending']]
 return function frame(real,dt,track){
   const change=mode!==track.mode;mode=track.mode
   let t=track.custom?track.t%199.48:track.t
   const envelope=(a,b)=>ss(t,a-1,a+.37)*(1-ss(t,b-1.25,b+1.15))
   let chorus=envelope(28.26,56.09)*.84+envelope(97.8,125.57)*.9+envelope(155.21,183.04)
   const intensity=track.custom?track.bass*.71+track.high*.25:chorus
   const phase=t*2*Math.PI*138/60
   let beat=(track.bass*.8+.2*track.high)*(.29+intensity*.71)
   const rain=.17+.59*intensity+.28*beat+.09*track.high
   let [start,shot,fadeTime]=cuts.findLast(([s])=>t>=s)
   if(mode){shot=['','window','platform','chase','free'][mode];start=0}
   if(!mode&&/^(streets|air|lake|room|hill)/.test(shot)){
     let limit=cuts[cuts.findIndex(v=>v[0]===start)+1][0]
     return {shot,section:shot.split('-')[0],t:Math.min(t,limit-.0001),start,cabin:false,trainZ:0,speed:0,station:false,focus:6,aperture:1.1,intensity,beat,rain,fadeTime}
   }
   const cabin=['close','window','wide'].includes(shot),isPlatform=['platform','sign','depart','free'].includes(shot)
   const age=t-start
   if(mode>0){
     if(change||Math.abs(track.t-prevT)>.45)travel=t
     else if(!track.paused)travel+=Math.max(0,track.t-prevT)
   }else travel=age
   prevT=track.t
   const sway=sin(real*.81)*.028+sin(real*.297)*.037+beat*.053*sin(phase/4)
   let cam,targetAt,station=isPlatform,trainZ=-1.7,speed=0,fov=49,focus=8,aperture=1.2
   pointer.lerp(target,1-Math.exp(-dt*2))
   if(cabin){
     speed=shot==='close'?12.4:8.62
     trainZ=-125-(start*7.3+travel*speed)%2400
     const close=shot==='close'
     // Seated eye height. Follow the handrail down the carriage, then turn
     // towards the city. Manual window mode traverses the same arc slowly.
     const a=mode?.5-.5*cos(real*.159):ss(age,-1.2,16.4)
     if(close){
       const u=ss(age,-1,8)
       cam=vec(-.18+.30*u,1.246+.045*u+sway*.26,trainZ+.06-.20*u)
       targetAt=vec(1.425,1.322+sway*.21,trainZ-.638-.33*u)
       fov=46-3*u;focus=1.56
     }else{
       cam=vec(-.35+.115*a,1.304-.09*a+sway*.28,trainZ+2.114-1.51*a)
       targetAt=vec(.74+.61*a,1.198+.10*a+sway*.18,trainZ-2.37+1.98*a)
       fov=61.5-9*a;focus=3.0-.97*a
     }
     aperture=1.19
   }else if(shot==='chase'||shot==='high'){
     speed=shot==='high'?16.35:13.45
     trainZ=-170-(start*7.28+travel*speed)%2400
     const up=shot==='high'
     const a=mode?sin(real*.2)*.5+.5:ss(age,0,13.8)
     cam=up?vec(-9.4-3.5*a,7.05+4.5*a+sway,trainZ+8.1):vec(-3.78-.92*sin(real*.26),1.29+1.75*a+sway,trainZ+7.15+1.32*cos(real*.32))
     targetAt=up?vec(-1,1.1,trainZ-12):vec(-.84,1.53,trainZ-4)
     fov=up?55:51;focus=10
   }else if(shot==='street'){
     trainZ=-127-age*10
     cam=vec(-10.43+.68*sin(age*.29),-6.83+sway,-113-age*2.57)
     targetAt=vec(-11,-5.91,cam.z-12.4);fov=58;aperture=1.72;focus=11
   }else if(shot==='ending'){
     trainZ=-160-age*5.43
     cam=vec(-3.69,1.86+sway,-152-.5*age);targetAt=vec(-1.5,2.27,-178);fov=46-ss(age,0,17)*3;focus=20
   }else if(shot==='sign'){
     cam=vec(3.37+.55*ss(age,0,13),1.53+sway,4.23-1.24*ss(age,0,12))
     targetAt=vec(4.07,1.92,-6.7);fov=45.5;aperture=1.4
   }else{
     const factor=mode?.3: ss(age,0,13)
     cam=vec(3.45-.28*factor+sway,1.435+sway*.51,5.62-.63*factor)
     targetAt=vec(2.18-.15*factor,1.59,-6.75)
     if(shot==='depart'){trainZ-=age*age*.84;cam.x-=.65;cam.y-=.39;targetAt.x=1.25}
   }
   if(innerWidth/innerHeight<1.18){
     const d=ss(innerWidth/innerHeight,.48,1.18)
     fov+=(1-d)*(cabin?(shot==='close'?9:3):17)
     if(cabin)targetAt.z-=.04*(1-d)
     if(isPlatform&&shot!=='free'){
       if(shot==='sign'){
         cam.z+=2.4*(1-d);targetAt.x=mix(5.34,targetAt.x,d)
       }else{
         fov+=7*(1-d)
         cam.z+=4.16*(1-d)
         cam.x=mix(3.24+sway,cam.x,d)
         targetAt.x=mix(3.21,targetAt.x,d)
         trainZ-=3.65*(1-d)
       }
     }else if(shot==='chase'){
       cam.z+=2.65*(1-d)
       targetAt.x=mix(.42,targetAt.x,d)
     }else if(shot==='high'){
       cam.z+=6*(1-d)
       targetAt.z+=4.2*(1-d)
       targetAt.x+=3.05*(1-d)
     }
   }
   camera.fov=fov;camera.updateProjectionMatrix()
   if(shot==='free')fly(dt,change)
   else{
     camera.position.copy(cam);camera.lookAt(targetAt)
     camera.rotateY(-pointer.x*.04+.0023*sin(real*.53)+beat*.006*sin(phase*.25))
     camera.rotateX(-pointer.y*.03+.0015*cos(real*.38)+beat*.0028*cos(phase*.5))
     camera.rotateZ(.0026*sin(real*.47)+intensity*(.004+beat*.007)*sin(phase*.25))
   }
   camera.updateMatrixWorld()
   const impact=[28.26,97.71,155.22].includes(start)
   return {shot,cabin,trainZ,speed,station,focus,aperture,intensity,beat,rain,manual:mode>0,impact}
 }
}
async function main(){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false})
 const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
 const adapter=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):''
 const slow=/swiftshader|llvmpipe|software/i.test(adapter)
 const integrated=/radeon\(tm\) graphics|intel|mali|adreno/i.test(adapter)
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.08
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.053,292)
 scene.fog=new T.FogExp2(0x273858,.0165)
 const illuminate=nightLighting(renderer)
 await Promise.all(['art','groveArt','flowerArt','snowArt'].map(id=>document.getElementById(id).decode()))
 const models=makeModels(scene),urban=makeCity(scene),sky=weather(scene,models)
 illuminate(scene,'rain',sky.dome)
 const effect=film(renderer,scene,camera,models,urban,sky,slow,integrated)
 const frame=direct(camera)
 const memories=createMemories(models,illuminate)
 const stabilize=cameraRig()
 let pixels=slow?550000:integrated?1480000:3100000
 function resize(){
   const ratio=Math.min(devicePixelRatio,1.6,Math.sqrt(pixels/(innerWidth*innerHeight)))
   const w=Math.max(2,Math.round(innerWidth*ratio)),h=Math.max(2,Math.round(innerHeight*ratio))
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
   effect.resize(w,h)
   sky.plat.getRenderTarget().setSize(Math.round(w*.65),Math.round(h*.65))
   sky.road.getRenderTarget().setSize(Math.round(w*.46),Math.round(h*.46))
 }
 resize();addEventListener('resize',resize)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();toast('正在恢复图形环境…')})
 canvas.addEventListener('webglcontextrestored',()=>location.reload())
 let start=performance.now(),last=start,first=true,frames=0,since=start
 function render(now){
   const dt=clamp((now-last)*.001,.0001,.15),time=(now-start)*.001;last=now
   const track=read(dt),shot=frame(time,dt,track)
   const {cabin,station,trainZ,speed,rain}=shot
   if(shot.section){
     memories(camera,shot,time)
   }else{
   models.interior.visible=cabin;models.interior.position.z=trainZ;models.train.visible=!cabin;models.train.position.z=trainZ;models.station.visible=station
   models.update(time,rain)
   urban.update(time,camera.position.z,rain)
   sky.update(time,rain,trainZ,station,cabin,speed,camera)
   }
   stabilize(camera,shot,time,track.t)
   effect.render(time,shot)
   if(first){
     first=false
     requestAnimationFrame(()=>requestAnimationFrame(async ()=>{
       if(!slow&&!integrated){
         // Keep atlas upload and shader compilation out of the first verse.
         for(const cue of [['streets',42,'streets-1'],['lake',85],['air',99,'air-rise'],['room',127],['hill',146]]){
           await new Promise(resolve=>requestAnimationFrame(resolve))
           memories.prime(renderer,camera,...cue)
           if(cue[0]==='air')effect.prepareCloud(true)
         }
       }
       frames=0;since=performance.now()
       screenCover.style.opacity=0
       setTimeout(()=>screenCover.hidden=true,720)
     }))
   }
   if(!document.hidden&&++frames===(integrated?28:75)){
    const fps=1000*frames/(now-since)
    const floor=integrated?540000:800000
    if(fps<32&&!slow&&pixels>floor){
      pixels=Math.max(floor,Math.min(pixels,canvas.width*canvas.height)*(integrated&&fps<20?.64:.8))
      resize()
    }
    frames=0;since=now
   }
   requestAnimationFrame(render)
 }
 requestAnimationFrame(render)
}
main().catch(err=>{
 console.error(err)
 screenCover.innerHTML='<div>无法启动三维画面，请在已启用硬件加速的 Chrome 或 Edge 中打开。</div>'
})
