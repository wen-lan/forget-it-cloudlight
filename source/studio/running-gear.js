import * as T from 'three'

// Both lines use the section of the Chuo viaduct in city.js, in metres.
export const trackCentre=.534,railTop=-1.100
const radius=.422,axleY=railTop+radius,offset=1.06
const sides=[-1,1],centres=[]
for(let j=0;j<3;j++)for(const d of [2.22,15.34])centres.push(-18*j-.19-d)
const {sin,cos,PI}=Math
const blue='#36405b',gun='#273047',deep='#101625',grey='#53627b'
const tint=(color,factor)=>new T.Color(color).multiplyScalar(factor)
const matrix=new T.Matrix4()

// Wheel angle comes from distance, including when seeking or playing in reverse.
export function turnWheelsets(wheels,travelZ){
  const angle=travelZ/radius
  matrix.makeRotationX(angle)
  let i=0
  for(const z of centres)for(const k of sides){
    wheels.setMatrixAt(i++,matrix.setPosition(0,axleY,z+k*offset))
  }
  wheels.instanceMatrix.needsUpdate=true
}

export function runningGear(train,batch){
  // Reuse one mesh per part on all cars, including the clone in the clouds.
  function repeat(name,count,build){
    const holder=new T.Group(),part=batch(holder)
    build(part)
    part.finish()
    const {geometry,material}=holder.children[0]
    const mesh=new T.InstancedMesh(geometry,material,count)
    mesh.name=name
    material.roughness=.55
    material.metalness=.34
    material.envMapIntensity=.29
    // Ambient occlusion under the floor, cool reflections down the axle
    // housings, and a faint strip of peach light reflected from below.
    const base=material.onBeforeCompile
    material.onBeforeCompile=function(s,renderer){
      base.call(this,s,renderer)
      s.vertexShader='varying vec3 bogieP;\n'+s.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\nbogieP=(instanceMatrix*vec4(position,1.)).xyz;')
      s.fragmentShader='varying vec3 bogieP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        float exposed=smoothstep(.25,1.01,abs(bogieP.x));
        float sky=1.-smoothstep(-.71,-.12,bogieP.y);
        float edge=clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);
        vec3 surface=normalize(inverseTransformDirection(normal,viewMatrix));
        float canopy=smoothstep(-.56,-.24,bogieP.y);
        outgoingLight*=(.47+.22*exposed+.19*sky)*(1.-.24*canopy);
        outgoingLight+=vec3(.008,.014,.031)*edge*edge*sky;
        outgoingLight+=vec3(.033,.014,.009)*max(0.,-surface.y)*sky*(.28+.72*exposed);
        #include <opaque_fragment>`)
    }
    material.customProgramCacheKey=()=>'chuo-running-gear'
    train.add(mesh)
    return mesh
  }
  // Revolve a solid cross section around the lateral axis. A pair of points
  // with equal radius creates the tread, equal X creates the side face.
  function lathe(q,m,y,z,rows,n){
    const at=(row,a)=>[m*row[0],y-row[1]*cos(a),z+row[1]*sin(a)]
    for(let j=1;j<rows.length;j++){
      const r=rows[j-1],s=rows[j]
      for(let i=0;i<n;i++){
        const a=2*PI*i/n,b=2*PI*(i+1)/n
        q(at(r,a),at(r,b),at(s,b),at(s,a),r[2],r[2],s[2],s[2])
      }
    }
  }
  const wheels=repeat('Chuo wheelsets',centres.length*2,({quad:q,beam:p})=>{
    p([-.953,0,0],[.953,0,0],.091,'#29324a',10)
    for(const m of sides){
      // Full dished web, thick hub and a muted ring of fasteners. The
      // rotating web overlaps the inside shoulder of the tread by 9 mm.
      lathe(q,m,0,0,[
        [.461,.081,gun],[.461,.348,'#151c30'],[.555,.356,'#151a2a'],
        [.571,.299,'#505c72'],[.564,.158,gun],[.621,.143,grey],
        [.635,.089,'#1e283b']
      ],24)
      for(let i=0;i<8;i++){
        const a=i*PI/4,r=.257,h=.021
        const facet=(x,t,l)=>[m*x,(r+l)*cos(a)-t*sin(a),(r+l)*sin(a)+t*cos(a)]
        q(facet(.577,-h,-h),facet(.577,h,-h),facet(.577,h,h),facet(.577,-h,h),deep,deep,blue,blue)
      }
      // One faded witness mark moves with the rotating wheel centre.
      const X=m*.575
      q([X,-.238,.101],[X,-.252,.074],[X,-.301,.092],[X,-.292,.121],'#656779')
    }
  })
  wheels.instanceMatrix.setUsage(T.DynamicDrawUsage)
  turnWheelsets(wheels,0)
  const bogies=repeat('Chuo bogies',centres.length,({box:b,beam:p,quad:q})=>{
    b(0,-.345,0,.82,.335,3.28,deep,gun)
    b(0,-.463,0,1.644,.208,.74,'#10172b',blue)
    for(const k of sides){
      const z=k*offset
      // Brake cylinder and its cradle, clear of the rotating axle.
      p([-.388,-.593,z-k*.354],[.388,-.593,z-k*.354],.196,gun,10)
      b(0,-.669,z-k*.492,.621,.133,.233,deep,'#414b62')
      for(const m of sides){
        // The tread is axisymmetric. Keep its bottom generator exactly on
        // the rail rather than letting a rotating polygon bounce above it.
        // The deeper flange sits inside the inner edge of the rail head.
        lathe(q,m,axleY,z,[
          [.444,.333,deep],[.439,.440,gun],[.452,.452,'#47536a'],
          [.466,.451,'#24283e'],[.474,radius,'#747e90'],
          [.594,radius,'#777f98'],[.611,.415,'#445068'],
          [.614,.367,'#222a41'],[.577,.343,'#111526'],[.444,.333,deep]
        ],32)
      }
    }
    for(const m of sides){
      const x=m*.893
      // The bolster hangs between the wheelsets on twin air springs.
      b(x,-.437,0,.228,.187,2.628,'#1a2033','#596680')
      b(x,-.516,0,.284,.046,2.83,'#131b30',grey)
      b(x,-.334,0,.264,.036,2.704,blue,'#78869c')
      b(x,-.219,0,.591,.085,.774,deep,grey)
      b(x,-.603,0,.321,.162,.651,'#192137','#485871')
      for(let i=0;i<4;i++){
        const y=-.332+i*.051
        p([x+.056*m,y,0],[x+.056*m,y+.045,0],i===0||i===3?.259:.244,i===0||i===3?grey:'#192039',12)
      }
      b(x,-.128,0,.564,.043,.653,gun,'#88919f')
      b(m*1.041,-.447,0,.071,.126,.536,gun,blue)
      b(m*1.084,-.438,-.082,.017,.063,.195,'#917660','#d6b579')
      for(const k of sides){
        const z=k*offset
        // Side frames carry the outboard axle boxes. Cylindrical caps sit
        // concentrically with each wheel and its through axle.
        b(x,-.611,z,.304,.291,.383,gun,'#4d5972')
        b(x,-.479,z,.329,.067,.461,'#222a41','#778299')
        lathe(q,m,axleY,z,[
          [.952,.148,deep],[1.037,.161,grey],[1.058,.14,'#28324d'],
          [1.072,.104,'#4a5771'],[1.08,.089,gun],[1.08,0,'#435064']
        ],14)
        for(let i=0;i<4;i++){
          const a=i*PI*.5+.785
          b(m*1.073,axleY+.114*cos(a),z+.114*sin(a),.023,.031,.031,blue,'#9fa8b6')
        }
        b(m*.876,-.687,z-k*.223,.181,.106,.488,deep,'#465269')
        p([m*1.025,-.584,k*.242],[m*1.025,-.684,k*.967],.037,grey,6)
        p([m*1.025,-.583,k*.231],[m*1.025,-.642,k*.665],.051,'#303854',8)
        const springZ=z-.337*k
        b(m*.929,-.573,springZ,.178,.261,.139,deep,gun)
        for(let i=0;i<5;i++){
          const y=-.677+i*.051
          p([m*.945,y,springZ],[m*.945,y+.032,springZ],.108,tint('#8790a1',.54+.064*i),8)
        }
        // Outer hangers, cables and a thin, sky-lit tie rod.
        b(x,-.512,k*1.372,.178,.246,.135,deep,blue)
        p([x,-.58,k*1.37],[x,-.815,k*1.281],.027,grey,5)
        p([x,-.815,k*1.281],[x,-.823,k*.882],.026,blue,5)
        p([m*1.018,-.28,k*.234],[m*1.018,-.435,k*.967],.021,'#7a8496',5)
      }
    }
  })
  centres.forEach((z,i)=>bogies.setMatrixAt(i,matrix.makeTranslation(0,0,z)))
  railOcclusion(train)
}

// A rail-width film of shadow rolls along the crown directly beneath each
// bogie. The denser core follows each tyre contact patch, not the sleepers.
function railOcclusion(train){
  const geom=new T.BoxGeometry(.120,.068,4.51)
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`varying float z;
    void main(){
      z=position.z;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying float z;
    void main(){
      float d=abs(abs(z)-1.06);
      float shade=.42*(1.-smoothstep(.99,2.25,abs(z)))+.49*(1.-smoothstep(.08,.61,d));
      gl_FragColor=vec4(.003,.005,.012,shade);
    }`
  })
  const contact=new T.InstancedMesh(geom,mat,centres.length*2)
  let i=0
  for(const z of centres)for(const m of sides){
    contact.setMatrixAt(i++,matrix.makeTranslation(trackCentre*m,railTop-.032,z))
  }
  contact.name='Wheel contact'
  train.add(contact)
}
