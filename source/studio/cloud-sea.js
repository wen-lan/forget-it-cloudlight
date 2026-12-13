import * as T from 'three'

// One small, tileable volume, computed once. Pack the low frequencies,
// turbulent detail and two scales of seamless cellular erosion.
export function weatherVolume(){
  const n=96,N=n*n*n
  const low=new Float32Array(N),detail=new Float32Array(N)
  let seed=1253
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let octave=0;octave<6;octave++){
    const m=3<<octave,amp=[.462,.252,.151,.083,.038,.014][octave]
    const grid=new Float32Array(m**3)
    for(let i=0;i<grid.length;i++)grid[i]=random()
    const u=new Float32Array(n),p=new Int32Array(n),q=new Int32Array(n)
    for(let k=0;k<n;k++){
      const v=k*m/n+(octave*.179)%1/32
      p[k]=Math.floor(v);q[k]=(p[k]+1)%m
      const a=v-p[k];u[k]=a*a*(3-2*a)
    }
    const out=octave<2?low:detail
    for(let z=0,i=0;z<n;z++)for(let y=0;y<n;y++){
      const a=p[z]*m*m+p[y]*m,b=p[z]*m*m+q[y]*m
      const c=q[z]*m*m+p[y]*m,d=q[z]*m*m+q[y]*m
      const A=amp*(1-u[y])*(1-u[z]),B=amp*u[y]*(1-u[z]),C=amp*(1-u[y])*u[z],D=amp*u[y]*u[z]
      for(let x=0;x<n;x++,i++){
        const l=p[x],r=q[x],t=u[x]
        out[i]+=(1-t)*(grid[a+l]*A+grid[b+l]*B+grid[c+l]*C+grid[d+l]*D)+t*(grid[a+r]*A+grid[b+r]*B+grid[c+r]*C+grid[d+r]*D)
      }
    }
  }
  const packed=new Uint8Array(N*4)
  function cells(count){
    const points=new Float32Array(count*count*count*3)
    for(let i=0;i<points.length;i++)points[i]=.12+.76*random()
    return (x,y,z)=>{
      const u=x*count/n,v=y*count/n,w=z*count/n
      const a=Math.floor(u),b=Math.floor(v),c=Math.floor(w)
      let best=1
      for(let k=c-1;k<=c+1;k++)for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){
        const off=(((k+count)%count*count+(j+count)%count)*count+(i+count)%count)*3
        const dx=i+points[off]-u,dy=j+points[off+1]-v,dz=k+points[off+2]-w
        best=Math.min(best,dx*dx+dy*dy+dz*dz)
      }
      return 1-Math.sqrt(best)
    }
  }
  const billow=cells(7),fringe=cells(16)
  for(let z=0,i=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++,i++){
    packed[4*i]=255*(low[i]+detail[i])
    packed[4*i+1]=255*low[i]/.714
    packed[4*i+2]=255*billow(x,y,z)
    packed[4*i+3]=255*fringe(x,y,z)
  }
  const tex=new T.Data3DTexture(packed,n,n,n)
  tex.format=T.RGBAFormat
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping
  tex.needsUpdate=true
  return tex
}

// World-space wind shared by the lower deck, distant slopes and bridge mist.
// The density cache stores the coarser shapes and two cellular erosion scales.
export const cloudMarch=`
uniform highp sampler3D field;
uniform sampler2D sceneDepth;
uniform vec2 nearFar;
uniform mat4 rays;
uniform vec3 eye;
uniform float travel;
varying vec2 uv0;
const vec3 sun=vec3(.351906,.045584,-.934924);
const vec3 drift=vec3(.184,0.,2.55);
vec3 sampleCoord(vec3 p){
  return (p-drift*travel)*vec3(.0136,.027,.0121)+vec3(.27,.12,.614);
}
float softBody(vec4 n,vec4 macro,float y){
  float bulk=macro.g*.52+n.g*.48;
  float crown=-9.68+7.41*(bulk-.47)+1.28*(n.b-.49);
  float dy=(y-crown)*.141;
  float shape=dy*dy*(dy>0.?.48:1.48);
  return .52*n.r+.24*n.g+.24*macro.r+.082*(n.b-.5)-shape-.474;
}
float skyTransmittance(vec3 q,float y,vec4 weather){
  vec3 delta=sun*vec3(.0136,.027,.0121);
  float slope=.042;
  // Sample toward the same low sun that lights the deck and the train.
  float tau=.98*max(softBody(texture(field,q+delta*.79),weather,y+slope),0.);
  tau+=2.31*max(softBody(texture(field,q+delta*2.91),weather,y+slope*3.),0.);
  tau+=4.18*max(softBody(texture(field,q+delta*6.76),weather,y+slope*7.),0.);
  tau+=7.15*max(softBody(texture(field,q+delta*13.6),weather,y+slope*14.),0.);
  return exp(-tau*2.69);
}
vec4 mountainVapour(vec3 dir,float grain,float reach,float forward){
  if(reach<93.||dir.y>.075||dir.y<-.426)return vec4(0.);
  vec4 sum=vec4(0.);
  for(int i=0;i<FAR_STEPS;i++){
    float k=(float(i)+.28+grain*.44)/float(FAR_STEPS);
    float along=91.+k*(166.+175.*k);
    if(along>reach)break;
    vec3 p=eye+along*dir;
    vec3 w=p-drift*travel;
    float valley=sin(w.x*.028+sin(w.z*.021)*1.8)*4.35+cos(w.z*.034)*2.81;
    vec3 q=w*vec3(.0054,.018,.0058)+vec3(.234,.365,.528);
    vec4 n=texture(field,q);
    vec4 ripple=texture(field,q.zxy*3.71+n.r*.19);
    float level=-7.7+valley+9.4*(n.g-.47)+3.24*(ripple.r-.46);
    float height=(p.y-level)*.114;
    float cut=.388+.29*height*height;
    float body=max(0.,n.r+.38*(ripple.r-.5)+.18*(n.b-.5)-cut);
    body*=smoothstep(91.,148.,along)*(1.-smoothstep(338.,432.,along));
    if(body<=.0001)continue;
    float density=1.-exp(-body*.215*(166.+350.*k)/float(FAR_STEPS));
    float ahead=texture(field,q+sun*vec3(.073,.26,.091)).r;
    float lit=clamp(.476+.68*height+2.57*(n.r-ahead),0.,1.);
    vec3 color=mix(vec3(.038,.039,.11),vec3(.28,.172,.277)+vec3(.28,.118,.036)*forward,lit);
    color=mix(color,vec3(.073,.067,.157),.57*smoothstep(159.,412.,along));
    sum+=vec4(color,1.)*density*(1.-sum.a);
    if(sum.a>.99)break;
  }
  return sum;
}
void main(){
  vec3 ray=(rays*vec4(uv0*2.-1.,1.,1.)).xyz;
  vec3 dir=normalize(ray);
  float z=texture2D(sceneDepth,uv0).x;
  float reach=nearFar.x*nearFar.y/(nearFar.y-z*(nearFar.y-nearFar.x))*length(ray);
  if(z>=.999998)reach=499.;
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float forward=pow(max(0.,dot(dir,sun)),6.);
  vec4 sum=vec4(0.);
  if(dir.y<-.001){
    float first=max(0.,(-1.62-eye.y)/dir.y);
    float stopAt=min(reach,min(177.,(-17.27-eye.y)/dir.y));
    float ds=(stopAt-first)/float(STEPS);
    if(ds>.0)for(int i=0;i<STEPS;i++){
      float s=first+ds*(float(i)+.13+.74*jitter);
      vec3 p=eye+dir*s;
      vec3 q=sampleCoord(p);
      vec4 weather=texture(field,q.zxy*.48+vec3(.073,.439,.113));
      vec4 n=texture(field,q+vec3(weather.r,weather.g,weather.b)*.081);
      float body=softBody(n,weather,p.y);
      if(body<-.061)continue;
      vec3 stretch=q*vec3(3.53,2.51,3.82)+vec3(.013*travel,.193,.26)+.121*n.rgb;
      vec4 tufts=texture(field,stretch);
      vec4 lace=texture(field,stretch.yzx*3.13+.109*tufts.b+vec3(.008*travel,.212,.043));
      float thin=1.-smoothstep(.041,.185,body);
      float erosion=(tufts.b-.496)*.143+(tufts.r-.5)*.213+(lace.b-.48)*.065;
      float density=max(0.,body+thin*erosion);
      density*=smoothstep(-17.27,-13.46,p.y)*(1.-smoothstep(-3.17,-1.62,p.y));
      density*=1.-smoothstep(105.,177.,s);
      if(density<.0001)continue;
      float cap=smoothstep(-13.32,-3.11,p.y);
      float lightPath=skyTransmittance(q+vec3(weather.r,weather.g,weather.b)*.081,p.y,weather);
      float silver=exp(-14.*density)*cap*lightPath;
      float shading=clamp(.55+1.51*(tufts.b-lace.a)+1.6*(n.r-n.g),.21,1.);
      float diffuse=(.29+.71*shading)*(.4+.6*cap);
      vec3 ambient=mix(vec3(.021,.022,.078),vec3(.136,.149,.282),cap);
      vec3 indirect=vec3(.159,.062,.063)*diffuse;
      vec3 direct=mix(vec3(.62,.278,.243),vec3(1.12,.493,.221),forward)*lightPath;
      vec3 color=ambient+indirect+direct*diffuse;
      color+=vec3(.444,.187,.074)*silver*(.27+forward);
      color=mix(color,vec3(.117,.097,.221),.54*smoothstep(62.,168.,s));
      float alpha=1.-exp(-density*ds*1.995);
      sum+=vec4(color,1.)*alpha*(1.-sum.a);
      if(sum.a>.992)break;
    }
  }
  if(sum.a<.982)sum+=mountainVapour(dir,jitter,reach,forward)*(1.-sum.a);
  gl_FragColor=sum;
}`
