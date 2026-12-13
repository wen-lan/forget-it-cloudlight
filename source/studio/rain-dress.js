import * as T from 'three'

const {sin,cos,PI,exp}=Math,{smoothstep:ss}=T.MathUtils
const V=(...p)=>new T.Vector3(...p),dye=new T.Color('#B8C2D4')
const bell=(x,r)=>exp(-((x/r)**2))

// The lining and the muslin follow the same bias at a given height. Both
// end near the ankles. The heavy hem turns slightly in towards the shin.
export function cutSkirt(part,outer){
  part.grid(216,outer?86:58,(u,v)=>{
    const a=2*PI*u,X=sin(a),Z=cos(a),wind=(1-X)*.5
    const edge=.959-.047*wind+.009*cos(3*a+.87)+.008*sin(7*a)+.004*cos(11*a-.8)
    const scallop=.047+.024*wind+.021*sin(2*a+1.28)+.007*cos(4*a)+.005*sin(7*a)
    const hem=edge-(outer?scallop:0)
    const q=hem*v,q2=q*q
    const bias=a+.085*sin(3*a+.64)+.065*sin(5*a+2.7*q)+.16*sin(4.8*q+.57)+.118*q2+.089*ss(q,.13,.45)*cos(a*2.0+q*6.2)
    const compression=.63*sin(19*bias+.53*sin(7*a)-6.3*q)+.27*sin(31*a+5*q)+.10*cos(11*bias+8*q)
    const ridge=.53*cos(8*bias+.97*sin(3.63*q))+.28*sin(5*bias+.55+4*q)+.19*cos(13*bias-3.83*q+.4)
    const fan=Math.tanh(1.55*ridge)/.914
    const gathers=(.004+.008*bell(q-.13,.081))*exp(-3.82*q)*compression
    // Uneven diagonal tension below the knot and across the load-bearing hip.
    const drag=q-.145-.085*cos(a+.64)-.014*sin(4*a)
    const tuck=(.007*bell(drag,.046)-.004*bell(drag-.042,.028))*(.52+.48*Z)
    const hip=ss(q,0,.261),knee=ss(q,.36,.94),wet=ss(q,.80,.987)
    const fold=(.005+.014*hip+.014*knee-.006*wet)*fan+gathers+tuck
    const gap=outer?.004+.006*hip+.009*knee+.0024*sin(3*a+.93)*q:0
    const radius=fold+gap
    const spread=ss(q,.52,.995)
    // Extra ease over the pelvis is shared by lining and muslin. Taper it
    // out by the knee to preserve the original waist and moving hemline.
    const ease=ss(q,.041,.194)*(1-ss(q,.218,.546))
    const waist=1-ss(q,.015,.216)
    const width=.104-.011*waist+.037*hip+.028*q+.047*knee+.029*spread-.003*wet+.014*ease
    const depth=.076-.005*waist+.035*hip+.021*q+.043*knee-.008*wet+.005*ease
    // The skirt hangs from a balanced waist. Leave the sideways pull of
    // the wind in the loose section below the hips.
    const trail=.012*q+.093*q2*ss(q,.20,.89)
    const x=-.011-trail+X*(width+radius)+.008*Z*q
    const z=.012+.019*q+.022*q2+Z*(depth+.83*radius)
    const y=1.044-.91*q+q2*(.009*sin(5*a+.6)+.005*sin(9*a)-.009*fan)
    const tint=(outer?1:.88)*(.93+.08*Z+.056*X+.047*fan+.04*compression)
    return [V(x,y,z),dye.clone().multiplyScalar(tint),[fan,compression,.91*hem*(1.-v)]]
  })
  if(!outer)cutUnderskirt(part)
  part.done()
}

// A gathered, opaque slip follows the ankles inside the wider windblown cut.
// A low reflection sees the folded cloth rather than two abruptly ending calves.
// Negative drape distances mark the inner tier of the same lining draw.
function cutUnderskirt(part){
  part.grid(132,28,(u,v)=>{
    const a=2*PI*u,X=sin(a),Z=cos(a)
    const phase=a+.024*sin(a*5)+.046*sin(3*v+a*3)
    const pleat=.67*cos(10*phase+.55)+.33*cos(16*phase-.31)
    const tuck=ss(v,.34,1)
    const radius=(.004+.006*v)*pleat+.004*bell(v-.937,.035)
    const w=.139+.019*sin(PI*v)-.008*tuck+radius
    const d=.096+.012*sin(PI*v)-.014*tuck+.78*radius
    const x=-.035-.018*(1-tuck)+X*w
    const y=.332-.182*v+v*v*(.016*Z-.009*X+.006*sin(a*3)+.004*pleat)
    const z=.015+.023*X+Z*d
    return [V(x,y,z),dye,[pleat,.3*sin(16*a),-.01-v]]
  })
}

// A folded wrap is pinched at its crossing. Two separate loops turn over
// the knot and back underneath. The two bias-cut ends hang from its base.
export function tieBow(sash,ribbons){
  sash.grid(128,30,(u,v)=>{
    const a=2*PI*u,X=sin(a),Z=cos(a),pinch=bell(X,.42)*Math.max(0,Z)
    const pleat=.0028*sin(v*11+1.94*X)+.0017*cos(v*18-2.91*Z)+.0022*sin(v*PI)
    const fold=.0036*bell(v-.56-.29*X,.123)
    const w=.106+.005*(1-v)+pleat+fold,d=.085+pleat+fold
    const y=1.041+.002*X+.004*sin(a*3+.8)+(v-.5)*(.077-.034*pinch+.006*sin(a*4))
    return [V(-.011+X*w,y,.013+Z*d),dye.clone().multiplyScalar(.89+.08*Z+.085*X+pleat*22)]
  })
  sash.done()
  ribbons.grid(42,18,(u,v)=>{
    const a=PI*2*u,h=v-.5,X=sin(a),Z=cos(a)
    const r=.021+.004*cos(h*8)+.003*sin(3*a+v*2.4)+.002*cos(9*a-v*5)
    return [V(-.006+X*r+.011*h,1.043+h*.046,.141+Z*r-.009*h),dye.clone().multiplyScalar(.92+.091*Z)]
  })
  for(const s of [-1,1]){
    ribbons.grid(20,54,(u,v)=>{
      const t=u-.5,lobe=sin(PI*v),loop=sin(PI*2*v)
      const spread=.018+(.053+.008*s)*lobe
      const c=spread*t,flip=.29*s+.54*cos(v*PI)
      const x=-.006+s*(.013+(.08-.013*s)*lobe)+c*sin(flip)
      const y=1.043+(.005+.015*s)*lobe-.019*loop+c*cos(flip)
      const z=.135-.026*loop-.012*lobe-.019*t*t+.004*sin(9*u+2*v)
      return [V(x,y,z),dye.clone().multiplyScalar(.83-.137*loop+.12*sin(PI*u))]
    },false)
    ribbons.grid(20,58,(u,v)=>{
      const t=u-.5,fall=s<0?.389:.295
      const twist=.28*s+.82*sin(5.3*v+s*.9)+.41*v
      const w=(.029+.025*ss(v,0,.26)+.009*sin(v*4.6))*t
      const left=.014*v+.034*v*v
      const dx=s*(.013+.057*sin(v*PI*.71))-left+.012*sin(6.1*v+.81*s)*v
      const x=-.006+dx+w*cos(twist)
      const y=1.041-fall*v+.012*sin(v*5.4)*v+.010*(1.-2*Math.abs(t))*v**24-.26*w*cos(twist)
      const z=.144+.07*sin(v*1.95)+.028*v+.013*sin(7*v)-.012*t*t+w*sin(twist)
      return [V(x,y,z),dye.clone().multiplyScalar(.96+.073*cos(v*5+t)-.12*s*t)]
    },false)
  }
  ribbons.done((x,y,z)=>[.13*ss(1.016-y,0,.36),8*y+5*x,4*y+7*z])
}

// x is lateral weight transfer, y is signed leg separation, z the delayed
// wake of the fabric. w is the late impulse passed down to the damp edge.
export const skirtMotion=`
    drapeData=breeze;
    float theta=uv.x*6.2831853;
    float X=sin(theta),Z=cos(theta);
    float q=clamp((1.044-position.y)/.91,0.,1.);
    float release=smoothstep(.006,.91,q);
    float heavy=smoothstep(.78,.98,q);
    float flutter=release*gust*(1.-.46*heavy);
    float pressure=sin(1.34*ct-1.5*q)+.37*sin(2.31*ct-2.2*q+.2*X);
    float ripple=sin(3.*theta+1.91*ct-3.2*q)+.42*cos(7.*theta+2.54*ct-q*5.);
    float breath=sin(5.*theta-ct*1.42+q*2.7);
    float drag=mix(gait.x,gait.w,smoothstep(.23,.93,q));
    transformed.x+=flutter*(.020*pressure+.005*ripple-.008)+release*.032*drag;
    transformed.y+=flutter*(.006*breath+.003*ripple-.007*X*pressure);
    transformed.z+=flutter*(.011*breath+.005*pressure+.004*ripple);
    // Allow each advancing shin to take the cloth with it. There is slack
    // behind the trailing shin, with the tail settling after foot contact.
    float leg=sin(theta+.21);
    float advance=leg*gait.y;
    float catchFront=smoothstep(.12,.55,q)*(1.-.19*heavy);
    transformed.z+=catchFront*(.087*advance+.026*abs(gait.y)*Z)
                  +release*(.034*gait.z+.012*gait.w*X);
    transformed.y+=catchFront*(.017*max(0.,-advance)*max(0.,-Z)+.005*abs(gait.x));
    transformed.x+=.008*catchFront*X*abs(gait.y);
    #ifdef LINING
      if(breeze.z<0.){
        float tier=uv.y;
        float ankle=clamp(2.3*X,-1.,1.);
        float stride=mix(.084,.121,tier);
        transformed.x=position.x+.004*pressure+.002*ripple;
        transformed.z=position.z+stride*ankle*gait.y+.009*pressure+.003*breath;
        transformed.y=position.y+.003*ripple+.014*max(0.,-ankle*gait.x)*tier;
      }
    #endif
`
