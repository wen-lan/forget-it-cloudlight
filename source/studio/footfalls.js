import {MathUtils} from 'three'

const {smoothstep:ss,clamp}=MathUtils
const {sin,cos,PI}=Math
// Planted feet stay fixed in world space for the entire stance interval.
// Distance, lift, pressure and the delayed response are functions of the song
// clock, so a seek does not need to run a cloth solver from the first frame.
export function advance(t,gait,feet){
  const puddle=t>=52.715
  const first=puddle?52.91:42.18
  const count=puddle?3:7
  const seconds=puddle?.86:.823
  const step=puddle?.227:.253
  const f=(t-first)/seconds
  const life=x=>ss(x,0,.65)*(1-ss(x,count-.62,count))
  const weight=x=>life(x)*sin(PI*x)
  const load=weight(f)
  const d=puddle?0:(count-1)*step
  const distance=[0,0]
  for(let i=0;i<2;i++){
    let lift=0,roll=0
    for(let k=i;k<count;k+=2){
      const u=clamp((f-k-.058)/.884,0,1)
      const swing=sin(PI*u)**2
      const fraction=ss(u,0,1)
      const firstOrLast=k===0||k===count-1
      distance[i]+=fraction*step*(firstOrLast?1:2)
      lift+=swing*(firstOrLast?.041:.054)
      roll-=swing*(.065+.186*cos(PI*u))
    }
    feet[i].lift=lift;feet[i].roll=roll
  }
  // A gentle ease-in and ease-out at the two ends of the walk.
  const path=(f<=1?.5*f*f:f>=count-1?count-1-.5*(count-f)**2:f-.5)
  const center=f<=0?0:f>=count?(count-1)*step:path*step
  const separation=distance[0]-distance[1]
  for(let i=0;i<2;i++)feet[i].travel=center-distance[i]
  gait.set(load,clamp(separation/step,-1,1),life(f-.187),weight(f-.244))
  return d-center
}
