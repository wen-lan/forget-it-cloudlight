import * as T from 'three'

// The scalp, outer sections and isolated silk-fine strands all use the same
// passing gust. The little waves arrive later towards the tips. Keeping the
// displacement analytic also keeps the mirror and a seek to the same cue in sync.
export const hairMotion=`
  lockInfo=breeze;
  float index=breeze.y;
  float fine=smoothstep(1.5,3.,breeze.x);
  float fall=clamp((1.502-position.y)*1.87,0.,1.);
  float arc=fall*fall*(1.48-.48*fall);
  float phase=1.18*ct-1.64*fall;
  float wind=sin(phase)+.34*sin(2.79*ct-3.2*fall+.82);
  float wave=sin(2.47*ct-4.61*fall+position.x*5.6);
  float release=arc*arc*min(1.,.4+.52*fine+.21*breeze.z);
  float floatTime=ct*(2.59+.31*sin(index*3.))-fall*6.2+index;
  float flick=sin(floatTime)+.32*sin(1.81*floatTime);
  float push=gust*(.012*wind+.005*wave);
  transformed.x+=arc*push+release*gust*(.006*flick-.0015*fine);
  transformed.y+=arc*(-.12*push+.002*gust*sin(phase+1.61))+.003*release*gust*cos(floatTime+.44);
  transformed.z+=arc*gust*(.007*sin(phase+.67)+.003*wave)+.004*release*gust*flick;
  transformed.x+=fine*.0012*sin(ct*2.75+index)*sin(uv.y*3.14159);
`

// Alpha-to-coverage turns the two feathered edges into actual covered samples.
// The opaque foundation always fills the dark space beneath the parting.
export const hairCoverage=`
  {
    vec2 st=panelUv;
    float flyaway=step(2.5,lockInfo.x);
    float grain=sin(lockInfo.y*4.81+st.y*11.);
    float gap=min(st.x,1.-st.x);
    float pitch=clamp(fwidth(st.x),.012,.18);
    float distanceIn=gap-.007-.008*grain-.024*smoothstep(.82,1.,st.y);
    float edge=smoothstep(-.25*pitch,.030+.47*pitch,distanceIn);
    float cut=.17+.043*grain;
    float twin=mix(st.x,1.-st.x,step(.0,sin(lockInfo.y)));
    float split=smoothstep(.83,.985,st.y)*smoothstep(.0,.037,.038-abs(twin-cut));
    float coverage=mix(.31+.69*edge-.64*split,.57+.43*edge,flyaway);
    float tip=1.-.54*smoothstep(.957,1.,st.y);
    diffuseColor.a*=mix(1.,clamp(coverage*tip,0.,1.),step(.5,lockInfo.x));
  }
`

// Draw at the coverage of a subpixel brush. Widths stay in local coordinates
// so that the broken crown light shrinks naturally in the mirrored wide shot.
export const hairLines=`
float hairPen(float d,float width){
  float a=max(.00025,fwidth(d)*.62);
  return clamp((width+a-abs(d))/(2.*a),0.,min(width/a,1.));
}
float hairTeeth(float x){
  float taper=1.-smoothstep(.29,.66,fwidth(x));
  return (1.-4.*abs(fract(x)-.5))*taper;
}
float hairFlash(float x,float y,float width,float height,float slant,float cut){
  float l=x/width;
  float span=height*clamp(1.21-abs(l)*(.84+.30*l)+cut,0.,1.42);
  float brush=hairPen(y+l*slant,span);
  float a=clamp(fwidth(l)*.56,.012,.72);
  return brush*(1.-smoothstep(.97-a,.97+a,abs(l)));
}
`

export const hairShading=`
  float kind=lockInfo.x, seed=lockInfo.y, tone=lockInfo.z;
  float u=panelUv.x,v=panelUv.y;
  float a=sin(2.71*seed), b=sin(seed*8.24);
  float crown=smoothstep(1.386,1.642,lp.y);
  float fall=clamp((1.50-lp.y)*1.87,0.,1.);
  float side=(lp.x-.004+.018*fall)/(.113-.022*fall*fall);
  float outer=step(.5,kind);
  float broad=outer*(1.-step(1.5,kind));
  float dusk=smoothstep(1.,2.,vista);
  float rain=mix(.84,1.09,clamp(wetVinyl,0.,1.));
  float warm=smoothstep(.67,1.01,side);
  float cool=1.-smoothstep(-1.03,-.72,side);
  vec3 cyan=mix(vec3(.109,.354,.648),vec3(.198,.243,.544),dusk);
  vec3 amber=mix(vec3(.587,.209,.104),vec3(1.06,.428,.144),clamp(.36*vista,0.,1.));
  // One shared envelope for the celestial light. At the shoulders it gives
  // way to two broad planes of ink, without a specular bead on every lock.
  vec3 dome=normalize(vec3(lp.x-.009,lp.y-1.544,lp.z+.003));
  vec3 veil=normalize(vec3(side*.71,.16-.21*fall,1.-.49*min(abs(side),1.)));
  vec3 hairN=normalize(mix(veil,dome,smoothstep(1.39,1.557,lp.y)));
  float facing=abs(dot(hairN,eyeDir));
  float grazing=pow(clamp(1.-facing,0.,1.),2.);
  float sky=dot(hairN,normalize(vec3(-.365,.704,.371)));
  float plane=lift(sky,.255);
  float bend=sin(v*7.5+seed);
  float brush=u+.081*bend+.034*sin(v*13.-seed);
  float part=.38+.19*a+.113*sin(v*5.4+seed*.63);
  float shadow=lift(brush,part+.048*b)*(1.-.73*lift(brush,.848+.072*a));
  float sweep=clamp(.48+.29*b+.17*bend+.20*shadow,0.,1.);
  vec3 under=mix(vec3(.005,.007,.020),vec3(.024,.029,.064),crown);
  vec3 ink=mix(vec3(.016,.021,.049),pigment,.62);
  vec3 body=ink*(.68+.12*plane+.075*b+.095*shadow+.04*bend);
  body+=vec3(.022,.027,.043)*crown*(.51+.44*plane+.14*shadow);
  body+=vec3(.006,.010,.021)*sweep*(1.-.72*crown);
  body+=vec3(.008,.011,.020)*lift(sky,.67)*crown;
  // Blades of reflected sky run in and out of shadow as one folded sheet.
  // Their two edges meet in a point rather than a round, glossy streak.
  float fold=lp.y-.046*side-.019*a-.022*b*brush;
  float flash=clamp(1.-abs(fold-1.284)*10.8,0.,1.);
  float blade=lift(.21*flash-abs(brush-.47-.22*a-.06*bend),0.);
  body+=vec3(.013,.021,.044)*blade*flash*(.57+.43*b)*(1.-.61*warm);
  float arc=hairPen(brush-part+.044,.012)*exp(-sqHair((v-.51+.15*b)*5.6));
  float track=hairPen(brush-.769-.084*a,.008)*exp(-sqHair((v-.65-.12*a)*6.8));
  body+=vec3(.032,.051,.114)*(arc+.48*track)*broad;
  float edge=hairPen(u-.023,.018)+.48*hairPen(u-.985,.014);
  float seam=hairPen(brush-part-.014,.018)*(.26+.48*shadow);
  body*=1.-min(.59,.54*edge+seam*.51);
  vec3 hue=mix(under,body,outer);
  // A connected arc across the head with a comb-cut upper and lower edge.
  // Slide it with the eye, independently of the locks and their paint.
  float slide=.028*eyeDir.x+.0026*sin(.95*portraitTime);
  float along=lp.x-.003-slide-(lp.y-1.576)*(.28-1.63*lp.x);
  float line=lp.y-1.577+.026*side*side+.007*side-.027*eyeDir.y
            -.004*eyeDir.x*side-.0015*cos(1.38*portraitTime+.72*side);
  float teeth=hairTeeth(69.*along+.21*sin(103.*along));
  float chip=hairTeeth(132.*along+.37+sin(60.*along)*.11);
  float cut=.33*teeth+.22*chip+.12*a;
  float axis=line-.0022*teeth+.0011*chip-.0018*a;
  // Separate, tilted pools of light with bare ink between them. Some cut
  // across a parting and the smaller shards stop at its edge.
  float mainArc=hairFlash(along+.032,axis+.002,.019,.012,.0025,cut);
  float glints=.58*hairFlash(along+.060,line+.0004,.0064,.008,.0003,.52*cut)
              +.42*hairFlash(along+.076,line+.005,.0037,.004,.0007,.84*cut)
              +.74*hairFlash(along+.009,axis-.003,.0023,.010,.003,.47*cut)
              +.46*hairFlash(along-.023,axis-.003,.014,.008,-.002,cut)
              +.28*hairFlash(along-.044,axis+.002,.005,.005,.001,.63*cut)
              +.33*hairFlash(along-.070,axis-.006,.009,.004,.002,cut);
  float ghost=hairFlash(along+.019,line-.002,.078,.008,.002,cut);
  vec3 glint=mix(vec3(.123,.168,.363),vec3(.157,.14,.287),dusk);
  hue+=glint*(.82*mainArc+glints+.082*ghost)*rain*(1.-.26*step(1.5,kind));
  // Reserve the brightest values for a few backlit, tapering edges.
  float rimBand=.009+.038*grazing+.008*max(nn.y,0.);
  float taper=smoothstep(.03,.275,v)*(1.-smoothstep(.81,.997,v));
  float left=hairPen(u-.039,.030)*(.28+.71*sweep)*taper;
  float right=hairPen(u-.953,.032)*(.61+.39*bend)*taper;
  float contour=smoothstep(.82,1.03,abs(side))*(1.-smoothstep(1.08,1.36,abs(side)));
  float lightEdge=.114*contour*(.16+.84*grazing);
  float edgeFleck=hairPen(brush-.719,.015)*exp(-sqHair((v-.465-.21*a)*8.));
  hue+=cyan*cool*(rimBand+lightEdge+.47*left+.13*edgeFleck)*rain;
  hue+=amber*warm*(rimBand+lightEdge+.58*right+.21*edgeFleck)*(.95+.49*dusk);
  hue+=mix(cyan,amber,smoothstep(-.072,.059,lp.x))*.32
        *smoothstep(1.651,1.675,lp.y)*(.38+.62*grazing);
  vec3 whisp=mix(vec3(.010,.014,.034),vec3(.035,.045,.091),min(1.,tone));
  float wetLight=.18+.65*smoothstep(.47,1.,abs(side))+.22*grazing;
  vec3 filament=mix(cyan,amber,smoothstep(-.24,.78,side));
  whisp+=filament*tone*wetLight*(.17+.144*bend);
  float glancing=exp(-sqHair((v-.34-.135*a)*5.7))+.58*exp(-sqHair((v-.70-.11*b)*9.));
  whisp+=filament*smoothstep(.89,1.36,tone)*(.18+.54*glancing)*taper;
  outgoingLight=mix(hue,whisp,step(2.5,kind));
`

// Control points in millimetres: x, height, depth, half-width and twist.
// A lenticular section is broad over the painted face and pinches to a fine
// edge. Shallow sections overlap on the scalp and are free below the nape.
export function groom(hair,revolve){
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const indigo=new T.Color('#13142a')
 revolve(hair,[
   [1.661,.003,.004,.018,-.007],[1.656,.042,.043,.012,-.006],
   [1.637,.075,.076,.005,-.005],[1.598,.098,.1,.001,.0],
   [1.548,.105,.106,0,.003],[1.483,.10,.092,0,.012],
   [1.42,.098,.057,-.003,.05],[1.352,.094,.042,-.004,.074],
   [1.277,.092,.034,-.006,.096],[1.207,.082,.031,-.009,.115],
   [1.145,.067,.025,-.013,.127],[1.101,.044,.014,-.018,.141],
   [1.046,.001,.001,-.029,.161]
 ],56,(p,a,X,Z)=>{
   if(Z<0&&p.y<1.57&&p.y>1.372)p.z-=.103*Z*Math.min(1,(1.57-p.y)*12)
   return [p,indigo,[0,0,0]]
 },4)
 let serial=0
 function lock(points,color='#282946',kind=1,amount=.5){
   const tint=new T.Color(color),meta=[kind,++serial*1.2943,amount]
   const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
   const fine=kind===3,cols=fine?2:kind===1?14:8,steps=(points.length-1)*(fine?8:10)
   let center,across,ridge,width,depth
   function spline(t,k){
     const i=Math.floor(t),s=t-i,at=j=>points[T.MathUtils.clamp(i+j,0,points.length-1)][k]||0
     const a=at(-1),b=at(0),c=at(1),d=at(2)
     return b+.5*s*(c-a+s*(2*a-5*b+4*c-d+s*(3*(b-c)+d-a)))
   }
   hair.grid(cols,steps,(u,v)=>{
     if(u===0){
       const t=v*(points.length-1)
       center=curve.getPoint(v)
       const axis=curve.getTangent(v)
       const twist=spline(t,4)
       const radial=V(-Math.sin(twist),.84*T.MathUtils.smoothstep(center.y,1550,1665),Math.cos(twist))
       // Transport the previous frame through the bend. This keeps a narrow
       // end from suddenly inverting where a curl points along its radial.
       const goal=radial.cross(axis).normalize()
       if(across){
         across.addScaledVector(axis,-across.dot(axis)).normalize()
         if(across.dot(goal)<0)goal.negate()
         across.lerp(goal,.38).normalize()
       }else across=goal
       ridge=axis.clone().cross(across).normalize()
       width=Math.max(.045,spline(t,3))
       depth=Math.min(kind===1?6:3,width*(fine?.075:.16))
     }
     const x=u*2-1
     const p=center.clone().addScaledVector(across,width*x)
       .addScaledVector(ridge,depth*(1-x*x)*(1+.24*x)).multiplyScalar(.001)
     return [p,tint,meta]
   },false)
 }
 // Inner drape. Each parting continues to a different point around the waist.
 lock([[-32,1644,38,3,.43],[-88,1599,49,29,.87],[-101,1505,38,33,1.14],[-98,1422,60,31,.79],[-87,1321,96,32,.34],[-90,1239,122,19,.16],[-103,1208,134,8],[-114,1188,143,.1]],'#232643')
 lock([[-11,1650,51,3],[-63,1587,91,42,.58],[-78,1471,92,46,.53],[-63,1335,110,37,.34],[-70,1235,134,42],[-76,1159,137,21],[-72,1081,147,8],[-87,1059,160,.1]],'#1e203c')
 lock([[1,1659,21,1],[-13,1572,106,58],[-18,1470,114,58],[-11,1365,123,54],[-6,1264,139,56],[-19,1177,145,53],[-31,1118,161,25],[-36,1051,189,.2]],'#222441')
 lock([[39,1646,46,1],[79,1582,69,37,-.77],[89,1484,58,34,-.96],[89,1394,81,39,-.8],[76,1306,115,39,-.5],[73,1215,132,35,-.27],[62,1142,133,12],[43,1093,146,.1]],'#20213b')
 lock([[21,1652,38,2],[42,1574,88,47,-.32],[57,1470,89,46,-.57],[40,1355,120,44,-.32],[38,1250,143,42],[32,1150,148,43],[15,1099,161,17],[6,1032,176,.1]],'#232442')
 // Shoulder locks turn around the neck in front of the mantle.
 lock([[-44,1635,4,2,.6],[-96,1565,-25,21,1.33],[-94,1460,8,24,1.17],[-93,1406,81,24,.64],[-87,1343,112,26,.4],[-85,1281,123,17],[-86,1257,132,6],[-95,1228,146,.2]],'#232645')
 lock([[47,1641,9,2,-.58],[91,1582,-38,20,-1.25],[99,1505,-29,23,-1.29],[92,1433,-43,17,-.73],[89,1372,-86,11,-.53],[87,1293,-92,7,-.41],[78,1256,-77,.15]],'#272745')
 // Overlapping outer locks: a high swept left part, an off-centre crossing
 // section and a narrower right part turning inward. No repeated radial fan.
 lock([[18,1662,3,1],[-34,1654,53,22,.44],[-85,1612,58,27,.89],[-105,1541,50,34,1.14],[-97,1444,76,27,.84],[-86,1339,105,28,.5],[-84,1268,143,25,.11],[-90,1212,154,12],[-101,1186,154,.1]],'#33375a')
 lock([[26,1662,9,1],[-10,1657,62,21,.23],[-57,1607,93,36,.58],[-80,1533,94,35,.61],[-79,1418,111,43,.39],[-65,1312,133,34,.27],[-64,1237,162,27,.19],[-65,1172,169,18],[-61,1099,169,9],[-79,1031,180,.16]],'#2e3152')
 lock([[17,1662,18,1],[8,1643,81,23],[-19,1581,114,41,.26],[-34,1507,121,45,.27],[-39,1391,135,48,.21],[-29,1293,150,42,.18],[-37,1188,169,36],[-42,1121,174,26,-.28],[-39,1068,177,10,-.37],[-56,1030,196,.1]],'#303253')
 lock([[23,1660,18,2],[53,1625,88,24,-.31],[45,1552,118,42,-.43],[28,1446,126,46,-.29],[18,1338,151,41,-.1],[21,1261,160,41,-.14],[17,1184,159,38,-.12],[0,1100,178,18],[-13,1045,189,.1]],'#2c2e50')
 lock([[24,1662,12,1],[72,1638,43,19,-.93],[103,1589,45,30,-1.12],[107,1510,48,39,-1.07],[93,1407,100,34,-.71],[85,1341,125,27,-.44],[76,1262,139,20,-.22],[63,1220,151,10,-.18],[52,1166,161,.13]],'#35304c')
 lock([[23,1665,8,1],[62,1644,60,20,-.53],[78,1582,90,29,-.8],[74,1496,100,34,-.73],[55,1419,127,34,-.5],[43,1326,154,34,-.34],[29,1269,177,27,.18],[13,1201,176,17,.28],[-12,1169,190,.15]],'#353255')
 // Lifted smaller sections break the lower contour into broad and fine tips.
 const strand=(p,c='#37395e')=>lock(p,c,2,.88)
 strand([[-41,1578,106,2],[-64,1488,112,14,.4],[-85,1401,117,17,.32],[-86,1317,146,18],[-87,1238,154,10],[-111,1202,162,.1]])
 strand([[-75,1408,114,1],[-65,1281,152,15],[-78,1224,176,11],[-93,1166,183,10],[-92,1116,183,.12]],'#262849')
 strand([[35,1662,41,.1],[32,1628,102,4],[26,1584,129,7],[21,1507,146,11],[13,1414,158,14],[-1,1315,171,15],[-18,1263,183,15],[-35,1192,190,11],[-68,1148,186,.1]],'#363758')
 strand([[14,1317,146,1],[24,1245,164,13],[33,1181,175,16],[34,1108,179,12],[23,1060,193,.16]],'#272947')
 strand([[54,1466,107,2],[82,1388,121,15,-.64],[77,1316,143,8,-.54],[53,1268,167,.14]],'#44344f')
 strand([[-77,1508,76,1],[-105,1423,73,11,.73],[-99,1354,96,12,.5],[-105,1313,130,6],[-117,1283,140,.14]],'#2d3156')
 // Split a few of the broad locks at the comb line. The thin ends carry
 // beyond the inner layer and curl back across the light of the dress.
 strand([[-46,1485,110,1],[-60,1350,145,13],[-72,1250,175,16],[-88,1164,171,10],[-116,1145,171,6],[-138,1101,166,.1]],'#242947')
 strand([[-41,1280,147,1],[-36,1206,171,13],[-23,1120,181,11],[-16,1022,204,7],[-44,965,209,.1]],'#282949')
 strand([[19,1389,127,1],[18,1269,172,15],[10,1140,178,13],[-5,1076,185,9],[-8,1008,203,6],[7,973,197,.1]],'#292b4e')
 strand([[47,1306,130,1],[52,1214,149,12],[49,1130,169,15],[31,1062,189,10],[1,1034,200,.1]],'#242547')
 strand([[96,1433,81,2],[97,1366,104,8],[90,1291,123,10],[86,1219,135,5],[77,1162,143,.1]],'#342740')
 strand([[32,1658,30,1],[11,1616,109,9],[-9,1536,131,12],[-15,1439,151,9],[-40,1362,167,.1]],'#313656')
 strand([[36,1655,43,1],[84,1615,80,8],[99,1550,88,12,-.73],[97,1449,99,11,-.4],[67,1368,121,.1]],'#362d4d')
 strand([[-13,1659,35,1],[-66,1618,93,11],[-86,1517,100,8],[-103,1446,103,.1]],'#2d3251')
 // The loose contours are intentionally irregular. A few return to the hair,
 // others catch the wind and turn back before the tips of their parent section.
 const fly=(path,strength=.35)=>lock(path,'#303453',3,strength)
 fly([[18,1663,0,.12],[3,1676,18,1.05],[-27,1670,46,1.19],[-74,1632,53,.54],[-85,1606,55,.1]],.58)
 fly([[21,1663,6,.1],[52,1669,6,1.12],[91,1635,10,1.33],[107,1587,26,.11]],.76)
 fly([[17,1669,7,.1],[53,1651,58,1.05],[96,1599,62,1.55],[97,1542,83,.15]],.64)
 fly([[-16,1650,54,.5],[-62,1648,54,1.44],[-109,1581,56,1.16],[-112,1498,62,.21]],.49)
 fly([[-74,1598,63,.3],[-116,1516,54,1.7],[-116,1433,88,1.34],[-119,1388,103,.1]],.62)
 fly([[-72,1493,69,.5],[-106,1423,109,1.36],[-118,1371,124,1.8],[-128,1358,120,1.48],[-125,1311,124,.14]],.25)
 fly([[-101,1371,82,.4],[-117,1309,122,1.84],[-121,1272,146,1.47],[-129,1212,162,.1]],.42)
 fly([[-109,1313,98,.48],[-117,1244,143,1.83],[-121,1204,155,1.31],[-136,1161,163,.1]],.61)
 fly([[-84,1266,138,.2],[-108,1190,140,2.22],[-129,1170,150,1.85],[-135,1132,163,.1]],.1)
 fly([[-80,1207,147,.21],[-96,1147,174,2.25],[-90,1062,186,1.56],[-110,1026,198,.13]],.4)
 fly([[-34,1301,168,.22],[-39,1227,178,2.3],[-34,1138,192,1.44],[-62,1067,200,.18]],.24)
 fly([[55,1280,142,.2],[63,1192,158,1.86],[57,1126,179,1.61],[33,1061,195,.16]],.23)
 fly([[87,1504,77,.2],[113,1429,90,1.34],[110,1370,101,1.46],[96,1326,113,.1]],.43)
 fly([[98,1568,31,.21],[123,1513,22,1.65],[116,1450,15,1.62],[126,1401,32,.11]],.69)
 fly([[-10,1615,90,.1],[-32,1553,129,1.45],[-30,1459,145,1.27],[-62,1371,144,.15]],.14)
 fly([[77,1563,71,.15],[98,1480,102,1.12],[83,1439,115,.16]],.66)
 fly([[21,1653,39,.1],[45,1619,112,1.35],[48,1549,132,1.24],[24,1464,144,.1]],.3)
 fly([[-32,1538,95,.45],[-82,1437,129,1.8],[-91,1370,157,.8],[-107,1313,175,.1]],.01)
 fly([[-30,1363,157,.15],[-39,1271,188,1.35],[-53,1203,192,1.16],[-81,1102,182,.1]],.18)
 fly([[-68,1241,168,.2],[-94,1150,176,1.95],[-117,1122,173,1.54],[-121,1116,189,.1]],.06)
 fly([[-42,1194,162,.16],[-49,1100,184,2.01],[-34,1035,203,1.36],[-55,965,207,.1]],.05)
 fly([[-3,1167,186,.18],[16,1094,184,1.66],[-2,1020,207,1.46],[8,987,215,.16]],.13)
 fly([[73,1302,130,.5],[85,1207,165,1.81],[61,1078,179,1.6],[39,1034,199,.1]],.08)
 fly([[46,1241,166,.12],[38,1147,188,1.63],[24,1079,200,1.36],[4,1062,192,.12]],.04)
 fly([[77,1371,96,.15],[110,1337,109,1.53],[111,1261,135,1.33],[88,1177,148,.17]],.8)
 fly([[-92,1439,119,.1],[-106,1349,144,1.2],[-113,1315,159,1.4],[-121,1266,171,.12]],.47)
 fly([[-99,1362,72,.15],[-109,1275,134,1.46],[-134,1215,156,1.6],[-143,1177,170,.15]],.37)
 fly([[-77,1175,145,.2],[-99,1093,188,1.93],[-113,1082,187,1.3],[-128,1041,186,.1]],.02)
 fly([[-55,1144,150,.17],[-73,1064,209,1.65],[-67,1018,215,1.2],[-83,963,200,.12]],.16)
 fly([[56,1453,110,.2],[97,1390,110,1.48],[101,1327,119,1.15],[87,1251,132,.13]],.43)
 fly([[100,1445,69,.15],[118,1404,81,1.16],[108,1352,101,1.52],[93,1296,126,.11]],.33)
 // A thin backing at the nape joins the lifted locks above the left shoulder.
 // Scissor-shaped pairs at the ends taper in opposite directions in the wind.
 lock([[-71,1519,52,7,.48],[-90,1416,85,31,.56],[-88,1345,108,28,.6],[-93,1279,120,25,.42],[-97,1229,137,15,.23],[-99,1181,143,6],[-111,1163,147,.1]],'#202342')
 strand([[-72,1240,151,1],[-78,1201,167,12],[-86,1160,169,8],[-96,1127,167,6],[-119,1105,171,.12]],'#2a2e50')
 strand([[-42,1290,169,1],[-51,1216,183,9],[-53,1139,189,8],[-65,1085,194,6],[-94,1053,194,.1]],'#262746')
 strand([[18,1192,153,1],[2,1144,166,11],[-4,1089,186,8],[0,1048,201,5],[-9,1025,205,.1]],'#242846')
 strand([[62,1258,138,1],[59,1204,150,8],[43,1158,162,7],[38,1129,171,5],[46,1089,179,.1]],'#252947')
 fly([[-91,1372,135,.1],[-101,1291,177,1.15],[-98,1244,182,1.81],[-110,1190,173,1.53],[-132,1177,171,.12]],.31)
 fly([[-85,1188,168,.15],[-96,1128,184,1.53],[-99,1065,205,1.61],[-120,1052,207,1.31],[-134,1030,199,.12]],.19)
 fly([[35,1180,164,.2],[21,1105,197,1.66],[-3,1027,207,1.86],[-32,1005,209,.13]],.24)
 fly([[65,1185,136,.22],[56,1116,165,1.4],[37,1063,190,1.71],[8,1058,196,.11]],.11)
 strand([[-36,1164,165,.1],[-32,1122,178,11],[-36,1075,195,13],[-44,1036,204,7],[-63,1003,203,.11]],'#232848')
 // Separate rim filaments turn back into the mass of hair. Keep the two
 // reflected colours on different, staggered portions of the silhouette.
 fly([[21,1663,9,.16],[65,1651,61,1.83],[96,1612,85,1.64],[106,1565,82,1.52],[109,1502,76,1.22],[104,1461,89,.1]],1.32)
 fly([[66,1635,58,.14],[98,1607,79,1.31],[114,1558,59,1.86],[113,1485,71,2.07],[102,1427,101,1.72],[79,1376,128,.1]],1.36)
 fly([[92,1581,81,.13],[88,1518,111,1.36],[79,1459,123,1.7],[53,1396,145,1.36],[21,1352,161,.13]],1.1)
 fly([[103,1497,61,.14],[107,1438,98,1.48],[104,1362,124,1.84],[90,1292,143,1.56],[66,1247,156,.13]],1.28)
 fly([[89,1358,120,.13],[91,1275,150,1.49],[82,1224,156,1.87],[71,1153,163,1.12],[56,1129,165,.12]],1.09)
 fly([[-31,1654,38,.12],[-77,1630,68,1.5],[-108,1570,68,1.97],[-111,1488,71,1.42],[-115,1418,87,.11]],1.31)
 fly([[-102,1551,64,.11],[-109,1452,94,1.82],[-112,1386,115,1.76],[-120,1335,127,1.36],[-132,1306,146,.13]],1.23)
 fly([[-106,1447,81,.15],[-107,1338,126,1.27],[-111,1279,149,1.83],[-119,1220,164,1.69],[-134,1192,159,.12]],1.17)
 fly([[-96,1296,152,.12],[-108,1240,171,1.24],[-107,1167,183,1.71],[-102,1124,183,1.25],[-119,1111,187,.1]],1.11)
 hair.done()
}
