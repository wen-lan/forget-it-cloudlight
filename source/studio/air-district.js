import {glassSky} from './sky-probes'
import * as T from 'three'

// The clouds part over different parts of the same continuous district.
// The streets, roof plates and walls all use the same curved cadastral grid.
export function airDistrict(scene,rand,geometry,lights,clock){
  // Keep the original random stream for the subsequent star field in dusk.
  for(let i=0;i<86468;i++)rand()
  let seed=912417
  const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const choose=a=>a[Math.floor(R()*a.length)]
  const {sin,cos,exp,abs,max,min,round,hypot}=Math
  const city=new T.Group()
  scene.add(city)
  const {box,quad,draw}=geometry(city)
  const P=[],C=[],Radii=[],base=-27
  const lamp=(x,y,z,hex,r,s)=>{
    const c=new T.Color(hex).multiplyScalar(s)
    P.push(x,base+y,z);C.push(c.r,c.g,c.b);Radii.push(r)
  }
  const V=(p,h)=>[p[0],base+h,p[1]]
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  const dist=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
  const map=(x,z)=>[
    x-.106*z+3.41*sin(.071*z+.73)+1.65*cos(.123*z+.006*x)+.78*sin(x*.091),
    z-.201*x+2.55*sin(.088*x+.029*z)+.67*sin(.175*x-.033*z)
  ]
  const glass=[],uv=[],desc=[],indices=[]
  const roofs=[],roofUV=[],roofIDs=[],roofIndex=[]
  const asphalt=[],rdUV=[],lanes=[],rdI=[]
  const heat=[0xffbc74,0xff9362,0xffd78c,0xfbb08b,0xb4deff,0x82ceef,0xfcb27d]
  function face(a,b,y,h,kind,id,shine){
    const i=glass.length/3,cols=max(2,round(dist(a,b)*(kind>=3?5.58:4.14))),stories=max(1,round(h*3.42))
    glass.push(...V(a,y),...V(b,y),...V(b,y+h),...V(a,y+h))
    uv.push(0,0,cols,0,cols,stories,0,stories)
    for(let j=0;j<4;j++)desc.push(kind,id,shine,j<2?0:1)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function lid(A,B,D,F,y,Y,id,shade=1){
    const i=roofs.length/3
    roofs.push(...V(A,y),...V(B,y),...V(D,Y),...V(F,Y))
    roofUV.push(0,0,1,0,1,1,0,1)
    for(let j=0;j<4;j++)roofIDs.push(id,shade)
    roofIndex.push(i,i+1,i+2,i,i+2,i+3)
  }
  function route(a,b,x0,x1,y,type,id){
    const i=asphalt.length/3
    for(const q of [a[0],a[1],b[1],b[0]])asphalt.push(...V(q,y))
    rdUV.push(x0,-1,x0,1,x1,1,x1,-1)
    for(let j=0;j<4;j++)lanes.push(type,id)
    rdI.push(i,i+1,i+2,i,i+2,i+3)
  }
  const river=18.9,leftBank=16.87,rightBank=20.93
  const cols=[-137,-121,-108,-96,-85,-71,-62,-51,-44,-34,-27,-18,-6,3,10,leftBank,rightBank,27,38,52,64,78,89,101,119,138]
  const rows=[-225,-209,-190,-174,-160,-146,-135,-122,-113,-104,-93,-86,-76,-66,-56,-43,-34,-27,-15,-6,3,16,31,49,72]
  // Through routes meander across the housing blocks. On the east bank a
  // continuous stream of moving lamps follows the changing width of the river.
  function avenue(axis,n,low,high,w,type,id){
    const sample=(x,s=0)=>axis?map(n+s,x):map(x,n+s)
    const N=Math.ceil((high-low)/.75)
    let last=null
    for(let j=0;j<=N;j++){
      const t=low+(high-low)*j/N
      const width=type===3?w+.44*sin(t*.091):w
      const now=[sample(t,-width/2),sample(t,width/2)]
      if(last)route(last,now,t-(high-low)/N,t,type===3?.017:axis?.108:type===2?.231:.124,type,id)
      for(let k=0;k<2;k++){
        const q=now[k]
        if(type===3||j%2===k){
          if(R()<.77)lamp(q[0],.297,q[1],choose(heat),type===2?.379:.276,.93+R()*1.63)
        }
      }
      last=now
    }
  }
  avenue(1,river,-225,72,4.15,3,0)
  const widths=cols.map((x,j)=>j===15||j===16?.417:j%4===2?1.31:.54+.192*R())
  const depths=rows.map((z,j)=>j%3===1?1.298:.577+.22*R())
  for(let j=0;j<cols.length;j++)avenue(1,cols[j],-225,72,widths[j],widths[j]>.9?2:1,j+.4)
  for(let j=0;j<rows.length;j++){
    const z=rows[j],w=depths[j]
    if(w>.88)avenue(0,z,-137,138,w,2,j+11)
    else {
      avenue(0,z,-137,leftBank,w,1,j+11)
      avenue(0,z,rightBank,138,w,1,j+23)
    }
  }
  function houses(x0,z0,x1,z1,core,flavor,rich,level=0){
    const w=x1-x0,d=z1-z0
    // Cut each superblock recursively. Secondary lanes are part of each
    // subdivision, including the short access lanes between two neighbours.
    // Keep the tall office cores legible, but split the low residential
    // blocks into much narrower plots. Preserve the river and access lanes.
    const threshold=(rich?1.20:2.01)+.59*flavor+core*.92
    if(level<9&&max(w,d)>threshold*(1.07+.476*R())){
      const split=w/d>.83+.386*R()
      const f=.356+.288*R(),m=split?x0+w*f:z0+d*f
      const gap=level===0?.136:level===1?.088:.044
      if(split){
        if(rich&&level<2)route([map(m-gap,z0),map(m+gap,z0)],[map(m-gap,z1),map(m+gap,z1)],z0,z1,.056,0,m)
        houses(x0,z0,m-gap,z1,core,flavor,rich,level+1)
        houses(m+gap,z0,x1,z1,core,flavor,rich,level+1)
      }else{
        if(rich&&level<2)route([map(x0,m-gap),map(x0,m+gap)],[map(x1,m-gap),map(x1,m+gap)],x0,x1,.054,0,m)
        houses(x0,z0,x1,m-gap,core,flavor,rich,level+1)
        houses(x0,m+gap,x1,z1,core,flavor,rich,level+1)
      }
      return
    }
    const u=(x0+x1)/2,v=(z0+z1)/2
    const [x,z]=map(u,v)
    const size=min(w,d),large=size>1.187
    const tower=core>.167&&large&&R()<.24+.56*core
    // Let a few deep diagonals catch direct views down to the pavement.
    const avenueDistance=min(abs(u+62),abs(u+27),abs(u-10),abs(u-38),abs(v+104),abs(v+66),abs(v+43))
    const heightScale=.46+.54*min(1,avenueDistance*.212)
    const h=(tower?3.915+(4.81+5.17*R())*core: .51+.92*R()+R()**2*(flavor*3.92+1.09)+R()**9*2.534)*heightScale
    const kind=tower?3+Math.floor(R()*2):h<1.45?0:Math.floor(R()*3)+1
    const id=round(R()*65530),X=x0+w*(.033+.046*R()),Z=z0+d*(.026+.048*R())
    const a=map(X,z1-d*.046),b=map(x1-w*.038,z1-d*.046),c=map(x1-w*.038,Z),e=map(X,Z)
    function walls(A,B,C,D,y,H){
      face(A,B,y,H,kind,id,.916)
      face(B,C,y,H,kind,id+73,1.12)
      face(C,D,y,H,kind,id+111,.773)
      face(D,A,y,H,kind,id+45,.784)
    }
    walls(a,b,c,e,0,h)
    let peak=h
    if(kind===0&&R()<.69){
      const k=.484+.156*R()
      const p=mix(a,e,k),q=mix(b,c,k),rise=min(.298,size*.226)
      lid(a,b,q,p,h,h+rise,id,.831)
      lid(p,q,c,e,h+rise,h,id,.522)
      quad(V(b,h),V(c,h),V(q,h+rise),V(q,h+rise),0x353757)
      quad(V(e,h),V(a,h),V(p,h+rise),V(p,h+rise),0x343958)
    }else{
      lid(a,b,c,e,h,h,id)
      if(h>4.6&&large&&R()<.461){
        const t=.109+.16*R(),A=mix(a,c,t),B=mix(b,e,t),C=mix(c,a,t),D=mix(e,b,t),height=.421+.543*R()
        walls(A,B,C,D,h,height)
        peak+=height
        lid(A,B,C,D,peak,peak,id+17,.921)
      }
      if(rich&&h>1.936&&size>.824&&R()<.579){
        const W=min(w*.241,.622),D=min(d*.217,.459)
        box(x,base+peak+.068,z,W,.136,D,0x333755,0x77738d)
        if(R()<.32)lamp(x,peak+.148,z,choose(heat),.188,.961)
      }
      if(h>6.82){
        box(x,base+peak+.29,z,.034,.545,.039,0x282d46)
        lamp(x,peak+.577,z,0xff3741,.517,2.83)
        if(R()<.574){
          const U=mix(a,c,.112),V=mix(b,e,.112)
          lamp(U[0],h+.07,U[1],0xff524b,.371,1.68)
          lamp(V[0],h+.07,V[1],0xff524b,.371,1.68)
        }
      }
    }
    if(R()<.326||tower){
      const corner=R()<.5?a:c
      lamp(corner[0],.29,corner[1],choose(heat),.189+.167*R(),.885+R())
    }
  }
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<cols.length-1;i++){
    if(i===15)continue
    const x0=cols[i]+widths[i]*.49,x1=cols[i+1]-widths[i+1]*.49
    const z0=rows[j]+depths[j]*.49,z1=rows[j+1]-depths[j+1]*.49
    const x=(x0+x1)/2,z=(z0+z1)/2
    const center=(u,v,r)=>exp(-((x-u)**2+(z-v)**2)/r)
    const core=min(1,center(7,-66,372)+center(37,-106,287)+center(-44,-76,149)+center(-18,-39,104)+center(64,-46,326))
    const flavor=min(1,.14+.667*R()**1.47+core*.792)
    houses(x0,z0,x1,z1,core,flavor,abs(x)<94&&z> -171&&z<29)
  }
  // The paving extends past all plots and carries only short alleys and
  // muted shop-floor light. It is visible between the small rooflines.
  route([[-173,-274],[171,-274]],[[-173,111],[171,111]],-274,111,-.048,-1,0)
  function batch(name,vertices,tex,aux,size,index,fragment,extra={}){
    const g=new T.BufferGeometry()
    for(const [key,data,n] of [['position',vertices,3],['uv',tex,2],['desc',aux,size]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
    g.setIndex(index)
    const m=new T.ShaderMaterial({
      side:size===2?T.DoubleSide:T.FrontSide,
      uniforms:{time:clock,...extra},
      vertexShader:`
        attribute vec${size} desc;varying vec${size} v;varying vec2 p;
        varying vec3 world;varying vec3 local;varying float dist;
        void main(){
          vec4 eye=modelViewMatrix*vec4(position,1.);
          v=desc;p=uv;local=position;world=(modelMatrix*vec4(position,1.)).xyz;dist=-eye.z;
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:`
        varying vec${size} v;varying vec2 p;varying vec3 world;varying vec3 local;varying float dist;
        uniform float time;
        float h(vec2 p){
          vec3 t=fract(p.xyx*vec3(.1721,.1377,.1137));
          t+=dot(t,t.yzx+19.19);return fract((t.x+t.y)*t.z);
        }
        float strip(float x,float w,float d){
          return clamp((w-abs(x))/max(.0001,d)+.5,0.,min(1.,2.*w/max(.0001,d)));
        }
        vec4 air(vec3 src){
          // A sliver can cover only one MSAA subsample. Bound out-of-triangle
          // interpolation before it reaches the HDR downsampling chain.
          src=clamp(src,vec3(.002),vec3(5.));
          return vec4(mix(src,vec3(.147,.115,.222),smoothstep(52.,179.,dist)*.819),1.);
        }
        ${fragment}`
    })
    const mesh=new T.Mesh(g,m)
    mesh.name=name
    city.add(mesh)
  }
  batch('Cloud sea • inhabited windows',glass,uv,desc,4,indices,`
    ${glassSky}
    void main(){
      vec2 cells=floor(p),F=fract(p);
      float key=floor(v.y+.5)/64.;
      float style=floor(v.x+.5);
      float row=h(vec2(cells.y,key));
      float bay=h(vec2(floor(cells.x*.419),cells.y)+key);
      float office=step(2.5,style),a=h(cells+key);
      vec2 aperture=vec2(.253+.151*office,.247+.078*office);
      vec2 aa=clamp(fwidth(p),vec2(.015),vec2(1.4));
      vec2 cov=1.-smoothstep(aperture-aa*.5,aperture+aa*.5,abs(F-.5));
      float win=mix(cov.x*cov.y,4.*aperture.x*aperture.y,smoothstep(.47,1.23,max(aa.x,aa.y)));
      float lit=smoothstep(.513,.627,mix(a,mix(row,bay,.533),.316+.429*office));
      float warmth=step(.361+.237*office,fract(row*.31+key*.674+bay*.19));
      vec3 cold=mix(vec3(.17,.449,.986),vec3(.616,.852,1.),bay);
      vec3 warm=mix(vec3(1.,.217,.075),vec3(1.,.745,.358),a*.61+bay*.39);
      vec3 room=mix(cold,warm,warmth);
      vec3 wall=mix(vec3(.011,.013,.034),vec3(.043,.061,.137),v.w)*v.z;
      wall+=vec3(.032,.009,.006)*fract(key*7.25);
      wall+=vec3(.086,.039,.02)*exp(-1.66*(local.y+27.));
      vec3 color=wall+room*lit*win*(.17+1.25*a*a)*(.59+.43*v.w);
      color+=cityReflection(world)*win*(1.-.849*lit);
      float mullion=strip(F.x-.531,.033,aa.x);
      float ledge=strip(F.y-.127,.055,aa.y);
      if(style==1.||style==4.){
        color*=1.-.58*strip(F.y-.32,.148,aa.y);
        color+=vec3(.091,.112,.178)*ledge;
      }
      if(style==3.)color+=vec3(.061,.104,.158)*strip(F.x-.094,.053,aa.x);
      color*=1.-.535*mullion;
      color+=mix(vec3(.93,.43,.24),vec3(.237,.524,.772),row)*
             strip(v.w-.975,.008,fwidth(v.w))*step(3.5,style)*.741;
      gl_FragColor=air(color);
    }`,{skyAtlas:{value:null}})
  batch('Cloud sea • roof gardens and mechanical floors',roofs,roofUV,roofIDs,2,roofIndex,`
    void main(){
      float key=floor(v.x+.5)/128.;
      vec2 e=abs(p-.5),aa=max(fwidth(p),vec2(.0003));
      float a=h(vec2(key,7.31)),b=h(vec2(key,75.67));
      vec3 tile=mix(vec3(.036,.053,.114),vec3(.117,.101,.152),a);
      tile=mix(tile,vec3(.132,.149,.215),.56*b*b);
      vec3 color=tile*v.y;
      if(v.y<.87){
        color*=1.-.257*strip(fract(p.y*11.)-.5,.135,aa.y*11.);
        color+=vec3(.052,.034,.054)*strip(p.y-.955,.033,aa.y);
      }else{
        float edge=max(strip(e.x-.452,.022,aa.x),strip(e.y-.452,.022,aa.y));
        float trough=max(strip(e.x-.407,.015,aa.x),strip(e.y-.407,.015,aa.y));
        color+=vec3(.061,.074,.119)*edge;
        color*=1.-.37*trough;
        vec2 vent=abs(p-vec2(.681,.296));
        vec2 fan=fract(p*vec2(9.,8.))-.5;
        float duct=strip(vent.x,.167,aa.x)*strip(vent.y,.133,aa.y)*step(.35,a);
        color+=duct*vec3(.072,.087,.131)*smoothstep(.19,.43,length(fan));
        color-=vec3(.031,.016,.025)*duct;
        float room=strip(p.x-.317,.157,aa.x)*strip(p.y-.659,.176,aa.y);
        color=mix(color,tile*(.45+b),room);
        float line=strip(p.x-.146,.016,aa.x)*strip(p.y-.683,.148,aa.y);
        color+=line*mix(vec3(.371,.814,1.),vec3(1.,.546,.253),a)*step(.57,b);
      }
      float dusk=sin(dot(local.xz,vec2(.73,.321))+.59*b);
      color+=vec3(.047,.026,.023)*(.5+.5*dusk);
      gl_FragColor=air(color);
    }`)
  batch('Cloud sea • river crossings and local traffic',asphalt,rdUV,lanes,2,rdI,`
    void main(){
      float kind=floor(v.x+.5),id=floor(v.y*4.+.5)*.25;
      float along=p.x,lateral=min(1.,abs(p.y));
      float pix=max(fwidth(along),.01);
      vec2 cell=floor(local.xz*vec2(2.17,1.572));
      float grain=h(cell);
      vec3 color=vec3(.013,.021,.047);
      if(kind<-.5){
        vec2 block=abs(fract(local.xz*vec2(.61,.426))-.5);
        float border=step(.412,max(block.x,block.y));
        color+=mix(vec3(.029,.033,.072),vec3(.145,.074,.043),grain*grain)*(.51+border*.62);
        color+=vec3(.184,.093,.058)*step(.87,grain)*border;
      }else if(kind>2.5){
        float wave=h(floor(local.xz*vec2(3.16,19.479)));
        float shore=pow(lateral,3.);
        float wake=pow(max(0.,sin(along*3.2+wave*.67)),10.);
        color+=vec3(.021,.039,.097)*(.48+wave*.6);
        color+=mix(vec3(.11,.31,.463),vec3(.648,.254,.089),grain)*shore*(wave*.39+wake);
      }else{
        float major=step(1.5,kind);
        float pitch=1.633+.81*fract(id*.713);
        float pools=exp(-abs(fract(along/pitch+.51)-.5)*6.42);
        color+=vec3(.082,.061,.052)*grain+vec3(.319,.122,.034)*pools*(.41+.419*lateral)*(.45+.44*major);
        color+=vec3(.584,.296,.103)*strip(lateral-.863,.024,fwidth(p.y))*(.31+.486*major);
        color+=vec3(.315,.24,.19)*strip(lateral,.021,fwidth(p.y))*step(.53,fract(along*1.64))*major;
        float sg=sign(p.y);
        float sp=1.507+.28*sg+.273*fract(id*.177);
        float speed=.768+major*.612+.293*fract(id*.531);
        float travel=(along*sg-(time-97.71)*speed+id)/sp;
        float hue=h(vec2(floor(travel),id));
        float k=(fract(travel)-.5+.387*(hue-.5))*sp;
        float Y=abs(lateral-.407-.183*hue);
        float soft=.045+min(.127,pix)*.43;
        float front=exp(-abs(k-.139)/soft-Y*7.2),back=exp(-abs(k+.135)/soft-Y*7.4);
        float pool=exp(-abs(k-.237)/.229-Y*3.7);
        vec3 light=mix(vec3(1.,.721,.363),vec3(.574,.765,1.),hue);
        float intensity=.64+.43*h(vec2(id+.73,floor(travel)));
        color+=(light*(3.92*front+.31*pool)+vec3(3.08,.194,.057)*back)*(.317+.523*major+.19*kind)*intensity;
      }
      gl_FragColor=air(color);
    }`)
  const top=draw()
  top.material.dispose()
  top.material=new T.MeshPhysicalMaterial({flatShading:true,vertexColors:true,
    roughness:.27,metalness:.24,clearcoat:.34,clearcoatRoughness:.213})
  top.material.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 flash=totalSpecular+material.clearcoat*(clearcoatSpecularDirect+clearcoatSpecularIndirect);
      outgoingLight=diffuseColor.rgb*.844+totalDiffuse*.26+.143*flash/(1.+flash*3.);
      #include <opaque_fragment>`)
  }
  // dusk.js advances this last light batch when scrubbing.
  lights(city,P,C,Radii,{flash:.028})
  return city
}
