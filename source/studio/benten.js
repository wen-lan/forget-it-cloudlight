import * as T from 'three';

// A small pond-side hall. Coordinates below are local to the centre of
// the stone plinth, with the worship hall facing the bridge (+Z).
export function benten(world,{box,quad,halo},clock){
  const px=9.48,pz=-21;
  const {cos,sin,PI,pow,abs}=Math;
  const B=(x,y,z,...args)=>box(px+x,y,pz+z,...args);
  const W=([x,y,z])=>[x+px,y,z+pz];
  const F=(a,b,c,d,...args)=>quad(W(a),W(b),W(c),W(d),...args);
  const H=(x,y,z,...args)=>halo(x+px,y,z+pz,...args);
  const ink=0x151531,red=0x922629,rust=0x591e2c,gold=0xb77939,amber=0xffb14a;
  let seed=7317;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const cyl=(x,y,z,r,h,t,n=12,light=1,rt=r)=>{
    const p=(a,d)=>[x+cos(a)*(d?rt:r),y+(d?h/2:-h/2),z+sin(a)*(d?rt:r)];
    for(let i=0;i<n;i++){
      const a=i*2*PI/n,b=a+2*PI/n;
      F(p(a,0),p(b,0),p(b,1),p(a,1),t,light*(.29+.62*Math.max(.08,sin(a+.28))+.22*pow(Math.max(.01,sin(a-.54)),8)));
    }
  };
  const rise=(p,h)=>[p[0],p[1]+h,p[2]];
  function ribbon(a,b,h,t,m=1){F(a,b,rise(b,h),rise(a,h),t,m)}
  // The corners use a fifth-order sweep. All four faces share the same
  // corner curves, keeping the raised hip tiles connected at the eaves.
  const roof=(axis,sign)=>{
    const point=(u,v)=>{
      const w=5.09*(1-v)+2.46*v,d=3.92*(1-v);
      const x=axis?sign*w:u*w,z=axis?u*d:sign*d;
      const height=4.91+2.47*pow(v,1.53)+(axis?.69*(1-v):.69-.44*v)*pow(abs(u),5)+(axis?.25*v:0);
      return [x,height,z];
    };
    const count=axis?32:44,N=13;
    for(let i=0;i<count;i++){
      const a=i*2/count-1,b=a+2/count;
      const A=point(a,0),E=point(b,0);
      const light=(axis?.76:1)*(.85+.28*random());
      for(let j=0;j<N;j++){
        const v=j/N,w=v+1/N;
        const p=point(a,v),q=point(b,v),r=point(b,w),s=point(a,w);
        F(p,q,r,s,0x283255,light*(.85+v*.62+.08*random()));
        F(p,rise(point(a+.035/count,v),.044),rise(point(a+.035/count,w),.044),s,0x63759c,light*(.62+.31*random()));
        F(rise(point(a+.035/count,v),.044),point(a+.12/count,v),point(a+.12/count,w),rise(point(a+.035/count,w),.044),0x101d3b,light);
        F(rise(p,.008),rise(q,.008),rise(point(b,v+.006),.008),rise(point(a,v+.006),.008),0x475a85,light*.81);
      }
      ribbon(A,E,-.182,0x172039);
      ribbon(rise(A,-.032),rise(E,-.032),.027,0x94aad1,.91);
      ribbon(rise(A,-.192),rise(E,-.192),-.074,0x853331);
      ribbon(rise(A,-.266),rise(E,-.266),-.033,0xd48547,.85);
      F(rise(A,-.299),rise(E,-.299),rise(point(b,.303),-.789),rise(point(a,.303),-.789),0x4c1e32,.88);
      const under=(x,v,h)=>rise(point(x,v),h);
      const a0=under(a,0,-.3),a1=under(a,.303,-.79);
      ribbon(a0,a1,-.106,0x992e24,.77);
      F(rise(a0,-.106),rise(a1,-.106),under(a+.76/count,.303,-.896),under(a+.76/count,0,-.406),0x9c5337,.66);
      if(sign===(axis?-1:1)){
        const [x,y,z]=point((a+b)/2,0);
        B(x,y-.116,z,.085,.101,.085,0x737496,0xadb3c2,.77);
        B(x*.981,y-.36,z*.974,axis?.245:.108,.124,axis?.114:.235,0xc88951,0xb85935,.57);
      }
    }
    if(!axis)for(const s of [-1,1]){
      for(let j=0;j<N;j++){
        const a=point(s,j/N),b=point(s,(j+1)/N);
        ribbon(a,b,.149,0x45577e);
        ribbon(rise(a,.149),rise(b,.149),.036,0x8198bb);
      }
      const [x,y,z]=point(s,0);
      for(let i=0;i<4;i++)B(x+s*i*.054,y+.093+i*.059,z+sign*i*.033,.285-i*.047,.097,.221-i*.032,0x495779,0x8f909f);
    }
  };
  for(const s of [-1,1]){roof(0,s);roof(1,s)}
  for(let i=0;i<32;i++){
    const x=(i-15.5)*.169,y=7.377+.25*pow(abs(x)/2.46,5);
    B(x,y+.149,0,.173,.31,.38,0x354567,0x7382a6,.9+random()*.19);
    B(x,y+.061,.201,.171,.056,.044,0x8f6c55);
    B(x,y+.346,0,.174,.083,.471,0x58658a,0x8197b6);
  }
  for(const f of [-1,1])for(let j=0;j<6;j++)B(f*(2.59+j*.033),7.949+j*.087,0,.329-j*.036,.137,.566-j*.079,0x485579,0x8694ae);
  for(const f of [-1,1]){
    B(2.614*f,8.025,.307,.216,.217,.09,0xa17652,0xe8a660);
    B(2.614*f,8.023,.366,.094,.097,.02,0x3c3449);
    for(let i=0;i<6;i++){
      const x=2.677+sin(i*.5)*.209,y=7.949+i*.077;
      ribbon([f*x,y,.286],[f*(2.677+sin(i*.5+.5)*.209),y+.077,.286],.053,i<4?0x70799a:0xd1a56e);
    }
  }
  // A staggered ashlar base, shadow line, and a hinoki veranda.
  B(0,.363,0,8.21,.814,5.99,0x141c33);
  for(let j=0;j<3;j++)for(let i=-5;i<=5;i++)B(i*.79+(j%2-.5)*.258,.133+j*.248,3.017,.773,.226,.186,0x36405c,0x666078,.55+random()*.58);
  B(0,.851,0,8.833,.196,6.45,0x414058,0x75647a);
  B(0,1.035,0,8.579,.182,6.541,0x571f26,0xc45a39);
  for(let j=0;j<24;j++)B(0,1.16,(j-11.5)*.27,8.69,.085,.263,0x86393a,0x9b544a,.77+.22*random());
  for(let i=0;i<6;i++){
    B(0,1.058-i*.149,3.395+i*.235,2.634,.196,.316,0x625361,0x96827d);
    B(0,1.131-i*.149,3.549+i*.235,2.665,.042,.031,0xb2946b);
  }
  // The paper screens are lit from inside at different intensities.
  B(0,2.836,0,6.615,3.261,4.579,0x2c1725);
  function screen(axis,s,u,w,light){
    const at=(x,y,z,a,b,c,...rest)=>axis?B(s*z,y,x,c,b,a,...rest):B(x,y,s*z,a,b,c,...rest);
    const f=axis?3.337:2.325;
    const gain=[.24,.43,.68,.95,1,.93,.74,.39];
    for(let j=0;j<8;j++){
      at(u,1.719+j*.293,f,w,.293,.036,0xffaa5b,0xffac55,light*gain[j]);
      at(u,1.586+j*.293,f+.032,w,.026,.053,0x663338);
    }
    for(let j=0;j<=6;j++)at(u+w*(j/6-.5),2.758,f+.057,j%3?.024:.052,2.41,.047,0x71302a);
    at(u,1.376,f+.012,w,.31,.085,0x732627,0xb75338);
    at(u,3.928,f+.035,w,.155,.132,red,0xcc7040);
  }
  for(let i=-2;i<=2;i++)screen(0,1,i*1.318,1.286,[.72,.38,.42,.28,.87][i+2]);
  for(let i=-1;i<=1;i++)for(const s of [-1,1])screen(1,s,i*1.513,1.485,.55+.24*random());
  function column(x,z){
    cyl(x,2.728,z,.129,3.083,0xc03b23,14,1.06,.112);
    for(const [h,d,g] of [[1.752,.514,.82],[3.473,.692,.91]])cyl(x,h,z,.131,d,0xae2a26,14,g,.127);
    for(const y of [1.314,3.865]){
      cyl(x,y,z,.155,.169,0x3c2033);
      cyl(x,y+.103,z,.159,.043,gold);
    }
    for(let j=0;j<3;j++){
      B(x,3.986+j*.173,z,.321+.249*j,.111,.303+.157*j,j===1?0x325065:0xaf3624,0xdc7c42);
      for(const f of [-1,1]){
        B(x+f*(.094+.139*j),4.064+j*.173,z,.117,.094,.271+j*.084,0xe58947);
        B(x+f*(.094+.139*j),4.017+j*.173,z+.164+j*.074,.08,.046,.026,0x502436);
        B(x+f*(.094+.139*j),4.032+j*.173,z+.184+j*.074,.048,.044,.022,0xf7ca71);
      }
    }
  }
  for(const s of [-1,1]){
    for(let j=-2;j<=2;j++)if(j!==0||s<0)column(j*1.774,2.798*s);
    column(3.548*s,0);
    for(const [y,w,h,c]of [[3.78,7.49,.126,red],[4.135,7.897,.146,0x9a3522],[4.438,8.85,.161,0xa53825]]){
      B(0,y,2.799*s,w,h,.196,c,gold);B(3.541*s,y,0,.198,h,w*.797,c,gold);
    }
  }
  B(0,4.493,0,8.56,.171,6.769,0x482434);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)B(s*2.849,1.4+i*.252,3.194,2.945,.073,.089,i===2?0xbe3e27:red,gold);
    for(let i=0;i<7;i++)B(s*(1.421+i*.474),1.583,3.19,.071,.786,.071,red,gold);
    for(let i=0;i<3;i++)B(s*4.233,1.4+i*.252,0,.093,.075,6.388,red,gold);
    for(let i=-6;i<=6;i++)B(s*4.233,1.58,i*.519,.083,.786,.083,red,gold);
  }
  function lamp(x,y,z,scale=1,standing=false){
    if(standing){
      B(x,y-.623*scale,z,.093,.659*scale,.093,ink);
      B(x,y-.33*scale,z,.473*scale,.047,.473*scale,gold);
      B(x,y+.352*scale,z,.574*scale,.071,.572*scale,ink,0x6a5661);
      B(x,y+.436*scale,z,.338*scale,.083,.338*scale,ink,gold);
    }else B(x,y+.389*scale,z,.029,.523*scale,.029,ink);
    for(let j=0;j<11;j++){
      const v=(j-5)/5,r=(.167+.052*cos(v*1.54))*scale;
      cyl(x,y+v*.269*scale,z,r,.052*scale,0xffaf4f,16,1.38-.72*v*v);
    }
    for(const f of [-1,1])cyl(x,y+.307*scale*f,z,.177*scale,.05*scale,0x302038);
    H(x,y,z+.216*scale,1.25*scale,1.32*scale,.44,amber);
  }
  for(const s of [-1,1]){
    lamp(s*1.026,3.409,4.096,1.02);lamp(s*3.077,3.422,2.991,.79);
    lamp(s*3.978,2.515,3.139,.78,true);
  }
  lamp(-3.921,3.439,.981,.8);
  // Paired sliding doors and a roofed worship porch in front of the
  // principal bay. The separate supports leave the stair axis unobstructed.
  for(const s of [-1,1]){
    B(s*.731,2.459,2.51,1.403,2.509,.146,0x481624);
    B(s*.731,2.702,2.599,1.224,1.743,.045,0xfb7a32,0xffaf62,.48);
    for(let j=0;j<9;j++)B(s*(.184+j*.137),2.706,2.648,.077,1.775,.093,0x5d2230,0xa7532c);
    for(const y of [1.767,2.386,3.588])B(s*.731,y,2.686,1.413,.116,.129,0x8c2a24,0xd57638);
    for(const x of [.069,1.422])B(s*x,2.48,2.661,.117,2.565,.161,red,gold);
    for(const y of [1.504,2.417,3.433]){
      B(s*1.264,y,2.753,.273,.073,.031,gold);
      B(s*1.394,y,2.763,.163,.153,.038,0xcb944b);
    }
    B(s*.158,2.401,2.767,.131,.204,.088,0xb17332,gold);
    B(s*.698,1.483,2.617,.993,.333,.106,0x8b312c);
    column(s*1.567,3.869);
    B(s*1.58,4.013,3.501,.196,.245,1.873,red,gold);
    for(const f of [-1,1]){
      const x=s*(1.573+f*.472);
      ribbon([x,4.119,4.101],[s*1.573,3.825,4.101],.146,0xad4228);
      ribbon([x,4.236,4.117],[s*1.573,3.942,4.117],.036,gold);
    }
    for(const x of [1.449,2.85,4.213]){
      const z=3.203;
      cyl(x*s,1.686,z,.081,.962,red);
      cyl(x*s,2.161,z,.102,.083,0x383243);
      cyl(x*s,2.251,z,.056,.12,gold,10,.95,.103);
      cyl(x*s,2.404,z,.103,.191,0xb88442,10,1.19,.009);
    }
    B(s*1.454,1.026,4.543,.124,1.378,.128,red);
    cyl(s*1.454,1.771,4.543,.093,.154,gold,10,1,.018);
    for(const y of [1.463,1.872]){
      ribbon([s*1.45,y,4.562],[s*1.45,y+.594,3.406],.083,red);
      ribbon([s*1.429,y+.078,4.562],[s*1.429,y+.672,3.406],.024,gold);
    }
  }
  B(0,4.113,3.969,4.101,.207,.439,0x662235,gold);
  B(0,4.261,4.081,4.319,.128,.356,0x962823,0xaba057);
  B(0,4.025,4.199,3.948,.041,.026,0xbd8b3e);
  // Karahafu: a curved, folded gable. The front fascia is layered lacquer,
  // patinated copper and a narrow gilt rim, continuing back into the roof.
  const curve=(u,v)=>{
    const r=abs(u),h=4.672+1.285*pow(Math.max(0,cos(r*1.907)),3.19)+.237*pow(r,8);
    return [u*(2.198-.275*v),h+(.349+.545*r)*v,4.523-2.18*v];
  };
  for(let j=0;j<52;j++){
    const u=j/26-1,v=u+1/26,a=curve(u,0),b=curve(v,0);
    const behind=(p,z)=>[p[0],p[1],p[2]-z];
    F([a[0],4.262,4.148],[b[0],4.262,4.148],behind(b,.375),behind(a,.375),0x511829,j%3===1?.81:1);
    if(j%2===0){
      B(a[0],(4.237+a[1])/2,4.183,.046,a[1]-4.237,.072,0x9c452a);
    }
    const color=0x263552;
    for(let k=0;k<5;k++){
      const q=k/5,w=q+.2;
      F(curve(u,q),curve(v,q),curve(v,w),curve(u,w),color,.81+random()*.49);
      ribbon(curve(u,q),curve(u,w),.051,0x475b79);
      F(rise(curve(u,q),.052),rise(curve(u+.013,q),.052),rise(curve(u+.013,w),.052),rise(curve(u,w),.052),0x8295ae);
    }
    ribbon(a,b,-.189,0x202333);
    ribbon(rise(a,-.192),rise(b,-.192),-.107,0x692038);
    ribbon(rise(a,-.208),rise(b,-.208),-.033,0xf7bd62);
    ribbon(rise(a,-.019),rise(b,-.019),.029,0xb9b4af);
    ribbon(rise(a,-.298),rise(b,-.298),-.038,0xc07d39);
    F(rise(a,-.334),rise(b,-.334),rise(behind(b,.395),-.334),rise(behind(a,.395),-.334),0x2f182c);
    if(j%2===0)B(a[0],a[1]-.095,a[2]+.021,.058,.057,.035,gold);
  }
  B(0,5.677,4.518,.193,.375,.057,0x7b4c32);
  B(0,6.039,4.475,.183,.151,.197,0x585b70,gold);
  cyl(0,6.198,4.481,.112,.179,gold,12,1,.006);
  // Brush-painted tablet, floral crests, and gilt leaf scrolls. The scrolls
  // and tablet share a single alpha-tested surface just behind the gable lip.
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d');
  c.translate(512,0);
  const gilt=c.createLinearGradient(0,80,0,451);
  gilt.addColorStop(0,'#eab567');gilt.addColorStop(.42,'#b87232');gilt.addColorStop(.64,'#ffd47c');gilt.addColorStop(1,'#8f5237');
  c.lineWidth=8;c.lineCap='round';c.strokeStyle=gilt;c.fillStyle=gilt;
  for(const f of [-1,1]){
    c.save();c.scale(f,1);
    c.stroke(new Path2D('M60 179 C155 143 151 250 224 248 C285 247 258 292 227 277 M87 219 C120 179 148 222 139 246 Q129 276 103 244 M81 298 Q165 326 217 302 T383 326'));
    c.lineWidth=4;c.stroke(new Path2D('M104 165 Q131 147 159 200 T232 242 M310 309 Q368 336 462 331'));
    for(let j=0;j<5;j++){
      const x=106+j*46,y=276+sin(j)*13;
      c.beginPath();c.ellipse(x,y,16,6,-.364,0,PI*2);c.fill();
    }
    c.restore();
  }
  c.fillStyle='#100f23';c.fillRect(-83,74,166,337);c.strokeStyle=gilt;c.strokeRect(-83,74,166,337);
  c.lineWidth=3;c.strokeRect(-70,90,140,302);c.fillStyle='#f4bf67';
  c.textAlign='center';c.textBaseline='middle';
  c.font='bold 92px "Yu Mincho","MS Mincho","SimSun",serif';
  [...'弁天堂'].forEach((letter,j)=>c.fillText(letter,0,148+j*94,115));
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const tablet=new T.Mesh(new T.PlaneGeometry(3.87,1.935),new T.MeshBasicMaterial({map,alphaTest:.33}));
  tablet.position.set(px,4.728,pz+4.385);world.add(tablet);
  H(0,2.82,2.49,3.4,1.83,.26,amber);
  const passage=x=>[x,1.06+.165*sin((x-4)*PI/8),1.812-.64*sin((x-4)*PI/7)];
  for(let j=0;j<24;j++){
    const [x,y,z]=passage(4.419+j*.348);
    B(x,y,z,.358,.133,1.611,0x562735,0xa35035);
    for(const f of [-1,1]){
      B(x,y+.621,z+.759*f,.359,.071,.099,red,gold);
      B(x,y+.348,z+.759*f,.358,.047,.071,red);
      B(x,y+.332,z+.759*f,.068,.697,.07,red);
      if(j%4===0){B(x,y/2,z+.708*f,.148,y,.149,ink);B(x,y+.721,z+.759*f,.099,.123,.108,gold)}
    }
    if(j%7===4)lamp(x,y+1.239,z-.698,.71,true);
  }
}
