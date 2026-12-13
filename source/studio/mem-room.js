import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const vs=`
attribute vec3 tint;
attribute vec2 ink;
uniform float age;
varying vec3 world,nrm,rgb;
varying vec2 st,finish;
void main(){
  vec3 p=position;
  st=uv;
  #ifdef SHEER
  float v=1.-uv.y;
  p.z+=v*(.17+.12*sin(5.*v-1.75*age)+.063*cos(6.*uv.x+age*1.36));
  p.x+=v*v*(-.134+.21*sin(age*1.17+uv.y*4.+p.x));
  p.y+=v*v*(.03+.037*sin(7.*uv.x+age*2.17));
  if(p.x>0.)p.x+=.12*v;
  float hem=smoothstep(.63,1.,v);
  p.z=mix(p.z,min(p.z,-1.691+.016*sin(uv.x*33.)),hem);
  if(p.x>0.)p.z-=.198*smoothstep(.4,.91,v)*(1.-smoothstep(1.084,1.37,p.x));
  #endif
  nrm=normalize(normal);rgb=tint;finish=ink;world=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}
`
const fs=`
#ifdef ENVMAP_TYPE_CUBE_UV
uniform sampler2D reflectionProbe;
#include <cube_uv_reflection_fragment>
#endif
uniform float age,beat;
uniform sampler2D memoryMap;
uniform float alpha;
varying vec3 world,nrm,rgb;
varying vec2 st,finish;
float hash(vec3 p){return fract(sin(dot(floor(p*380.),vec3(.381,11.72,78.05)))*4357.529);}
float sq(float v){return v*v;}
float ellipse(vec2 p,vec2 radius){
  vec2 d=p/radius;
  return exp(-dot(d,d));
}
float remains(float until){return 1.-smoothstep(until-.31,until+.43,age);}
float deskShade(vec2 p){
  float shade=.57*ellipse(p-vec2(.931,-1.395),vec2(.139,.127))
             +.58*ellipse(p-vec2(-.362,-1.247),vec2(.174,.19));
  for(int i=0;i<3;i++){
    float k=float(i);
    vec2 delta=p-vec2(-.153+.26*k,-1.537+.066*abs(k-1.)+.017);
    delta.y+=delta.x*(.13-k*.139);
    shade+=remains(10.5+1.74*k)*(.62*ellipse(delta,vec2(.121,.022))
           +.44*ellipse(delta+vec2(.086,-.008),vec2(.153,.078)));
  }
  vec2 cup=p-vec2(-.085,-1.048);
  shade+=remains(8.77)*(.54*ellipse(cup,vec2(.06,.056))+.24*ellipse(cup+vec2(.043,.0),vec2(.103,.044)));
  vec2 phone=mat2(.958,.287,-.287,.958)*(p-vec2(.267,-1.078));
  shade+=remains(12.72)*.71*ellipse(max(abs(phone)-vec2(.043,.093),vec2(0.)),vec2(.024,.026));
  vec2 ear=p-vec2(.621,-1.089);
  ear.x=abs(ear.x)-.096;
  shade+=remains(7.03)*.71*ellipse(ear,vec2(.099,.091));
  return min(shade,.91);
}
void main(){
  vec3 c=rgb;
  #ifdef PRINT
  c*=texture2D(memoryMap,st).rgb;
  #endif
  vec3 n=normalize(nrm);
  vec3 v=normalize(cameraPosition-world);
  vec3 lamp=vec3(.939,1.095,-1.402)-world;
  vec3 l=normalize(lamp);
  float shade=smoothstep(.05,.71,dot(n,l))*.62+.38;
  float lit=shade/(.52+6.2*dot(lamp,lamp));
  vec3 col=c*(vec3(.208,.239,.43)+vec3(.158,.162,.195)*clamp(n.y-n.z*.39,.0,1.)+lit*vec3(1.54,.685,.234));
  col+=.28*lit*pow(max(0.,dot(normalize(v+l),n)),36.)*vec3(1.,.59,.29);
  col+=.098*(.36+rgb)*pow(1.-abs(dot(v,n)),4.)*vec3(.56,.62,.86);
  float wallX=world.x-.58*(world.z+2.)+.16*world.y;
  float beam=smoothstep(-.62,.62,sin((wallX-age*3.41)*3.08));
  float pass=smoothstep(1.29,2.22,age)*(1.-smoothstep(4.04,5.07,age))
            +smoothstep(9.89,10.64,age)*(1.-smoothstep(12.31,13.64,age));
  float bars=1.-smoothstep(.24,.33,abs(fract((wallX-age*3.4)*1.35)-.5));
  col+=pass*(.32+.31*beam+.37*bars)*(c+.06)*vec3(.77,.34,.13);
  #ifdef DESK
  vec2 p=world.xz;
  col+=vec3(.123,.051,.021)*ellipse(p-vec2(.944,-1.054),vec2(.17,.46));
  col+=vec3(.007,.018,.044)*remains(12.72)*ellipse(p-vec2(.255,-1.089),vec2(.15,.17));
  col*=1.-deskShade(p);
  #endif
  float grain=hash(world);
  col*=.96+grain*.075;
  col=mix(col,c,finish.y);
  #ifdef ENVMAP_TYPE_CUBE_UV
  // Satin fittings, laminated photos, polished glass and the phone screen
  // respond to the same filtered city as the other side of the window.
  float rim=pow(1.-abs(dot(v,n)),4.);
  #ifdef DRINK
    vec3 spec=textureCubeUV(reflectionProbe,reflect(-v,n),.102).rgb;
    col+=spec*(.124+.54*rim);
  #elif defined(PRINT)
    if(finish.y>.34)col+=textureCubeUV(reflectionProbe,reflect(-v,n),.19).rgb*(.026+.11*rim);
  #else
    float metal=smoothstep(.04,.27,length(rgb))*(1.-smoothstep(.08,.32,abs(rgb.b-rgb.r)));
    if(metal>.2)col+=textureCubeUV(reflectionProbe,reflect(-v,n),.46).rgb*metal*(.011+.05*rim);
  #endif
  #endif
  float opacity=alpha;
  #ifdef SHEER
  col+=vec3(.128,.114,.18)+vec3(.13,.072,.022)*pow(1.-st.y,2.);
  opacity+=.18*smoothstep(.67,1.,abs(sin(st.x*33.)))+.14*smoothstep(.94,1.,st.y);
  #endif
  #ifdef DRINK
  float fresnel=1.-abs(dot(v,n));
  opacity+=.55*pow(fresnel,4.);
  float stripe=.61*pow(max(.0,cos(st.x*12.56+.4)),79.)+.16*pow(max(.0,sin(st.x*6.28-.6)),30.);
  col+=vec3(.22,.28,.42)*sq(fresnel)+vec3(2.2,1.,.56)*pow(max(.0,dot(v,reflect(-l,n))),65.)+vec3(1.,.64,.25)*stripe;
  #endif
  if(finish.x>0.){
    float field=1.-smoothstep(finish.x-.62,finish.x+.55,age);
    float line=field*1.08-.08-(world.y-(finish.x<6.0 ? 1.51 : .703))*1.64-.16*grain-.123*sin(32.*world.x+5.*world.z);
    if(field<.001 || line<0.)discard;
    col+=vec3(.98,.546,.21)*exp(-42.*line)*(.65+beat);
  }
  gl_FragColor=vec4(col,opacity);
}
`

export function makeRoom(scene,kit){
  const t={value:0},pulse={value:0},groups=new Map()
  let seed=5678
  const R=()=>(seed=Math.imul(seed,16807)>>>0)/4294967296
  const {PI,sin,cos,exp,pow}=Math,V=(...a)=>new T.Vector3(...a)
  const wood='#87503d',edge='#e6c4a2',dk='#242335',black='#141527',metal='#857570',navy='#384266'
  function surface(key,alpha=1,map=null){
    const defines={}
    if(key)defines[key]=1
    if(map)defines.PRINT=1
    if(scene.environment&&key!=='SHEER'){
      const {width,height}=scene.environment.image
      Object.assign(defines,{ENVMAP_TYPE_CUBE_UV:1,CUBEUV_MAX_MIP:Math.log2(height/4).toFixed(1),CUBEUV_TEXEL_WIDTH:1/width,CUBEUV_TEXEL_HEIGHT:1/height})
    }
    const material=new T.ShaderMaterial({
      uniforms:{age:t,beat:pulse,memoryMap:{value:map},alpha:{value:alpha},reflectionProbe:{value:scene.environment}},
      vertexShader:vs,fragmentShader:fs,defines,transparent:alpha<1,depthWrite:alpha>=1,side:T.DoubleSide,forceSinglePass:true
    })
    groups.set(material,[])
    return material
  }
  const plain=surface(),sheer=surface('SHEER',.53),glass=surface('DRINK',.23)
  function drawing(w,h,fn){
    const e=document.createElement('canvas');e.width=w;e.height=h
    const c=e.getContext('2d')
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
    const grad=(a,b,...cols)=>{
      const g=c.createLinearGradient(0,a,0,b)
      cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v))
      return g
    }
    function label(text,x,y,n,color,font='Georgia'){
      c.fillStyle=color;c.font=n+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y)
    }
    fn(c,rect,grad,label)
    const map=new T.CanvasTexture(e);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    return surface(null,1,map)
  }
  let fade=0
  const flat='#ffffff'
  function put(geo,x,y,z,color,rotation=[0,0,0],mat=plain,emit=0){
    const g=geo.index?geo.toNonIndexed():geo
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation,'YXZ'))).translate(x,y,z)
    const count=g.attributes.position.count,ct=new Float32Array(count*3),ink=new Float32Array(count*2)
    const c=new T.Color(color)
    for(let i=0;i<count;i++){c.toArray(ct,3*i);ink[2*i]=fade;ink[2*i+1]=emit}
    g.setAttribute('tint',new T.BufferAttribute(ct,3));g.setAttribute('ink',new T.BufferAttribute(ink,2))
    groups.get(mat).push(g)
  }
  const box=(x,y,z,w,h,d,color,rot,r=0,emit=0)=>put(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),x,y,z,color,rot,plain,emit)
  const rod=(x,y,z,top,btm,h,color,mat=plain,emit=0,rot)=>put(new T.CylinderGeometry(top,btm,h,40),x,y,z,color,rot,mat,emit)
  const torus=(x,y,z,r,r2,color,rot=[PI/2,0,0],emit=0)=>put(new T.TorusGeometry(r,r2,8,56),x,y,z,color,rot,plain,emit)
  const plane=(x,y,z,w,h,mat,rot=[0,0,0],emit=0)=>put(new T.PlaneGeometry(w,h),x,y,z,flat,rot,mat,emit)
  const tube=(pts,r,color,emit=0)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),Math.max(4,pts.length*4),r,7,false),0,0,0,color,undefined,plain,emit)
  const ball=(x,y,z,w,h,d,color,emit=0)=>put(new T.SphereGeometry(1,16,12).scale(w,h,d),x,y,z,color,undefined,plain,emit)
  const floorRot=[-PI/2,0,0]
  // Three square record sleeves on warm, deckled photo mounts.
  const art=document.getElementById('art')
  const prints=[['flowerArt','雨の橋'],['art','雲海列車'],['snowArt','月の湖']].map(([id,title])=>
    drawing(768,948,(c,r,g,L)=>{
      r(0,0,768,948,g(0,948,'#daccbe','#fff7e7','#fbf0de','#ebd9c9'))
      for(let i=0;i<12000;i++)r(R()*768,R()*948,1+2*R(),1.4,'#754d3317')
      r(32,32,704,704,'#5c4b53')
      c.drawImage(document.getElementById(id),36,36,696,696)
      r(36,36,696,696,g(36,732,'#b5dfff1f','#b7deff00','#f4998805'))
      const font='"Yu Mincho","Noto Serif JP","SimSun",serif'
      L(title,384,829,81,'#302335',font)
      for(const x of [65,595])r(x,829,108,3,'#907261')
    }))
  const display=drawing(320,620,(c,r,g,L)=>{
    r(0,0,320,620,g(0,620,'#594767','#13172f'))
    if(art?.naturalWidth)c.drawImage(art,29,73,262,262)
    L('00 : 11',66,29,15,'#ccc');L('forget it',160,389,41,'#fff0de')
    L('ロクデナシ',160,440,18,'#babedb')
    r(32,482,256,3,'#5f708a');r(32,482,190,3,'#ffcb95');r(218,477,10,13,'#ffe1b9')
    r(146,528,9,35,flat);r(165,528,9,35,flat)
    for(const s of [-1,1]){c.beginPath();c.moveTo(160+95*s,544);c.lineTo(160+72*s,529);c.lineTo(160+72*s,559);c.fillStyle=flat;c.fill()}
    r(106,601,108,4,'#bbb')
  })
  const oak=drawing(1536,688,(c,r,g)=>{
    r(0,0,1536,688,g(0,688,'#614138','#b88461','#886047','#76473f'))
    for(let j=0;j<2000;j++){
      const x=R()*1536,y=R()*688
      r(x,y,11+R()*260,R()*2,j%2?'#ffe7b620':'#23172938')
    }
    for(let j=0;j<8;j++)r(0,86*j,1536,3,'#31253761')
    function shadow(x,y,w,h){
      c.save();c.translate(x,y);c.scale(w,h)
      const G=c.createRadialGradient(0,0,0,0,0,1);G.addColorStop(0,'#170d20af');G.addColorStop(1,'#180b1700')
      r(-1,-1,2,2,G);c.restore()
    }
    shadow(1330,218,246,173)
    shadow(1480,410,165,247)
    shadow(93,251,235,253)
  })
  oak.defines.DESK=1
  const book=drawing(512,640,(c,r,g,L)=>{
    r(0,0,512,640,g(0,640,'#1e2c4b','#374a74','#815566'))
    for(let i=0;i<370;i++)r(R()*512,R()*640,R()*2.3,R()*3,'#ccc6a588')
    c.beginPath();c.arc(280,221,76,0,PI*2);c.fillStyle='#d2b487';c.fill()
    c.beginPath();c.arc(257,198,70,0,PI*2);c.fillStyle='#314264';c.fill()
    r(24,28,2,583,'#9f866a');r(485,28,2,583,'#9f866a')
    r(24,28,463,2,'#9f866a');r(24,611,463,2,'#9f866a')
    L('月 と 雨',256,399,54,'#d7c7b2','serif')
    L('The Moon and the Rain',256,482,22,'#c7b0a0')
  })
  // Architecture, sliding sash and hardware.
  box(0,-.048,0,5,.092,5,'#5d4350')
  box(0,.292,-2,4.8,.591,.146,'#7a6673')
  box(0,2.68,-2,4.8,.543,.146,'#857580')
  for(const d of [-1,1]){
    box(d*1.942,1.461,-2,.992,2.922,.145,'#8b7481')
    box(d*2.319,1.43,0,.123,2.86,4.06,'#856d73')
    for(let j=0;j<2;j++)box(d*(1.457+j*.054),1.516,-1.928,.061,1.89,.101,j?wood:dk)
  }
  box(0,2.90,0,4.72,.16,4.13,'#776771')
  box(0,.613,-1.942,3.133,.076,.276,wood)
  box(0,.657,-1.926,3.01,.012,.237,edge)
  for(const y of [.69,2.39])box(0,y,-1.986,2.951,.055,.111,dk)
  for(const x of [-1.374,-.753,1.31]){
    box(x,1.537,-1.981,.038,1.721,.061,dk)
    box(x+.018,1.537,-1.946,.009,1.714,.011,metal)
  }
  box(-.712,1.14,-1.935,.041,.113,.046,dk)
  box(-.681,1.197,-1.923,.086,.013,.023,metal)
  box(0,2.212,-2.009,2.809,.024,.023,dk)
  // Open half of the sliding window faces the gap in the balcony rail.
  for(let i=-15;i<=15;i++)box(i*.146,.25,-3.21,.011,.99,.018,dk)
  box(0,.731,-3.21,5,.038,.055,'#423749')
  box(0,.752,-3.21,5,.005,.048,'#d77c5d')
  box(0,2.486,-1.751,3.617,.035,.038,'#ad8772')
  for(const d of [-1,1]){
    const g=new T.PlaneGeometry(.72,2.04,68,25)
    const pos=g.attributes.position
    for(let i=0;i<pos.count;i++){
      let u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i)
      const a=10*PI*u+.51*sin(v*5),wave=.062*sin(a)+.014*sin(2*a)
      pos.setXYZ(i,(u-.5)*(.47+.24*(1-v))+.07*wave,.012*sin(a)+2.04*(v-.5),wave)
    }
    g.computeVertexNormals()
    put(g,1.296*d,1.456,-1.74,'#c5bdc7',undefined,sheer)
    for(let j=-2;j<=2;j++)torus(d*1.296+j*.096,2.48,-1.742,.029,.004,metal,[0,PI/2,0])
  }
  // Bed linen: stitched pillows and a continuously folded, hanging duvet.
  box(-1.161,.244,-.425,1.31,.31,2.18,wood,undefined,.055)
  box(-1.161,.458,-.425,1.297,.204,2.166,'#a8abc0',undefined,.071)
  box(-1.161,.588,-1.547,1.351,.633,.054,'#624555',undefined,.023)
  box(-1.161,.895,-1.547,1.365,.027,.068,wood,undefined,.016)
  for(const x of [-1.46,-.865]){
    box(x,.709,-1.236,.605,.174,.481,'#c7c6db',[.37,.11,-.064],.081)
    box(x,.721,-1.23,.591,.192,.454,'#c7c6db',[.37,.11,-.064],.076)
  }
  const quilt=new T.PlaneGeometry(1.62,1.972,92,76)
  const qp=quilt.attributes.position,quv=quilt.attributes.uv
  for(let i=0;i<qp.count;i++){
    const u=quv.getX(i),v=quv.getY(i),a=u*28+1.61*sin(v*6)+.8*cos(u*27+v*12)
    const h=.041*sin(a)+.013*sin(2*a+.3)+.022*cos(v*27+u*5)
    const drop=.352*pow(Math.max(0,Math.abs(u-.5)*10-4),1.3)+.221*pow(1-v,22)
    qp.setXYZ(i,(u-.5)*1.53-.059*pow(2*(u-.5),7),.625+.099*exp(-(((v-.85)*7)**2))+h-drop,1.90*(.5-v)+.082*sin(5*u)*pow(v,6))
  }
  quilt.computeVertexNormals()
  put(quilt,-1.17,0,-.186,'#9196b1')
  // String of prints over the headboard.
  const string=[[-1.53,1.89,-1.62],[-1.08,1.747,-1.59],[-.66,1.741,-1.632],[-.36,1.811,-1.684]]
  tube(string,.0031,'#594850')
  tube([string[0],[-1.61,2.183,-1.677],[-1.634,2.486,-1.75]],.0031,'#594850')
  tube([string[3],[-.286,2.081,-1.715],[-.264,2.486,-1.75]],.0031,'#594850')
  const wire=new T.CatmullRomCurve3(string.map(p=>V(...p)))
  for(let k=0;k<=8;k++){
    const p=wire.getPoint(k/8)
    ball(p.x,p.y-.007,p.z,.009,.014,.009,k%2?'#ffc775':'#ffdcac',.93)
  }
  for(let i=0;i<4;i++){
    const u=(i+.5)/4,{x,y,z}=wire.getPoint(u)
    fade=4.43+i*.435
    plane(x,y-.102,z+.001,.148,.184,prints[(i+2)%3],[.07,-.09,.13*sin(i*3.39+.87)],.003)
    box(x,y-.014,z+.014,.014,.047,.027,wood,[.0,.0,-.092])
  }
  fade=0
  // Bedside desk, the physical lamp and a low pile of novels.
  box(.342,.661,-1.276,1.728,.081,.774,wood,undefined,.014)
  plane(.342,.704,-1.276,1.705,.75,oak,floorRot)
  for(const x of [-.481,1.154])box(x,.331,-1.276,.061,.662,.686,'#684248')
  box(.34,.526,-1.326,1.59,.205,.625,'#56323d')
  for(const x of [-.04,.728]){
    box(x,.526,-1.001,.755,.182,.037,wood)
    box(x,.575,-.974,.152,.013,.021,'#b4865c')
  }
  rod(.939,.731,-1.402,.107,.108,.051,'#4c3440')
  torus(.939,.756,-1.402,.097,.005,'#eeae62')
  rod(.939,.916,-1.402,.014,.022,.341,'#936448')
  rod(.939,1.119,-1.402,.105,.176,.228,'#ffb35f',plain,.76)
  for(const [y,r] of [[1.234,.107],[1.005,.176]])torus(.939,y,-1.402,r,.006,'#fff4af',undefined,.73)
  for(let i=0;i<32;i++){
    const a=i*PI/16
    tube([[.939+.106*cos(a),1.233,-1.402+.106*sin(a)],[.939+.177*cos(a),1.006,-1.402+.177*sin(a)]],.0014,'#945339')
  }
  ball(.939,1.02,-1.402,.074,.059,.074,'#fff9ba',1)
  tube([[1.037,.727,-1.401],[1.123,.709,-1.412],[1.129,.693,-1.672],[1.129,.134,-1.722]],.005,dk)
  for(let i=0;i<4;i++){
    const angle=.15*sin(2*i)
    box(-.345,.722+.037*i,-1.257,.227,.036,.289,[navy,'#804852','#d29164','#7b8599'][i],[0,angle,0],.004)
    box(-.337,.723+.037*i,-1.251,.219,.025,.282,'#dfc8ad',[0,angle,0])
    if(i===3)plane(-.345,.852,-1.257,.218,.28,book,[-PI/2,angle,0],.078)
    for(let k=0;k<2;k++)box(-.337+.141*sin(angle),.721+.037*i+.009*k,-1.251+.141*cos(angle),.203,.0012,.0008,'#937061',[0,angle,0])
  }
  for(let i=0;i<3;i++){
    const x=-.153+.26*i,y=.865-.019*Math.abs(i-1),z=-1.537+.066*Math.abs(i-1)
    const a=.13-i*.139,w=i===1?.246:.205,h=i===1?.314:.276
    fade=10.5+1.74*i
    box(x,y,z,w,h,.028,i===1?'#7f5345':'#403248',[-.136,a,0],.009)
    box(x+.015*sin(a),y+.002,z+.015,w-.018,h-.019,.002,i===1?'#d8aa77':'#b2a0a3',[-.136,a,0],.001)
    plane(x+.017*sin(a),y+.002,z+.017,w-.026,h-.027,prints[i],[-.136,a,0],.25)
    box(x,y-.022,z-.074,.021,h*.87,.02,'#67434b',[.261,a,0],.004)
  }
  fade=8.77
  // Water and rolled glass lip pick up the amber filament.
  const cx=-.085,cz=-1.048
  rod(cx,.768,cz,.063,.049,.127,'#889cc3',glass)
  rod(cx,.746,cz,.055,.048,.078,'#597eaa',glass)
  torus(cx,.831,cz,.062,.0024,'#c9c2b4')
  torus(cx,.787,cz,.054,.0014,'#adb0c4')
  torus(cx,.711,cz,.047,.0032,'#91a7c2')
  tube([[cx+.043,.727,cz+.029],[cx+.054,.822,cz+.03]],.00125,'#ffe1ad',.49)
  fade=7.03
  // Padded headband, folded earcups and braided cord.
  const loop=[]
  for(let i=0;i<=28;i++){
    const a=PI*i/28
    loop.push([.631+.146*cos(a),.746,-1.139-.175*sin(a)])
  }
  tube(loop,.018,black);tube(loop.map(([x,y,z])=>[x,y+.012,z]),.009,'#544856')
  for(const s of [-1,1]){
    const x=.631+.096*s
    rod(x,.744,-1.101,.066,.071,.066,black)
    torus(x,.727,-1.101,.061,.019,'#2b263b')
    torus(x,.771,-1.101,.061,.007,'#ae7956')
    rod(x,.782,-1.101,.05,.059,.017,'#342e41')
    torus(x,.79,-1.101,.039,.002,'#958779')
  }
  tube([[.491,.742,-1.092],[.468,.711,-1.008],[.569,.709,-.941],[.391,.711,-.921],[.321,.719,-.983]],.0037,dk)
  fade=12.72
  box(.27,.714,-1.083,.113,.019,.217,black,[0,.291,0],.009)
  plane(.27,.724,-1.083,.104,.2,display,[-PI/2,.291,0],.88)
  fade=0
  for(const [mat,geos] of groups){
    const geometry=mergeGeometries(geos)
    const mesh=new T.Mesh(geometry,mat);scene.add(mesh)
    for(const g of geos)g.dispose()
  }
  groups.clear()
  const cameraPath=new T.CatmullRomCurve3([
    V(.213,1.421,.994),V(.094,1.31,.561),V(-.184,1.186,-.061),V(-.128,1.108,-.49),
    V(.042,1.044,-.585),V(.204,1.088,-.734),V(.307,1.235,-.809),V(.325,1.456,-1.198),V(.336,1.619,-1.808)
  ])
  const subject=new T.CatmullRomCurve3([
    V(-.047,1.15,-1.692),V(-.079,1.077,-1.579),V(.026,.959,-1.401),V(.196,.834,-1.311),
    V(.149,.804,-1.281),V(.134,.88,-1.482),V(.152,1.049,-1.617),V(.285,1.437,-1.996),V(.349,1.716,-3.35)
  ])
  return function update(time,camera,state){
    const age=T.MathUtils.clamp(time-125.57,0,17.564),a=age/17.564
    t.value=age;pulse.value=state.beat||0
    const at=subject.getPoint(a)
    camera.position.copy(cameraPath.getPoint(a))
    camera.position.y+=.007*sin(age*1.23)
    camera.lookAt(at)
    camera.rotateZ(.009*sin(age*.52))
    camera.fov=47-4*sin(PI*a)+T.MathUtils.smoothstep(age,13,17)*8
    if(camera.aspect<1.25)camera.fov+=10
    state.focus=camera.position.distanceTo(at)+14*T.MathUtils.smoothstep(age,14.7,17.54)
    state.aperture=1.76-.54*T.MathUtils.smoothstep(age,12,17)
  }
}
