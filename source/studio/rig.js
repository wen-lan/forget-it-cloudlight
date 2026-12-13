import * as T from 'three'

function perlin(x,seed){
 const gradient=n=>{
   let m=Math.imul(n^seed,0x6d2b79f5)
   m=Math.imul(m^(m>>>16),0x45d9f3b)
   return ((m^(m>>>16))>>>0)/2147483648-1
 }
 const i=Math.floor(x),u=x-i
 const f=u*u*u*(u*(u*6-15)+10)
 return T.MathUtils.lerp(gradient(i)*u,gradient(i+1)*(u-1),f)*2.1
}

export function cameraRig(){
 // Keep a different damped pose for each overlapping shot. Work in the
 // train's reference frame so the rails don't accelerate when cutting in.
 const poses=new Map()
 return function stabilize(camera,s,time,playhead){
   const id=(s.manual?'manual/':'auto/')+s.shot
   const z=s.cabin||s.shot==='chase'||s.shot==='high'?s.trainZ:0
   const local=camera.position.clone();local.z-=z
   let p=poses.get(id)
   const dt=p?time-p.time:0
   if(!p||dt<0||dt>.2||Math.abs(playhead-p.t)>.25||local.distanceToSquared(p.v)>9){
     p={v:local.clone(),q:camera.quaternion.clone(),f:camera.fov}
     poses.set(id,p)
   }else{
     const alpha=1-Math.exp(-(s.shot==='free'?23:s.section==='lake'?22:12)*dt)
     p.v.lerp(local,alpha)
     p.q.slerp(camera.quaternion,alpha)
     p.f=T.MathUtils.lerp(p.f,camera.fov,alpha)
   }
   p.time=time;p.t=playhead
   camera.position.copy(p.v);camera.position.z+=z
   camera.quaternion.copy(p.q);camera.fov=p.f
   const force=s.shot==='streets-5'?0:(s.cabin?.8:s.shot==='free'?.34:1)*(.82+.48*s.intensity+.26*s.beat)
   const noise=(n,r)=>perlin(time*r,n)+.143*perlin(time*r*4.6,n+97)
   camera.rotateY(noise(37,.84)*.0033*force)
   camera.rotateX((noise(13,1.05)*.0028+.00076*Math.sin(time*1.74))*force)
   camera.rotateZ(noise(83,.52)*.0038*force)
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
}
