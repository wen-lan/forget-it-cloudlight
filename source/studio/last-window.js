// 雨の路地 • balcony, planting, storm shutters and wet utility lines.
// Static geometry shares the street atlas. Only the reflections of the room
// are switched off with the window. No new light is left over after the cut.
export function lastWindow(home,geom,glow){
 const steel=0x465579,ink=0x13182c,rain=0x778cb0
 geom(home,({box,face,rod,ball,wire,ring,quad})=>{
  for(const y of [4.983,1.791])for(const x of [-2.658,-.148,2.362]){
   for(const s of [-1,1]){
    box(x+s*1.112,y,-13.646,.065,2.007,.136,ink)
    box(x,y+s*.964,-13.623,2.28,.069,.17,steel,rain)
    box(x+s*1.082,y,-13.563,.016,1.944,.018,steel)
   }
   box(x,y,-13.563,.038,1.917,.056,0x24273b)
   box(x,y+.92,-13.57,2.17,.048,.077,0x181d2e)
   box(x,y-.61,-13.57,2.16,.018,.025,0x303344)
   box(x,y+1.07,-13.601,2.38,.144,.288,0x26304e,steel)
   for(let i=0;i<5;i++)box(x,y+1.015+.026*i,-13.45,2.32,.013,.021,steel)
  }
  for(const x of [-3.908,3.636]){
   rod([x,0,-13.36],[x,6.63,-13.36],.067,steel,.067,14)
   for(let i=0;i<6;i++)box(x,.63+i*1.1,-13.435,.168,.036,.322,0x424d70)
  }
  for(const y of [3.826,3.91,6.58])box(-.15,y,-12.577,8.03,.036,.05,steel,rain)
  for(const x of [-3.98,-1.48,1.161,3.72])box(x,4.29,-12.639,.051,.701,.057,ink)
  for(const x of [-2.68,2.64]){
   box(x,4.311,-13.27,.825,.604,.321,steel)
   for(let j=0;j<2;j++)box(x-.29+j*.58,4.012,-13.26,.088,.065,.438,ink)
   for(let i=0;i<15;i++)box(x,4.09+.029*i,-13.102,.76,.011,.013,0x293453)
   for(let i=0;i<6;i++)ring(x-.09,4.307,-13.079,.034+.033*i,.006,0x505e75)
   wire([x+.355,4.36,-13.27],[x+.607,4.95,-13.642],.12,.045,0x505579)
  }
  wire([-5.4,6.994,-8.26],[4.21,6.03,-9.83],.46,.017,ink,26)
  wire([-5.4,7.149,-8.26],[4.21,6.11,-9.83],.532,.009,ink,26)
  for(const side of [-1,1]){
   const x=side*3.17,z=-6.45
   box(x,2.71,z,.52,5.42,6.39,0x1c2640)
   rod([x-side*.288,.05,z],[x-side*.288,5.59,z],.044,steel)
   for(const y of [2.13,4.34]){
    box(x-side*.324,y,z,.22,.645,.671,0x3a4560)
    for(let n=0;n<13;n++)box(x-side*.44,y-.26+.043*n,z,.024,.019,.632,0x16203d)
   }
  }
  // Two groups of narrow leaves, a climbing vine hanging over the rail.
  let seed=223
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(const [x,y,z,w,h] of [[-1.37,4.03,-12.971,.38,.79],[-1.82,4.03,-12.92,.28,.51],[1.765,4.03,-12.929,.334,.66],[1.101,4.653,-12.628,.52,.235]]){
   box(x,y+w*.289,z,w,.61*w,.24,0x693e41)
   box(x,y+.595*w,z,w*1.05,.05,.258,0x805344)
   for(let i=0;i<10;i++){
    const a=r()*6.28,s=.24*r(),u=x+s*Math.cos(a),v=z+.12*Math.sin(a),b=y+.57*w+h*(.41+.68*r())
    rod([x,y+.5*w,z],[u,b,v],.0095,0x1e3136,.004)
    for(let j=0;j<5;j++){
     const q=a+j*2.39,l=.084+.098*r(),e=Math.cos(q)*l,f=Math.sin(q)*l
     const m=b-j*.059
     quad([u,m,v],[u+e*.5-f*.29,m+.069,v+f*.5+e*.29],[u+e,m+.03+r()*.06,v+f],[u+e*.49+f*.31,m-.012,v+f*.5-e*.31],r()>.33?0x295050:0x487875,'flat',.48,1.32)
    }
   }
  }
 })
 const spill=geom(home,({box,face})=>{
  box(-.148,4.619,-12.642,2.34,.017,.024,0xe6a65c)
  box(-.148,3.974,-12.639,2.324,.014,.019,0xa3704e)
  for(let j=-5;j<=5;j++)box(-.148+j*.201,4.28,-12.68,.007,.584,.008,0x8c5e4d)
  for(const x of [-1.204,.901])box(x,4.992,-13.522,.015,1.904,.012,0xe6a675)
 })
 const halo=glow(home,-.16,4.987,-13.31,0xff9b4c,4.74,.223,2.74)
 return lit=>{spill.visible=halo.visible=lit}
}
