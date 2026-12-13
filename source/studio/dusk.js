import {airDistrict} from './air-district'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {roomDistrict} from './room-district'
import {trackCentre,railTop,turnWheelsets} from './running-gear'
const {sin,cos,PI}=Math,ss=T.MathUtils.smoothstep
const C=s=>new T.Color(s)
const noiseCode=`
uniform sampler2D grain;uniform float t;
float noise(vec2 p){return texture2D(grain,(p+.5)/256.).x;}
float fbm(vec2 p){
 float n=0.,a=.51;
 for(int i=0;i<7;i++){
   n+=a*noise(p);a*=.508;
   p=mat2(1.62,1.26,-1.26,1.62)*p+vec2(51.7,3.2);
 }
 return n;
}
float hash(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float sq(float n){return n*n;}
`
function horizon(scene,env){
 const material=new T.ShaderMaterial({uniforms:env,depthWrite:false,side:T.BackSide,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}`,
 fragmentShader:`varying vec3 dir;uniform float flying,night;
 ${noiseCode}
 float stars(vec2 p,float stepSize,float core){
   vec2 grid=p*stepSize;
   vec2 id=floor(grid);
   float strength=hash(id);
   vec2 dp=fract(grid)-.16-.68*vec2(hash(id+7.),hash(id+41.));
   float dist=length(dp);
   float a=core*(.2+strength*.8);
   return (exp(-dist/a)*1.43+exp(-dist/(a*3.))*.29)*smoothstep(.76,1.,strength)*(.76+.24*sin(t*1.41+strength*87.));
 }
 void main(){
  vec3 d=normalize(dir);float y=d.y,u=atan(d.x,-d.z);vec2 uv=vec2(u,asin(d.y));
  float side=1.-smoothstep(.1,1.85,abs(u-.12));
  float warm=.75+.25*side;
  float sunrise=exp(-sq((u-.31)/.6));
  vec3 bottom=mix(vec3(.68,.36,.48),vec3(1.37,.563,.24),warm*sunrise*.9+.08);
  bottom=mix(bottom,vec3(.61,.415,.64),night);
  vec3 top=mix(vec3(.112,.196,.365),vec3(.025,.059,.132),smoothstep(.14,.61,y));
  vec3 sky=mix(bottom,top,1.-exp(-max(.0,y)*6.5));
  sky+=vec3(.57,.273,.053)*exp(-abs(y-.024)*22.)*(.21+.82*sunrise)*(1.-night);
  sky+=vec3(.86,.44,.15)*exp(-length(uv-vec2(.36,.026))*9.)*(1.-night);
  vec2 p=d.xz/(max(y,.0)+.106)*1.53;
  float drift=.013*t+flying*t*.12;
  float w=fbm(p*1.7+vec2(drift,.0));
  float cl=fbm(p*.9+vec2(drift,.0)+w*1.12);
  // Ragged, wind-sheared cirrus above a slower stratocumulus deck.
  vec2 streak=p*vec2(2.41,5.71)+vec2(.63*drift,.14*drift);
  float thread=fbm(streak+vec2(.76*cl,w*.88));
  float depth=cl+.32*w+.19*(thread-.51);
  float lookout=1.-max(flying,night);
  float cover=smoothstep(.485,.744,depth)*smoothstep(.009,.109,y);
  cover*=1.-.45*lookout*smoothstep(.067,.39,y);
  float highlight=exp(-abs(.57-depth)*10.2)*exp(-y*4.2);
  float lit=clamp(.59+1.29*(thread-w)+.066*noise(streak*17.),.04,1.);
  vec3 cloud=mix(vec3(.451,.317,.414),vec3(.061,.092,.209),smoothstep(.49,.893,depth));
  cloud+=vec3(.53,.244,.129)*highlight*(.47+sunrise)*lit;
  cloud*=.73+.42*lit;
  sky=mix(sky,cloud,cover*.91);
  sky+=vec3(.321,.183,.151)*highlight*(.36+lit);
  sky+=vec3(.143,.085,.089)*smoothstep(.58,.79,thread)*(1.-cover)*exp(-2.4*y);
  sky=mix(sky,sky*vec3(.49,.72,.931),lookout*smoothstep(.062,.383,y));
  sky+=vec3(.19,.076,-.031)*lookout*exp(-abs(y-.048)*17.)*sunrise;
  float dust=fbm(vec2(uv.x*4.+uv.y*3.,uv.y*1.8))*.68+fbm(uv*28.)*.32;
  float veil=smoothstep(.068,.31,y)*(1.-cover*.86)*.873;
  float st=stars(uv,149.,.091)+stars(uv,56.,.048)*1.48+stars(uv,25.,.021)*1.47;
  sky+=vec3(.69,.851,1.17)*veil*(st*(.43+.44*dust)+.23*smoothstep(.48,.77,dust));
  // The dotted arc resolves into a crescent over the lake.
  vec3 center=normalize(vec3(.084,.296,-1.));
  vec3 axis=normalize(cross(center,vec3(0.,1.,0.)));
  vec3 up=cross(axis,center);
  vec2 delta=vec2(dot(d,axis),dot(d,up));
  float r=length(d-center),theta=atan(delta.y,delta.x);
  float light=mix(.35,.94,smoothstep(143.13,150.45,t))*(1.-night*.78);
  float radius=.071;
  float phased=smoothstep(.072,.073,length(delta+vec2(.023,-.026))+noise(uv*173.)*.0012);
  float mask=(1.-smoothstep(radius-.0007,radius+.0006,r))*phased;
  float glitter=1.-smoothstep(.00018,.0018,length(vec2(r-radius,sin(theta*23.)*radius/23.)));
  float reveal=smoothstep(.0,.09,(t-143.134)*.18-fract(.5+theta/6.283));
  vec3 tint=vec3(1.,.856,.481);
  float glowPhase=smoothstep(.028,.112,length(delta+vec2(.023,-.026)));
  sky+=light*tint*(mask*(1.+.22*noise(uv*104.))+.7*glitter*reveal+(exp(-r*18.)*.38+exp(-abs(r-radius)*95.)*.14)*(.35+glowPhase));
  // Three ragged ridgelines beyond the town.
  for(int k=0;k<4;k++){
    float l=float(k);
    float v=u*3.2+13.48*l;
    float m=abs(u-.28);
    float ridge=(fbm(vec2(v*1.88,13.7+l))-.5)*.134+abs(sin(v*.62))*min(.14,m*.096)+.012-.022*l;
    ridge+=.0063*noise(vec2(v*252.,.7))+.0027*noise(vec2(v*434.,.73));
    float f=smoothstep(ridge-.0022,ridge+.0022,y);
    vec3 rock=mix(vec3(.38,.257,.34),vec3(.059,.104,.195),l*.31);
    rock+=vec3(.365,.21,.135)*exp(-abs(y-ridge)*18.)*sunrise*(1.-.27*l)*(1.-night);
    // Folds in the wooded ridges recede into thin banks of blue haze.
    vec2 slopes=vec2(v*6.41+.9*sin(y*33.+v*7.),y*11.64+3.2*l);
    float gullies=fbm(slopes);
    float groundMist=smoothstep(.0,.11,ridge-y+.047*(gullies-.4));
    rock*=.815+.37*gullies;
    rock+=vec3(.096,.069,.103)*groundMist*(.32+.68*sunrise);
    rock+=vec3(.092,.044,.031)*sunrise*exp(-abs(y-ridge)*58.);
    rock+=vec3(.062,.061,.13)*exp(-abs(y+.046)*16.);
    sky=mix(rock,sky,f);
  }
  // Backlit valley fog curls into the gullies, extending the marched volume.
  vec2 valleyCoord=vec2(u*18.+t*.038, y*41.);
  float fogPatch=fbm(valleyCoord);
  float veilTop=.004+.108*(fogPatch-.5)+.031*(fbm(valleyCoord*2.7)-.52);
  float valleyFog=flying*(1.-smoothstep(veilTop-.045,veilTop+.022,y));
  sky=mix(sky,mix(vec3(.345,.315,.49),vec3(.674,.468,.525),sunrise),.83*valleyFog);
  // The amber break and the directional key share the same low sun.
  float evening=flying*smoothstep(97.71,125.57,t);
  float sunDist=length(uv-vec2(.36,.0456));
  float lowSun=(1.-night)*(1.-cover*.86)*smoothstep(.004,.039,y);
  sky*=mix(vec3(1.),vec3(.824,.787,1.096),evening);
  vec3 radiance=pow(max(sky,0.),vec3(2.18));
  radiance+=vec3(1.,.504,.145)*lowSun*(3.4*exp(-sunDist*39.)+6.2*(1.-smoothstep(.009,.015,sunDist)));
  // Cloud bounce below the horizon for the reflected underside of the train.
  vec3 underneath=mix(vec3(.345,.157,.223),vec3(.131,.075,.188),evening);
  radiance=mix(radiance,underneath*(.45+.76*cl),smoothstep(.2,.75,-y)*flying);
  gl_FragColor=vec4(radiance,1.);
 }`})
 const p=new T.Mesh(new T.SphereGeometry(80,32,18),material);p.renderOrder=96;p.frustumCulled=false;scene.add(p);return p
}
function geometry(parent){
 const pos=[],co=[],idx=[],uv=[]
 const quad=(a,b,c,d,col,scale=1,atten=.55)=>{
   const k=pos.length/3,f=C(col);pos.push(...a,...b,...c,...d)
   for(const l of [atten*scale,atten*scale,scale,scale])co.push(f.r*l,f.g*l,f.b*l)
   idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 const box=(x,y,z,w,h,d,col,top=col)=>{
   const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,m=y-h/2,n=y+h/2
   quad([a,m,e],[b,m,e],[b,n,e],[a,n,e],col,1)
   quad([b,m,c],[a,m,c],[a,n,c],[b,n,c],col,.77)
   quad([b,m,e],[b,m,c],[b,n,c],[b,n,e],col,1.18)
   quad([a,m,c],[a,m,e],[a,n,e],[a,n,c],col,.64)
   quad([a,n,e],[b,n,e],[b,n,c],[a,n,c],top,1.25,.95)
   quad([b,m,e],[a,m,e],[a,m,c],[b,m,c],col,.46,.9)
 }
 const draw=()=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(co,3))
  g.setIndex(idx)
  const obj=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true}))
  parent.add(obj);return obj
 }
 return {box,quad,draw}
}
function lights(parent,positions,colors,sizes,{mobile=0,flash=0}={}){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('light',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('size',new T.Float32BufferAttribute(sizes,1))
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{t:{value:0},power:{value:1},drift:{value:mobile},pulse:{value:flash}},
  vertexShader:`attribute vec3 light;attribute float size;
    varying vec3 col;uniform float t,power,drift,pulse;
    void main(){
      vec3 p=position;
      p+=drift*vec3(.27*sin(t+p.z*1.84),.37*cos(t*1.31+p.x),1.45*sin(t*.65+p.x*.341));
      vec4 v=modelViewMatrix*vec4(p,1.);
      col=light*power*(1.+pulse*cos(p.x*18.+t*4.9+p.y*153.));
      gl_Position=projectionMatrix*v;gl_PointSize=clamp(size*1030./-v.z,1.46,82.);
    }`,
  fragmentShader:`varying vec3 col;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col*(exp(-d*d*164.)+.22*exp(-d*d*25.)),1.);}`
 })
 const o=new T.Points(g,mat);o.frustumCulled=false;parent.add(o);return o
}
function valley(scene,rand,role,clock){
 const room=role==='room'
 const town=new T.Group();scene.add(town)
 const {box,quad,draw}=geometry(town)
 const pos=[],cols=[],size=[]
 const add=(x,y,z,c,r,power=1)=>{let a=C(c);pos.push(x,y,z);cols.push(a.r*power,a.g*power,a.b*power);size.push(r)}
 const y0=room?-6:-12
 if(room){
   roomDistrict(town,{box,quad,add,y0,clock})
   draw()
   lights(town,pos,cols,size,{flash:.08})
   return town
 }
 for(let iz=0;iz<42;iz++)for(let ix=0;ix<76;ix++){
   const x=(ix-37)*3.15+rand()*.85,z=-(iz*2.93+29)+rand()*.97
   let river=x-23+sin(z*.064)*9
   if(river> -7&&river<40&&z>-110)continue
   if(rand()<.24||ix%8===1||iz%5===0){
     // Low blocks between the towers. Keep the water visible down the inlet.
     let h=.54+.38*sin(ix*15.211+iz*6.73)+.3
     box(x,y0+h*.5,z,1.63,h,1.84,0x212942,0x414762)
     box(x+.32,y0+h+.095,z-.23,.543,.19,.68,0x38354c,0x66536c)
     for(let a=-1;a<2;a++)add(x+a*.42,y0+h-.16,z+.933,a===0?0xf89b79:0x94c5ff,.28,1.42)
     continue
   }
   let w=.75+rand()*1.4,d=.9+rand()*1.36,h=.5+rand()*2.72+Math.pow(rand(),9)*5.8
   const blue=[0x222e50,0x253459,0x334168,0x313754,0x181e3b][Math.floor(rand()*5)]
   box(x,y0+h/2,z,w,h,d,blue,0x485173)
   box(x,y0+h+.12,z,.37*w,.235,.57*d,0x262943,0x66536c)
   for(let f=1;f<h/.54;f+=3){
     box(x,y0+h-.54*f,z,w+.044,.054,d+.057,0x191d39,0x65546b)
   }
   if(h>6){
     box(x,y0+h+.47,z,.032,.93,.036,0x2a2646)
     add(x,y0+h+.95,z,0xff3836,.73,2.7)
   }
   const color=[0xffb36f,0xffe8be,0x70b1ff,0xff8151,0xffbe83][Math.floor(rand()*5)]
   for(let k=0;k<Math.max(2,Math.floor(h/.53));k++){
     let y=y0+h-.27-k*.53
     for(let j=0;j<4;j++){
       if(rand()>.62)continue
       const dx=(j-1.5)*w*.217
       const tint=rand()<.8?color:0x90ccff,radius=.13+rand()*.22,intensity=.75+rand()*2.5
       add(x+dx,y,z+d*.5+.012,tint,radius,intensity)
     }
   }
 }
 // A low, wooded shore breaks the long waterline under the mountains.
 const shore=x=>-171+sin(.066*x)*5.33+sin(.169*x+.13)*3.41
 const brush=x=>[x,y0+2.16+2.51*Math.abs(sin(x*.063)*sin(x*.148+.54))+.67*sin(x*.76)
       +.33*sin(x*2.99)+.24*cos(x*18.2),shore(x)]
 const amber=x=>Math.exp(-((x-65)**2)/3471)
 for(let i=-690;i<690;i++){
   const x=i*.247,a=brush(x),b=brush(x+.247)
   const color=C(0x30345b).lerp(C(0xc97868),.87*amber(x))
   quad([x,-12.34,a[2]],[b[0],-12.34,b[2]],b,a,color,.87,.87)
   if(sin(x*.76)*cos(x*1.07)>.16){
     const height=.44+.34*cos(2.2*x)
     add(x,-11.68+height,shore(x)+.7,cos(x*11)>.71?0xb0ceff:0xffc99e,.56+height*.42,1.8)
   }
 }
 const street=(z,i)=>.49+.18*cos(z*2.49+i*7)+.22*sin(z*.53+i)*sin(z*1.21)+.23*cos(z*.27+i)+.16*sin(z*.77-i*3)
 for(let i=-5;i<=5;i++){
  for(let j=0;j<620;j++){
    const z=-151+j*.21,x=i*18-17+sin(z*.045+i)*3.86+.26*sin(z*.31+i)
    const l=street(z,i)
    if((x>11&&x<71)||l<.23)continue
    add(x,y0+.08,z,j%3===1?0xff7367:0xffb24a,.28+.19*l,1.89*l)
    if(j%3===0&&l>.44)add(x+.5,y0+.22,z,0xfff7cd,.35,2.41*l)
  }
 }
 for(let i=0;i<4700;i++){
   const z=-105+rand()*86,x=(i%2?15.6:63.46)-Math.sin(z*.064)*9+(rand()-.5)*.92+.37*sin(z*.387)
   const y=-11.85+rand()*.8,tint=rand()<.78?0xffb35b:0xfff3c1,r=.16+rand()*.68
   const l=street(z,i%2?-.61:1.94)
   if(l>.23)add(x,y,z,tint,r,1.6*l)
 }
 // The amber line across the water is a suspension span. The cables
 // sag between piers, and their dotted light is reflected by the bay.
 const bz=-59.4,mid=39.2
 box(mid,-10.92,bz,49,.24,1.34,0x383041,0x99604f)
 for(const f of [-1,1]){
   const x=mid+f*11.6
   box(x,-11.75,bz,1.7,.92,2.57,0x241f3e)
   for(const z of [bz-.669,bz+.669]){
     box(x,-9.108,z,.266,5.84,.213,0x704458,0xffb785)
     add(x,-6.14,z,0xff4e23,.63,2.1)
   }
   for(const y of [-6.677,-8.01])box(x,y,bz,.182,.162,1.39,0x674750)
 }
 for(let i=-60;i<=60;i++){
   const x=mid+i*.3867,q=1.-Math.abs(Math.abs(i)-30)/30
   const y=-10.36+q*q*4.03
   box(x,y,bz+.63,.421,.072,.072,0x97635d,0xf9be89)
   if(i%3===0)box(x,(y-10.81)*.5,bz+.63,.04,y+10.81,.04,0xb77d66)
   add(x,-10.73,bz+.71,i%3?0xfc995a:0xffefd1,.42,1.71)
   if(i%2===0)add(x,y,bz+.692,0xffb471,.34,1.43)
 }
 draw()
 lights(town,pos,cols,size,{flash:.1})
 return town
}
function bay(scene,env){
 const shader={uniforms:{textureMatrix:{value:null},color:{value:null},tDiffuse:{value:null},t:{value:0},grain:{value:null}},
 vertexShader:`uniform mat4 textureMatrix;varying vec4 q;varying vec3 world;
 void main(){world=(modelMatrix*vec4(position,1.)).xyz;q=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
 fragmentShader:`varying vec4 q;varying vec3 world;uniform sampler2D tDiffuse;
 ${noiseCode}
 void main(){
  vec2 p=world.xz;vec2 uv=q.xy/q.w;
  float a=noise(p*vec2(.25,6.4)+vec2(.53,-1.9)*t);
  float b=noise(p*vec2(.83,24.)-vec2(t*.71,3.21*t));
  float c=noise(p*vec2(1.83,3.4)+a*1.2);
  uv+=(vec2(a,b)-.5)*vec2(.004,.047)+vec2(0.,(c-.5)*.019);
  vec3 reflection=texture2D(tDiffuse,uv).rgb;
  vec3 col=vec3(.013,.029,.069)+.63*reflection;
  float reflectionBand=exp(-abs(p.x/-p.y-.37)*7.);
  col+=vec3(.51,.187,.055)*reflectionBand*pow(a*.52+b*.48,2.4);
  col+=vec3(.14,.06,.034)*smoothstep(.35,.6,uv.x)*exp(-abs(p.y+90.)*.023);
  gl_FragColor=vec4(col,1.);
 }`}
 const water=new Reflector(new T.PlaneGeometry(312,315),{shader,textureWidth:1920,textureHeight:1080,multisample:0})
 water.material.uniforms.t=env.t;water.material.uniforms.grain=env.grain
 water.rotation.x=-PI/2;water.position.set(0,-12.01,-54);scene.add(water)
 return water
}
function starField(parent,rand){
 const p=[],c=[],r=[]
 for(let j=0;j<350;j++){
   p.push((rand()-.5)*24,rand()*8-1,-rand()*18)
   const a=C(rand()<.55?0xffce75:0xa9d9ff).multiplyScalar(.35+rand()*.93)
   c.push(a.r,a.g,a.b);r.push(.019+rand()**4*.131)
 }
 return lights(parent,p,c,r,{mobile:1,flash:.69})
}
function makeRail(scene){
  function fadeIntoSky(mesh,concrete=false){
    mesh.material.dispose()
    mesh.material=new T.MeshPhysicalMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,
      metalness:concrete?.025:.71,roughness:concrete?.764:.235,clearcoat:concrete?.058:.27,clearcoatRoughness:concrete?.36:.19})
    if(concrete)mesh.material.defines.CAST_DECK=1
    mesh.material.onBeforeCompile=sh=>{
      // The sleepers move through the shadow while the train stays in the
      // camera's coordinate system. Shade only solid rail and timber.
      sh.vertexShader='varying float railZ;varying vec3 bridgePoint;\n'+sh.vertexShader.replace('#include <project_vertex>',
        `railZ=(modelMatrix*vec4(position,1.)).z;
         bridgePoint=position;
         float bend=max(-railZ-58.,0.);
         transformed.x+=.00168*bend*bend;
         transformed.y-=.00105*bend*bend;
         #include <project_vertex>`)
      sh.fragmentShader='varying float railZ;varying vec3 bridgePoint;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       float trackShine=smoothstep(.055,.426,diffuseColor.r);
       vec3 reflection=totalSpecular+material.clearcoat*(clearcoatSpecularDirect+clearcoatSpecularIndirect);
       outgoingLight=diffuseColor.rgb*vec3(.32,.37,.55)+totalDiffuse*.71;
       outgoingLight+=mix(.055,.57,trackShine)*reflection/(1.+1.28*reflection);
       float shelter=1.-smoothstep(26.,28.1,abs(railZ+26.955));
       float carZ=abs(mod(-railZ+.045,18.)-9.);
       float bogie=1.-smoothstep(1.12,2.66,abs(carZ-6.56));
       outgoingLight*=mix(vec3(1.),vec3(.605,.632,.795)*(.97-.30*bogie),shelter*(1.-smoothstep(-.52,.23,bridgePoint.y)));
       #ifdef CAST_DECK
         float damp=sin(dot(bridgePoint.xz,vec2(38.1,24.51))+.27*sin(bridgePoint.y*1.9));
         float marks=1.-smoothstep(.013,.048,abs(fract(bridgePoint.y*.87)-.5));
         float under=1.-smoothstep(-4.45,-2.98,bridgePoint.y);
         float ambient=.71+.29*under-.073*marks+.039*damp;
         outgoingLight=(totalDiffuse*.64+diffuseColor.rgb*vec3(.218,.251,.47))*ambient;
         outgoingLight+=vec3(.053,.022,.054)*under;
         diffuseColor.a*=smoothstep(-18.55,-6.72,bridgePoint.y);
       #endif
       float d = gl_FragCoord.z/gl_FragCoord.w;
       outgoingLight=mix(outgoingLight,vec3(.109,.083,.166),smoothstep(62.,122.,d));
       #include <opaque_fragment>`)
    }
    mesh.material.customProgramCacheKey=()=>concrete?'air-viaduct':'end-of-line'
  }
 const {box,draw}=geometry(scene)
 // Extend the line past the far mist. Only the lead-out bends, well
 // beyond the last wheelset, then the track descends into the cloud deck.
 for(let z=-221;z<=115;z+=2){
   for(const s of [-1,1]){
     const x=s*trackCentre
     box(x,railTop-.033,z,.119,.066,2,0x69546b,0xdfaa85)
     box(x,-1.210,z,.054,.088,2,0x473653,0x634969)
     box(x,-1.288,z,.183,.068,2,0x262043,0x685979)
     // Recess the dark longitudinal girders directly under the two rails.
     box(x,-1.65,z,.129,.428,2,0x1d1e36,0x2b2942)
     box(x,-1.872,z,.257,.047,2,0x1a1c32,0x27263e)
   }

 }
  fadeIntoSky(draw())
 const moving=geometry(scene)
  for(let j=-296;j<=154;j++){
  const z=j*.75
  moving.box(0,-1.379,z,1.872,.114,.228,0x26243b,0x534962)
  for(const s of [-1,1]){
    const x=s*trackCentre
    moving.box(x,-1.303,z,.324,.045,.203,0x1e2033,0x383647)
    for(const f of [-1,1])moving.box(x+f*.133,-1.258,z,.041,.04,.091,0x60586d,0xa38378)
  }
  if(j%3===0){
    moving.box(0,-1.903,z,1.448,.082,.13,0x2c2840)
    moving.box(0,-1.495,z,1.538,.118,.146,0x302942,0x423d5a)
  }
 }
 const rails=moving.draw()
  fadeIntoSky(rails)
 // A separate 45 m repeat keeps the 22.5 m piers and contact equipment
 // moving at sleeper speed without wrapping after only three sleepers.
 const stone=geometry(scene),metal=geometry(scene),footings=geometry(scene)
 const slab=stone.box,b=metal.box
 const points=[],other=[],weight=[],indices=[]
 function strand(a,c,r,col){
   if(r<.02){
     const i=points.length/3
     points.push(...a,...a,...c,...c)
     other.push(...c,...c,...a,...a)
     weight.push(-r,r,-r,r)
     indices.push(i,i+1,i+2,i,i+2,i+3)
     return
   }
   const off=(v,axis,s)=>v.map((t,i)=>i===axis?t+s*r:t)
   const axes=Math.abs(c[1]-a[1])>Math.abs(c[2]-a[2])?[0,2]:[0,1]
   for(const axis of axes)metal.quad(off(a,axis,-1),off(c,axis,-1),off(c,axis,1),off(a,axis,1),col,1.15,.71)
 }
 // Chamfered column sections, widening under a separate cap and bearings.
 function pier(z){
   function ring(y,w,h){
     const s=.116
     return [[w-s,h],[-w+s,h],[-w,h-s],[-w,-h+s],[-w+s,-h],[w-s,-h],[w,-h+s],[w,h-s]].map(([x,d])=>[x,y,z+d])
   }
   let prev=ring(-18.6,.756,.694)
   for(const [y,w,h,c] of [[-5.24,.711,.622,0x93879a],[-4.01,.772,.67,0xa093a7],[-3.26,1.332,.716,0x887990]]){
     const now=ring(y,w,h)
     for(let i=0;i<8;i++){
       const j=(i+1)%8
       const column=y===-5.24?footings:stone
       column.quad(prev[j],prev[i],now[i],now[j],c,i===6?1.28:i===2?.82:1,i%2?.83:.71)
     }
     prev=now
   }
   slab(0,-3.098,z,2.936,.394,1.625,0x6f6079,0xa9918e)
   slab(0,-2.86,z,3.062,.094,1.76,0xb69c99,0xe2b187)
   for(const f of [-1,1]){
     slab(f*.82,-2.734,z,.612,.174,1.14,0x917e8a)
     b(f*.82,-2.561,z,.494,.183,.974,0x37324c,0x9e8190)
     b(f*.82,-2.468,z,.59,.056,1.041,0x625169,0xc49187)
     b(f*1.435,-3.122,z,.056,.237,.171,0xab7e63,0xeba271)
   }
   b(-.8,-5.12,z+.28,.095,4.426,.087,0x54455d)
   b(-.744,-7.326,z+.28,.218,.127,.095,0x54455d)
   for(let k=0;k<3;k++)b(-.796,-3.92-1.47*k,z+.28,.153,.054,.138,0xb08b83)
 }
 function mast(z){
   // Poles stay on the far side of the +X window and side tracking shots.
   const x=-2.075
   slab(x,-1.39,z,.558,.73,.542,0x7a697e,0xb39991)
   b(x,-1.008,z,.416,.106,.413,0x45344c,0xb69487)
   b(x,2.374,z,.123,6.771,.112,0x463c5a,0x956e72)
   for(const f of [-1,1])b(x+.08*f,2.381,z,.045,6.769,.218,0x745d73,0xc19a8a)
   for(const y of [-.71,3.681,4.891,5.477,5.73])b(x,y,z,.239,.076,.254,0x3e3650,0xc9977f)
   b(-.93,5.48,z,2.596,.079,.096,0x403850,0xc88974)
   strand([x,3.72,z],[-.702,5.46,z],.042,0x55405a)
   strand([x,5.74,z],[.226,5.496,z],.022,0x67546a)
   b(0,5.26,z,.054,.4,.063,0x3c3046)
   for(let j=0;j<4;j++)b(0,5.384-j*.078,z,.182,.044,.186,0x84758f,0xd2aba2)
   b(-.52,4.523,z,1.171,.044,.063,0x51445d,0xc89989)
   strand([-.96,5.45,z],[-.96,4.51,z],.026,0x4d415e)
   b(0,4.491,z,.075,.069,.07,0x634b5a)
   let last
   for(let j=0;j<=24;j++){
     const a=j/24,d=z+45*a
     const pair=[[.137*sin(2*PI*a),4.459,d],[0,5.086-1.33*a*(1.-a),d],[-2.13,5.751-1.846*a*(1.-a),d]]
     if(last)for(let k=0;k<3;k++)strand(last[k],pair[k],k===0?.014:.012,k===0?0x806278:0x51415c)
     if(j>0&&j<24&&j%3===0)strand(pair[0],pair[1],.009,0x66516b)
     last=pair
   }
 }
 for(let i=-120;i<60;i++){
   const z=i*2.25
   // A thin projecting walk and an open guardrail preserve the silhouettes
   // of the actual wheels even in the low side view.
   slab(0,-1.642,z+1.125,4.414,.337,2.25,0x75657b,0x57485e)
   slab(0,-2.089,z+1.125,2.717,.692,2.25,0x695b75,0x6c586d)
   for(const f of [-1,1]){
     b(f*1.328,-2.369,z+1.125,.151,.145,2.25,0x42364d,0xa8746c)
     b(f*2.094,-1.413,z+1.125,.137,.142,2.25,0x6d566c,0xbd8e80)
     b(f*2.1,-.995,z,.041,.79,.052,0x856579,0xc5957b)
     for(const y of [-.638,-.954])b(f*2.1,y,z+1.125,.041,.041,2.25,0x735b71,0xd49778)
   }
   if(i%10===0)pier(z)
   if(Math.abs(i%20)===10)mast(z)
 }
 // Project the conductor centre line and retain fractional pixel coverage
 // in wide shots. Sampling the original millimetre-scale cylinder alone
 // turns long spans into a dotted line against the bright cloud bank.
 const power=new T.BufferGeometry()
 power.setAttribute('position',new T.Float32BufferAttribute(points,3))
 power.setAttribute('opposite',new T.Float32BufferAttribute(other,3))
 power.setAttribute('radius',new T.Float32BufferAttribute(weight,1))
 power.setIndex(indices)
 const conductors=new T.Mesh(power,new T.ShaderMaterial({
   side:T.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true,
   vertexShader:`
     attribute vec3 opposite;attribute float radius;
     varying vec3 wire;
     vec3 bend(vec3 p){
       float z=max(-p.z-modelMatrix[3].z-58.,0.);
       return (modelViewMatrix*vec4(p+vec3(.00168,-.00105,0.)*z*z,1.)).xyz;
     }
     void main(){
       vec3 v=bend(position),w=bend(opposite);
       vec2 dir=normalize(v.xy*w.z-w.xy*v.z+vec2(.000001));
       float px=max(.0001,-v.z*.0028/projectionMatrix[1][1]);
       float radiusPx=max(abs(radius),min(.025,.22*px));
       float halfSpan=radiusPx+.80*px;
       wire=vec3(sign(radius)*((gl_VertexID%4)<2?1.:-1.),radiusPx/halfSpan,length(v));
       v.xy+=sign(radius)*vec2(-dir.y,dir.x)*halfSpan;
       gl_Position=projectionMatrix*vec4(v,1.);
     }`,
   fragmentShader:`
     varying vec3 wire;
     void main(){
       float edge=abs(wire.x),soft=1.-wire.y;
       float coverage=smoothstep(-soft,soft,wire.y-edge)-smoothstep(-soft,soft,-wire.y-edge);
       float fog=smoothstep(35.,134.,wire.z);
       gl_FragColor=vec4(mix(vec3(.049,.033,.067),vec3(.193,.113,.235),fog),min(1.,coverage*1.37)*(1.-fog));
     }`
 }))
 conductors.name='Cloud line · contact and messenger wires'
 scene.add(conductors)
 const bridge=stone.draw(),grid=metal.draw()
 bridge.name='Cloud line · viaduct';grid.name='Cloud line · overhead'
 fadeIntoSky(bridge,true);fadeIntoSky(grid)
 // Keep shaft depth for the resolved cloud bank at the top and blend away
 // the deep portion in the gaps where the distant valley becomes visible.
 const columns=footings.draw()
 columns.name='Cloud line · piers'
 fadeIntoSky(columns,true)
 columns.material.transparent=true
 columns.material.depthWrite=true
 columns.material.side=T.FrontSide
 return distance=>{
   rails.position.z=distance%2.25
   columns.position.z=bridge.position.z=grid.position.z=conductors.position.z=distance%45
 }
}
function overlook(scene,rand,env){
 const {quad,draw}=geometry(scene)
 // Two walnut balustrades meet at the lookout corner. Preserve the top
 // surface at the exact contact height of both palms.
 const angle=.586,step=1.735
 for(const side of [-1,1]){
   const rail=new T.Group();scene.add(rail)
   rail.position.set(.063,0,-.61);rail.rotation.y=side===1?-angle:0
   const batch=geometry(rail),b=batch.box
   const x=side*step*3,w=step*6
   b(x,1.007,0,w,.078,.118,0x392638,0xad765d)
   b(x,1.039,.059,w,.011,.005,0xb6795a,0xffcb8f)
   b(x,.961,0,w,.02,.085,0x161731,0x493143)
   b(x,.887,0,w,.03,.047,0x1d1d36,0x985f4b)
   b(x,.167,0,w,.034,.05,0x16152a,0x83564f)
   b(x,.048,0,w,.099,.095,0x231a2b,0x664446)
   for(let j=0;j<6;j++){
     const a=step*side*j
     if(j||side===1){
       b(a,.537,0,.119,1.082,.123,0x34293a,0x654344)
       b(a,.072,0,.144,.144,.145,0x17182e,0x7e5347)
       b(a,1.071,0,.133,.035,.138,0x262237,0x875845)
       b(a,1.095,0,.147,.024,.15,0x53313c,0xffc48d)
       b(a,1.112,0,.104,.011,.107,0x895849,0xffd095)
       for(const h of [.182,.856,.974]){
         b(a,h,.064,.028,.029,.012,0x171628,0xfcbe7d)
         b(a,h+.006,.071,.013,.008,.004,0xb17a60)
       }
     }
     for(let m=1;m<12;m++){
       const q=a+step*side*m/12
       b(q,.522,0,.017,.705,.018,0x22233a,0x84554e)
       b(q+.008,.522,.007,.002,.7,.003,0x66454b)
       b(q,.858,0,.027,.029,.028,0x191932,0x79504c)
       b(q,.196,0,.026,.029,.026,0x191932,0x79504c)
     }
   }
   const body=batch.draw();body.material.dispose()
   body.material=new T.ShaderMaterial({vertexColors:true,uniforms:env,
    vertexShader:`varying vec3 p,v;void main(){p=position;v=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p,v;
    ${noiseCode}
    void main(){
      float post=1.-smoothstep(.061,.073,abs(mod(p.x+.8675,1.735)-.8675));
      vec2 grainP=mix(vec2(p.x,p.y+.61*p.z),vec2(p.y,p.x+.61*p.z),post);
      grainP*=vec2(8.,186.);
      float n=noise(grainP+noise(grainP*.18)*1.7);
      float knots=noise(grainP*.25);
      float dust=noise(304.*vec2(p.x,p.y+p.z));
      vec3 c=v*(.39+.48*n+.37*knots+.42*dust);
      c+=vec3(.129,.063,.026)*smoothstep(.75,.9,n)*smoothstep(.96,1.06,p.y);
      gl_FragColor=vec4(c,1.);
    }`})
 }
 const stage=new T.Mesh(new T.PlaneGeometry(19,10),new T.ShaderMaterial({uniforms:env,
   vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 p;
   ${noiseCode}
   void main(){
     float x=p.x-.063,edge=p.z+.61-max(0.,x)*.6635;
     if(edge<-.129)discard;
     vec2 board=mat2(.963,-.269,.269,.963)*p.xz;
     float row=floor(board.y/.186);
     float across=fract(board.y/.186);
     float along=fract(board.x/2.15+hash(vec2(row,5.)));
     float seam=min(.186*min(across,1.-across),2.15*min(along,1.-along));
     float id=hash(vec2(row,floor(board.x/2.15+hash(vec2(row,5.)))));
     vec2 st=board*vec2(5.7,124.)+id*81.;
     st.y+=noise(st*.184)*1.8;
     float n=noise(st)+.39*noise(st*3.7)+.45*noise(st*.446);
     float gloss=noise(vec2(p.x*2.5,p.z*37.));
     vec3 c=mix(vec3(.011,.011,.028),vec3(.047,.028,.039),id);
     c*=.32+.54*n+.32*noise(p.xz*323.);
     float warm=.24+.76*exp(-sq((p.x-1.54+.67*p.z)*.75));
     c+=vec3(.103,.047,.022)*warm*(.26+gloss)*(.44+.69*n);
     float aa=max(.001,.48*fwidth(board.y));
     c*=.21+.79*smoothstep(.0018-aa,.0037+aa,seam);
     c+=vec3(.18,.087,.052)*exp(-abs(across-.955)*37.)*gloss*warm;
     float rivet=length(vec2(abs(along-.5)*2.15-1.044,abs(across-.5)*.186-.053));
     c*=.16+.84*smoothstep(.003,.007,rivet);
     float s=(x+max(.0,edge)*.35)*(x<0.?1.:1.2);
     float occl=abs(mod(s+.8675,1.735)-.8675);
     c*=.49+.51*smoothstep(.062,.176+max(.0,edge)*.17,occl);
     c*=.71+.29*smoothstep(.007,.021+.042*max(.0,edge),abs(mod(s+.0723,.1446)-.0723));
     c*=.31+.69*smoothstep(-.1,.32,edge);
     gl_FragColor=vec4(c,1.);
   }`}))
 stage.rotation.x=-PI/2;stage.position.z=3.75;scene.add(stage)
 // Clumps of windswept silver grass beyond the railing. Each leaf
 // follows a tapered quadratic, catching a glint at its tip.
 for(let i=0;i<804;i++){
   const x=(rand()-.5)*14,z=-.835-rand()*.47+Math.max(0,x-.063)*.6635
   const high=.28+.128*sin(3.4*x)+.074*cos(12*x)
   for(let b=0;b<4;b++){
     const h=(.08+rand()*.48+high)*(.43+.51*Math.min(1,Math.abs(x)*.53))*(x>0?.7:1.)
     const w=.004+.012*rand(),bend=rand()*.5-.18
     const p=(t,k)=>[x+t*t*bend+.052*t+k*w*(1.-t),-.23+h*(t*1.45-.45*t*t),z-.089*t]
     for(let l=0;l<3;l++){
       const t=l/3,v=t+1/3
       quad(p(t,-1),p(t,1),p(v,1),p(v,-1),l===2&&rand()>.7?0x936168:0x192440,.6,1.)
     }
     if(b===0&&i%6===0){
       const [a,c,d]=p(1,0)
       const length=.035+.033*sin(i*7.51),slope=bend*.66
       for(let twig=0;twig<7;twig++){
         const r=twig/7,e=a+length*slope*r,l=c+length*r
         const side=twig%2?1:-1
         quad([e-.003,l,d],[e+.003,l,d],[e+.007*side+.018*slope,l+.017,d],[e+.006*side+.019*slope,l+.019,d],0xc79775,.34,.83)
       }
     }
   }
 }
 draw()
}
export function makeDusk(scene,kit,role,car){
 let seed=67741;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const data=new Uint8Array(256*256*4)
 for(let i=0;i<data.length;i++)data[i]=rand()*256
 const texture=new T.DataTexture(data,256,256)
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.needsUpdate=true
 const env={t:{value:0},grain:{value:texture},night:{value:+(role==='room')},flying:{value:+(role==='air')}}
 kit.sky.visible=false;kit.horizon=horizon(scene,env)
 const air=role==='air',room=role==='room'
 scene.fog=new T.FogExp2(room?0x333b6f:air?0x9d779b:0x886075,room?.02:air?.0082:.0047)
 const town=air?airDistrict(scene,rand,geometry,lights,env.t):valley(scene,rand,role,env.t)
 if(room)return (t)=>{env.t.value=t;town.children.at(-1).material.uniforms.t.value=t}
 const flecks=starField(scene,rand)
 if(air){
   const train=car.clone()
   kit.airCar=train
   // The airborne copy shares geometry and maps with the night train. Its
   // film finish and rim shader are separate so seeking never leaks light.
   train.traverse(o=>{
     const m=o.material
     if(!m?.userData.duskFinish)return
     const copy=m.clone()
     copy.onBeforeCompile=m.onBeforeCompile
     copy.customProgramCacheKey=()=>m.customProgramCacheKey()+'-amber'
     copy.defines={...m.defines,SUNSET_TRAIN:1}
     o.material=copy
   })
   const wheels=train.getObjectByName('Chuo wheelsets')
   train.position.set(0,0,0)
   train.visible=true
   scene.add(train)
   const rails=makeRail(scene)
   return (t,camera,s)=>{
     const u=t-97.71
     env.t.value=t;town.position.z=u*1.91;town.children.at(-1).material.uniforms.t.value=t
     flecks.material.uniforms.t.value=t
     rails(t*16.2)
     turnWheelsets(wheels,-t*16.2)
     kit.rain.visible=true
     const sway=Math.sin(t*.79)*.057+s.beat*.033
     let x,y,z,lx,ly,lz
     if(s.shot==='air-rise'){
       let k=ss(u,0,7)
       x=-3.3-4.6*k;y=.54+4.24*k;z=10.7-3.85*k
       lx=-1.13;ly=1.63+1.25*k;lz=-4.46
       camera.fov=51.6-4*k
     }else if(s.shot==='air-side'){
       let k=(t-104.68)/6.97
       x=10.86+6*sin(k*PI);y=.04+3.67*k;z=-42+43*k
       lx=.8;ly=2.22;lz=z-6.66
       camera.fov=52.7
     }else{
       let k=ss(t-111.65,0,14)
       x=-12.7-24.23*k;y=5.86+17.28*k;z=7.61+8*k
       lx=-1.61;ly=3.02-5.39*k;lz=-12.3-5.35*k
       camera.fov=47.82+6*k
     }
     camera.position.set(x,y+sway,z);camera.lookAt(lx,ly,lz)
     camera.rotateZ(.017*sin(u*.56)+.007*s.beat*sin(t*3.5))
     s.focus=camera.position.distanceTo(new T.Vector3(lx,ly,lz));s.aperture=.78
     if(camera.aspect<1)camera.fov+=20
   }
 }
 const water=bay(scene,env)
 overlook(scene,rand,env)
 const girl=kit.girl;girl.position.set(-.993,0,-.206)
 girl.rotation.y=-.16
 const shadow=new T.Mesh(new T.PlaneGeometry(2.66,3.12),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{density:{value:1}},
   vertexShader:'varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 st;uniform float density;
    void main(){
      vec2 foot=vec2(st.x*1.33-.412,.381-1.56*st.y+.775);
      float offset=abs(foot.x)-.087;
      float shoe=offset*offset*167.+foot.y*foot.y*54.;
      float trail=(foot.x+.28*foot.y)/(.19+.28*max(.0,foot.y));
      float shade=exp(-trail*trail);
      shade*=smoothstep(-.11,.14,foot.y)*(1.-smoothstep(.21,2.65,foot.y));
      gl_FragColor=vec4(.003,.002,.01,min(.94,.75*exp(-shoe)+.35*exp(-11.*dot(foot,foot))+.65*shade)*density);
    }`
 }))
 shadow.position.set(-1.416,.011,.964);shadow.rotation.x=-PI/2;scene.add(shadow)
 kit.umbrella.visible=false
 const materials=new Set()
 girl.traverse(o=>{if(o.material)for(const m of [].concat(o.material))materials.add(m)})
 const dissolve={value:-.3}
 for(const m of materials){
   const before=m.onBeforeCompile,key=m.customProgramCacheKey()
   m.onBeforeCompile=function(sh,renderer){
     before.call(this,sh,renderer)
     sh.uniforms.dissolve=dissolve
     sh.uniforms.vanishGrain=env.grain
     sh.vertexShader='varying vec3 vanish;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vanish=(modelMatrix*vec4(position,1.)).xyz;')
     sh.fragmentShader='uniform sampler2D vanishGrain;uniform float dissolve;varying vec3 vanish;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 p=vanish.xy+vec2(.11,.031)*vanish.z;
       float n=sin(p.x*20.+p.y*6.+sin(p.y*10.))*.12+.106*sin(p.x*51.+p.y*19.)+.06*sin(p.x*177.+p.y*34.);
       vec3 silk=texture2D(vanishGrain,p*vec2(.13,.24)).rgb;
       float dust=texture2D(vanishGrain,p*.76+silk.xy*.022).a;
       float k=.061+.088*vanish.y+n*.68+dust*.28+dot(silk,vec3(.18,.07,.045));
       if(k<dissolve)discard;
       outgoingLight+=vec3(.97,.61,.22)*exp(-abs(k-dissolve)*28.);
       #include <opaque_fragment>`)
   }
   m.customProgramCacheKey=()=>key+'-hill-fade'
 }
 const puff=starField(scene,rand)
 const base=puff.geometry.attributes.position.array.slice()
 return (t,camera,s)=>{
   const u=t-143.134,k=ss(u,0,10.5),fade=ss(t,150.12,153.15)
   env.t.value=t;town.children.at(-1).material.uniforms.t.value=t
   kit.rain.visible=u<4.88
   girl.visible=fade<.997
   shadow.material.uniforms.density.value=1.-fade
   dissolve.value=fade*1.46-.294
   flecks.material.uniforms.t.value=t;flecks.material.uniforms.power.value=.33+.31*k
   puff.material.uniforms.power.value=Math.sin(fade*PI)*2.4
   puff.material.uniforms.drift.value=0
   puff.material.uniforms.t.value=t
   const a=puff.geometry.attributes.position
   for(let j=0;j<a.count;j++){
     const l=base[j*3],v=base[j*3+1],p=base[j*3+2],wind=fade*(.31+p*-.049)
     a.setXYZ(j,-1.+l*.027+wind*wind*(2+l*.3),fade*1.84+v*.054-.23+wind*(.33*sin(61*j+t)),p*.051+wind*.58)
   }
   a.needsUpdate=true
   camera.position.set(-.48+.9*k,1.86-.14*k+.016*sin(t*1.2),4.52+1.12*k)
   camera.fov=48.1+2.36*k
   camera.lookAt(.15,1.84+.23*k,-4.6)
   if(camera.aspect<1){camera.fov+=17;camera.lookAt(-.53,2.3,-4)}
   s.focus=6.7+31*fade;s.aperture=.52
 }
}
