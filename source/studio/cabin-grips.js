import * as T from 'three'

const railY=2.165,hingeY=railY-.041
const {sin,cos,PI}=Math

// The rail clamps belong to the fixed carriage. Only the strap below each
// pin can swing. Two lengths share the same moulded lower grip.
export function carriageGrips(interior,batch,{box,beam}){
  const positions=[[],[]]
  function grip(x,z,short){
    beam([x,railY,z-.024],[x,railY,z+.024],.026,'#b3b1b9',10)
    for(const d of [-1,1]){
      box(x+d*.012,railY-.031,z,.008,.041,.039,'#534b55','#c9c6c8')
      box(x+d*.018,hingeY,z,.005,.013,.013,'#5e606e','#e5dbca')
    }
    beam([x-.019,hingeY,z],[x+.019,hingeY,z],.007,'#838795',8)
    positions[+short].push({x,z,phase:.053*z+.092*sin(z*3.56+x*.8),gain:.94+.06*cos(z*2.46-x)})
  }
  function makeGrip(short){
    const holder=new T.Group(),part=batch(holder)
    const {box:b,quad:q,beam:p}=part
    const y=(short?-.318:-.423)+railY-hingeY
    // Folded double web, lighter stitching along the turned edges.
    for(const d of [-1,1]){
      b(.004*d,y*.5+.012,0,.005,-y-.018,.032,'#403b49','#6f6873')
      for(const side of [-1,1])b(.0067*d,y*.5+.024,.0128*side,.0008,-y-.078,.0015,'#716471','#968877')
    }
    b(0,y+.033,0,.026,.067,.044,'#302d3d','#655d66')
    b(0,y+.005,0,.033,.018,.048,'#242232','#484453')
    for(const h of [.025,.047]){
      p([-.015,y+h,0],[.015,y+h,0],.006,'#c0b8ac',8)
      for(const d of [-1,1])b(.015*d,y+h,0,.0016,.008,.008,'#837985','#e2d7c7')
    }
    // Sweep a continuous rounded profile around the triangular handhold.
    const curve=new T.CatmullRomCurve3([
      [0,.002],[-.019,-.006],[-.051,-.058],[-.067,-.087],[-.067,-.104],
      [-.054,-.114],[0,-.115],[.054,-.114],[.067,-.104],[.067,-.087],
      [.051,-.058],[.019,-.006]
    ].map(([z,h])=>new T.Vector3(0,y+h,z)),true)
    const tones=['#363345','#555363','#454451','#302f41','#282536','#201e32','#17182a','#252538']
    let prev
    for(let i=0;i<=24;i++){
      const t=i/24,pos=curve.getPoint(t),dir=curve.getTangent(t)
      const loop=[],radius=.0109+.0023*T.MathUtils.smoothstep(y-pos.y,.089,.115)
      for(let k=0;k<8;k++){
        const a=k*PI/4,s=sin(a)*radius
        loop.push([cos(a)*radius,pos.y+dir.z*s,pos.z-dir.y*s])
      }
      if(prev)for(let k=0;k<8;k++){
        const n=(k+1)%8
        q(prev[k],loop[k],loop[n],prev[n],tones[k],tones[k],tones[n],tones[n])
      }
      prev=loop
    }
    part.finish()
    const {geometry,material}=holder.children[0]
    material.metalness=.08
    material.roughness=.78
    material.envMapIntensity=.15
    const mesh=new T.InstancedMesh(geometry,material,positions[short].length)
    mesh.name=short?'Cabin short grips':'Cabin long grips'
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    interior.add(mesh)
    return mesh
  }
  function mount(){
    const grips=[makeGrip(0),makeGrip(1)]
    const matrix=new T.Matrix4(),angle=new T.Euler(0,0,0,'ZXY')
    // Distance, not a sampled beat envelope, determines the phase. Integer
    // harmonics close exactly on the 2400 m travel wrap. Seeking, frame rate
    // changes and the reflected camera therefore give the same matrices.
    function pose(distance){
      const p=distance*(2*PI/2400)
      for(let k=0;k<grips.length;k++){
        const mesh=grips[k],row=positions[k]
        for(let i=0;i<row.length;i++){
          const {x,z,phase,gain}=row[i]
          const a=phase+.081*k
          angle.x=gain*(.023*sin(82*p-a)+.007*sin(157*p-1.73*a+.47))
          angle.z=gain*(.017*sin(63*p-.54*a+.37)+.006*sin(119*p-a-.4))
          angle.y=.008*sin(48*p-.8*a+x)
          mesh.setMatrixAt(i,matrix.makeRotationFromEuler(angle).setPosition(x,hingeY,z))
        }
        mesh.instanceMatrix.needsUpdate=true
      }
    }
    pose(0)
    return pose
  }
  return {grip,mount}
}
