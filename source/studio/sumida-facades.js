import {glassSky} from './sky-probes'
import * as T from 'three'

// Local axes on the four façades follow the building's floor plan. Two
// continuous lights sharing a desk bay are different from two homes. Band
// and profile masks are filtered by the pixel footprint to keep the skyline
// steady as the lens travels from the photograph to the railing.
export function makeFacades(parent){
  const xyz=[],cell=[],appearance=[],tints=[],index=[]
  function skin(a,b,y,Y,n,floors,col,style,seed,face=1,elevation=0){
    const i=xyz.length/3,c=new T.Color(col)
    xyz.push(a[0],y,a[1],b[0],y,b[1],b[0],Y,b[1],a[0],Y,a[1])
    cell.push(0,elevation,n,elevation,n,elevation+floors,0,elevation+floors)
    for(let k=0;k<4;k++){
      appearance.push(style,Math.round(seed*64),face,n)
      tints.push(c.r,c.g,c.b)
    }
    index.push(i,i+1,i+2,i,i+2,i+3)
  }
  function finish(){
    const g=new T.BufferGeometry()
    for(const [name,array,size] of [['position',xyz,3],['cell',cell,2],['tint',tints,3],['appearance',appearance,4]])
      g.setAttribute(name,new T.Float32BufferAttribute(array,size))
    g.setIndex(index)
    const m=new T.ShaderMaterial({uniforms:{skyAtlas:{value:null}},vertexShader:`
      attribute vec2 cell; attribute vec4 appearance; attribute vec3 tint;
      varying vec2 grid; varying vec4 spec; varying vec3 wall;
      varying vec3 world;
      void main(){
        grid=cell;spec=appearance;wall=tint;world=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:`
      varying vec2 grid; varying vec4 spec; varying vec3 wall;
      varying vec3 world;
      ${glassSky}
      float hash(vec2 p){
        vec3 s=fract(vec3(p.xyx)*vec3(.28713,.36849,.13793));
        s+=dot(s,s.zyx+17.13);
        return fract((s.x+s.z)*s.y);
      }
      float band(float n,float a,float w,float pixel){
        float x=abs(n-a);float delta=max(pixel,.003);
        return clamp((w*.5-x)/delta+.5,0.,min(1.,w/delta));
      }
      void main(){
        float style=floor(spec.x+.5),block=floor(spec.y+.5)/64.,side=spec.z;
        vec2 ij=floor(grid),f=fract(grid);
        vec2 aa=max(fwidth(grid),vec2(.001));
        float paneKey=hash(ij+vec2(block,.127));
        float lamp=hash(ij.yx+block+25.);
        float floorKey=hash(vec2(ij.y,block+1.381));
        float room=hash(vec2(floor(ij.x*.368+block),ij.y+block));
        float stack=hash(vec2(ij.x+block,3.623));
        float patina=hash(vec2(ij.y*11.1,block));
        float shaft=float(ij.x<1.&&fract(block*5.71)>.71);
        float ledge=band(f.y,.89,.075,aa.y);
        float horiz=band(f.y,.09,.09,aa.y);
        float frame=band(f.x,.51,.057,aa.x);
        float channel=band(f.x,.967,.066,aa.x);
        float edgeDistance=min(grid.x,spec.w-grid.x);
        float edge=1.-smoothstep(.01,.086+aa.x,edgeDistance);
        float elev=clamp((world.y+6.)*.13,0.,1.);
        float damp=clamp(.13+.18*elev+.51*side+.08*patina+.16*stack,0.,1.22);
        vec3 local=wall*damp;
        float spread=.64,high=.52,mid=.54,gain=1.,heating=.54,on=0.;
        vec3 unlit=vec3(.007,.014,.044);
        vec3 steel=vec3(.072,.1,.173);
        vec3 shell=local;
        // Detached houses, apartment slabs, ribbon windows, office glazing,
        // fluted stone towers, and apartment access galleries.
        if(style<.5){
          spread=.43+.195*stack;high=.46+.17*float(patina>.79);
          on=step(.682,paneKey);gain=.77;heating=.83;
          shell*=.78+.38*f.y;
          shell+=steel*.17*band(f.y,.243,.038,aa.y);
          shell*=1.-.21*horiz;
        }else if(style<1.5){
          spread=.763;high=.701;mid=.485;
          on=step(.587,paneKey);heating=.724;
          shell*=1.-.51*ledge-.18*channel;
          shell+=steel*.19*horiz;
        }else if(style<2.5){
          spread=.907;high=.446;mid=.551;
          on=step(.666,room+.21*(paneKey-.5));
          spread-=.61*float(stack<.116);
          shell*=.76+.25*f.y;
          shell+=vec3(.04,.045,.071)*band(f.y,.287,.035,aa.y);
          shell*=1.-.26*ledge;
          heating=.48;
        }else if(style<3.5){
          spread=.964;high=.787;mid=.542;
          on=step(.64,floorKey*.48+room*.437+.083*lamp);
          unlit+=vec3(.007,.014,.037)*(.46+.75*stack);
          heating=.28;gain=.72;
          shell=mix(local,steel,.13);
          shell*=.55+.47*ledge;
        }else if(style<4.5){
          spread=.648;high=.61;mid=.509;
          on=step(.592,room*.56+paneKey*.27+.17*floorKey);
          shell*=.743+.23*channel+.216*frame;
          shell+=steel*.233*band(f.x,.109,.053,aa.x);
          heating=.381;
        }else{
          spread=.85;high=.633;mid=.53;
          on=step(.41,paneKey);heating=.675;gain=.537;
        }
        if(shaft>.5&&style>.5&&style<3.){
          spread=.55;high=.74;on=step(.184,paneKey);heating=.846;
          gain=.566;
        }
        float roofWindow=band(f.x,.505,spread,aa.x)*band(f.y,mid,high,aa.y);
        float horizon=world.y*.263+sin((world.x+world.z*.371)*.577)*.362;
        float wet=sin(world.x*.45+world.z*.73+block)*.46+.54;
        float depth=length(world-cameraPosition);
        float shimmer=exp(-abs(horizon-.71)*2.);
        unlit*=side*(.533+stack*.41+wet*.32);
        unlit+=vec3(.061,.021,.041)*shimmer*wet;
        unlit+=vec3(.024,.067,.134)*pow(stack,7.)*(.27+wet*.55)*elev;
        vec3 honey=mix(vec3(1.,.168,.059),vec3(1.,.756,.405),.35*floorKey+.65*lamp);
        vec3 ice=mix(vec3(.139,.428,.91),vec3(.72,.898,1.),lamp);
        float warm=step(hash(ij*vec2(1.73,7.917)+block*.227),heating);
        if(style>2.5&&style<4.5)warm=step(hash(vec2(ij.y*1.5,block+.3)),.31);
        vec3 source=mix(ice,honey,warm);
        float blind=1.-.56*band(f.y,.303,.29+lamp*.46,aa.y);
        float curtain=1.-.56*band(f.x,.228,.48*lamp,aa.x);
        float cool=band(f.y,mid+high*.362,.149,aa.y);
        float sill=band(f.y,mid-high*.408,.089,aa.y);
        float lum=(.217+.921*lamp)*(.31+.57*f.y+.908*cool-.187*sill);
        if(style<2.5||style>4.5)lum*=curtain*blind*1.19;
        else lum*=.774+.29*floorKey;
        // Venetian blinds, privacy curtains and the unlit top of a desk.
        float bars=band(fract(f.y*7.),.65,.43,aa.y*7.);
        lum*=1.-.39*bars*(1.-smoothstep(.12,.28,aa.y))*step(.541,stack);
        lum*=1.-.49*band(f.y,.23,.193,aa.y)*step(.53,lamp);
        unlit+=cityReflection(world)*(.36+.34*wet);
        vec3 glass=unlit+on*source*gain*lum*(.58+.36*side);
        glass*=1.-.6*frame-.075*channel;
        vec3 color=mix(shell,glass,roofWindow);
        if(style>2.5&&style<4.5){
          float feature=step(.884,fract(block*.783))*step(.81,fract(.142857*(ij.y+.51)));
          color+=vec3(.11,.18,.25)*ledge*(.13+.54*feature);
          float strip=band(f.x,.075,.044,aa.x);
          color+=steel*strip*(.16+.26*wet);
          color+=vec3(.12,.133,.181)*edge*.54;
        }
        if((style>.5&&style<1.5)||style>4.5){
          color*=1.-.47*channel;
          float panel=band(f.y,.23,.268,aa.y);
          color=mix(color,wall*(.7+.31*f.y)+unlit*.87,panel*.86);
          color+=steel*(.336*band(f.y,.368,.042,aa.y)+.191*horiz);
          color+=on*source*.048*panel;
          color*=1.-.48*band(f.y,.811,.124,aa.y);
          if(style>4.5)color+=source*band(f.y,.816,.05,aa.y)*(.13+.29*floorKey);
        }
        color*=.62+.37*elev;
        color+=vec3(.079,.031,.022)*exp(-.68*(world.y+6.));
        vec3 air=mix(vec3(.047,.062,.154),vec3(.117,.082,.187),smoothstep(1.,14.,world.y));
        float mist=1.-exp(-depth*depth*.000316);
        color=mix(color,air,.775*mist);
        color+=on*source*.035*mist*roofWindow;
        gl_FragColor=vec4(max(color,vec3(0.)),1.);
      }`})
    const skinMesh=new T.Mesh(g,m);skinMesh.name='Facades • western Tokyo'
    parent.add(skinMesh)
  }
  return {skin,finish}
}
