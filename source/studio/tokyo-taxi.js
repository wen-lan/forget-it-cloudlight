import * as T from 'three'

// JPN TAXI envelope in metres. Local forward is -X. All cabs share a
// prototype, including their glazed cabin, running gear and lamp sprites.
const radius=.316, axles=[-1.404,1.346], sides=[-1,1], dark=0x0c1221, navy=0x192442
const steel=0x8798b5, trim=0x455372, sky=0xb7cbe4
const {sin,cos,PI}=Math
export function taxiFleet({geom,group,glow,contactShadows}){
  const prototype=new T.Group()
  const glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      varying vec3 wp;varying vec3 local;
      void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;local=position;
        gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`
      varying vec3 wp;varying vec3 local;
      void main(){
        vec3 v=normalize(cameraPosition-wp);
        vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
        float edge=1.-abs(dot(n,v));
        vec3 r=reflect(-v,n);
        float t=wp.x+wp.z*.88+(r.x+r.z)*3.2+wp.y*.32;
        float u=fract(t*.24);
        float p=smoothstep(.0,.13,u)*(1.-smoothstep(.14,.39,u));
        float h=pow(clamp((local.y-.93)*1.44,0.,1.),1.5);
        float w=pow(.5+.5*sin(t*5.4),8.);
        vec2 cell=vec2(local.x+local.z,local.y)*vec2(108.,86.);
        float noise=fract(sin(dot(floor(cell),vec2(21.3,13.78)))*16181.);
        float rain=step(.928,noise)*max(0.,1.-5.*length(fract(cell)-vec2(noise*.5,.54)));
        vec3 col=mix(vec3(.013,.034,.067),vec3(.084,.174,.287),h*.81);
        col+=vec3(.069,.116,.15)*(p+.26*w)*(.22+h)+vec3(.21,.086,.052)*pow(.5+.5*sin(t*1.67),12.);
        gl_FragColor=vec4(col+vec3(.15,.23,.26)*rain,.58+.22*h+.17*edge);
      }`
  })
  // Glazing follows the roof taper on all four sides.
  const pane=(s,x,y,extra=0)=>[x,y,s*(.817-.153*(y-.97)+extra)]
  const end=(f,y,z)=>[f===-1?-1.258+(y-.964)*.953:2.127-(y-.964)*.176,y,z]
  geom(prototype,({quad})=>{
    for(const s of sides){
      quad(pane(s,-1.25,.966),pane(s,2.126,.966),pane(s,2.006,1.636),pane(s,-.62,1.636),navy)
      quad(end(s,.964,-.817),end(s,.964,.817),end(s,1.636,.714),end(s,1.636,-.714),navy)
    }
  },glass)
  const body=geom(prototype,({quad,face,side,box,rod,ball,floor})=>{
    const line=(pts,r,k)=>{for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,k,r,6)}
    // Continuous softly chamfered flanks. The lower edge is cut around
    // each wheel opening so there is no bodywork across the tyres.
    const section=[
      [-2.184,.591,.304,.778],[-2.15,.716,.264,.832],[-2.056,.789,.229,.861],
      [-1.889,.824,.207,.898],[-1.789,.839,.188,.909],
      ...axles.flatMap((x,i)=>{
        const pts=[]
        for(let j=0;j<=16;j++){
          const a=PI*j/16
          pts.push([x-.377*cos(a),.8475,.317+.381*sin(a),i?.996:.95-.038*cos(a)])
        }
        if(!i)pts.push([-.998,.843,.184,.992],[.94,.843,.184,.999])
        return pts
      }),
      [1.734,.841,.213,.996],[1.93,.835,.215,.993],[2.073,.805,.233,.984],[2.147,.731,.262,.976],[2.18,.634,.305,.945]
    ]
    const bands=([x,z,y,top],s)=>[[x,y,s*(z-.034)],[x,y+.066,s*z],[x,.752,s*z],[x,top-.075,s*z],[x,top-.047,s*(z-.004)],[x,top,s*(z-.021)]]
    const cols=[0x273049,0x273554,0x233252,0x394c6a,0x303e5f], levels=[.32,.39,.95,1.16,.79,1.3]
    for(let i=1;i<section.length;i++){
      for(const s of sides){
        const a=bands(section[i-1],s), b=bands(section[i],s)
        for(let k=0;k<cols.length;k++)quad(a[k],b[k],b[k+1],a[k+1],cols[k],'flat',levels[k],levels[k+1])
        const top=p=>[p[0],p[3]+.024,0]
        quad(a[5],b[5],top(section[i]),top(section[i-1]),section[i][0]<-1.18?0x52607e:0x192440,'flat',1.07,.71)
      }
    }
    box(0,.274,0,3.96,.253,1.178,dark)
    for(const s of sides){
      const a=(x,y,off)=>pane(s,x,y,off)
      // A, B, sliding-door and tail pillars, with a separate rubber gasket.
      for(const [x,u,w] of [[-1.26,-.616,.091],[-.018,.008,.112],[1.181,1.136,.124],[1.973,1.874,.16]]){
        quad(a(x,.95,.003),a(x+w,.95,.003),a(u+w,1.665,.003),a(u,1.665,.003),dark)
        line([a(x,.959,.007),a(u,1.656,.007)],.009,trim)
      }
      line([a(-1.263,.967),a(-.622,1.645),a(2.005,1.645),a(2.126,.966)],.035,navy)
      line([a(-1.25,.983,.016),a(-.6,1.65,.016),a(1.926,1.65,.016)],.012,steel)
      line([a(-1.246,.972,.012),a(2.086,.972,.012)],.023,dark)
      line([a(-1.252,.96,.018),a(2.07,.96,.018)],.01,sky)
      line([a(-1.142,1.011,.01),a(-.811,1.032,.01),a(-.781,1.447,.01)],.019,dark)
      line([a(-1.15,.976,.017),a(1.892,.976,.017)],.006,steel)
      // Coachline and contrasting side sill. Mirrors are forward on the wings.
      const Z=.852*s
      face(-.045,.743,Z,3.526,.033,0xf4bb76)
      face(-.045,.712,Z,3.526,.006,0xf2d4a0)
      face(-.018,.255,Z,1.89,.029,trim)
      face(-.018,.277,Z,1.886,.009,steel)
      face(.043,.543,Z,.722*s,.178,0xeae3d6,'cab')
      face(1.451,.812,Z,.828,.036,dark)
      face(1.45,.793,Z,.824,.008,steel)
      for(const [x,x0] of [[-1.047,-.957],[-.004,.021],[1.208,.899]]){
        const pts=[[x,.976,.842*s],[x,.79,.858*s],[x,.733,.858*s],[x0,.378,.855*s],[x0,.249,.855*s]]
        if(x>1)pts.splice(3,0,[1.122,.649,.855*s],[.995,.538,.855*s])
        line(pts,.007,dark)
      }
      for(const x of [-.18,s>0?.245:1.013]){
        ball(x,.849,Z,.127,.038,.011,dark)
        box(x,.857,s*.871,.183,.032,.034,steel,sky)
      }
      rod([-1.724,.901,s*.756],[-1.69,1.083,s*.886],.019,navy,.028)
      ball(-1.68,1.093,.883*s,.086,.063,.118,0x263650)
      ball(-1.631,1.092,.894*s,.049,.048,.098,steel)
      face(-1.552,.779,Z,.137,.037,0xf7bd65)
      for(const x of axles){
        const pts=[]
        for(let j=0;j<=18;j++)pts.push([x-.381*cos(j*PI/18),.313+.387*sin(j*PI/18),Z])
        // Opaque inner arches and liners seal the view through the chassis.
        for(let j=1;j<pts.length;j++){
          const back=p=>[p[0],p[1],s*.814]
          const a=back(pts[j-1]),b=back(pts[j])
          quad([x,.302,s*.814],a,b,[x,.302,s*.814],0x070a14)
          quad(a,b,pts[j],pts[j-1],dark)
        }
        line(pts,.021,dark)
        line(pts.slice(3,16).map(([x,y,z])=>[x,y+.021,z]),.008,trim)
      }
      // Long crown and rain gutter, rear spoiler.
      const crown=[[-.655,1.615,.707],[-.56,1.687,.712],[-.368,1.716,.703],[.35,1.735,.701],[1.739,1.72,.708],[2.008,1.685,.71],[2.057,1.633,.719]]
      for(let j=1;j<crown.length;j++){
        const q=([x,y,z],f)=>[x,y+.015*(1-f),s*z*f]
        const u=crown[j-1],v=crown[j]
        quad(q(u,1),q(v,1),q(v,0),q(u,0),0x526384,'flat',1.15,.84)
        quad([u[0],1.603,s*.726],[v[0],1.603,s*.726],q(v,1),q(u,1),0x283554)
      }
      line(crown.map(([x,y,z])=>[x,y,s*z]),.011,steel)
      // Headrests, empty rear bench and dashboard read through tinted glass.
      box(.04,1.049,.403*s,.158,.41,.508,0x11192d)
      ball(.043,1.306,.403*s,.086,.125,.175,0x172033)
      ball(1.173,1.205,.405*s,.105,.151,.178,0x161e34)
      rod(end(s,1.606,-.715),end(s,1.606,.715),.026,dark)
      rod(end(s,.977,-.808),end(s,.977,.808),.026,dark)
      // Curved headlamps on the short bonnet. Tall red hook on the hatch.
      const lamp=(x,y,z)=>[x,y,z*s]
      for(const [x,z,xx,zz] of [[-2.195,.405,-2.173,.688],[-2.173,.688,-2.055,.801],[-2.055,.801,-1.855,.843]]){
        const h=x>-2.1?.052:.125
        quad(lamp(x,.66,z),lamp(xx,.66+.125-h,zz),lamp(xx,.809,zz),lamp(x,.785,z),0xb3bdc7,'flat',.46,1.42)
        line([lamp(x,.714,z+.004),lamp(xx,.74,zz+.004)],.019,0xfff6cd)
      }
      ball(-2.191,.736,.561*s,.027,.064,.103,0xfffcde)
      ball(-2.187,.384,.586*s,.021,.046,.061,0xcddeed)
      // Tapered tail clusters wrap the corners. Flat inlaid lenses keep
      // the joint flush even in the rear three-quarter shot.
      const rear=[[2.19,.528],[2.191,.677],[2.165,.753],[2.107,.811],[2.03,.841],[1.884,.852]]
      for(let i=1;i<rear.length;i++){
        const point=(j,y,d)=>lamp(rear[j][0]+(j<3?d:0),y,rear[j][1]+(j>1?d:0))
        for(const [low,high,off,col] of [[.685,.87,0,0x71182b],[.718,.804,.005,0xe32530],[.738,.764,.007,0xff6a4f]]){
          quad(point(i-1,low,off),point(i,low,off),point(i,high,off),point(i-1,high,off),col)
        }
      }
      for(const [h,d] of [[.78,0],[.87,.006],[1.026,.018],[1.296,.064]]){
        const hi=h===.78?.87:h===.87?1.026:h===1.026?1.296:1.559
        const e=d+(h===.78?.006:h===.87?.012:.046)
        for(const [x,z,xx,zz,col] of [[2.005,.835,2.091,.83,0xa91a31],[2.091,.83,2.153,.78,0xff323a],[2.153,.78,2.179,.706,0xff584a],[2.179,.706,2.187,.639,0x901328]]){
          quad(lamp(x-d,h,z-.806*d),lamp(xx-d,h,zz-.806*d),lamp(xx-e,hi,zz-.806*e),lamp(x-e,hi,z-.806*e),col)
        }
      }
      box(2.182,.391,.585*s,.021,.04,.159,0xff3332)
      rod([-2.012,.891,.645*s],[-1.28,.998,.655*s],.009,0x788ca9)
      rod([-1.299,1.011,.653*s],[-1.116,1.14,.653*s-.583],.012,dark)
    }
    box(-.981,1.018,0,.344,.109,1.362,dark)
    box(1.19,.998,0,.23,.363,1.346,dark)
    // Right-hand drive, indistinct through the windscreen.
    ball(-.206,1.313,-.37,.126,.165,.125,0x11192a,16,10)
    ball(-.145,1.095,-.37,.149,.226,.241,0x141e30)
    rod([-.257,1.111,-.531],[-.633,1.071,-.454],.065,dark,.043)
    box(-.764,1.511,0,.054,.085,.247,dark)
    side(-2.186,.561,0,1.273,.524,navy)
    side(-2.19,.592,0,.879,.438,steel)
    side(-2.192,.59,0,.836,.39,dark)
    for(let i=0;i<8;i++)side(-2.195,.418+i*.049,0,.829,.012,i===7?sky:steel)
    ball(-2.2,.676,0,.012,.061,.084,sky)
    side(2.181,.62,0,1.382,.639,navy)
    side(2.184,.814,0,1.072,.041,steel)
    side(2.185,.867,0,.087,.057,sky)
    rod([2.127,1.036,.176],[2.128,1.156,-.436],.018,dark)
    rod([2.134,1.105,-.59],[2.134,1.155,-.092],.014,dark)
    box(2.012,1.658,0,.149,.06,1.4,navy,trim)
    box(2.084,1.627,0,.016,.026,.468,0xff3c39)
    for(const s of sides){
      const y=s<0?.434:.618
      side(2.205*s,y,0,-s*.352,.183,0xe8eeec,'plate',.89,1.13)
      side(2.186*s,.316,0,1.348,.071,trim)
    }
    box(.092,1.761,0,.28,.033,.513,dark)
    box(.092,1.869,0,.243,.181,.452,0xffeaad,0xffefc2)
    for(const s of sides){
      side(.092+.125*s,1.869,0,-s*.444,.175,0xfff0ce,'roofLight',1,1.23)
      face(.092,1.869,.229*s,.241*s,.164,0xfff2cc,'roofLight',1,1.33)
    }
  })
  // Faint vertical ribbons of shop light move over the lacquer in world space.
  body.material=body.material.clone()
  body.material.onBeforeCompile=m=>{
    const declare='varying vec3 cabLocal,cabWorld;\n'
    m.vertexShader=declare+m.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      cabLocal=position;cabWorld=(modelMatrix*vec4(position,1.)).xyz;`)
    m.fragmentShader=declare+m.fragmentShader.replace('#include <opaque_fragment>',`
      float x=cabWorld.x+cabWorld.z*.91+cabLocal.y*.37;
      float y=cabLocal.y;
      float coat=smoothstep(.26,.69,y)*(1.-smoothstep(.935,1.,y))*smoothstep(.79,.835,abs(cabLocal.z));
      vec3 glint=vec3(.034,.061,.085)*pow(.5+.5*cos(2.8*x),7.)
        +vec3(.069,.031,.027)*pow(.5+.5*sin(4.52*x),12.);
      outgoingLight+=coat*glint*(.35+.65*smoothstep(.4,.92,y));
      #include <opaque_fragment>`)
  }
  const wheel=new T.Group()
  geom(wheel,({quad,rod})=>{
    const pt=(r,t,z)=>[r*cos(t),r*sin(t),z]
    const section=[[0,-.091],[.287,-.091],[radius,-.076],[radius,.073],[.299,.092],[.257,.098],[.214,.094],[.205,.097],[.188,.09],[.061,.084],[0,.098]]
    const mats=[dark,dark,dark,0x161c2a,0x0c0f19,0x181f2d,steel,0x4d5b72,0x192135,steel]
    for(let i=0;i<32;i++)for(let j=0;j<section.length-1;j++){
      const q=(n,d)=>pt(section[n][0],2*PI*(i+d)/32,section[n][1])
      quad(q(j,0),q(j,1),q(j+1,1),q(j+1,0),mats[j])
    }
    for(let i=0;i<12;i++){
      const a=PI*i/6
      quad(pt(.05,a-.21,.098),pt(.05,a+.21,.098),pt(.193,a+.167,.096),pt(.193,a-.086,.096),i%2?0x677791:steel)
    }
  })
  const spots=[[0,.017,0,5.89,2.47,.85]]
  for(const s of sides){
    for(const x of axles){
      const w=wheel.clone(),z=s*(x<0?.7425:.735)
      w.name='axle';w.position.set(x,radius,z);w.scale.z=s
      prototype.add(w);spots.push([x,.019,z,.898,.56,.91])
    }
    glow(prototype,-2.244,.741,s*.604,0xffedd2,2.36,.86)
    glow(prototype,-2.206,.733,s*.696,0xe5f1ff,1.51,.65,.27)
    glow(prototype,2.226,.831,s*.774,0xff1933,1.52,.79)
  }
  glow(prototype,.091,1.891,0,0xffdaa1,1.21,.46,.64)
  return function taxi(parent){
    const car=prototype.clone()
    contactShadows(car,spots)
    const wheels=car.children.filter(c=>c.name==='axle')
    parent.add(car)
    // Distance, rather than elapsed frames, makes seeks and braking exact.
    return (x,z,angle,travel)=>{
      car.position.set(x,0,z)
      car.rotation.y=angle
      car.visible=Math.abs(x)<24&&z>-67
      for(const w of wheels)w.rotation.z=travel/radius
    }
  }
}
