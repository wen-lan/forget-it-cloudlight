import * as T from 'three'
import {cutSkirt,tieBow,skirtMotion} from './rain-dress'
import {nightFabric} from './night-fabric'
import {groom,hairMotion,hairShading,hairLines,hairCoverage} from './tresses'
import {armPatterns,bindPortrait} from './portrait-rig'

// Coloured edge light is tied to the local silhouette. It stays on the same
// side of a lock of hair as the camera drifts and the breeze catches it.
const V=(x,y,z)=>new T.Vector3(x,y,z), C=h=>new T.Color(h)
const {sin,cos,PI,pow,exp}=Math, clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp
const portraitV=`
attribute vec3 breeze;
varying vec3 fabricPos,fabricN,fabricEye;
varying vec2 panelUv;
#if defined(SKIRT) || defined(LINING)
varying vec3 drapeData;
#endif
uniform float portraitTime,gust;
uniform vec4 gait;
#ifdef HAIR
varying vec3 lockInfo;
#endif
`
const displace=`
  float ct=portraitTime;
  #if defined(SKIRT) || defined(LINING) || defined(RIBBON)
    ct+=.27;
  #endif
  #ifdef HAIR
  ${hairMotion}
  #elif defined(SKIRT) || defined(LINING)
    ${skirtMotion}
  #elif defined(RIBBON)
    float stream=gust*uv.y*uv.y*smoothstep(.036,.152,1.052-position.y);
    transformed.x+=stream*(.017*sin(uv.y*5.-ct*2.24+position.x*8.)+.013*gait.w);
    transformed.y+=stream*.007*cos(uv.y*3.+ct*1.77);
    transformed.z+=stream*(.012+.011*sin(ct*2.6-uv.y*7.)+.021*gait.z);
  #endif
  fabricPos=position;
  #ifdef USE_SKINNING
    fabricN=objectNormal;
  #else
    fabricN=normal;
  #endif
  panelUv=uv;
  fabricEye=(cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz)*mat3(modelMatrix);
`
const portraitF=`
varying vec3 fabricPos,fabricN,fabricEye;
varying vec2 panelUv;
#if defined(SKIRT) || defined(LINING)
varying vec3 drapeData;
#endif
uniform float portraitTime,wetVinyl,gust,vista;
#ifdef HAIR
varying vec3 lockInfo;
${hairLines}
#endif
float lift(float v,float a){
  float aa=clamp(fwidth(v)*.82,.026,.15);
  return smoothstep(a-aa,a+aa,v);
}
float grainHash(vec2 p){
  vec3 s=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  s+=dot(s,s.yzx+19.19);
  return fract((s.x+s.y)*s.z);
}
float silkThread(float phase){
  float widthPx=fwidth(phase);
  return sin(phase)*(1.-smoothstep(1.4,3.8,widthPx));
}
float stitchLine(float d,float width){
  float feather=clamp(fwidth(d)*.58,.00042,.01);
  return 1.-smoothstep(width-feather,width+feather,abs(d));
}
vec2 pleat(float distance,float breadth,float strength){
  float width=max(breadth,.84*fwidth(distance));
  float q=distance/width;
  float shade=.44*exp(-.76*q*q)+.18*exp(-.154*(q+1.02)*(q+1.02));
  float lineWidth=max(.012,fwidth(distance)*.74);
  float edge=exp(-abs(distance)/lineWidth);
  float crest=exp(-3.3*(q-1.68)*(q-1.68));
  return strength*vec2(shade+.31*edge,.63*crest+.46*exp(-abs(distance-width*.66)/lineWidth));
}
// On distant shots individual stitches merge into the sheen of the hem.
// The two leaf lobes flank a single curved stem embroidered on the bias.
float leafBorder(vec2 uv){
  float phase=uv.x*201.06193;
  float h=uv.y-.946;
  float stem=h-.008*sin(phase);
  vec2 f=vec2(fract(phase*.15915494)-.5,stem*35.);
  float leafA=length((f-vec2(-.174,.16))*vec2(5.5,8.1)+vec2(0.,f.x+.174));
  float leafB=length((f-vec2(.174,-.16))*vec2(5.5,8.1)+vec2(0.,f.x-.174));
  float petals=1.-smoothstep(.64,1.17,min(leafA,leafB));
  return (.66*stitchLine(stem,.0021)+.84*petals)*(1.-smoothstep(1.12,3.65,fwidth(phase)));
}
// Drops follow the radial grain from the ferrule down to the scalloped hem.
// Channels are bead coverage, the pinpoint reflection and a damp trail.
vec3 shower(vec2 uv,float count,float phase){
  vec2 p=vec2(uv.x*count,uv.y*count*.123);
  float j=floor(p.x),rate=.25+.83*grainHash(vec2(j,phase));
  p.y-=portraitTime*rate+grainHash(vec2(j+9.,phase))*.89;
  vec2 cell=floor(p),d=fract(p)-.5;
  float id=grainHash(cell+phase);
  d.x+=.45*(id-.5)+.041*sin(uv.y*43.+j);
  d.y+=.3*(grainHash(cell.yx+49.)-.5);
  d.x*=mix(.55,1.28,uv.y);
  float radius=.029+.082*id*id;
  vec2 ellipse=d*vec2(1.,.65);
  float disk=length(ellipse);
  float aa=clamp(.53*fwidth(disk),.004,.073);
  float bead=(1.-smoothstep(radius-aa,radius+aa,disk))*smoothstep(.22,.79,id);
  float star=exp(-6.*length(ellipse/radius-vec2(.26,-.44)))+.26*smoothstep(.32,1.,disk/radius);
  float trace=(1.-smoothstep(.008,.039,abs(d.x)))*smoothstep(-.43,-.07,d.y)*(1.-smoothstep(-.07,.0,d.y));
  return vec3(bead,bead*star,trace*id)*smoothstep(.05,.36,uv.y);
}
`
const paint=`
  vec3 lp=fabricPos;
  vec3 eyeDir=normalize(fabricEye);
  vec3 nn=fabricN*inversesqrt(max(1.e-7,dot(fabricN,fabricN)));
  nn*=dot(nn,eyeDir)<0.?-1.:1.;
  float edgeView=clamp(1.-abs(dot(nn,eyeDir)),0.,1.);
  float fres=pow(edgeView,2.85);
  float key=dot(nn,normalize(vec3(.728,.56,.256)));
  float toonStep=.43*lift(key,-.19)+.57*lift(key,.57);
  vec3 moon=vec3(.21,.36,.84),rose=vec3(.69,.33,.73),honey=vec3(1.67,.61,.176);
  vec3 edgeTone=mix(mix(moon,rose,smoothstep(-.8,.356,nn.x)),honey,smoothstep(.04,.83,nn.x));
  vec3 pigment=diffuseColor.rgb;
  #ifdef HAIR
    {
      ${hairShading}
    }
  #elif defined(CANOPY)
    vec3 d=shower(panelUv,102.,4.2)+(.54+.22*wetVinyl)*shower(panelUv,178.,8.6);
    float radial=panelUv.y;
    float rim=smoothstep(.969,1.,radial);
    float seam=1.-smoothstep(.0,.013,abs(fract(panelUv.x*8.+.5)-.5));
    vec3 refl=reflect(-eyeDir,nn);
    float broad=pow(max(.0,dot(refl,normalize(vec3(-.63,.71,-.34)))),6.);
    float sharp=pow(max(.0,dot(refl,normalize(vec3(.76,.57,-.31)))),mix(128.,44.,roughness));
    float city=smoothstep(.919,.999,cos(refl.x*34.+refl.z*17.))*exp(-abs(refl.y-.1)*7.);
    vec3 skyColor=mix(vec3(.068,.12,.248),vec3(.37,.451,.79),.64*fres+.36*broad);
    vec3 vinyl=skyColor+rose*broad*.19+honey*sharp*.81+vec3(.24,.52,.96)*city*.52;
    vinyl+=mix(rose,vec3(.18,.67,.94),smoothstep(-.4,.38,lp.x))*(.12*seam+.18*rim);
    vinyl+=totalSpecular*(.52+.68*fres+.23*d.x);
    vinyl+=vec3(.41,.65,1.)*(.37*rim+.29*seam+.186*d.z)+d.y*vec3(2.1,2.28,2.49);
    vinyl=mix(vinyl,vinyl*vec3(.69,.81,.91),min(1.,d.x));
    diffuseColor.a=clamp(opacity*(.46+.42*fres+.21*rim+.24*seam)+.49*d.x+.09*d.z,0.,.91);
    outgoingLight=vinyl;
  #elif defined(RIBS)
    outgoingLight=pigment*(.55+.57*toonStep)+.27*edgeTone*fres;
${nightFabric}
  #if defined(DRESS) || defined(SLEEVE) || defined(SASH) || defined(RIBBON)
    // Contact shadow of the wet hair over the back of the dress. Track the
    // same large wave as the hair; the edge softens as the ends lift away.
    float fall=clamp((1.502-lp.y)*1.87,0.,1.);
    float arc=fall*fall*(1.48-.48*fall);
    float phase=1.18*portraitTime-1.64*fall;
    float pressure=sin(phase)+.34*sin(2.79*portraitTime-3.2*fall+.82);
    float push=.012*pressure+.005*sin(2.47*portraitTime-4.61*fall+lp.x*5.6);
    float center=-.015*fall+arc*push*gust;
    float shade=1.-smoothstep(.056,.126,abs(lp.x-center));
    shade*=smoothstep(.98,1.20,lp.y)*(1.-smoothstep(1.39,1.436,lp.y))*smoothstep(-.03,.057,lp.z);
    outgoingLight*=vec3(1.)-shade*vec3(.47,.42,.24);
  #endif
  // Lift diffuse midtones before the film response. A knee holds detail
  // in luminous cuffs and embroidery, without changing the rain or lamps.
  #if defined(HAIR)
    outgoingLight=outgoingLight*1.11+vec3(.001,.0015,.003);
  #elif !defined(RIBS) && !defined(CANOPY)
    float exposure=mix(1.68,1.91,smoothstep(.4,1.9,vista));
    float gain=1.+(exposure-1.)/(1.+1.16*max(outgoingLight.r,outgoingLight.b));
    #ifdef DRESS
      gain=mix(.71,gain,smoothstep(.104,.365,lp.y));
      gain=mix(gain,1.27,step(.19,abs(lp.x)));
    #endif
    outgoingLight*=gain;
  #endif
`
function material(kind,uniforms){
  const canopy=kind==='CANOPY'
  const options={side:T.DoubleSide,vertexColors:true,forceSinglePass:true,transparent:kind==='SKIRT'}
  const mat=canopy?new T.MeshPhysicalMaterial({...options,roughness:.1,metalness:0,opacity:.55,transparent:true,depthWrite:false,ior:1.46}):new T.MeshBasicMaterial(options)
  if(kind==='HAIR'){
    mat.alphaTest=.4
    mat.alphaToCoverage=true
  }
  mat.defines={...mat.defines,['PORTRAIT_'+kind]:1}
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='#define '+kind+'\n'+portraitV+shader.vertexShader.replace('#include <project_vertex>',displace+'\n#include <project_vertex>')
    if(kind==='HAIR')shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',hairCoverage+'\n#include <alphatest_fragment>')
    shader.fragmentShader='#define '+kind+'\n'+portraitF+'\nfloat sqHair(float t){return t*t;}\n'+shader.fragmentShader.replace('#include <opaque_fragment>',paint+'\n#include <opaque_fragment>')
  }
  mat.customProgramCacheKey=()=>'memPortrait-v7-'+kind
  return mat
}
function makeSurface(parent,kind,uniforms){
  const xyz=[],rgb=[],idx=[],uv=[],seams=[],motion=[]
  function grid(cols,rows,f,closed=true){
    const off=xyz.length/3
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const [p,c,flow]=f(i/cols,j/rows)
      if(flow)motion.push(...flow)
      xyz.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b);uv.push(i/cols,j/rows)
      if(i===0&&closed)seams.push([off+j*(cols+1),off+j*(cols+1)+cols])
      if(i<cols&&j<rows){
        const a=off+j*(cols+1)+i,b=a+cols+1
        idx.push(a,b,b+1,a,b+1,a+1)
      }
    }
  }
  function sweep(points,startR,endR,base,edge,n=7,steps=12,flat=1,shape=null){
    const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)))
    const c0=C(base),c1=C(edge)
    let mid,e,f
    grid(n,steps,(u,v)=>{
      if(!u) {
        mid=curve.getPoint(v)
        const tan=curve.getTangent(v)
        // Parallel transport keeps a thin lock from twisting when it turns
        // almost parallel to the viewing axis.
        if(e)e.addScaledVector(tan,-e.dot(tan))
        else e=V(0,0,1).cross(tan)
        if(e.lengthSq()<.015)e=V(0,1,0).cross(tan)
        e.normalize();f=tan.clone().cross(e).normalize()
      }
      const a=2*PI*u,r=shape?shape(v):mix(startR,endR,v)
      const off=e.clone().multiplyScalar(cos(a)*r).addScaledVector(f,sin(a)*r*flat)
      const edgeLight=Math.max(0,(off.x+off.y*.21)/Math.max(r,.0001))
      return [off.add(mid),c0.clone().lerp(c1,pow(Math.min(edgeLight,1),5))]
    })
  }
  function oval(x,y,z,a,b,d,color,light=color,n=14){
    const c0=C(color),c1=C(light)
    grid(n,Math.max(7,Math.round(n*.74)),(u,v)=>{
      const h=PI*v,ang=2*PI*u,X=sin(h)*sin(ang),Y=cos(h),Z=sin(h)*cos(ang)
      return [V(x+a*X,y+b*Y,z+d*Z),c0.clone().multiplyScalar(.68+.24*Y+.19*Z).lerp(c1,pow(Math.max(0,X+.14*Y),4))]
    })
  }
  function done(windy=false){
    const geo=new T.BufferGeometry()
    const pos=new T.Float32BufferAttribute(xyz,3)
    geo.setAttribute('position',pos)
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const normals=geo.attributes.normal,n0=V(),n1=V()
    for(const [l,r] of seams){
      n0.fromBufferAttribute(normals,l).add(n1.fromBufferAttribute(normals,r)).normalize()
      normals.setXYZ(l,n0.x,n0.y,n0.z);normals.setXYZ(r,n0.x,n0.y,n0.z)
    }
    const wind=new Float32Array(motion.length?motion:xyz.length)
    if(windy)for(let i=0;i<xyz.length;i+=3)wind.set(windy(xyz[i],xyz[i+1],xyz[i+2]),i)
    geo.setAttribute('breeze',new T.BufferAttribute(wind,3))
    geo.computeBoundingSphere()
    if(windy||motion.length)geo.boundingSphere.radius+=.216
    const Type=kind==='RIBS'||kind==='CANOPY'?T.Mesh:T.SkinnedMesh
    const mesh=new Type(geo,material(kind,uniforms))
    mesh.name=kind
    if(mesh.isSkinnedMesh)mesh.layers.enable(7)
    else mesh.layers.enable(8)
    parent.add(mesh)
    return mesh
  }
  return {grid,sweep,oval,done}
}
export function makeGirl(role){
  const girl=new T.Group(),umbrella=new T.Group()
  const uniforms={gait:{value:new T.Vector4(0,0,0,0)},portraitTime:{value:0},gust:{value:.58},wetVinyl:{value:0},vista:{value:role==='lake'?1:role==='hill'?2:0}}
  const surface=(group,kind='DRESS')=>makeSurface(group,kind,uniforms)
  const core=surface(girl),hair=surface(girl,'HAIR'),dress=surface(girl,'SKIRT')
  const lining=surface(girl,'LINING'),ribbons=surface(girl,'RIBBON'),sash=surface(girl,'SASH')
  // Rain beads keep their own deterministic sequence, independent of the haircut.
  let seed=109108311
  const rand=()=>(seed=Math.imul(seed,48271)>>>0)/4294967296
  const skin='#be7870',gold='#ffc785',rim='#ffcf83',ink='#15152e'
  // Profile rows are y, half-width, half-depth, centre x and z.
  function revolve(part,rows,sectors,fn,samples=3){
    const rings=(rows.length-1)*samples,profile=[]
    for(let j=0;j<=rings;j++){
      const f=j/samples,i=Math.floor(f),q=f-i
      const at=(offset,k)=>rows[clamp(i+offset,0,rows.length-1)][k]||0
      const ring=[]
      for(let k=0;k<5;k++){
        const a=at(-1,k),b=at(0,k),c=at(1,k),d=at(2,k)
        ring.push(b+.5*q*(c-a+q*(2*a-5*b+4*c-d+q*(3*(b-c)+d-a))))
      }
      profile.push(ring)
    }
    part.grid(sectors,rings,(u,v)=>{
      const [y,w,d,x,z]=profile[Math.round(v*rings)]
      const a=u*PI*2,X=sin(a),Z=cos(a)
      return fn(V(x+w*X,y,z+d*Z),a,X,Z,v)
    })
  }
  function cloth(X,Z,y,crease=1,edge=.84){
    const shade=C('#7883ad').lerp(C('#d7d9e6'),clamp(.19+.32*Z+.23*X+.12*sin(4*y),0,1))
    return shade.multiplyScalar(crease).lerp(C(rim),edge*pow(Math.max(X,0),11))
  }
  const gauss=(x,r)=>exp(-((x/r)**2))
  cutSkirt(lining,false)
  cutSkirt(dress,true)
  // Keep the upper back flush across the shoulder blades, with a gentle
  // drop from the neck to the sleeve cap and an even taper to the sash.
  revolve(core,[[1.016,.098,.076,-.011,.013],[1.078,.099,.073,-.011,.013],
    [1.137,.106,.078,-.009,.007],[1.249,.126,.089,-.002,-.006],
    [1.315,.132,.078],[1.344,.132,.068],[1.369,.106,.059],
    [1.390,.070,.052],[1.405,.051,.048]],104,(p,a,X,Z)=>{
    const k=sin(a*12+p.y*9)+.38*sin(18*a+p.y*3)
    const waistFold=.0038*sin(69.*p.y-3.1*X)*gauss(p.y-1.117,.066)
    p.z+=(k*.0028+waistFold)*Z
    return [p,cloth(X,Z,p.y,.95+.058*k-(p.y>1.28?.104:0),.56)]
  })
  tieBow(sash,ribbons)
  for(const s of [-1,1]){
    core.sweep([[s*.052,1.396,.047],[s*.077,1.364,.061],[s*.107,1.319,.059],[s*.128,1.287,.037]],.011,.004,'#b7bcd0','#ebcbbe',10,17,.5)
  }
  // Calves, restrained ankle straps and low heel shoes.
  for(const s of [-1,1]){
    const x=.064*s-.027,z=.027*s
    revolve(core,[[.041,.026,.033,x,z],[.124,.027,.033,x,z],[.215,.034,.047,x+.002*s,z+.004],[.324,.047,.051,x+.004*s,z+.014],[.39,.043,.041,x,z]],24,(p,a,X,Z)=>[p,C('#805363').multiplyScalar(.78+.13*Z-.45*p.y).lerp(C(gold),pow(Math.max(X,0),5)*.85)])
    core.oval(x,.047,z-.046,.047,.044,.105,'#272338','#92665b')
    core.oval(x,.024,z-.047,.049,.016,.11,'#151627','#655160')
    core.oval(x,.024,z+.014,.04,.026,.041,'#171524','#5a4546')
    core.oval(x,.102,z,.03,.008,.036,'#312a3a','#c68d65')
    core.sweep([[x-.032,.081,z],[x,.082,z+.036],[x+.034,.081,z]],.005,.004,'#54353e',rim)
  }
  core.oval(0,1.427,0,.048,.082,.047,skin,rim)
  core.oval(.008,1.533,-.017,.088,.111,.092,'#cd9082','#ffdcac',24)
  core.oval(.012,1.489,-.049,.068,.061,.063,'#db9984','#ffda95',20)
  core.oval(.012,1.5,-.113,.008,.011,.009,'#e8aa8b',rim)
  for(const s of [-1,1]){
    core.oval(.012+.035*s,1.514,-.103,.013,.007,.004,ink,'#614043')
    core.oval(.012+.038*s,1.507,-.105,.007,.006,.004,'#5b3c42')
    core.oval(.009+.083*s,1.505,-.021,.012,.022,.012,skin,gold)
  }
  core.oval(.012,1.474,-.108,.012,.002,.004,'#ad635f')
  // Loose gathered sleeves follow separate shoulder, elbow and wrist curves.
  const arms=armPatterns(role)
  function arm(part,sleeve,cuff,pattern){
    const {s,held:raised,rest}=pattern
    const wrist=pattern.wrist.toArray(),elbow=pattern.elbow.toArray()
    // One continuous sleeve, using transported cross sections through the
    // elbow. Cloth gathers at the inside of the bend and drapes below it.
    const {cap,elbow:bend,wrist:end}=pattern
    const path=new T.CatmullRomCurve3([
      cap,V(.115*s,1.317,.004),cap.clone().lerp(bend,.442).add(V(.003*s,.004,-.002)),
      cap.clone().lerp(bend,.776).add(V(.006*s,-.003,.0)),bend.clone().add(V(.005*s,-.005,.0)),
      bend.clone().lerp(end,.252).add(V(.008*s,-.013,.005)),
      bend.clone().lerp(end,.527).add(V(.007*s,-.017,.006)),
      bend.clone().lerp(end,.817).add(V(.004*s,-.009,.002)),end
    ])
    let mid,tan,ux,uz
    sleeve.grid(72,80,(u,v)=>{
      if(u===0){
        mid=path.getPoint(v);tan=path.getTangent(v)
        if(!ux)ux=V(0,0,1).cross(tan)
        ux.addScaledVector(tan,-ux.dot(tan)).normalize()
        uz=tan.clone().cross(ux)
      }
      const a=u*2*PI,X=cos(a),Z=sin(a)
      const wrinkle=sin(a*5+2.4*v+1.14*sin(11.2*v))+.37*cos(11*a-5.26*v)
      const tuck=v-.508-.037*cos(2*a+.34)
      const pinch=.0037*sin(93.*tuck)*gauss(tuck,.093)-.0024*gauss(tuck,.025)
      const fold=sin(8*a-3*v+.73*sin(13*v))+.52*sin(13*a+v*5.7)
      const ruck=.0034*fold*(gauss(v-.864,.095)+.69*gauss(v-.151,.142))
      const slack=.0026*sin(64*v-2.91*X+Z)*gauss(v-.667,.181)
      const puff=.034+.0025*gauss(v-.167,.118)+(s<0?.005:.008)*gauss(v-.77,.152)+ruck+slack
      const opening=T.MathUtils.smoothstep(v,.814,1)
      const shoulderEase=.46+.54*sin(PI*.5*clamp(v/.149,0,1))
      const rad=(puff-.016*opening+.0028*wrinkle+pinch)*shoulderEase
      const off=ux.clone().multiplyScalar(rad*X).addScaledVector(uz,rad*Z)
      off.y-=.009*gauss(v-.762,.151)*(.63+.37*cos(3*a))
      off.z+=.004*gauss(v-.203,.123)
      const dye=C('#bec4d9').multiplyScalar(.86+.053*wrinkle+.047*Z+.082*off.x/rad)
      return [mid.clone().add(off),dye]
    })
    part.oval(...wrist,.020,.021,.021,'#adb2c9','#ffca80')
    const [x,y,z]=wrist
    const base=V(...wrist),el=V(...elbow),forward=base.clone().sub(el).normalize()
    const radial=V(1,0,0).addScaledVector(forward,-forward.x).normalize()
    const across=radial.clone().cross(forward)
    cuff.grid(88,24,(u,v)=>{
      const a=u*PI*2,curled=pow(v,5)*(.006+.004*cos(11*a+.46*sin(3*a)))
      const rad=.035-.014*v+.0009*sin(17*a+v*4)+curled
      const p=base.clone().addScaledVector(forward,-.033+.052*v+curled)
      p.addScaledVector(radial,cos(a)*rad).addScaledVector(across,sin(a)*rad)
      return [p,C('#bfb9cb').multiplyScalar(.95+.12*cos(a)+.051*cos(a*12))]
    })
    part.oval(x+.029*s,y-.007,z,.0047,.005,.004,'#ebd6cc','#fff0ce',10)
    if(rest){
      // Pad of the palm is tangent to the rail, with a 2 mm allowance
      // for the varnish. The last joint wraps the narrower metal rail.
      part.oval(x+.007,y-.012,z-.048,.034,.017,.05,skin,gold,22)
      for(let k=0;k<4;k++){
        const u=x-.014+k*.014,len=[.063,.068,.061,.046][k]
        const last=[u+.003+k*.002,y-.047+.002*k,z-.067-len]
        part.sweep([[u,y-.012,z-.054],[u+.002,y-.015,z-.081],[u+.004,y-.022,z-.099],last],.0076,.005,'#c8806f',gold,10,13)
        part.oval(...last,.0047,.005,.0048,skin,gold,9)
      }
      part.sweep([[x,y-.011,z-.032],[x-.026,y-.017,z-.045],[x-.039,y-.021,z-.076]],.011,.006,'#cf8b79',gold,9,9)
    }else if(raised){
      // Wrap the palm and four curled fingertips around the actual shaft.
      // The hook and all these vertices are rigidly attached to one wrist.
      const {x:gx,y:gy,z:gz}=pattern.handle
      part.oval(gx+.009*s,gy+.087,gz-.004,.027,.042,.023,skin,gold)
      for(let k=0;k<4;k++)part.oval(gx-.009*s,gy+.067+k*.014,gz-.007,.018,.007,.018,skin,rim)
      part.oval(gx-.002*s,gy+.089,gz+.019,.019,.011,.011,'#db9b87',gold)
    }else{
      revolve(part,[[y-.011,.017,.017,x,z],[y-.033,.018,.025,x,z-.007],[y-.055,.015,.031,x,z-.009],[y-.068,.013,.028,x,z-.009],[y-.079,.009,.024,x+.002,z-.009]],24,(p,a,X,Z)=>[p,C('#c48375').multiplyScalar(.83+.09*Z+.06*X)])
      for(let k=0;k<4;k++){
        const u=z-.033+k*.0146,len=[.052,.059,.054,.042][k],curl=.008+.002*k
        const last=[x-s*curl,y-.073-len,u-.012+k*.005]
        part.sweep([[x,y-.065,u],[x+.001*s,y-.088,u],[x-s*.004,y-.078-len*.64,u-.004],last],.0076,.0049,'#c78879',gold,9,12)
        part.oval(...last,.005,.0058,.005,'#ca8d7e',gold,8)
      }
      part.sweep([[x,y-.04,z-.021],[x-.014*s,y-.062,z-.038],[x-.025*s,y-.086,z-.047]],.01,.006,'#c28b75',gold)
    }
  }
  for(const pattern of arms){
    const group=pattern.group=new T.Group()
    girl.add(group)
    const hand=surface(group),sleeve=surface(group,'SLEEVE'),cuff=surface(group,'CUFF')
    arm(hand,sleeve,cuff,pattern)
    hand.done();sleeve.done();cuff.done()
  }
  core.done()
  groom(hair,revolve)


  const frame=surface(umbrella,'RIBS'),clear=surface(umbrella,'CANOPY')
  // Tilt the shaft toward the crown while keeping the handle unrotated.
  const spine=v=>V(-.173*v,v,.196*v)
  function dome(u,v){
    const th=u*PI*2,k=Math.abs(cos(PI*u*8))
    const f=v*(.519+.021*k)
    return spine(.845-.226*v*v+.019*v*(1-k)).add(V(cos(th)*f,.052*cos(th)*v-.075*sin(th)*v,sin(th)*f))
  }
  clear.grid(176,34,(u,v)=>[dome(u,v),C('#7b94c5').lerp(C('#ffdbad'),pow(Math.max(cos(u*2*PI),0),6)*.86)])
  frame.sweep([[.045,.033,0],[.04,.008,0],[.019,.004,0],[0,.018,0],[0,.144,0]],.012,.012,'#342838','#f1be85',18,28)
  frame.sweep([[0,.14,0],spine(.55).toArray(),spine(.873).toArray()],.004,.003,'#95a7ce','#f4bc75',14,19)
  frame.sweep([[0,.133,0],[0,.15,0]],.0126,.009,'#b5987b','#ffd497',14,2)
  frame.oval(.045,.032,0,.012,.011,.012,'#603f4b','#ffc182')
  frame.sweep([spine(.611).toArray(),spine(.642).toArray()],.011,.014,'#45547b','#ffbc87',12,6)
  frame.sweep([spine(.844).toArray(),spine(.876).toArray()],.011,.005,'#43527c','#ffc387',14,5)
  frame.oval(...spine(.845).toArray(),.025,.008,.025,'#6b7185','#ffd792')
  for(let i=0;i<8;i++){
    const arc=[],hem=[]
    for(let j=0;j<=8;j++){arc.push(dome(i/8,j/8).toArray());hem.push(dome(i/8+j/64,1).toArray())}
    frame.sweep(arc,.0024,.002,'#939bb6','#ffce85',8,19)
    frame.sweep(hem,.0028,.0029,'#bcd3ef','#ffe9bc',9,22)
    frame.sweep([spine(.63).toArray(),dome(i/8,.46).toArray()],.0017,.0016,'#808198','#fed5a8',7,2)
    frame.oval(...dome(i/8,.46).toArray(),.006,.004,.006,'#7b82a1','#ffbf8a',9)
    frame.oval(...arc[8],.005,.008,.005,'#817987','#fce5ad',6)
  }
  for(let i=0;i<67;i++) {
    const a=rand(),p=dome(a,1),r=.0016+rand()*.0022
    frame.oval(p.x,p.y-.003,p.z,r,.003+rand()*.004,r,'#afc6e3','#ffd587',6)
  }
  frame.done();clear.done()
  const pose=bindPortrait(girl,umbrella,arms,role,uniforms.gait.value)
  function animate(t,energy=0,cue=t){
    uniforms.portraitTime.value=t;uniforms.gust.value=.57+energy*.65;uniforms.wetVinyl.value=energy
    if(girl.visible)pose(t,uniforms.gust.value,cue)
  }
  return {girl,umbrella,animate}
}
