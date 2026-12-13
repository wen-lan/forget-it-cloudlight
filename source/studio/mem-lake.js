import {starGlare} from './star-glare'
import * as T from 'three'
import { benten } from './benten'
import { wetReflector } from './weather'

// The bridge and its reflection share one origin, the surface of the pond.
// Both paths are functions of the song clock so a seek can start underwater.
const V=(...p)=>new T.Vector3(...p)
const {sin,cos,PI}=Math, ss=T.MathUtils.smoothstep, mix=T.MathUtils.lerp
const seedStream=()=>{let n=40891;return ()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)}
function painted(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'))
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 map.anisotropy=2
 return map
}
function batch(root,map,extra={}){
 const pos=[],colors=[],uv=[],indices=[],c=new T.Color()
 function quad(a,b,d,e,color,mul=1,u0=0,v0=0,u1=1,v1=1){
  const i=pos.length/3
  pos.push(...a,...b,...d,...e)
  c.set(color).multiplyScalar(mul)
  for(let j=0;j<4;j++)colors.push(c.r,c.g,c.b)
  uv.push(u0,v0,u1,v0,u1,v1,u0,v1)
  indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 function box(x,y,z,w,h,d,tint,top=tint,intensity=1){
  const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2,p=z+d/2,q=z-d/2
  quad([a,l,p],[b,l,p],[b,u,p],[a,u,p],tint,intensity)
  quad([b,l,q],[a,l,q],[a,u,q],[b,u,q],tint,intensity*.77)
  quad([b,l,p],[b,l,q],[b,u,q],[b,u,p],tint,intensity*.49)
  quad([a,l,q],[a,l,p],[a,u,p],[a,u,q],tint,intensity*.67)
  quad([a,u,p],[b,u,p],[b,u,q],[a,u,q],top,intensity*1.3)
  quad([a,l,q],[b,l,q],[b,l,p],[a,l,p],tint,intensity*.42)
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,map:map||null,side:T.DoubleSide,...extra}))
  root.add(o);return o
 }
 return {box,quad,finish}
}

// Separate planes at different depths, each rooted along the path. A second set
// of low islands and stones interrupts the long straight line at the water.
function banks(world,b,lantern,halo,clock){
 const r=seedStream(),art=new T.Texture(document.getElementById('groveArt'))
 art.colorSpace=T.SRGBColorSpace;art.anisotropy=4;art.needsUpdate=true
 const trees=batch(world,art,{alphaTest:.37,alphaToCoverage:true})
 function grove(x,z,w,h,dz,tint,fade=1,flip=false,y=.12){
   const a=x-w*.5,l=x+w*.5
   trees.quad([a,y,z+dz],[l,y,z-dz],[l,y+h,z-dz],[a,y+h,z+dz],tint,fade,flip?1:0,0,flip?0:1,1)
 }
 for(let j=-3;j<=3;j++){
   grove(j*18+3,-45+3*sin(j*2),26,10+5*r(),-1+4*r(),0x9a9bde,.72,j%2===0)
 }
 const bank=x=>-32-2.1*sin(.17*x)+Math.max(Math.abs(x)-11,0)*.52
 for(let i=-3;i<=3;i++){
   const x=i*13-1
   grove(x,bank(x)-1.7,20+2*r(),8.4+2*r(),Math.sign(-x)*3.12, i%2?0xa7beff:0xf1b9e2,1.02,i%3===1)
 }
 for(const [x,z,w,h,d,f] of [[-14,-24,15,6.3,4.6,0],[-8,-28,18,8.5,2.8,1],[5,-30,15,6.5,2.2,0],[15,-26,24,10.3,-2.1,1],[24,-18,22,11.2,-6,0],[-26,-13,22,10.5,8,1],[-16,-8,14,8.5,4,1],[20,-9,12,6.6,-6,0]]){
    grove(x,z,w,h,d,0xcdbff8,1.03,!!f)
 }
 // Recessed layers of shrubbery, with the path lamps in the gaps.
 for(let i=0;i<17;i++){
   const x=i*4.4-35,z=bank(x)
   grove(x,z+4,6.4+4*r(),1.78+1.25*r(),r()-.5,i%2===0?0xd996bd:0x9ac6eb,1.16,i%3===2)
   if(i%4!==1){
     const size=.77+.51*r()
     lantern(x,.24,z+4.8,size)
     halo(x,1.35,z+5.12,3.1,2.68,.11,0xff7644)
   }
 }
 for(let j=-80;j<=80;j++){
   const x=j*.42, z=bank(x)+3.5
   b.box(x,-.19,z,.5,.84+r()*.22,3.62,0x121935,0x31405a)
   for(let i=0;i<2;i++){
     const rx=x+.42*r(),rz=z+1.6+.6*r(),h=.06+.38*r(),w=.24+.53*r(),l=.44+.46*r()
     for(let k=0;k<6;k++){
       const a=k*PI/3,t=a+PI/3,pt=(angle,s,y)=>[rx+s*w*cos(angle),y,rz+s*l*sin(angle)]
       b.quad(pt(a,1,-.14),pt(t,1,-.14),pt(t,.72,h*.81),pt(a,.72,h),0x1c2844,.34+.62*r())
       b.quad(pt(a,.72,h),pt(t,.72,h*.81),pt(t,.1,h*1.2),pt(a,.1,h*1.2),0x364465,.39+.44*r())
     }
   }
 }
 const mat=trees.finish().material
 mat.onBeforeCompile=s=>{
   s.uniforms.clock=clock
   s.fragmentShader='uniform float clock; varying vec3 canopyPos;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     float falloff=pow(1.-smoothstep(.35,5.8,canopyPos.y),2.);
     float pool=.5+.5*cos(1.428*canopyPos.x);
     vec3 moonlit=vec3(.74,.89,1.28);
     vec3 localLight=vec3(1.91,.38,.19)*pool*falloff*(.88+.12*sin(clock+canopyPos.x));
     diffuseColor.rgb*=moonlit+localLight;
   `)
   s.vertexShader='varying vec3 canopyPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n canopyPos=position;')
 }
}
// Giboshi finials. The bronze has a cool overhead reflection, a warm glint
// from the paper lantern, and dark bands on the undercut of each ring.
function giboshi(world,n){
 const profile=[[.082,0],[.088,.01],[.086,.021],[.063,.027],[.063,.042],[.072,.047],[.069,.055],[.041,.062],[.035,.079],[.056,.088],[.066,.107],[.067,.122],[.059,.14],[.038,.155],[.014,.174],[.0001,.202]]
 const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36)
 const mat=new T.ShaderMaterial({
   uniforms:{n},
   vertexShader:`varying vec3 pos,norm;
   void main(){
    pos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    norm=normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
   }`,
   fragmentShader:`varying vec3 pos,norm;
   uniform sampler2D n;
   void main(){
     vec3 v=normalize(pos-cameraPosition);
     vec3 ray=reflect(v,normalize(norm));
     float height=smoothstep(-.4,.45,ray.y);
     float lamp=pow(max(0.,dot(ray,normalize(vec3(.93,.31,.17)))),18.);
     float catchlight=pow(max(.0,dot(ray,normalize(vec3(-.89,.33,.244)))),46.);
     float patina=texture2D(n,pos.xy*.27+pos.z*.07).r;
     float band=pow(1.-abs(ray.y-.05)*.88,6.);
     vec3 metal=mix(vec3(.019,.012,.021),vec3(.18,.129,.113),height);
     metal+=vec3(.23,.17,.091)*band+vec3(1.22,.58,.18)*lamp;
     metal+=vec3(.39,.41,.71)*catchlight;
     gl_FragColor=vec4(metal*(.68+.56*patina),1.);
   }`
 })
 const cap=new T.InstancedMesh(geo,mat,9)
 for(let i=-4;i<=4;i++)cap.setMatrixAt(i+4,new T.Matrix4().makeTranslation(i*2.94,2.486,0))
 world.add(cap)
}
// A narrow, uneven silver reflection on the handrail, with darker grain on
// its vertical faces. Use world space so grain lines match at joinery.
function rainFinish(mesh,n,clock){
 mesh.material.onBeforeCompile=s=>{
  s.uniforms.grain=n
  s.uniforms.time=clock
  s.vertexShader='varying vec3 wood;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wood=position;')
  s.fragmentShader='varying vec3 wood; uniform sampler2D grain; uniform float time;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 planeCross=cross(dFdx(wood),dFdy(wood));
    if(wood.z>-.17 && wood.z<.18 && wood.y>1.37 && wood.y<2.5){
      vec3 N=planeCross*inversesqrt(max(dot(planeCross,planeCross),1.e-19));
      vec3 ray=normalize(wood-cameraPosition);
      vec3 reflection=reflect(ray,N);
      float off=abs(fract(wood.x/2.94+.5)-.5)*2.94;
      float vertical=1.-smoothstep(.07,.111,off);
      vec2 lines=mix(vec2(wood.x,wood.y+wood.z),wood.yx,vertical);
      float a=texture2D(grain,lines*vec2(.019,.29)).r;
      float b=texture2D(grain,lines*vec2(.07,.83)+a*.012).g;
      float spec=texture2D(grain,vec2(wood.x,.83*wood.z)*.33).b;
      float upper=smoothstep(.7,1.,N.y);
      float rain=smoothstep(.69,.95,spec)*(.67+.33*cos(2.8*time+wood.x*13.));
      float edge=exp(-abs(wood.z-.074)*150.);
      float lamp=pow(.5+.5*sin(2.119*wood.x+2.3*reflection.x-1.42),4.);
      float ao=mix(1.,.63,1.-smoothstep(.084,.223,off));
      float trim=wood.y>2.39?1.:.44;
      diffuseColor.rgb*=ao*(.57+.36*a+.31*b)*(.72+.16*upper);
      diffuseColor.rgb+=vec3(.14,.155,.256)*upper*trim*(.24*b+.71*edge+.63*rain);
      diffuseColor.rgb+=vec3(.18,.075,.038)*lamp*(.13+upper*(.38+spec));
      vec2 palm=wood.xz-vec2(-.226,.026);
      palm=vec2(dot(palm,vec2(.83,.557))*19.,dot(palm,vec2(-.557,.83))*10.);
      diffuseColor.rgb*=1.-.79*exp(-dot(palm,palm))*upper*step(2.38,wood.y);
    }
  `)
 }
}
function shore(world,R,n,clock){
 const b=batch(world),{box,quad}=b
 const glows=batch(world,painted(128,128,g=>{
  const grad=g.createRadialGradient(64,64,0,64,64,64)
  for(const [k,v] of [[0,1],[.04,.78],[.12,.44],[.34,.14],[.74,.025],[1,0]])grad.addColorStop(k,'rgba(255,255,255,'+v+')')
  g.fillStyle=grad;g.fillRect(0,0,128,128)
 }),{transparent:true,blending:T.AdditiveBlending,depthWrite:false,forceSinglePass:true})
 function halo(x,y,z,w,h,brightness=.7,col=0xffaf53){
  glows.quad([x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],col,brightness)
 }
 function lantern(x,y,z,s=1){
  box(x,y+.59*s,z,.088*s,1.18*s,.088*s,0x161b35)
  box(x,y+.14*s,z,.22*s,.28*s,.22*s,0x293450,0x657291)
  box(x,y+1.17*s,z,.43*s,.085*s,.43*s,0x343044,0x826253)
  box(x,y+1.39*s,z,.295*s,.398*s,.295*s,0xffbf66,0xffd988,1.66)
  for(const k of [-1,1])for(const j of [-1,1])box(x+.15*s*k,y+1.39*s,z+.15*s*j,.021*s,.42*s,.021*s,0x542c28)
  for(const d of [1.28,1.5])box(x,y+d*s,z,.324*s,.015*s,.324*s,0x7f4e2b)
  for(let i=0;i<4;i++)box(x,y+(1.617+i*.037)*s,z,(.55-i*.115)*s,.04*s,(.55-i*.115)*s,0x302339,0x71565a)
  box(x,y+1.8*s,z,.061*s,.15*s,.061*s,0x675051)
  halo(x,y+1.39*s,z+.168*s,1.49*s,1.57*s,.55)
  halo(x,y+1.39*s,z+.173*s,1.5*s,.051*s,.29)
  if(Math.abs(x)<10&&s>1.2)starGlare(world,x,y+1.39*s,z+.196*s,0xffdf99,1.97*s,.56)
 }
 // A wet, dark cypress deck. Thin glints run along lacquered railings.
 box(0,1.12,1.97,52,.27,4.2,0x13172c)
 for(let i=-98;i<=98;i++){
  const x=i*.266
  box(x,1.273,1.97,.263,.06,4.2,0x312835,0x3a3348,.68+.45*R())
 }
 const lacquer=new T.Mesh(new T.PlaneGeometry(52,4.2),new T.ShaderMaterial({
  uniforms:{n},
  vertexShader:`varying vec2 p;void main(){
   vec4 w=modelMatrix*vec4(position,1.);
   p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;
  }`,
  fragmentShader:`varying vec2 p;uniform sampler2D n;
   void main(){
    float x=p.x,z=p.y,plank=floor(x/.266+.5);
    float seam=smoothstep(.478,.5,abs(fract(x/.266+.5)-.5));
    float knots=texture2D(n,vec2(x*.041,z*.012)).r;
    vec2 grain=texture2D(n,vec2(.482*x+.021*knots,.018*z+plank*.23)).rg;
    vec2 sheen=texture2D(n,p*vec2(.451,.89)).gb;
    float glint=texture2D(n,p*vec2(.031,.21)).a;
    float level=texture2D(n,vec2(plank*.18,.0)).r;
    vec3 color=vec3(.020,.016,.035)*(.36+grain.x*.45+knots*.32+level*.71);
    float light=exp(-pow(abs(x-2.75)*.95,2.));
    color+=vec3(.21,.064,.022)*light*(.15+.44*grain.y+.24*glint);
    color+=vec3(.028,.037,.079)*(.3+sheen.y*.54+.64*glint);
    color+=vec3(.092,.11,.16)*smoothstep(.93,1.16,sheen.r*.7+sheen.y*.26+glint*.33);
    color*=1.-.63*seam;
    vec2 feet=(p-vec2(-.63,.411))*vec2(4.,6.);
    color*=1.-.81*exp(-dot(feet,feet));
    feet=(p-vec2(-.87,.55))*vec2(1.69,3.);
    color*=1.-.53*exp(-dot(feet,feet));
    color*=.49+.51*smoothstep(.0,.31,z);
    gl_FragColor=vec4(color,1.);
   }`
 }))
 lacquer.position.set(0,1.304,1.97);lacquer.rotation.x=-PI*.5;world.add(lacquer)
 giboshi(world,n)
 for(const z of [0,4.12]){
  box(0,1.375,z,52,.159,.161,0x31192c,0x5b3141)
  for(const y of [1.53,1.93,2.27]){
   box(0,y,z,52,.084,.124,0x672431,0x9a473d)
   box(0,y+.045,z,52,.012,.13,0x454569,0x896576)
  }
  box(0,2.35,z,52,.089,.18,0x181529,0x4a4c6a)
  box(0,2.39,z+.088,52,.005,.009,0x727697)
  box(0,2.308,z+.069,52,.012,.007,0x87543a)
  box(0,1.493,z+.065,52,.009,.008,0x4e2631)
  for(let i=-52;i<=52;i++){
   const big=i%6===0,x=i*.49
   box(x,1.835,z,big?.183:.045,big?1.28:.89,big?.19:.048,big?0x672431:0x7c3038)
   if(big){
    box(x,2.438,z,.22,.096,.22,0x201429,0x555172)
    box(x,2.456,z,.234,.012,.234,0x8b5e39,0xbf8c56)
    box(x,2.376,z,.208,.036,.205,0x552d29,0x88623f)
    for(const y of [1.442,2.345]){
      box(x,y,z,.203,.033,.207,0x28192a,0x584461)
      box(x,y+.018,z,.206,.004,.21,0x935b3c)
    }
    box(x,1.357,z,.219,.11,.229,0x17162c,0x594359)
    for(const y of [1.534,1.935,2.266]){
      box(x,y,z+.096,.096,.064,.005,0x40253a,0x784946)
      for(const k of [-1,1])box(x+k*.033,y,z+.102,.011,.013,.008,0x956846,0xffc886)
    }
    box(x,.5,z,.23,1,.27,0x13142a)
   }
  }
 }
 for(const x of [-15,-9,-3,3,9,15])lantern(x,1.3,.22,1.26)
 banks(world,b,lantern,halo,clock)
 benten(world,{box,quad,halo},clock)
 // Paper lights drift on wood floats, in small irregular clusters.
 const lights=batch(world)
 for(let j=0;j<21;j++){
  const x=R()*27-14,z=-20-R()*9
  if(x>5.4)continue
  const Z=Math.max(-24.7,z)+1.16*sin(j*7)
  const flame=.79+.6*sin(j*3.8)**2
  lights.box(x,.059,Z,.39,.054,.39,0x442132,0xa05637)
  lights.box(x,.232,Z,.26,.28,.26,j%3===1?0xff8437:0xffbf76,0xffe6a5,flame)
  lights.box(x,.363,Z,.27,.012,.27,0xbc7739,0xffbb83)
  for(const side of [-1,1])lights.box(x+side*.128,.227,Z+.13,.008,.285,.008,0x864531)
  halo(x,.232,Z+.16,.93,.79,flame*.47)
 }
 const boats=lights.finish()
 boats.material.onBeforeCompile=s=>{
   s.uniforms.clock=clock
   s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.y+=.025*sin(1.98*clock+position.x+position.z*.68);
      transformed.x+=.066*sin(.81*clock+position.z*.63);
   `)
 }
 rainFinish(b.finish(),n,clock);glows.finish()
}

const noise=`
 uniform sampler2D n;
 uniform float t;
 float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float grainLake(vec2 v){return texture2D(n,v/256.).r;}
`
function mirror(world,kit,n,clock){
 const energy={value:0}
 const pond=wetReflector(new T.PlaneGeometry(112,90),'lake',n.value,clock,energy,1104,640)
 pond.position.z=-24;world.add(pond)
 const render=pond.onBeforeRender
 pond.onBeforeRender=(...args)=>{
  const visible=kit.rain.visible;kit.rain.visible=false
  try{render(...args)}finally{kit.rain.visible=visible}
 }
 return energy
}

// The lights of Tokyo become an inverted skyline below the lake.
function towers(above,below,R){
 const atlas=painted(1024,1024,g=>{
  for(let i=0;i<8;i++){
   const col=i%4,offX=col*256,offY=Math.floor(i/4)*512
   const gradient=g.createLinearGradient(offX,offY,offX+50,offY+512)
   gradient.addColorStop(0,'#17213d');gradient.addColorStop(1,'#0a132c')
   g.fillStyle=gradient;g.fillRect(offX,offY,256,512)
   const palette=['#7ffbff','#ffd28d','#91b4ff','#ffae9a']
   const w=[22,40,31,29][col],h=[26,32,44,35][col]
   for(let y=3;y<510-h;y+=h){
    g.fillStyle='#24365a';g.fillRect(offX,offY+y,256,2)
    for(let x=6;x<252-w;x+=w){
     const lit=R()>.66
     g.fillStyle=lit?(R()>.26?palette[col]:palette[Math.floor(R()*4)]):'#243153'
     g.globalAlpha=lit?.44+R()*.56:.6
     g.fillRect(offX+x,offY+y+5,w*.78,h*.51)
     g.globalAlpha=1;g.fillStyle='#111d3c'
     g.fillRect(offX+x+w*.38,offY+y+4,1.45,h*.59)
     if(i>=4)g.fillRect(offX+x,offY+y+10,w*.8,1.5)
    }
   }
   g.fillStyle='#344f76';g.fillRect(offX,offY,3,512)
   g.fillStyle='#192749';g.fillRect(offX+251,offY,5,512)
  }
 })
 for(const inverse of [false,true]){
  const group=inverse?below:above
  const blocks=batch(group,atlas),roof=batch(group)
  function tower(x,z,w,h,d){
   const s=inverse?-1:1,top=s*h,a=x-w/2,b=x+w/2,f=z+d/2,k=z-d/2
   const i=Math.floor(R()*8),u=(i%4)*.25,v=i<4?.5:0
   const tint=inverse?0x9bd9ff:0xffe7d7
   const face=(x0,z0,x1,z1,l)=>blocks.quad([x0,0,z0],[x1,0,z1],[x1,top,z1],[x0,top,z0],tint,l,u+.001,v+.002,u+.249,v+.498)
   face(a,f,b,f,1.12);face(b,f,b,k,.67);face(a,k,a,f,.81)
   roof.box(x,top,z,w+.08,.2,d+.08,0x263c5f,0x375479)
   roof.box(x-.38,top+s*.51,z,w*.48,.92,d*.6,0x152744,0x324561)
   if(R()>.38){
    roof.box(x,top+s*1.83,z,.07,2.3,.07,0x21314b)
    roof.box(x,top+s*2.98,z,.133,.126,.133,0xff5474,0xff5474,2.22)
   }
   if(inverse&&R()>.54){
    const accent=R()>.59?0xff6a8e:0x62f8ff
    roof.box(x,top*.9,f+.018,w,.105,.1,accent)
    roof.box(a+.11,top*.7,f+.037,.087,h*.39,.06,accent)
   }
  }
  if(inverse){
   for(let i=0;i<15;i++)for(const k of [-1,1]){
    const z=-5.5-6.9*i,w=3.8+R()*3
    tower(k*(8.8+R()*2.4+.12*i),z,w,4.2+14*R(),5.2+R()*1.5)
    tower(k*(17.3+R()*2.8),z+2.5,6+R()*3,12+17*R(),6)
    tower(k*(26.4+R()*4),z,8+R()*3,11+24*R(),6.5)
   }
   for(let i=-6;i<7;i++)tower(i*5,-66-11*R(),4.5,8+R()*21,5)
  }else{
   for(let i=-14;i<=16;i++)tower(i*4.6,-51-18*R(),3+3*R(),5+R()*7.6+(R()>.88?3.3:0),5)
  }
  blocks.finish();roof.finish()
 }
}

function nightTrain(below){
 const viaduct=new T.Group(),carriage=new T.Group()
 viaduct.add(carriage);below.add(viaduct)
 viaduct.position.set(0,-2.35,-35.4);viaduct.rotation.y=.16
 const b=batch(viaduct),m=batch(carriage)
 b.box(0,.33,0,125,.67,2.96,0x0e264b,0x27365b)
 for(let j=-8;j<=8;j++){
  const x=j*8+4
  b.box(x,1.29,0,.55,2.6,1.3,0x0e2344)
  b.box(x,.96,0,2.5,.57,1.5,0x132b4d)
  b.box(x,.21,1.5,.24,.11,.06,0x68fdff)
 }
 b.box(0,.033,1.53,125,.06,.05,0x58bace)
 for(let j=0;j<4;j++){
  const x=j*12.22
  m.box(x,-1.35,0,12,2.24,2.28,0x515e80,0x1d2848)
  m.box(x,-.92,0,12,.24,2.32,0xfb6932)
  m.box(x,-2.37,0,11.84,.085,2.37,0xb7f5ff)
  m.box(x,-2.59,0,8,.21,1.56,0x1e2c48)
  for(let i=0;i<14;i++){
   const X=x-5.51+i*.842
   const door=i===1||i===6||i===12
   m.box(X,-1.61,1.152,door?.45:.69,.89,.04,0xffba69,0xffc888,door?.78:1.36)
   m.box(X,-1.21,1.188,.69,.055,.02,0xffedb3)
   m.box(X,-1.85,1.19,.69,.044,.02,0xec9454)
   if(door){
    for(const side of [-1,1])m.box(X+.384*side,-1.32,1.17,.05,1.87,.03,0x223352)
    m.box(X,-1.31,1.19,.056,1.81,.03,0x3a405a)
   }
  }
  m.box(x,-1.48,-1.168,11,.87,.04,0xffbf81)
 }
 m.box(-5.93,-2.14,1.18,.26,.2,.13,0xff3159,0xff3159,3)
 b.finish();m.finish();return carriage
}

function abyss(group,scene,n,clock,R){
 const bg=new T.Mesh(new T.SphereGeometry(100,30,18),new T.ShaderMaterial({
  uniforms:{n,t:clock},depthWrite:false,side:T.BackSide,
  vertexShader:`varying vec3 ray;
   void main(){
    ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=p.xyww;
   }`,
  fragmentShader:`
   ${noise}
   varying vec3 ray;
   void main(){
    vec3 d=normalize(ray);
    float b=smoothstep(-.55,.78,d.y);
    vec3 water=mix(vec3(.004,.006,.041),vec3(.024,.197,.39),b*b);
    vec2 s=d.xz/max(.009,d.y);
    vec2 uv=cameraPosition.xz*.52+(-cameraPosition.y*.53+.5)*s;
    vec2 nd=texture2D(n,(uv*.48+vec2(t*.19,t*.27))/256.).rg-.5;
    vec2 wave=texture2D(n,(uv+nd*2.3-t*.21)/256.).gb-.5;
    float caustic=1.-smoothstep(.0,.18,abs(wave.x*1.2+nd.y));
    vec3 light=vec3(.025,.155,.32)*(.65+nd.x+wave.y+caustic);
    water+=light*smoothstep(.025,.47,d.y);
    water+=vec3(.091,.32,.53)*pow(max(dot(d,normalize(vec3(-.11,.45,-1.))),0.),13.);
    gl_FragColor=vec4(water,1.);
   }`
 }))
 bg.frustumCulled=false;bg.renderOrder=90;group.add(bg)
 const loc=[],seeds=[],uv=[],idx=[]
 for(let i=0;i<2800;i++){
  const x=R()*33-16.5,y=R()*34,z=R()*-35-5.6,k=i<530?1:0
  const size=k?.013+.085*R()**3:.008+R()*.024,r=R()
  for(let j=0;j<4;j++){
   loc.push(x,y,z);seeds.push(size,k,r)
   uv.push(j===0||j===3?-1:1,j<2?-1:1)
  }
  const a=i*4;idx.push(a,a+1,a+2,a,a+2,a+3)
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(idx)
 geo.setAttribute('position',new T.Float32BufferAttribute(loc,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,3))
 const bubbles=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:{t:clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float t;
   attribute vec3 seed;
   varying vec2 q;
   varying vec3 style;
   void main(){
    vec3 world=position;
    float age=t-6.853,burst=step(.75,seed.y)*step(seed.z,.34);
    world.y=mod(position.y+t*(.19+seed.x*10.),34.)-34.;
    world.x+=sin(t*.72+seed.z*37.)*.28;
    if(burst>.5){
     world=vec3(.42+position.x*.21+sin(t+seed.z*32.)*.18,-.22-position.y*.52+age*.83,-7.6+(position.z+7.)*.33);
    }
    vec4 p=viewMatrix*vec4(world,1.);
    q=uv;
    float alpha=smoothstep(.35,1.6,-p.z)*(1.-smoothstep(8.,32.,-p.z))*smoothstep(.0,.8,-world.y);
    style=vec3(alpha,seed.y,seed.z);
    p.xy+=uv*seed.x*(1.+.065*sin(t*4.+seed.z*43.))*vec2(1.1,.96);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 q;
   varying vec3 style;
   void main(){
    float r=length(q);
    if(r>1.)discard;
    vec3 color;
    if(style.y>.5){
     float rim=exp(-23.*abs(r-.87));
     float shine=exp(-45.*dot(q-vec2(-.37,.54),q-vec2(-.37,.54)));
     float arc=pow(max(0.,dot(normalize(q+.001),vec2(-.54,.84))),5.)*smoothstep(.46,.83,r);
     color=vec3(.42,.91,1.)*(rim*.61+.046+arc*.73)+vec3(1.5,1.7,1.9)*shine;
     color+=vec3(.16,.35,.72)*rim*max(0.,-q.y);
    }else{
     color=mix(vec3(.14,.87,1.),vec3(1.,.72,.43),step(.79,style.z))*exp(-4.*r*r);
    }
    gl_FragColor=vec4(color,style.x*(.46+.51*style.z));
   }`
 }))
 bubbles.frustumCulled=false;bubbles.renderOrder=20;group.add(bubbles)
 const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{n,t:clock,energy:{value:0}},
  transparent:true,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(q,0.,1.);}`,
  fragmentShader:`
   ${noise}
   varying vec2 q;
   uniform float energy;
   void main(){
    float dt=t-6.853,sec=max(0.,dt);
    float k=q.x*.79+q.y*.21+.12+sin(t*.85)*.07;
    float x=k/(1.96-q.y*.67);
    float rays=grainLake(vec2(x*48.-t*.21,t*.18))*.32+grainLake(vec2(x*16.+t*.32,t*.23))*.52+grainLake(vec2(x*102.,t*.54))*.16;
    float beam=(.33+.74*exp(-2.6*x*x))*pow(rays,2.3)*(.52+.48*q.y);
    float last=smoothstep(6.21,7.31,sec);
    float glow=smoothstep(-.22,.72,dt)*(.052+.48*beam+.11*energy*beam+.17*last);
    float edge=dt*5.+q.y*1.18+grainLake(vec2(q.x*2.+t*.72,t*.51))-.49;
    float foam=texture2D(n,q*vec2(.16,.055)+dt*.15).a;
    float swirl=sin(8.*q.x+12.*q.y+5.*foam-24.*dt);
    float white=exp(-3.*edge*edge)*(.43+foam*.45+.12*swirl);
    float dive=1.-smoothstep(.036,.405,abs(dt));
    vec3 tint=mix(vec3(.055,.58,.79),vec3(.32,.71,.99),last);
    vec3 color=mix(tint,vec3(.11,.34,.59)+white*vec3(.54,.59,.49)+.033*swirl,dive);
    float alpha=clamp(glow+dive*(.82+.18*foam)+white*.43,.0,1.);
    gl_FragColor=vec4(color,alpha);
   }`
 }))
 veil.renderOrder=1000;veil.frustumCulled=false;scene.add(veil)
 return veil
}
// Time-parameterized cubic curves with continuous velocity at the waterline.
function pose(points,t){
 const last=points.length-1
 let i=0;while(i<last-1&&t>points[i+1][0])i++
 const a=points[Math.max(i-1,0)],b=points[i],c=points[i+1],d=points[Math.min(last,i+2)]
 const dur=c[0]-b[0],u=T.MathUtils.clamp((t-b[0])/dur,0,1)
 return b.slice(1).map((v,j)=>{
  j++
  const m=(c[j]-a[j])*dur/(c[0]-a[0]),n=(d[j]-b[j])*dur/(d[0]-b[0])
  return mix(v,c[j],u*u*(3-2*u))+m*u*(1-u)*(1-u)-n*u*u*(1-u)
 })
}
// [seconds, camera position, yaw, pitch, roll, field of view, focus]
const path=[
 [83.749,-1.32,2.61,4.28,.298,-.060,-.012,44,3.89],
 [85.62,-.78,2.67,3.59,.181,-.080,.002,43,3.14],
 [86.86,-.22,2.87,2.88,.083,-.137,.022,44,2.56],
 [87.84,.32,3.10,1.32,.034,-.266,.041,48,5.3],
 [88.60,.61,2.73,-.79,.030,-.291,.028,51,8],
 [89.58,.61,1.62,-3.61,.039,-.206,-.028,49,5.5],
 [90.602,.42,0,-5.98,.044,-.162,-.082,55,3.1],
 [91.65,.14,-2.48,-7.13,.125,-.127,-.071,53,2.8],
 [93.34,-.79,-6.61,-8.98,.083,-.029,.026,51,3.3],
 [94.94,-.78,-10.84,-11.15,-.105,.126,.116,54,4.0],
 [96.50,.34,-14.37,-13.29,-.113,.287,.034,56,4.3],
 [97.71,.81,-16.35,-14.73,-.055,.495,-.085,55,4.55]
]
export function makeLake(scene,kit){
 const R=seedStream(),clock={value:0},above=new T.Group(),below=new T.Group()
 scene.add(above,below)
 const a=new Uint8Array(256*256*4)
 for(let i=0;i<a.length;i++)a[i]=R()*256
 const tex=new T.DataTexture(a,256,256)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true
 const n={value:tex}
 shore(above,R,n,clock)
 const wet=mirror(above,kit,n,clock)
 towers(above,below,R)
 const train=nightTrain(below),veil=abyss(below,scene,n,clock,R)
 const center=V(),shift=V(),girl=kit.girl,umbrella=kit.umbrella
 return function update(t,camera,state){
  const dt=t-90.602,sink=Math.max(0,dt),dive=dt>=0,age=t-83.749
  above.visible=kit.sky.visible=kit.rain.visible=!dive
  below.visible=dive;veil.visible=dt>-.63
  wet.value=state.rain;clock.value=age
  veil.material.uniforms.energy.value=state.beat
  scene.fog.color.set(dive?0x134e7e:0x514478)
  scene.fog.density=dive?.021:.0145
  train.position.x=-75+sink*15.6
  girl.visible=t<88.53
  girl.position.set(-.63,1.305,.411)
  girl.rotation.set(0,-.214+.031*sin(age*1.5),0)
  const [x,y,z,yaw,pitch,roll,fov,focus]=pose(path,t)
  const narrow=1-ss(camera.aspect,.5,1.31)
  // Let the two silhouettes flank each other on a phone. The camera arcs
  // back to the same centreline before it crosses the water.
  const portrait=narrow*(1-ss(age,2.87,4.52))
  const slide=ss(age,0,3.46)
  const railX=mix(x,-1.57+.61*slide,portrait)
  // Leave space at frame left for the vinyl canopy as the dolly approaches.
  camera.position.set(railX,y,z+.31*slide*portrait)
  const turn=mix(yaw,.325-.165*slide,portrait)
  camera.lookAt(railX+sin(turn),y+Math.tan(pitch),z-cos(turn))
  camera.rotateZ(roll+.003*state.beat*sin(age*3.62))
  camera.fov=fov+10*narrow+6*portrait
  state.focus=focus;state.aperture=dive?.85:.93
  // Only the submerged sequence contains the second, drifting umbrella.
  umbrella.visible=dive
  if(!dive)return
  const pitchU=.26+.44*sin(age*1.07)+.24*ss(sink,1.2,3.9)
  const tilt=1.17-.74*ss(dt,-1.26,1.1)-1.49*ss(sink,1.8,6.7)
  umbrella.rotation.set(pitchU,.54*sin(sink*.81)+.27*age,tilt,'ZXY')
  const size=1.12+.19*ss(dt,-.76,1.24)
  umbrella.scale.setScalar(size)
  const fall=ss(dt,-1.1,.3)
  center.set(.78+.16*cos(age*.7),.34+.032*sin(age*3.5),-8.83)
  if(fall>0){
   const depth=2.83+.24*sink+.28*sin(sink*1.13)
   shift.set(x+.64*sin(.87*sink+.43)+.17,y+Math.tan(pitch)*depth-.08+.22*sin(sink*1.23),z-depth)
   center.lerp(shift,fall)
  }
  shift.set(-.077,.546,.113).multiplyScalar(size).applyQuaternion(umbrella.quaternion)
  umbrella.position.copy(center).sub(shift)
 }
}
