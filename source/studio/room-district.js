import * as T from 'three'
import {makeFacades} from './sumida-facades'

// Three depth bands share a scale of roughly one unit per nine metres.
// Only the bedroom has a view down to this street.
export function roomDistrict(parent,{box,quad,add,y0,clock}){
  let seed=0x9a271
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const {sin,cos,PI,min,max,abs}=Math
  const pick=list=>list[Math.floor(rand()*list.length)]
  const ink=0x111831,slate=0x222c4b,edge=0x48587a,trim=0x333b59
  const walls=[0x28375b,0x323b60,0x242e52,0x3a3c60,0x35365a,0x26334b,0x212a49]
  const roofPalette=[0x3a456a,0x434b72,0x424762,0x525174,0x384161,0x404862]
  const warm=[0xffad68,0xffcf89,0xfebd7b,0xff9561,0xffdfa1]
  const blue=[0x93dbff,0x7ebafd,0x85b0fa,0xa3b7ff]
  const light=()=>rand()<.34?pick(blue):pick(warm)
  const face=(x,y,z,w,h,c,power=1,shade=.78)=>
    quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,power,shade)
  function roofPlate(x,y,z,w,d,c,power=1){
    quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,power,.96)
  }
  function tank(x,y,z,r,h){
    // Blue steel cylindrical tank on a four-legged cradle, rain catching
    // the top and two horizontal compression bands.
    for(const d of [-1,1])for(const f of [-1,1])
      box(x+r*d*.65,y+.079,z+r*f*.65,.028,.159,.028,ink,trim)
    box(x,y+.159,z,r*2.25,.031,2.25*r,slate,edge)
    const P=(i,Y,R=r)=>[x+R*sin(i*.2*PI),y+.169+Y,z+R*cos(i*.2*PI)]
    for(let i=0;i<10;i++){
      const p=.63+.34*cos(.628*(i-.52))+.4*(i===1)
      quad(P(i,0),P(i+1,0),P(i+1,h),P(i,h),0x526588,p,.49)
      quad(P(i,h),P(i+1,h),P(i,h+.041,0),P(i,h+.041,0),0x7a6d90,.8)
      for(const Y of [h*.24,h*.79])
        quad(P(i,Y,r+.005),P(i+1,Y,r+.005),P(i+1,Y+.018,r+.005),P(i,Y+.018,r+.005),0x8084a4,p)
    }
    box(x+.027,y+h+.224,z,.085,.038,.089,slate,edge)
  }
  function mast(x,y,z,scale){
    box(x,y+.243*scale,z,.018,.486*scale,.018,ink,edge)
    for(let j=0;j<3;j++)
      box(x+(j-1)*.029,y+(.341+j*.063)*scale,z,.337-.05*j,.014,.018,0x536084)
  }
  function plant(x,y,z,w,d){
    const roof=pick(roofPalette)
    face(x,y-.029,z+d*.5+.012,w+.027,.042,trim)
    box(x,y+.021,z+d*.5-.019,w+.018,.044,.041,slate,roof)
    for(const k of [-1,1])box(x+k*(w*.5-.012),y+.018,z,.028,.049,d,slate,roof)
    {
      const roomW=w*(.21+.21*rand()),roomD=d*(.24+.14*rand()),height=.114+rand()*.311
      const cx=x-w*.182,cz=z-d*.127
      box(cx,y+height*.5,cz,roomW,height,roomD,slate,roof)
      box(cx,y+height,cz,roomW+.059,.025,roomD+.062,ink,0x686483)
      face(cx,y+height*.5,cz+roomD*.5+.006,roomW*.32,height*.79,ink)
      if(rand()<.35)add(cx,y+height*.786,cz+roomD*.5+.016,0xffb979,.124,.52)
      if(rand()<.27)mast(cx,y+height,cz,.72+rand()*.41)
    }
    if(w>1.15&&d>1.12&&rand()<.27)tank(x+.282*w,y,z+d*.14,min(.172,w*.116),.243+rand()*.15)
    else {
      const count=1+Math.floor((w-.61)*rand()*2.4)
      for(let j=0;j<count;j++){
        const X=x+w*.284-j*.246,Z=z+d*.321
        box(X,y+.074,Z,.215,.135,.147,0x3c4160,0x676787)
        face(X,y+.076,Z+.075,.152,.076,ink)
        face(X,y+.079,Z+.077,.152,.015,edge)
      }
    }
  }
  function tile(x,y,z,w,d){
    const L=x-w*.55,R=x+w*.55,F=z+d*.55,A=z-d*.55
    const peak=y+min(.257,d*.217),ridge=z-d*.072
    const roof=pick([0x344066,0x303758,0x404064,0x403a59,0x253659])
    quad([L,y,F],[R,y,F],[R,peak,ridge],[L,peak,ridge],roof,1.14,.72)
    quad([L,peak,ridge],[R,peak,ridge],[R,y,A],[L,y,A],trim,.79)
    quad([L,y,A],[L,y,F],[L,peak,ridge],[L,peak,ridge],slate)
    quad([R,y,F],[R,y,A],[R,peak,ridge],[R,peak,ridge],slate)
    box(x,peak,ridge,w*1.135,.031,.036,ink,0x6b6586)
    box(x,y-.022,F,w*1.115,.049,.047,ink,roof)
    for(let j=1;j<=4;j++){
      const u=j/5,v=u+.03
      const p=(X,t)=>[X,y+(peak-y)*t+.004,F+(ridge-F)*t]
      quad(p(L,u),p(R,u),p(R,v),p(L,v),0x252c4b)
    }
    if(rand()<.37)mast(x-w*.33,peak,ridge,.72)
  }
  const {skin,finish}=makeFacades(parent)
  const coldStone=[0x41537b,0x395077,0x536286,0x444e67,0x3f4361]
  const borders=[]
  const hFloor=.354
  function plan(x,z,w,d,r,turn){
    const c=cos(turn),s=sin(turn)
    const point=(u,v)=>[x+u*c+v*s,z+v*c-u*s]
    const A=w*.5,B=d*.5
    const polygon=r>0?[
      [-A+r,B],[A-r,B],[A,B-r],[A,-B+r],[A-r,-B],[-A+r,-B],[-A,-B+r],[-A,B-r]
    ]:[[-A,B],[A,B],[A,-B],[-A,-B]]
    return {point,corners:polygon.map(p=>point(...p))}
  }
  function slab(x,z,w,d,y,floors,step,style,color,turn=0,r=0,seed=rand()*49,bays=.361,offset=0){
    const Y=y+step*floors
    const {point,corners}=plan(x,z,w,d,r,turn)
    for(let i=0;i<corners.length;i++){
      const a=corners[i],b=corners[(i+1)%corners.length],du=b[0]-a[0],dv=b[1]-a[1]
      const length=Math.hypot(du,dv)
      let n=max(1,Math.round(length/bays))
      const facing=(du*(-a[1])+dv*(a[0]-.42))/length
      if(facing> -2){
        const panel=style===1&&abs(dv)>abs(du)?2:style
        const side=.784+.23*du/length-.247*dv/length
        skin(a,b,y,Y,n,floors,color,panel,seed+i*.91,side,offset)
      }
      quad([x,Y,z],[a[0],Y,a[1]],[b[0],Y,b[1]],[x,Y,z],color,1.28,1.11)
    }
    return {point,corners,Y}
  }
  function band(corners,y,height,col,intensity=1){
    for(let i=0;i<corners.length;i++){
      const [x,z]=corners[i],[X,Z]=corners[(i+1)%corners.length]
      quad([x,y,z],[X,y,Z],[X,y+height,Z],[x,y+height,z],col,intensity,.76)
    }
  }
  function beacon(x,y,z,r=.568){
    box(x,y+.048,z,.047,.116,.047,ink,0x5a4662)
    add(x,y+.13,z,0xff3624,r,2.78)
  }
  const trace=(x,y,z,w=1.23,h=.072)=>{face(x,y,z,w,h,0xedb477,1.36,.75);add(x,y,z+.016,0xffb25f,.45,.94)}
  function highrise(x,z,w,d,floors,layout,angle=0,style=3){
    const stone=pick(coldStone)
    const floor=.346,seed=rand()*63,bay=style===4?.297:.245
    const cut=layout==='arc'?.59:.078
    const top=floors*floor+y0
    function segment(cx,width,depth,stories,base,style2=style,r=cut,shift=0){
      const f=slab(cx,z,width,depth,base,stories,floor,style2,stone,angle,r,seed+shift,bay,(base-y0)/floor)
      const crown=plan(cx,z,width+.053,depth+.047,r,angle).corners
      band(crown,f.Y-.111,.133,0x2c3752)
      band(crown,f.Y+.022,.046,0x8e829b)
      if(layout==='arc'||layout==='pinnacle')band(crown,f.Y-.164,.055,layout==='arc'?0x59abc9:0xffbc8b,.831)
      for(const [a,b] of f.corners)box(a,(base+f.Y)*.5,b,.054,f.Y-base,.056,0x69799b)
      return f
    }
    if(layout==='twins'){
      const base=floors-14
      const body=segment(x,w,d,base,y0,4,.178)
      for(const s of [-1,1]){
        const cx=x+s*w*.274
        const side=segment(cx,w*.411,d*.853,9,body.Y,4,.246,.731*s)
        const ridge=segment(cx,w*.326,d*.685,5,side.Y,4,.153,.91*s)
        box(cx,top+.209,z,w*.241,.411,d*.499,0x45476a,0x665f77)
        for(const f of [-1,1])beacon(cx+.38*f,top+.391,z+.27,.746)
        box(cx,top+.576,z,.042,.416,.041,ink,edge)
        band(plan(cx,z,w*.331+.062,d*.696+.062,.141,angle).corners,ridge.Y-.532,.041,0x98b7cf,1.12)
      }
      for(let j=1;j<5;j++){
        const y=y0+base*floor*j/5
        band(plan(x,z,w+.061,d+.061,.175,angle).corners,y,.082,0x657295)
      }
    }else if(layout==='pinnacle'){
      const base=segment(x,w,d,floors-9,y0,4,.078)
      const mid=segment(x,w*.711,d*.793,5,base.Y,4,.048)
      segment(x,w*.521,d*.493,4,mid.Y,4,.045)
      box(x,top+.219,z,w*.324,.43,d*.339,slate,0x5c6075)
      for(let i=0;i<4;i++)box(x,top+.438+i*.147,z,w*(.301-.065*i),.153,d*(.302-.065*i),0x665367,0xac7f68)
      box(x,top+2.003,z,.068,2.089,.061,0x382c43)
      for(const s of [-1,1]){
        const a=x+s*.345
        quad([a,top+.512,z],[a-.066,top+.512,z],[x-.025,top+2.13,z],[x+.024,top+2.13,z],0xc68458,1.15)
      }
      beacon(x,top+3.077,z,.881);beacon(x,top+1.821,z+.061,.551)
    }else{
      const body=segment(x,w,d,floors,y0)
      let height=layout==='glass'?.321:.189
      box(x,top+.5*height,z,w*.745,height,d*.612,0x394361,0x5c637d)
      if(layout==='arc'){
        for(let i=1;i<5;i++)band(plan(x,z,w+.063,d+.063,cut,angle).corners,y0+floor*(6*i+.22),.082,0x47568a)
        for(const u of [-1,1]){
          const [a,b]=body.point(w*.351*u,d*.5+.019)
          box(a,y0+.5*floors*floor,b,.041,floors*floor,.041,0x83a7bb)
        }
      }
      if(layout==='hotel'){
        for(let j=-2;j<=2;j++)box(x+.214*j,top+.39,z,.159,.598,.68,0x424765,0x615d7c)
        trace(x,top+.264,z+.405,.93,.112)
      }
      if(layout==='rooftop'){
        box(x,top+.302,z,w*.577,.58,d*.564,0x434e6d)
        mast(x,top+.593,z,1.42)
        height=.651
      }
      if(floors>26){
        for(const f of [-1,1]){
          const [a,b]=body.point(f*w*.365,d*.35)
          beacon(a,top+.022,b,.43+.164*rand())
        }
        if(rand()<.53)beacon(x,top+height,z,.43)
      }else if(floors>=20&&rand()<.68)beacon(x,top+height,z,.39)
    }
    borders.push({x,z,w:w+abs(angle)*d,d:d+abs(angle)*w})
  }
  // Grouped business cores leave the middle long view open. Different
  // rooflines and planes catch rain from opposite sides of the frame.
  const anchors=[
    [-38.8,-57,3.857,3.849,26,'glass',-.24,3],
    [-35.132,-61,3.17,3.573,33,'rooftop',-.16,4],
    [-28.67,-52,3.96,3.562,29,'hotel',-.117,3],
    [-25.821,-64,3.494,3.811,38,'arc',-.207,3],
    [-21.3,-54.713,4.373,3.209,45,'twins',0,4],
    [-24.862,-46.182,2.448,2.783,33,'glass',.118,3],
    [-16.999,-51.25,3.319,3.913,32,'glass',-.121,3],
    [-13.01,-62.218,3.443,3.651,39,'hotel',-.15,4],
    [-12.52,-56.322,3.177,3.422,28,'arc',.249,3],
    [-10.455,-45.21,2.792,2.93,22,'glass',.077,3],
    [-6.36,-67.1,2.632,2.459,25,'hotel',.17,4],
    [-1.56,-52.593,2.357,2.735,21,'rooftop',.144,4],
    [2.921,-61.747,2.145,2.936,25,'hotel',-.073,4],
    [8.165,-52.85,2.991,2.388,26,'glass',.321,3],
    [15.437,-61.2,3.641,2.992,31,'rooftop',-.142,3],
    [18.555,-54.81,2.497,2.924,39,'pinnacle',.059,4],
    [20.457,-58.899,3.095,2.812,32,'glass',-.122,3],
    [22.011,-50.09,3.909,3.71,26,'arc',-.34,3],
    [29.984,-53.21,3.839,2.881,24,'hotel',.211,4],
    [23.371,-35.68,2.97,2.932,26,'rooftop',.092,3],
    [33.64,-50.834,3.879,4.175,32,'glass',.094,3],
    [38.717,-64.533,3.079,3.188,36,'hotel',.215,4]
  ]
  for(const spec of anchors)highrise(...spec)
  const citySeed=seed
  // Distant pockets of residential light. Keep the diffuse lamps close
  // to a real façade so parallax can carry them behind the tall buildings.
  for(const [x,z,w,d,n,layout,a] of anchors){
    const {point}=plan(x,z,w,d,0,a)
    for(let i=0;i<(n>>1);i++){
      const [X,Z]=point((rand()-.5)*w*.731,d*.5+.037)
      const y=y0+(.51+Math.floor(rand()*(n-(layout==='twins'?14:layout==='pinnacle'?9:1))))*.346
      add(X,y,Z,light(),.19+.24*rand(),.58+1.37*rand())
    }
  }
  for(let j=0;j<178;j++){
    const x=(rand()-.5)*109,z=-63.215-rand()*8.063
    if(Math.hypot(x,z)>78.9)continue
    const h=2.463+rand()*4.706
    box(x,y0+h/2,z,1.492,h,1.262,0x334568)
    for(let k=0;k<46;k++){
      const X=x+(rand()-.5)*1.44,y=y0+.178+rand()*(h-.22)
      add(X,y,z+.657,light(),.14+.177*rand(),.57+1.3*rand())
    }
  }
  seed=citySeed
  function overlap(x,z,w,d){
    return borders.some(a=>abs(x-a.x)<(w+a.w)*.5+.079&&abs(z-a.z)<(d+a.d)*.5+.087)
  }
  function block(x,z,w,d,floors,step,style,turn=0,rich=true){
    const color=style>=2&&style<=4?pick(coldStone):pick(walls)
    const corner=style===3&&w>1.79?.214:0
    const bay=style===1?.514:style===3?.239:style===0?.399:.361
    const f=slab(x,z,w,d,y0,floors,step,style,color,turn,corner,rand()*89,bay)
    const Y=f.Y
    if(!rich){
      if(floors>9&&rand()<.7)box(x,Y+.09,z,w*.404,.18,d*.387,slate,edge)
      if(floors>16&&rand()<.59)beacon(x,Y+.164,z,.321)
      return
    }
    if(style===0)tile(x,Y,z,w,d)
    else {
      plant(x,Y,z,w*.927,d*.912)
      const s=plan(x,z,w+.034,d+.03,corner,turn).corners
      band(s,Y-.082,.096,0x202941)
      band(s,Y+.006,.028,0x78819b)
      if(floors>=14&&rand()<.7)beacon(x+.137*w,Y+.163,z,.321+.15*rand())
    }
    const facing=plan(x,z,w+.041,d+.047,corner,turn)
    if(style===1||style===5){
      const rail=plan(x,z,w+.058,d+.085,0,turn)
      for(let j=1;j<floors;j++){
        const y=y0+j*step
        band(rail.corners,y-.017,.034,0x626c85)
        const low=rail.point(-w*.49,d*.5+.087),high=rail.point(w*.49,d*.5+.087)
        const a=f.point(-w*.49,d*.5-.023),b=f.point(w*.49,d*.5-.023)
        const pt=(p,q)=>[p[0],y+q,p[1]]
        quad(pt(low,.022),pt(high,.022),pt(b,.022),pt(a,.022),0x344568,.829)
        quad(pt(low,-.024),pt(high,-.024),pt(high,.023),pt(low,.023),0x46587c)
        quad(pt(low,.039),pt(high,.039),pt(high,.122),pt(low,.122),0x2c384e,.93,.633)
        quad(pt(low,.123),pt(high,.123),pt(high,.136),pt(low,.136),0x71829f)
        if(j%3===1&&style===5){
          const [X,Z]=rail.point(w*.343,d*.5+.1)
          add(X,y+.246,Z,0xffc482,.239,.58)
        }
      }
      for(let i=0,n=Math.ceil(w/.75);i<=n;i++){
        const [X,Z]=f.point((i/n-.5)*w*.989,d*.5+.084)
        box(X,y0+step*floors/2,Z,.021,step*floors,.046,0x415275)
      }
    }
    if(style===3||style===4){
      for(let j=2;j<floors;j+=4)band(facing.corners,y0+step*j,.052,0x293354)
      for(let i=0;i<3;i++){
        const [A,B]=f.point(w*(i-1)*.449,d*.5+.016)
        box(A,y0+step*floors/2,B,.041,step*floors,.062,0x495674)
      }
    }
    if(style===2&&w>=1.64){
      const [X,Z]=f.point(w*.317,d*.5+.039)
      box(X,y0+step*floors*.5,Z,w*.111,floors*step,.127,0x353654,0x5f708e)
      for(let i=0;i<floors;i++){
        const yy=y0+(i+.6)*step
        face(X,yy,Z+.066,w*.067,.12,0xfed4a5,i%4===2?.446:.119)
      }
    }
  }
  roofPlate(0,y0-.026,-41,163,76,0x17203f)
  // Small-scale lights and low houses recede into the hills.
  for(let iz=0;iz<18;iz++){
    const z=-72.819+iz*2.638
    for(let k=-22;k<=22;k++){
      const X=k*3.42+(rand()-.5)*.571+1.395
      if(abs(X)>-z*1.09)continue
      const Z=z+.571*(rand()-.5)
      const W=1.457+1.397*rand(),D=1.383+rand()*.818
      if(overlap(X,Z,W,D))continue
      if(abs(X-1.98)<1.318&&Z>-46)continue
      let n=4+Math.floor(13.68*rand()**1.515)
      const district=abs(X+18.743)/17.3+abs(Z+51.818)/31.39
      if(district<1.09)n+=Math.floor(6.123*rand())
      if(iz===17&&abs(X)<7)n=Math.min(n,8)
      if(iz>14&&rand()<.23)n=6
      const style=n>15?pick([3,4,2]):pick([2,3,4,1,5,1])
      block(X,Z,W,D,n,hFloor,style,.28*rand()-.14,false)
    }
  }
  // The local station street sits between shorter retail lots, offices
  // and tall concrete apartments. Their flat roofs are cluttered with
  // stair huts, antennae, equipment cages and water tanks.
  const near=[
    [-18.116,-22.562,2.658,2.613,16,2,.043],
    [-15.16,-21.277,2.655,2.34,12,1,.058],
    [-13.822,-24.704,2.413,2.514,18,5,.057],
    [-11.987,-21.521,2.638,2.161,7,2,.04],
    [-10.284,-24.621,2.734,2.671,11,1,-.081],
    [-8.937,-20.787,3.015,2.488,13,1,-.084],
    [-7.112,-24.594,2.243,2.264,16,3,-.17],
    [-5.144,-21.867,2.856,2.859,19,3,-.133],
    [-4.725,-25.7,1.968,2.224,8,2,.151],
    [-2.569,-24.421,1.726,2.645,11,1,-.031],
    [-2.137,-20.741,2.227,2.091,8,2,-.083],
    [-.337,-23.573,1.891,2.415,12,4,.024],
    [.14,-20.583,1.576,2.005,4,0,0],
    [4.017,-20.902,2.589,2.313,9,1,.098],
    [4.788,-24.813,3.387,2.616,15,2,.1],
    [8.13,-24.125,2.219,3.075,9,2,.09],
    [7.973,-20.987,2.534,2.872,13,3,.132],
    [11.224,-21.769,3.164,2.656,15,5,.128],
    [12.367,-25.207,2.517,2.482,20,1,.138],
    [14.205,-20.611,1.981,1.983,7,2,.075],
    [15.749,-23.502,3.337,2.636,16,3,.078],
    [17.021,-20.556,2.672,2.112,10,2,.055]
  ]
  for(const [x,z,w,d,n,style,turn] of near)block(x,z,w,d,n,.367,style,turn)
  const streetSeed=seed
  for(const [x,z,w,d,n,style,turn] of near){
    const y=y0+.367*n
    if(style===3||style===2){
      // Outdoor air handling ducts and a rooftop safety fence.
      for(let j=0;j<3;j++){
        const X=x-.21+w*.209*j
        box(X,y+.087,z-.24,.244,.151,.56,0x2c3651,0x475674)
        box(X,y+.189,z-.24,.161,.063,.453,0x4e5973,0x646982)
      }
      const where=plan(x,z,w,d,0,turn)
      for(const f of [-1,1]){
        const [u,v]=where.point(w*f*.391,d*.441)
        box(u,y+.188,v,.023,.348,.023,slate,edge)
      }
      const rail=plan(x,z,w*.784,d*.882,.065,turn)
      band(rail.corners,y+.33,.019,0x687a91)
      band(rail.corners,y+.193,.014,0x42526c)
      for(let k=0;k<9;k++){
        const [X,Z]=where.point(w*(k/8-.5)*.781,d*.441)
        box(X,y+.164,Z,.017,.327,.016,0x52607d)
      }
    }
    if(style===3&&n>11){
      const left=x-w*.271,top=y+.241
      box(left,top,z-.02,.504,.464,.655,0x303f61,0x555f76)
      for(let s=0;s<4;s++){
        box(left-.239+s*.143,top+.49,z,.017,.579,.016,slate)
        box(left-.239+s*.143,top+.651,z,.04,.208,.045,0x73819a)
      }
      box(left,top+.472,z,.56,.029,.031,0x647291)
      trace(left,top+.072,z+.318,.364,.042)
    }
  }
  seed=streetSeed
  for(let j=-6;j<=6;j++){
    const x=1.966+3.273*j
    if(j!==0)block(x,-27.937,2.147+rand()*.673,1.608+rand()*.308,6+Math.floor(rand()*8),.349,pick([2,4,1,2]),(rand()-.5)*.145)
  }
  const strips=[[-16.76,1.868],[-14.492,1.934],[-11.66,1.688],[-9.658,1.832],[-7.401,1.702]]
  const avenues=[[-24,-13.11],[-12.537,-6.846],[-5.564,-1.976],[-1.446,1.391],[2.68,6.989],[8.293,14.81],[15.409,23.91]]
  for(let j=0;j<strips.length;j++){
    const [Z,D]=strips[j]
    for(const [left,right] of avenues){
      const count=max(1,Math.round((right-left)/(1.267+rand()*.839)))
      let a=left
      for(let k=0;k<count;k++){
        const b=left+(right-left)*(k+1)/count+(k===count-1?0:(rand()-.5)*.334)
        const x=(a+b)/2,w=b-a-(.108+rand()*.094)
        a=b
        if(abs(x)>abs(Z)*1.182+1.32)continue
        const d=D*(.746+.231*rand()),z=Z+(rand()-.5)*(D-d)
        let n=j>1?rand()<.635?3:4:3+Math.floor(rand()**1.42*5.99)
        if(j===0&&(abs(x-3.13)<1.37||abs(x+9.9)<1.09))n=2
        if(j===1&&abs(x-3.)<1.618)n=rand()<.63?2:3
        if(j===0&&(abs(x-10.32)<1.01||abs(x+4.24)<.827))n=8
        const style=n<5&&rand()<.77?0:pick([1,1,2,5])
        block(x,z,w,d,n,.354+rand()*.035,style,style===0?0:(rand()-.5)*.061)
      }
    }
  }
  finish()
  // Raised road just beyond the last low roof, on piers. Lower streets
  // cross underneath, giving two distinct depths of moving light.
  const deck=-18.548,Y=y0+.967
  box(0,Y-.102,deck,48,.199,1.056,slate,0x4a5273)
  for(const k of [-1,1]){
    box(0,Y+.061,deck+k*.51,48,.139,.041,trim,0x56628c)
    face(0,Y-.087,deck+k*.51+.025,48,.061,ink)
  }
  for(let i=-10;i<=10;i++){
    const x=i*2.19+.73,z=deck+.46
    if(abs(x+6.2)>.76&&abs(x-7.65)>.75)box(x,y0+.419,deck,.216,.84,.62,slate,0x455678)
    box(x,Y+.384,z,.024,.77,.028,trim,edge)
    box(x,Y+.76,z-.133,.027,.028,.27,edge)
    box(x,Y+.745,z-.28,.076,.033,.114,0xf8b463,0xffd98e)
    add(x,Y+.735,z-.28,0xffb971,.32,1.463)
    for(let k=0;k<5;k++){
      const X=x+k*.438
      box(X,Y+.064,z+.062,.029,.131,.037,ink,0x627094)
      if(k===0||k===3)add(X,Y+.074,z+.086,0xff8861,.131,.63)
    }
  }
  for(const x of [-6.19,7.641])for(let i=0;i<12;i++){
    const z=-7.52-i*1.783
    if(abs(z-deck)<.697)continue
    const m=i%2===0?-1:1
    box(x+.531*m,y0+.374,z,.029,.749,.033,slate,edge)
    box(x+.438*m,y0+.744,z,.193,.027,.032,edge)
    add(x+.338*m,y0+.727,z,0xffb577,.226,1.063)
  }
  // Amber street lamps, pale kerbs and short shopfronts border the long
  // sight line beneath the elevated roadway. Keep a gap under its deck.
  const shopLights=[0xffaa6d,0xa7cdef,0xffb35f,0x9ddac6,0xfe9575,0x99acdb]
  for(const f of [-1,1]){
    const x=2.03+.561*f
    box(x,y0+.032,-27.402,.072,.072,34.9,slate,0x626981)
    box(x+.149*f,y0+.026,-27.402,.244,.052,34.9,0x2d3750,0x465171)
    for(let j=0;j<52;j++){
      const z=-11.1-.647*j
      if(z< -19.177&&z> -43.407){
        const c=pick(shopLights),Y=y0+.2
        const h=.346+.271*rand()
        const X=x+f*.242
        box(X+.144*f,y0+h/2,z,.286,h,.628,0x313853,0x516081)
        box(X,Y,z,.037,.228,.576,c)
        box(X-.06*f,y0+h*.84,z,.174,.09,.637,pick([0x633c4f,0x645955,0x374356,0x34464f]),0x536482)
        for(const dz of [-.189,0,.189])box(X-.029*f,Y,z+dz,.024,.316,.018,ink)
        if(rand()<.57)add(X-.081*f,Y+.122,z,c,.2+rand()*.19,.69+rand()*.95)
      }
      if(j%3===0&&abs(z-deck)>.89){
        box(x,y0+.354,z,.022,.7,.025,slate,edge)
        box(x-.111*f,y0+.722,z,.236,.023,.023,0x627498)
        box(x-.229*f,y0+.709,z,.097,.047,.051,0xffdd99)
        add(x-.229*f,y0+.706,z,0xffb86c,.461,2.21)
      }
      if(j%5===2&&abs(z-deck)>.88){
        const y=y0+.451,X=x+f*.041
        box(X,y-.223,z,.027,.45,.037,slate)
        for(let k=0;k<9;k++){
          const p=rand()*.134,Q=.075+rand()*.093,a=2*PI*k/9
          const u=X+cos(a)*p,v=z+sin(a)*p,Y=y+.18*rand()
          const b=[u,Y+Q,v],c=pick([0x1c3346,0x243847,0x2a4355])
          for(let m=0;m<6;m++){
            const pt=i=>[u+Q*cos(-PI*i/3),Y,v+Q*sin(-PI*i/3)]
            quad(pt(m),pt(m+1),b,b,c,.926,.466)
          }
        }
      }
    }
    for(const z of [-14.645,-20.351,-31.867]){
      box(x,y0+.453,z,.03,.916,.044,0x53617b)
      box(x-.175*f,y0+.896,z,.369,.025,.023,slate)
      box(x-.319*f,y0+.864,z,.224,.081,.068,ink,edge)
      add(x-f*.391,y0+.868,z+.047,z< -31?0xef5339:0x4ec88f,.236,2.04)
    }
  }
  for(const z of [-14.364,-20.141,-31.49])for(let j=0;j<9;j++)
    roofPlate(1.574+j*.114,y0+.047,z,.06,.263,0xd3bfd8,.27)
  // A few lit name plates are kept at actual letter sizes. This sheet
  // stays separate from the curtain walls so all labels need one draw.
  const board=document.createElement('canvas');board.width=768;board.height=512
  const ctx=board.getContext('2d'),P=[],U=[],I=[]
  const panels=[
    ['東 都 銀 行','#a3d6e3','#274665'],['武蔵野ビル','#ffd89e','#463441'],
    ['HOTEL','#ffd595','#593c48'],['中央会館','#dde7d5','#25415c'],
    ['カラオケ','#ffcd9c','#754151'],['喫　茶','#fbd7a6','#5b3742'],
    ['珈琲','#f0cda3','#64474d'],['書 店','#a3ccdf','#1f485d'],
    ['薬 局','#f5deba','#43595e'],['駐車場','#ffd68f','#293449']
  ]
  for(let j=0;j<panels.length;j++){
    const [text,tint,c]=panels[j],x=j%2*384,y=Math.floor(j/2)*100
    ctx.fillStyle=c;ctx.fillRect(x,y,384,100)
    ctx.strokeStyle='#e7c793';ctx.lineWidth=2;ctx.strokeRect(x+5,y+5,374,90)
    ctx.font='600 71px Arial,"Yu Gothic","Meiryo","Microsoft YaHei",sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.shadowBlur=9;ctx.shadowColor=tint;ctx.fillStyle=tint
    ctx.fillText(text,x+192,y+53,338);ctx.shadowBlur=0
  }
  function sign(x,y,z,w,j){
    const a=x-w/2,b=x+w/2,u=j%2*.5,v=1-Math.floor(j/2)*100/512,h=w*.25,k=P.length/3
    P.push(a,y,z,b,y,z,b,y+h,z,a,y+h,z);I.push(k,k+1,k+2,k,k+2,k+3)
    U.push(u+.004,v-.191,u+.496,v-.191,u+.496,v-.004,u+.004,v-.004)
    box(x,y+h/2,z-.041,w+.039,h+.028,.075,ink,edge)
    for(const f of [-1,1])box(x+w*f*.367,y-.064,z-.061,.018,.178,.026,0x364861)
    add(x,y+.525*h,z+.023,j%3?0xffb576:0xb8d4ff,.348,.554)
  }
  sign(-5.243,1.142,-20.99,1.126,0)
  sign(-2.083,-2.926,-20.467,.937,1)
  sign(4.927,-.306,-24.242,1.224,2)
  sign(8.231,-.988,-19.837,.925,3)
  sign(.202,-4.039,-20.34,.772,4)
  sign(-9.365,-1.106,-20.281,.866,6)
  sign(11.546,-.308,-20.866,.831,7)
  for(let i=0;i<3;i++)sign(2.847,-5.302+i*.263,-19.307,.721,[5,8,9][i])
  const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const labels=new T.BufferGeometry()
  labels.setAttribute('position',new T.Float32BufferAttribute(P,3));labels.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  labels.setIndex(I)
  const signs=new T.Mesh(labels,new T.MeshBasicMaterial({map,color:new T.Color(1.19,1.19,1.19)}))
  signs.name='Room • rooftop lettering'
  parent.add(signs)
  const pos=[],uv=[],idx=[],route=[]
  function road(x,y,z,length,w,vertical=false){
    const h=pos.length/3
    for(const [s,r]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const u=s*length*.5,v=r*w*.5
      if(vertical)pos.push(x+v,y,z+u)
      else pos.push(x+u,y,z-v)
      uv.push(u,r)
      route.push(x+.429*z)
    }
    idx.push(h,h+1,h+2,h,h+2,h+3)
  }
  road(0,Y+.014,deck,47.8,.925)
  road(0,y0+.013,-13.081,39.6,.854)
  for(const x of [-6.181,7.637])road(x,y0+.026,-18.556,24.17,.972,true)
  road(2.03,y0+.038,-27.797,36.373,1.053,true)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('route',new T.Float32BufferAttribute(route,1))
  g.setIndex(idx)
  const mat=new T.ShaderMaterial({
    uniforms:{t:clock},
    vertexShader:`attribute float route; varying vec2 lane; varying float offset;
      void main(){lane=uv;offset=route;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 lane; varying float offset;uniform float t;
      void main(){
        vec2 uv=lane;
        float x=uv.x,y=abs(uv.y),signY=sign(uv.y);
        vec3 street=vec3(.016,.024,.057);
        float bars=1.-smoothstep(.018,.056,y);
        float curb=smoothstep(.82,.87,y)*(1.-smoothstep(.89,.93,y));
        street+=vec3(.16,.131,.105)*(.31*curb+bars*.4*step(.55,fract(x*1.96)));
        float distanceToLight=abs(fract((x-.73)/2.19+.5)-.5)*2.19;
        street+=vec3(.265,.12,.052)*exp(-distanceToLight*3.3-y*y);
        float spacing=(signY>0.?2.714:2.276)+.447*sin(offset*1.35);
        float vel=(signY>0.?1.202:1.487)+.153*cos(offset);
        float index=(x*signY-vel*t+offset*4.381)/spacing+.5;
        float n=fract(sin(floor(index)*16.574+signY*76.775)*753.798);
        float car=(fract(index)-.5-.406*(n-.5))*spacing;
        float row=abs(y-.46-.073*n),pair=abs(row-.132);
        float gloss=exp(-4.76*abs(car-.388)-4.56*row);
        float blink=exp(-26.*abs(car-.195)-13.*pair);
        float tail=exp(-21.*abs(car+.195)-12.*pair);
        float wetness=.35+.65*pow(abs(cos(x*62.95-y*4.52)),.5);
        float spill=exp(-6.2*abs(car+.264)-7.1*row);
        street+=mix(vec3(4.69,3.41,2.27),vec3(2.13,3.23,4.71),n)*(blink+.093*gloss*wetness);
        street+=vec3(2.171,.131,.047)*(tail+.132*spill*wetness);
        float roof=(1.-smoothstep(.105,.151,abs(car)))*(1.-smoothstep(.135,.191,row));
        street+=vec3(.077,.116,.169)*roof*(n+.167);
        street+=vec3(.046,.029,.018)*wetness;
        gl_FragColor=vec4(street,1.);
      }`
  })
  const mesh=new T.Mesh(g,mat)
  mesh.name='Room • late traffic'
  parent.add(mesh)
}
