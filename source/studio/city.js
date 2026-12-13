import {outerCity,rainDistance} from './outer-city'
import * as THREE from 'three';
import {shafts,enamel} from './cinema';

// A two-byte surface tag keeps the rails, roofs, shopfronts and lamps in
// their original block draw. The first byte is how much rain a surface
// retains. The second selects an emission or polished-steel response.
const surface={plain:0,window:1,sign:2,fixture:3,head:4,tail:5,rail:6,car:7};
function wetCityMaterial(texture,activity,vehicle=false){
  const mat=enamel(texture,'facade'),base=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.side=THREE.FrontSide;
  mat.onBeforeCompile=(shader,renderer)=>{
    base.call(mat,shader,renderer);
    shader.uniforms.cityRain=activity;
    shader.vertexShader='attribute vec2 waterTag; varying vec2 coating; varying vec3 localPlate;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        coating=waterTag;localPlate=position;`);
    shader.fragmentShader='varying vec2 coating; varying vec3 localPlate; uniform float cityRain;\n'+
      shader.fragmentShader.replace('#include <lights_physical_fragment>',`
        #include <lights_physical_fragment>
        float rainType=floor(coating.y+.5);
        float rainFilm=coating.x*(1./255.);
        float varnish=rainFilm*(.88+.12*cityRain);
        float polish=0.;
        if(rainFilm>.02){
          // The swirls live on the roof or on the moving car itself.
          vec2 roofUV=localPlate.xz+localPlate.yy*vec2(.69,.183);
          float streak=sin(dot(roofUV,vec2(2.33,4.11))+
                       1.94*sin(dot(roofUV,vec2(1.41,-.64))));
          float puddle=.5+.5*streak;
          float wetRoughness=.173+.112*puddle;
          if(rainType==6.){
            material.specularColor=vec3(.48,.505,.55);
            material.diffuseColor*=.48;
            wetRoughness=.159+.048*puddle;
            polish=1.;
          }
          material.roughness=mix(material.roughness,wetRoughness,clamp(rainFilm*1.38,0.,1.));
          #ifdef USE_CLEARCOAT
            material.clearcoat=mix(material.clearcoat,.96,varnish);
            material.clearcoatRoughness=mix(material.clearcoatRoughness,.153+.054*puddle,rainFilm);
            clearcoatNormal=normalize(clearcoatNormal+mat3(viewMatrix)*vec3(.012*streak,0.,.017*(puddle-.5))*rainFilm);
          #endif
        }
        float cityPeak=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
        float luminous=0.;
        if(rainType==1.) luminous=.715*smoothstep(.091,.479,cityPeak);
        else if(rainType==2.) luminous=.326*smoothstep(.086,.578,cityPeak);
        else if(rainType==3.) luminous=1.36;
        else if(rainType==4.) luminous=3.42;
        else if(rainType==5.) luminous=2.93;
        vec3 cityLight=diffuseColor.rgb*(luminous*(.94+.096*cityRain));
      `).replace('#include <opaque_fragment>',`
        // The painted base is already lit. Add only the local light sources
        // and a bounded reflection so glancing angles retain the blue detail.
        vec3 wetReflection=totalSpecular*(.18+.44*polish);
        #ifdef USE_CLEARCOAT
          wetReflection+=(clearcoatSpecularDirect+clearcoatSpecularIndirect)*material.clearcoat*.72;
        #endif
        outgoingLight*=1.-.063*varnish;
        float roofRelief=rainType==0.?clamp(.29+cityPeak*4.75,.31,1.):1.;
        outgoingLight+=roofRelief*varnish*wetReflection/(1.+wetReflection*(4.56-3.72*polish));
        outgoingLight+=cityLight;
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey=()=>key+'-rain-surface-4';
  return rainDistance(mat,vehicle);
}

// Six short blocks can be repositioned independently along the viaduct.
// One atlas keeps every solid surface in a block in a single draw.
function paintCity(random) {
  const canvas = document.createElement('canvas');
  canvas.width = 4096; canvas.height = 2048;
  const c = canvas.getContext('2d'), tiles = {};
  const pick = a => a[Math.floor(random()*a.length)];
  const rect = (x,y,w,h,t) => { c.fillStyle=t; c.fillRect(x,y,w,h); };
  const grad = (x,y,x2,y2,...colors) => {
    const g = c.createLinearGradient(x,y,x2,y2);
    colors.forEach((col,i) => g.addColorStop(i/(colors.length-1),col)); return g;
  };
  const glowWash=(x,y,w,h,col)=>{
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col+'6f');g.addColorStop(.33,col+'33');g.addColorStop(1,col+'00');
    rect(-1,-1,2,2,g);c.restore();
  };
  const tile = (key,x,y,w,h,f) => {
    c.save(); c.translate(x,y); c.beginPath(); c.rect(0,0,w,h); c.clip();
    f(w,h); c.restore();
    const p = key === 'flat' ? 96 : 6;
    tiles[key]=[(x+p)/4096,1-(y+h-p)/2048,(x+w-p)/4096,1-(y+p)/2048];
  };
  const wallColors = ['#373756','#222943','#2c3655','#202943','#30355b','#3b3e5b','#222f51'];
  const lit = [
    ['#fff5d2','#ffb36c','#9e5365'], ['#dbf8ff','#99dcf8','#4875b5'],
    ['#ffdbbe','#f38f79','#784069'], ['#fffbd6','#fcb887','#78516c'],
    ['#defaff','#9cd5e0','#515385'], ['#fff6c5','#ffcd90','#c5785c']
  ];
  const glass = [['#3d517e','#1d2a4e','#152043'],['#28284a','#191d39','#15162d'],['#444771','#272846','#172246']];
  for(let n=0;n<16;n++) tile('wall'+n,n%4*512,Math.floor(n/4)*512,512,512,()=>{
    const wall = pick(wallColors), office=n>=9, cw=office?42:64, ch=64, pane=office?38:pick([46,44,38,50]);
    const scheme = pick(lit);
    rect(0,0,512,512,grad(0,0,190,512,wall,'#151c3b',wall));
    for(let k=0;k<2600;k++){
      const x=random()*512,y=random()*512;
      rect(x,y,random()*2+1,random()*4+.5,k%2?'#8793b024':'#0d123329');
    }
    if(!office&&n%3!==2)for(let j=0;j<80;j++){
      rect(0,j*7,512,1,'#16182e77');
      for(let k=0;k<24;k++)rect((k+.5*(j%2))*22,j*7,1,7,'#151c3b80');
    }
    for(let j=0;j<8;j++){
      const y=j*64;
      rect(0,y,512,4,'#0c1229');
      rect(0,y+4,512,1,'#697099');
      rect(0,y+6,512,10,grad(0,y+6,0,y+16,'#10122288','#13182900'));
      const day = random() > .35;
      for(let i=0;i<(office?12:8);i++) {
        const x=4+cw*i+(cw-pane)*.5, h=office?44:36, Y=y+(office?11:16);
        const on = random() < (office?(day?.43:.075):.32);
        const cs = on ? (office?scheme:pick(lit)) : pick(glass);
        rect(x-2,Y-3,pane+4,h+6,'#101731');
        rect(x,Y,pane,h,grad(0,Y,0,Y+h,...cs));
        rect(x,Y,3,h,'#0f142d88');
        if(on) {
          if(office || random()<.45) rect(x+4,Y+4,pane-9,2,'#fffdec');
          const blinds=random();
          if(blinds<.25) {
            for(let k=0;k<h*(.45+random()*.55);k+=4) rect(x,Y+k,pane,1.8,'#21224066');
          } else if(!office){
            const w=3+random()*13;
            rect(x,Y,w,h,grad(x,Y,x+w,Y,'#1a1a49b0','#ffffff40','#28214a8f'));
            rect(x+pane-7,Y,7,h,'#280e3966');
          }
          for(let k=0;k<3;k++){
            const obj=random()*12;
            rect(x+random()*(pane-9),Y+h-obj,9,obj,'#2a234a88');
          }
          if(!office && random()<.38){
            const px=x+pane*.28,py=Y+h-6;
            rect(px-3,py,6,5,'#292244');
            for(let k=0;k<7;k++){
              const dx=random()*11-6,dy=random()*10;
              c.fillStyle='#312548c0';c.beginPath();c.ellipse(px+dx,py-dy,1.1,3,dx*.25,0,Math.PI*2);c.fill();
            }
          }
          glowWash(x+pane*.5,Y+3,pane,26,cs[1]);
          rect(x-5,Y-9,pane+10,6,grad(0,Y-9,0,Y-3,cs[1]+'00',cs[1]+'60'));
        }else if(!office&&random()<.26){
          rect(x+4,Y+h-11,19,12,'#3a4762');rect(x+5,Y+h-10,17,10,'#19263b');
          for(let k=0;k<8;k++)rect(x+5+k*2,Y+h-10,1,9,'#394364');
        }else if(office){
          rect(x,Y,pane,9,'#838fc429');
          rect(x+2,Y+2,pane*.6,1,'#9badd450');
        }
        rect(x+Math.floor(pane*.5),Y,2,h,'#141a38');
        rect(x-3,Y+h+2,pane+6,2,'#5c6689');
        if(n%3===0){
          rect(x-6,Y+h-11,cw,3,'#111732');
          for(let k=0;k<cw;k+=7)rect(x-6+k,Y+h-9,1,10,'#111732');
        }
      }
      if(!office&&n%2===0){
        rect(251,y,6,64,'#11142a');rect(252,y,2,64,'#515473');
        rect(247,y+30,13,5,'#232e4d');
      }
    }
    for(let j=0;j<55;j++)rect(random()*512,0,random()*7,512,'#11183919');
    glowWash(9,458,124,302,['#cf4968','#5738a4','#2085ed'][n%3]);
    glowWash(501,510,214,100,n%3===0?'#a67a6c':'#4f5288');
    rect(0,0,512,512,grad(0,0,512,0,'#111528aa','#15152c00','#14162d00','#11152880'));
  });
  const vertical = ['カラオケ','珈琲館','写真室','井の頭通り','青葉書店','中華そば','楽器店','星月堂','薬局','ホテル雨音','月光座','カメラ','喫茶室','居酒屋','吉祥寺','古本市'];
  const horizontal = ['吉祥寺 名画座','珈琲と音楽','マルイ商店','井の頭公園  →','夜明け書房','月の食堂','STUDIO  06','星空レコード','くすり  さくら','吉祥寺ホテル','東京光学','雨の花屋','喫茶  つばめ','深夜営業','中央通り','本と珈琲'];
  const ink = [
    ['#ad204e','#ff5276','#fff5cd'],['#1459a7','#309bea','#e1ffff'],['#f7c694','#fff4be','#ae283b'],
    ['#124e75','#32c9cb','#f2fffc'],['#211c54','#453175','#ff9ebc'],['#b33438','#ff753d','#fff7dc'],
    ['#18255c','#184999','#60f3ff'],['#2b357b','#69398e','#ffe0a1']
  ];
  const typeface = (size,j=0)=> (j%4===0?'bold '+size+'px "Yu Mincho","SimSun",serif':'800 '+size+'px "Yu Gothic","Microsoft YaHei",sans-serif');
  function lightbox(n,w,h,verticalText) {
    const [edge,core,fg] = ink[n%8];
    rect(0,0,w,h,grad(0,0,verticalText?w:0,verticalText?0:h,edge,core,core,edge));
    c.strokeStyle=fg;c.lineWidth=2;c.strokeRect(11,11,w-22,h-22);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;
    c.shadowColor=fg;c.shadowBlur=6;
    if(verticalText) {
      const chars=vertical[n];
      c.font=typeface(86,n);
      Array.from(chars).forEach((s,k)=>c.fillText(s,w/2,110+(k+.5)*(h-198)/chars.length,90));
      c.lineWidth=4;c.beginPath();c.arc(w/2,63,27,0,Math.PI*2);c.stroke();
      c.font=typeface(36);c.fillText(['光','月','音','花'][n%4],w/2,65);
      c.font='bold 27px Arial';c.fillText((n%5+1)+' F',w/2,h-50);
    } else {
      c.font=typeface(76,n+1); c.fillText(horizontal[n],w/2,h*.525,w-45);
    }
    c.shadowBlur=0;
    for(let j=0;j<h;j+=4)rect(0,j,w,.7,'#00002222');
    for(let j=0;j<45;j++){
      const x=random()*w,y=random()*h;
      rect(x,y,.8,random()*h*.33,'#20173316');
    }
    for(const x of [17,w-17])for(const y of [17,h-17])rect(x-1,y-1,3,3,'#2c234855');
  }
  for(let n=0;n<16;n++){
    tile('kanji'+n,2048+n*128,0,128,768,(w,h)=>lightbox(n,w,h,true));
    tile('name'+n,2048+n%4*512,768+Math.floor(n/4)*128,512,128,(w,h)=>lightbox(n,w,h,false));
  }
  for(let n=0;n<8;n++)tile('shop'+n,2048+n%4*512,1280+Math.floor(n/4)*256,512,256,(w,h)=>{
    const [edge,core] = ink[n];
    rect(0,0,w,h,'#142043');
    const light = n%3 ? lit[0] : lit[1];
    rect(10,22,492,220,grad(0,22,0,240,...light));
    for(let k=0;k<8;k++){
      rect(20+k*61,36,55,5,'#fffaf1');
      if(k%4===3)continue;
      for(let j=0;j<4;j++){
        const base=130+j*26;
        rect(21+k*61,base,58,5,'#413251');
        for(let p=0;p<7;p++){
          const size=random()*12+6;
          rect(21+k*61+p*8,base-size,7,size,pick(['#413655','#784569','#ff9171','#f8c98d','#37557c']));
        }
      }
    }
    rect(0,18,512,22,edge); rect(0,39,512,9,core);
    for(let i=0;i<6;i++)rect(10+i*98,0,7,256,'#152241');
    rect(10,75,492,5,'#282844');
    rect(10,215,492,5,core); rect(10,220,492,22,edge);
    if(n===0||n===4)for(let p=0;p<4;p++){
      rect(28+p*98,65,58,57,'#ffecbd');rect(28+p*98,69,58,9,'#e84c52');
      c.fillStyle='#bc2f4f'; c.font=typeface(32,1); c.textAlign='center'; c.fillText(['本','日','特','売'][p],57+p*98,112);
    }
    if(n===3||n===6||n===7){
      rect(0,0,w,h,'#162043');rect(8,13,w-16,h-20,grad(0,0,0,h,'#3f2544','#de8d55','#f5b85e','#813739'));
      for(let p=0;p<6;p++){
        const x=p*83+42;
        glowWash(x,67,62,77,'#ffbf71');
        c.fillStyle='#fff0bb';c.beginPath();c.arc(x,54,17,0,2*Math.PI);c.fill();
        rect(x-1,0,3,41,'#442436');
        rect(x-19,37,37,8,'#573143');
        rect(x-7,150,22,16,'#4c253c');rect(x+5,147,5,21,'#4c253c');
        rect(x+20,122,6,45,'#7b3d39');rect(x+12,134,22,33,'#7b3d39');
      }
      rect(0,158,w,8,'#6c3d39');rect(0,166,w,90,'#38243a');
      for(let p=0;p<25;p++)rect(10+20*p,170,4,75,'#21182e');
      for(let p=0;p<8;p++){
        rect(p*64+1,2,61,83,'#18274b');
        c.font=typeface(41);c.fillStyle='#f6e6c0';c.textAlign='center';
        c.fillText(['','酒','の','肴','と','珈','琲',''][p],p*64+32,63);
      }
    }
    for(let p=0;p<5;p++){
      const x=6+p*124;
      rect(x,8,7,240,'#141d34');rect(x+6,8,2,240,'#b8bfbd73');
    }
    rect(0,74,w,171,grad(0,74,0,245,'#28255788','#e5d3ff15','#140f3050'));
    glowWash(w*.5,124,260,108,'#fff0c8');
  });
  tile('gravel',2048,1792,512,256,(w,h)=>{
    rect(0,0,w,h,'#18213a');
    const rocks=['#343956','#131830','#223050','#2d324e','#454763','#191b36','#13162c'];
    for(let i=0;i<12500;i++){
      const x=w*random(),y=h*random(),d=1+random()*7;
      c.fillStyle=pick(rocks);c.beginPath();c.moveTo(x,y);
      c.lineTo(x+d*.65,y-d*.31);c.lineTo(x+d,y+d*.18);c.lineTo(x+d*random(),y+d*.53);c.fill();
      rect(x,y,d*.64,.7,random()<.94?'#7985a368':'#afb2c6aa');
    }
    for(let i=0;i<85;i++)glowWash(random()*w,random()*h,13+48*random(),8+19*random(),pick(['#0e1020','#3b3751','#252b41']));
  });
  tile('hazard',2560,1792,256,256,(w,h)=>{
    rect(0,0,w,h,'#111629');
    c.rotate(-Math.PI*.25);
    for(let i=-5;i<=5;i++)rect(i*64,0,30,420,'#e7a454');
  });
  tile('flat',2816,1792,256,256,(w,h)=>rect(0,0,w,h,'#ffffff'));
  tile('cement',3072,1792,512,256,(w,h)=>{
    rect(0,0,w,h,grad(0,0,0,h,'#15162c','#374465','#1f2a4d'));
    for(let k=0;k<3500;k++)rect(random()*w,random()*h,random()*3,random()*2,k%2?'#090e263a':'#ad9db225');
    for(let k=0;k<50;k++)rect(random()*w,0,random()*7,random()*h,'#10183024');
    for(let k=0;k<4;k++){
      rect(6+125*k,0,3,h,'#141932');rect(9+125*k,0,1,h,'#596083');
      for(const y of [27,124,222])for(const f of [-1,1])rect(6+125*k+f*11,y,4,4,'#161c36');
    }
    for(const y of [6,126,245])rect(0,y,w,1.4,'#171e38');
    glowWash(112,248,138,162,'#613948');
  });
  tile('shutter',3584,1792,256,256,(w,h)=>{
    rect(0,0,w,h,grad(0,0,0,h,'#172041','#424977','#263759'));
    for(let j=0;j<h;j+=8){
      rect(0,j,w,1,'#535685');rect(0,j+7,w,2,'#161e40');
    }
    glowWash(28,13,172,244,'#9d4650');glowWash(226,45,173,248,'#426dd9');
  });
  tile('siding',3840,1792,256,256,(w,h)=>{
    rect(0,0,w,h,'#263452');
    for(let j=0;j<256;j+=14)rect(j,0,14,256,grad(j,0,j+14,0,'#111931','#35456c','#1f2949'));
    for(let j=0;j<256;j+=32)rect(0,j,256,1.5,'#151d3b');
    for(let k=0;k<400;k++)rect(random()*w,random()*h,2,random()*19,'#afaab61e');
  });
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  return {texture,tiles};
}

export function makeCity(scene) {
  let seed=42614;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(random()*a.length)];
  const {texture,tiles} = paintCity(random);
  const city=new THREE.Group();
  city.name='Kichijoji • Chuo line'; scene.add(city);
  const blocks=[],cars=[], colors=new Map();
  function rgb(s) {
    if (!colors.has(s)) colors.set(s,new THREE.Color(s));
    return colors.get(s);
  }
  const white=0xffffff;
  const activity={value:0};
  const solid=wetCityMaterial(texture,activity);
  const vehicle=wetCityMaterial(texture,activity,true);
  const electric=rainDistance(new THREE.LineBasicMaterial({vertexColors:true}));
  outerCity(city);
  const halo=new THREE.ShaderMaterial({
    uniforms:{time:{value:0},strength:{value:0}},
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 tint;
      attribute float radius;
      attribute float blink;
      varying vec3 vTint; varying vec2 p; varying float surfacePool;
      uniform float time; uniform float strength;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        float f=1.-smoothstep(15.,112.,length(eye.xyz));
        if(blink>0.)f*=.06+.94*smoothstep(.4,.96,sin(time*3.5+blink));
        p=uv;
        surfacePool=max(0.,-radius);
        if(surfacePool>0.){
          float span=surfacePool;
          eye=modelViewMatrix*vec4(position+vec3(p.x*span*.31,0.,-p.y*span),1.);
        }else{
          float size=radius+min(.33,length(eye.xyz)*.004);
          eye.xy+=p*size;
        }
        vTint=tint*f*(.92+strength*.12);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 vTint; varying vec2 p; varying float surfacePool;
      void main(){
        float q=dot(p,p);
        float val=(.21*exp(-4.*q)+.37*exp(-25.*q)+1.3*exp(-240.*q));
        val+=.24*exp(-p.y*p.y*270.-p.x*p.x*5.);
        if(surfacePool>0.){
          float spread=exp(-p.x*p.x*5.3-p.y*p.y*4.2);
          val=spread*(surfacePool>2.?.119:.137);
        }
        gl_FragColor=vec4(vTint*val,1.);
        #include <colorspace_fragment>
      }`
  });
  function build(add,car=false) {
    const points=[],uv=[],tints=[],inds=[],line=[],lineColors=[],glowPoints=[],glowUV=[],glowTint=[],radii=[],blinks=[],glowIndex=[];
    const wetTags=[];
    let zone=car?'car':'fixed';
    const setZone=name=>{zone=name};
    const pos=(arr,x,y,z)=>arr.push(x,y,z);
    function setColor(arr,c,v){
      const t=rgb(c);arr.push(t.r*v,t.g*v,t.b*v);
    }
    function quad(a,b,c,d,tone,key='flat',lower=1,upper=1,u=1,v=1) {
      const i=points.length/3;
      points.push(...a,...b,...c,...d);
      const [l,bottom,right,top]=tiles[key],r=l+(right-l)*u,t=bottom+(top-bottom)*v;
      uv.push(l,bottom,r,bottom,r,t,l,t);
      setColor(tints,tone,lower);setColor(tints,tone,lower);
      setColor(tints,tone,upper);setColor(tints,tone,upper);
      const upward=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])>.00001;
      let wet=0,tag=surface.plain;
      if(zone==='buildings'){
        wet=upward?238:74;
        if(key.startsWith('wall')){tag=surface.window;wet=93}
        else if(key.startsWith('name')||key.startsWith('kanji')||key.startsWith('shop')){
          tag=surface.sign;wet=72;
        }else if(tone===0xff373b||tone===0xf8ce8d||tone===0x76b2cf)tag=surface.fixture;
      }else if(zone==='street'){
        wet=upward?149:55;
        if(tone===0xff452d||tone===0xfffae2)tag=surface.fixture;
      }else if(zone==='car'){
        wet=upward?244:157;tag=surface.car;
        if(tone===0xc7f2ff)tag=surface.head;
        else if(tone===0xff2538)tag=surface.tail;
        else if(tone===0xff9349||tone===0xffefa1)tag=surface.fixture;
      }else if(zone==='rail'&&upward){
        tag=surface.rail;wet=251;
      }
      wetTags.push(wet,tag,wet,tag,wet,tag,wet,tag);
      inds.push(i,i+1,i+2,i,i+2,i+3);
    }
    // s chooses the street side; the image reads from the centre of the track.
    function side(s,x,y,z,w,h,...a) {
      const l=z-w*s/2,r=z+w*s/2,b=y-h/2,t=y+h/2;
      quad([x,b,l],[x,b,r],[x,t,r],[x,t,l],...a);
    }
    function facade(s,x,y,z,w,h,...a) {
      const l=x-w*s/2,r=x+w*s/2,b=y-h/2,t=y+h/2;
      quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],...a);
    }
    function floor(x,y,z,w,d,...a) {
      const l=x-w/2,r=x+w/2,b=z+d/2,t=z-d/2;
      quad([l,y,b],[r,y,b],[r,y,t],[l,y,t],...a);
    }
    function box(x,y,z,w,h,d,t,top=t) {
      side(1,x-w/2,y,z,d,h,t,'flat',.68,1.08);
      side(-1,x+w/2,y,z,d,h,t,'flat',.72,1.02);
      facade(1,x,y,z+d/2,w,h,t,'flat',.56,.8);
      facade(-1,x,y,z-d/2,w,h,t,'flat',.46,.67);
      floor(x,y+h/2,z,w,d,top,'flat',1.2,1.28);
      floor(x,y-h/2,z,-w,d,t,'flat',.33,.33);
    }
    function cable(a,b,color=0x131731,sag=0) {
      const n=sag?8:1;
      let prev=a;
      for(let k=1;k<=n;k++) {
        const m=k/n;
        const next=[a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m-sag*4*m*(1-m),a[2]+(b[2]-a[2])*m];
        line.push(...prev,...next);setColor(lineColors,color,1);setColor(lineColors,color,1);
        prev=next;
      }
    }
    function glow(x,y,z,c,r,b=0) {
      const i=radii.length;
      for(let k=0;k<4;k++){
        pos(glowPoints,x,y,z);setColor(glowTint,c,1);radii.push(r);blinks.push(b);
      }
      glowUV.push(-1,-1,1,-1,1,1,-1,1);glowIndex.push(i,i+1,i+2,i,i+2,i+3);
    }
    add({side,facade,floor,box,cable,glow,quad,setZone});
    const group=new THREE.Group();
    const geo=(p,attrs,index)=>{
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      for(const [key,values,size] of attrs)g.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
      if(index)g.setIndex(index);
      return g;
    };
    const hull=geo(points,[['uv',uv,2],['color',tints,3]],inds);
    hull.setAttribute('waterTag',new THREE.Uint8BufferAttribute(wetTags,2));
    group.add(new THREE.Mesh(hull,car?vehicle:solid));
    if(line.length)group.add(new THREE.LineSegments(geo(line,[['color',lineColors,3]]),electric));
    if(radii.length)group.add(new THREE.Mesh(geo(glowPoints,[['tint',glowTint,3],['uv',glowUV,2],['radius',radii,1],['blink',blinks,1]],glowIndex),halo));
    city.add(group); return group;
  }

  function building(a,s,x,z,w,d,h,row,sign){
    const {box,side,facade,floor,cable,glow,quad}=a;
    const X=s*x, cx=X+s*d/2, y=-8+h/2, roof=h-8;
    const modern=h>18||random()>.72;
    const map='wall'+(modern?9+Math.floor(random()*7):Math.floor(random()*9));
    const finish=pick([0x29395b,0x343655,0x2b3558,0x273655,0x313860]);
    const back=X+s*d;
    const light=pick([0xe3eaff,0xfff5f7,0xe7fdff,0xffffff]);
    const top=modern?1.04:.88;
    const texH=Math.min(1,Math.max(1,Math.round(h/3.15))/8);
    side(s,X,y,z,w,h,light,map,.64,top,Math.min(1,w/14),texH);
    side(-s,back,y,z,w,h,light,map,.4,.82,1,texH);
    for(const end of [-1,1]) {
      facade(end,cx,y,z+end*w/2,d,h,light,map,.31,.68,Math.min(1,d/14),texH);
      if(!row)box(X+s*.06,y,z+end*(w*.5-.08),.21,h,.19,finish);
    }
    box(cx,roof+.06,z,d+.13,.29,w+.14,finish,0x4b5584);
    const low=h<8&&row===0, awning=sign%3===0;
    // Rain caps catch the skyline in thin broken bands. Keep the random
    // stream for the street unchanged: use the sign number for roof variants.
    if(!row&&!(low&&sign%2===1)){
      for(const f of [-1,1]){
        const rim=z+f*(w*.5-.052);
        box(cx,roof+.302,rim,d,.204,.116,0x222e47,0x626e93);
        box(cx+f*(d*.5-.048),roof+.312,z,.11,.221,w-.21,0x303b5a,0x687598);
        box(X-s*.09,roof-.083,rim-f*.29,.094,.55,.131,0x1d2845);
        box(X-s*.115,roof-h*.52,rim-f*.29,.079,h*.95,.089,0x434c64);
      }
      if(low){
        const offset=(sign%5-2)*.069*w,skin=0x333e5c,cap=0x74829c;
        const tx=cx-s*d*.22;
        for(let m=0;m<2+sign%3;m++){
          const tz=z+offset+(m-1)*1.25;
          box(tx,roof+.265,tz,1.17,.115,1.11,0x151b38);
          box(tx,roof+.656,tz,.99,.69,1.015,skin,cap);
          side(s,tx-.499*s,roof+.66,tz,.87,.48,0x172440,'shutter');
          box(tx,roof+1.022,tz,1.04,.05,1.06,0x485575,cap);
          box(tx+.89*s,roof+.381,tz,.79,.11,.127,0x354566,0x718098);
        }
        box(tx+1.29*s,roof+.343,z,.146,.152,w*.81,skin,0x8286ab);
        const hz=z+(sign%4===0?-1:1)*w*.25;
        box(cx+s*d*.232,roof+.871,hz,1.81,1.38,2.34,0x232f49,0x5e7090);
        box(cx+s*d*.232,roof+1.56,hz,1.94,.118,2.47,skin,cap);
        side(s,cx+s*(d*.232-.914),roof+.97,hz,1.84,.43,0x1c2742,'shutter');
      }
    }
    if(low&&sign%2===1){
      const x0=cx-d*.55,x1=cx+d*.55,z0=z-w*.51,z1=z+w*.51,y0=roof+.14;
      const yt=y0+1.35;
      quad([x0,y0,z1],[x1,y0,z1],[cx,yt,z1],[cx,yt,z1],0x40486a);
      quad([x1,y0,z0],[x0,y0,z0],[cx,yt,z0],[cx,yt,z0],0x323955);
      quad([x0,y0,z0],[x0,y0,z1],[cx,yt,z1],[cx,yt,z0],0xbec7e7,'siding');
      quad([x1,y0,z1],[x1,y0,z0],[cx,yt,z0],[cx,yt,z1],0x8788a6,'siding');
      box(cx,yt,z,.18,.16,w*1.04,0x333851,0x667695);
    }
    if(row!==2&&!low){
      const h2=roof+.69;
      for(const f of [-1,1]){
        const end=z+w*.485*f;
        cable([X,h2,end],[back,h2,end],0x252d4e);
        for(let j=0;j<=4;j++)cable([X+s*d*j*.25,h2,end],[X+s*d*j*.25,roof,end]);
      }
      cable([X,h2,z-w*.485],[X,h2,z+w*.485]);
      for(let j=0;j<8;j++)cable([X,h2,z+w*(j/8-.5)],[X,roof,z+w*(j/8-.5)]);
    }
    // Rooftop access rooms, aerials and aircraft warning lights.
    const base=z+w*(random()-.5)*.5, tw=d*(.24+.22*random());
    if(!low){
      box(cx,roof+1,base,tw,2,w*.31,0x252f52,0x485277);
      box(cx,roof+2.04,base,tw+.25,.13,w*.31+.3,0x34415e,0x576080);
      side(s,cx-tw*s*.51,roof+.91,base,.92,1.6,0x777e9c,'shutter');
      if(!row){
        box(cx-tw*s*.52,roof+1.81,base,.17,.08,.64,sign%2===1?0xf8ce8d:0x76b2cf);
        for(let j=0;j<4;j++)box(cx+s*(tw*.5+.12),roof+.83,base+(j-1.5)*.21,.13,1.52,.094,0x303c53);
      }
    }
    if(h>15||random()>.52){
      const ht=1.4+random()*3;
      box(cx,roof+2+ht/2,base,.1,ht,.1,0x1e2649);
      for(let k=0;k<3;k++) {
        cable([cx-.82,roof+2+ht-k*.28,base],[cx+.82,roof+2+ht-k*.28,base]);
      }
      if(row||h>14)glow(cx,roof+2.1+ht,base,0xff2548,.64,1+random()*2);
    }
    if(h>21) {
      for(const f of [-1,1]){
        glow(X,roof+.23,z+f*w/2,0xff1833,.68,3.9);
        box(X,roof+.28,z+f*w/2,.12,.11,.12,0xff373b);
      }
    }
    if(row===2)return;
    if(row===1&&random()<.64)return;
    // A suspended roof board with fine supporting steelwork.
    if(!low&&(sign%4===1 || random()<.2)){
      const length=Math.min(w*.81,9.6),height=length/4;
      box(X+s*.64,roof+height*.5+.73,z,.25,height+.14,length+.15,0x2b3359);
      side(s,X+s*.505,roof+height*.5+.73,z,length,height,white,'name'+sign);
      for(const f of [-1,1]){
        const pz=z+f*length*.38;
        box(X+.65*s,roof+.38,pz,.12,.76,.12,0x171c33);
        cable([X+s*.63,roof+height+.6,pz],[X+s*2.7,roof+.15,pz]);
      }
    } else if(!row && !low) {
      for(let f=-1;f<=1;f++){
        box(cx-s*d*.29,roof+.44,z+w*.22*f,1.5,.63,1.38,0x364063,0x636c90);
        side(s,cx-s*d*.29-.76*s,roof+.43,z+w*.22*f,.92,.34,0x181e3e);
      }
    }
    if(row)return;
    // A mix of projecting signs and balcony railings, away from the overhead wire.
    if((sign%3!==2||h>13)&&(!low||sign%4===3)) {
      const length=Math.min(h*.84,9),width=length/5.7;
      const py=roof-length/2-.28, pz=z+w*.38, px=X-s*(width/2+.34);
      box(px,py,pz,width+.09,length+.14,.41,0x363450,0x545788);
      for(const f of [-1,1]){
        facade(f,px,py,pz+.209*f,width,length,white,'kanji'+sign);
        box(X-s*.21,py+f*length*.36,pz,.53,.11,.18,0x252945);
      }
      side(s,px-s*(width/2+.05),py,pz,.29,length,pick([0xda4668,0xcb686b,0x489bd2]));
      for(const f of [-1,1])box(px,py+f*(length/2+.02),pz,width+.113,.054,.472,0x373451,0x8f6c94);
    }
    if(!modern&&random()>.26){
      for(let j=1;j<h/3.2-1;j++){
        const gy=roof-j*3.17;
        box(X-s*.24,gy,z,.65,.14,w*.91,0x232d4d,0x475f85);
        box(X-s*.54,gy+.28,z,.09,.46,w*.91,0x2e385d);
        cable([X-s*.58,gy+.76,z-w*.455],[X-s*.58,gy+.76,z+w*.455]);
        for(let p=-2;p<=2;p++)cable([X-s*.58,gy,z+w*.215*p],[X-s*.58,gy+.76,z+w*.215*p]);
      }
    } else {
      for(const f of [-1,1])box(X-s*.13,y,z+w*.31*f,.27,h,.35,finish);
    }
    // Downpipes, wall-mounted condensers and shuttered shopfronts.
    const pipe=X-s*.155;
    for(const f of [-1,1]){
      const iz=z+w*f*.453;
      box(pipe,y,iz,.132,h,.135,0x293351);
      for(let j=1;j<h/2;j++)box(pipe,-8+j*2,iz,.177,.06,.19,0x515777);
      if(f>0&&sign%2===0)for(let j=1;j<h/3.6;j++){
        box(X-.305*s,roof-j*3.21+.67,iz-f*.66,.47,.71,1.06,0x444e6a);
        side(s,X-.555*s,roof-j*3.21+.67,iz-f*.66,.79,.528,0x393f52,'shutter');
        cable([pipe,roof-j*3.21+.75,iz],[pipe-s*.21,roof-j*3.21+.72,iz-.43]);
      }
    }
    const shopW=Math.min(w-.45,10);
    box(X-s*.27,-6.25,z,.59,3.56,w-.06,0x17213c);
    side(s,X-s*.58,-6.64,z,shopW,2.55,0xebe4ed,sign%5===2?'shutter':'shop'+sign%8);
    side(s,X-s*.581,-4.92,z,shopW,.96,sign%5===2?0x747389:0xece9ef,'name'+(sign+3)%16);
    box(X-s*.68,-5.4,z,.51,.13,w,0x384772);
    for(const f of [-1,1])box(X-s*.72,-6.68,z+shopW*.499*f,.27,2.55,.189,0x2b3550);
    if(awning){
      const l=z+shopW*.48,r=z-shopW*.48;
      const x0=X-.63*s,x1=X-1.51*s;
      const tint=[0x662a40,0x264969,0x6e4347,0x1e4953][sign%4];
      const bl=s===1?r:l,br=s===1?l:r;
      quad([x1,-5.66,bl],[x1,-5.66,br],[x0,-5.38,br],[x0,-5.38,bl],tint,'flat',.76,1.3);
      box(x1,-5.79,z,.12,.26,shopW*.97,tint);
      for(let j=-3;j<=3;j++)box(x1-s*.061,-5.82,z+shopW*.133*j,.018,.12,.07,0xe6a87d);
    }
    if(sign%2===1){
      const pz=z+shopW*.39;
      box(X-s*1.34,-7.24,pz,.36,1.13,.81,0x343456,0x625475);
      for(const f of [-1,1])facade(f,X-s*1.34,-7.24,pz+f*.41,.32,1.08,0xd8bbad,'kanji'+[10,1,14,3,4,5,6,7,8,9,11,12,12,13,14,4][(sign+3)%16]);
      side(s,X-s*1.53,-7.24,pz,.79,1.1,0xe2c09a,'name'+sign);
      box(X-s*1.34,-7.835,pz,.51,.14,.96,0x141936);
    }
  }

  function track({quad,box,side,facade,floor,cable,glow,setZone},index) {
    // Prestressed concrete, drainage channels and a galvanized safety rail.
    box(-2.21,-2.11,0,7.81,1.07,40,0x242f4c,0x35416a);
    box(-6.09,-1.71,0,.15,.43,40,0x333859,0x727b99);
    box(1.62,-1.74,0,.14,.39,40,0x273754,0x667793);
    for(let p=-20;p<20;p+=8) {
      floor(-2.21,-1.56,p+4,7.5,8,0xe4e7ff,'gravel');
      box(-5.85,-1.51,p+4,.3,.09,7.98,0x47516b,0x58668a);
      side(1,-6.121,-2.11,p+4,8,1.05,0xc0c7e9,'cement');
      box(-6.137,-2.1,p,.056,1.16,.078,0x141b33);
      for(let j=0;j<5;j++){
        const z=p+.7+j*1.57;
        box(-2.22,-2.728,z,7.74,.167,.179,0x191e36);
      }
    }
    for(const x of [-5.81,-3.92,-2.27,-.79,1.09]){
      box(x,-2.79,0,.21,.284,40,0x242644);
      box(x,-2.946,0,.32,.057,40,0x2d3147);
    }
    for(const y of [-1.78,-1.97,-2.47])box(-6.19,y,0,.11,.086,40,0x292a42,0x575777);
    for(let p=-19;p<20;p+=4)box(-6.26,-2.12,p,.1,.85,.081,0x25253f,0x565771);
    for(let p=-20;p<20;p+=2) {
      box(-6.096,-1.05,p,.068,.94,.066,0x434465);
      if((p+20)%8===0)box(-6.11,-1.06,p,.08,.18,.077,0xe1b689);
    }
    for(const h of [-1.33,-1.04,-.68])box(-6.095,h,0,.054,.043,40,0x3d4a79,0x7682a6);
    box(-6.096,-1.36,0,.142,.294,40,0x313953,0x7484a2);
    box(-6.096,-.611,0,.078,.047,40,0x53617b,0x9cabb7);
    for(let z=-20;z<20;z+=4){
      side(-1,-6.023,-1.36,z+2,3.971,.264,0x8d97b4,'cement');
      box(-6.095,-1.182,z,.16,.085,.175,0x475371,0x7888a6);
    }
    for(const mid of [-4.1,0]){
      for(let i=0;i<64;i++){
        const z=-19.69+i*.625;
        box(mid,-1.448,z,2.22,.142,.248,0x26334f,[0x38384e,0x373349,0x343449,0x33374f,0x3d394a][i%5]);
        for(const r of [-.534,.534]){
          floor(mid+r,-1.364,z,.395,.23,0x211f32);
          for(const f of [-1,1])floor(mid+r+f*.15,-1.354,z,.074,.118,0x6b575f);
        }
      }
      for(const r of [-.534,.534]){
        box(mid+r,-1.335,0,.212,.087,40,0x332e43,0x665161);
        box(mid+r,-1.211,0,.054,.196,40,0x44364c,0x544366);
        setZone('rail');
        box(mid+r,-1.133,0,.119,.066,40,0x514760,0x657191);
        for(let j=0;j<10;j++)floor(mid+r-.031,-1.098,-18+j*4,.027,4,[0x97aec6,0x958aa6,0x7684a5,0x94a4b4,0x858195][(index+j)%5]);
        setZone('fixed');
      }
    }
    for(let j=0;j<192;j++){
      const x=-2.08+.6*Math.sin(j*71),z=-19.99+((j*299)%4000)/100;
      const size=.02+.075*(.5+.5*Math.sin(98*j));
      quad([x-size,-1.54,z],[x,-1.535,z+size],[x+size,-1.54,z],[x+size*.55,-1.5,z-size],j%3===0?0x3e394d:0x181e39);
    }
    for(const z of [-11,9]) {
      box(-2.21,-5.38,z,1.62,5.29,1.56,0x24294a);
      box(-2.21,-3.02,z,7.45,.87,1.76,0x292d49);
      side(1,-3.025,-5.38,z,1.56,5.29,0xadb3d7,'cement');
      side(-1,-1.395,-5.38,z,1.56,5.29,0xb9bed6,'cement');
      for(const f of [-1,1]){
        facade(f,-2.21,-5.36,z+f*.784,1.61,5.18,0xb5bddc,'cement');
        facade(f,-2.21,-3.03,z+f*.884,7.44,.839,0xaab4cb,'cement');
        box(-2.21,-3.54,z+f*.8,6.78,.12,.16,0x393650);
      }
      box(-2.21,-7.83,z,1.91,.33,1.8,0x2e3452);
      box(-3.141,-5.62,z-.51,.183,4.62,.16,0x302f44);
      for(const y of [-4.62,-5.83,-7.07])box(-3.152,y,z-.51,.207,.08,.191,0x696376);
      for(const s of [-1,1])facade(s,-2.21,-6.89,z+s*.789,1.57,1.42,0x9399b3,'hazard');
      box(-6.21,-3.1,z,.6,.13,.25,0xffdeb0);
      glow(-6.51,-3.1,z,0xffbc68,1.9);
    }
    // Cantilever trusses, ceramic insulators, and sagging messenger wires.
    for(const z of [-15.2,4.8]) {
      const px=-5.887;
      box(px,2.44,z,.209,7.95,.208,0x242c47,0x65739c);
      box(px-.108,2.47,z,.038,7.84,.242,0x414568,0x697494);
      box(px+.106,2.47,z,.032,7.84,.245,0x384064);
      box(px,-1.17,z,.445,.75,.44,0x565574,0x697595);
      for(const y of [1.33,4.04,4.33,4.9,5.36,6.28])box(px,y,z,.3,.104,.29,0x3c4765);
      for(const f of [1,-1])facade(f,px,.34,z+.106*f,.206,.52,0xe7c9b3,'hazard');
      for(const y of [5.22,5.67])box(-2.42,y,z,7.47,.087,.119,0x1a2039,0x454865);
      for(let i=0;i<17;i++) {
        const x=-5.93+i*.42;
        const v=i%2===1;
        cable([x,v?5.25:5.63,z],[x+.42,v?5.63:5.25,z],0x272943);
      }
      cable([px,4.13,z],[-4.41,5.22,z]);
      cable([px,6.35,z],[-2.31,5.67,z]);
      cable([px,6.35,z],[1.30,5.67,z]);
      for(const x of [-4.1,0]){
        box(x,4.99,z,.05,.44,.05,0x25294a);
        for(let j=0;j<4;j++)box(x,5.14-.084*j,z,.2,.047,.15,0x4a5074);
        box(x-.26,4.48,z,.69,.033,.077,0x2d3450);
        cable([x-.56,5.22,z],[x-.56,4.45,z]);
        cable([x,4.8,z],[x,4.8,z+20],0x15182c,.26);
        cable([x,4.456,z],[x,4.456,z+20],0x181c36);
        for(let i=1;i<4;i++){
          const v=i*.25;
          cable([x,4.80-1.04*v*(1-v),z+20*v],[x,4.456,z+20*v],0x333657);
        }
      }
      box(px,6.23,z,1.35,.075,.11,0x2a3456);
      for(const [x,y,d] of [[-6.43,6.37,.64],[-5.41,6.39,.58],[-5.97,4.02,.69],[-6.07,4.1,.57],[-6.22,3.96,.34]]) {
        box(x,y-.088,z,.113,.19,.092,0x323b57);
        cable([x,y,z],[x,y,z+20],0x161a30,d);
      }
    }
    // A hood over each aspect keeps the signals readable from both directions.
    if(index!==3){
      const z=index%2?-4:15, x=-5.759;
      box(x,.32,z,.115,3.7,.13,0x37405a);
      box(x,2.17,z,.484,1.33,.224,0x11152e);
      for(let k=0;k<3;k++){
        const y=1.79+k*.389, lit=index%3===2?2:0;
        for(const f of [-1,1]){
          box(x,y+.148,z+.159*f,.375,.058,.205,0x16182c);
          const color=k===lit?(k===0?0xff343b:0x28ffe8):0x242b43;
          facade(f,x,y,z+.122*f,.197,.204,color);
          if(k===lit)glow(x,y,z+.191*f,color,.965);
        }
      }
    }
  }
  function street({side,box,floor,cable,glow},s,index) {
    box(s*16.82,-7.95,0,2.51,.19,40,0x3d455e,0x354163);
    for(let j=0;j<10;j++){
      const z=-18+j*4;
      floor(s*16.85,-7.851,z,2.49,3.97,0x989bb6,'cement');
      box(s*15.58,-7.896,z,.142,.187,3.95,0x5e5f75);
      if(j%2===1)floor(s*15.19,-7.977,z,.43,.84,0x545368,'siding');
      floor(s*16.47,-7.84,z,.33,3.99,0xb79766,'siding');
    }
    for(const x of [7.44,15.52])floor(s*x,-7.971,0,.102,40,0x717293);
    for(let i=0;i<8;i++)floor(s*11.54,-7.97,-18+i*5,.11,1.84,0x8e88a7);
    for(let i=0;i<10;i++){
      box(s*7.41,-7.47,-20+i*4,.071,1,.071,0x52618a);
      box(s*7.41,-7.048,-20+i*4,.086,.06,.088,0xffcea2);
    }
    for(const y of [-7.26,-7.02])box(s*7.41,y,0,.096,.074,40,0x354163,0x616884);
    // A crosswalk in every second block.
    if(index%2===0){
      for(let k=0;k<11;k++)floor(s*(7.91+k*.714),-7.95,-17,.39,3.7,0x9fa1b6);
      for(const f of [-1,1])floor(s*(11.5+2*f),-7.958,-17+f*2.7,3.8,.249,0x9999ae);
      box(s*15.9,-5,-14.24,.148,6,.15,0x34456b);
      box(s*14,-2.38,-14.24,4,.119,.14,0x48527a);
      box(s*12.5,-2.43,-14.24,1.3,.46,.38,0x20223b);
      for(const f of [-1,1]) {
        glow(s*12.9,-2.43,-14.24+f*.21,0xff3923,.8);
        box(s*12.9,-2.43,-14.24+f*.21,.21,.23,.04,0xff452d);
      }
    }
    for(const z of [-9.5,10.5]) {
      const x=s*15.87;
      box(x,-4.97,z,.123,5.94,.118,0x313854);
      box(x-s*.85,-2.09,z,1.82,.082,.098,0x344972);
      cable([x,-2.81,z],[x-s*1.46,-2.09,z]);
      box(x-s*1.72,-2.13,z,.61,.136,.42,0x6c6276);
      const c=(s===1&&index===2)?0x7edeff:0xffd498;
      box(x-s*1.72,-2.21,z,.57,.066,.402,0xfffae2);
      glow(x-s*1.72,-2.28,z,c,1.36);
    }
    // The three lines nearest the passenger window run on their own poles.
    const pole=s*13.62,z=2.38;
    box(pole,-2.4,z,.181,11.2,.18,0x333955);
    for(const y of [1.88,2.82])box(pole,y,z,1.73,.085,.104,0x283457);
    for(const [off,y,sag] of [[-.68,2.88,1.63],[.28,2.92,1.69],[.73,2.94,1.37],[-.33,1.88,.71],[.65,1.88,1.32],[.61,1.86,1.32]]) {
      cable([pole+off,y,z],[pole+off,y,z+40],0x161a2e,sag);
    }
    box(pole+s*.26,1.27,z,.45,.78,.42,0x404766);
    side(s,pole-s*.092,.11,z,.171,.74,white,'hazard');
  }

  // A single hilltop relay gives the quieter stretch a fixed point of reference.
  function relay({box,cable,glow,quad}){
    const x=66,z=-7.7;
    box(x,-3,z,6.6,10,6.65,0x252946);
    box(x,1.93,z,6.96,.25,7,0x424d62);
    for(let j=0;j<6;j++){
      const r=3.1-j*.43,y=2+j*2.15;
      for(const f of [-1,1])for(const g of [-1,1]){
        const p=x+f*r,q=z+g*r,X=x+f*(r-.43),Z=z+g*(r-.43);
        quad([p,y,q-.14],[p,y,q+.14],[X,y+2.15,Z+.14],[X,y+2.15,Z-.14],j%2===0?0x6f3549:0x9196aa);
        cable([p,y,q],[X,y+2.15,2*z-Z],0x462841);
        cable([p,y,q],[2*x-X,y+2.15,Z],0x363557);
        cable([p,y,q],[p,y,2*z-q],0x2b3246);
      }
      if(j===3||j===5){
        box(x,y,z,2*r+.92,.39,2*r+.92,0x34344b);
        for(const f of [-1,1]){
          box(x-r-.46,y,z+r*f,.15,.15,.18,0xff2230);
          glow(x-r-.63,y,z+r*f,0xff1c29,1.48,1.24);
        }
      }
    }
    for(let j=0;j<4;j++)box(x,15.6+j*1.23,z,.38-j*.062,1.26,.38-j*.062,j%2===0?0xb2aabb:0xa5363a);
    glow(x,20.06,z,0xff1721,1.7,1.24);
  }
  function neighborhood(a,index) {
    track(a,index);
    a.setZone('buildings');
    if(index===0)relay(a);
    for(const s of [-1,1]) {
      // Keep individual neighborhoods stable when a detail is repainted elsewhere.
      seed=(s<0?[1398478662,1719078324,4173271846,2128369300,3232327045,3225513844]:
        [1966616274,1147286038,305417859,2306059049,259273956,3196425786])[index];
      a.setZone('street');
      street(a,s,index);
      a.setZone('buildings');
      for(let row=0;row<3;row++){
        let z=-20, count=row===2?2:3;
        for(let i=0;i<count;i++) {
          const span=i===count-1?20-z:(row===2?17:11)+random()*4;
          let h=row===2?14+random()*22:row===1?9+random()*16:7+random()*8;
          let width=span-(row===2?.85:i===0?3.3:.77);
          let sign=(index*3+i+(s===1?6:0))%16;
          const x=row===2?51+random()*6:row===1?32+random()*4:17.84+random()*.85;
          if(s<0 && index===5 && row===0){
            h=[9,18,14.4][i];sign=[4,11,0][i];
          }
          if(row===2&&i===0&&index%2===1)h+=9;
          if(s<0&&index===0&&i===0)sign=10;
          if(s>0&&index===3&&i===1)sign=12;
          if(s>0&&(index===5||index===0)){
            const profile=index===5?
              [[9.3,5.68,6.6],[12.4,8.3,10],[19.2,12.4]]:
              [[12.2,5.4,6.17],[12.3,7.6,8.9],[11.4,18.6]];
            h=profile[row][i];
            if(!row&&index===5)sign=[1,3,12][i];
          }
          if(s>0&&index===2){
            h=[[7.6,5.6,4.5],[9.5,8.2,12.7],[16.1,10.4]][row][i];
          }
          if(!(i===0&&row===0&&index%3===1))
            building(a,s,x,z+span*.5,width,row===2?13:row===1?10:8+random()*2,h,row,sign);
          z+=span;
        }
      }
      if(s>0){
        // Broken, very distant clusters come into view beyond the low houses.
        for(let k=0;k<5;k++){
          const w=4+random()*3.2, height=9+random()*12+(index===3?15:0);
          const z=-16+8*k, x=72+random()*14;
          a.side(1,x,-8+height/2,z,w,height,0xffefef,'wall'+(k+index)%9,.7,1.3,.58,.81);
          for(const f of [-1,1])a.facade(f,x+2,-8+height/2,z+f*w/2,4,height,0xb9c4db,'wall'+(k+index)%9,.43,.74,.33,.81);
          a.box(x+2,height-7.7,z,3.92,.71,w,0x323855);
          a.box(x+1,height-6.8,z,.28,1.42,.28,0x303858);
          a.glow(x+1,height-5.96,z,0xff3346,.74,k+1);
        }
      }
    }
  }
  // Independent of the 240 m scenery loop. A fixed platform can replace the
  // outer walkway without copying a hole into every sixth bridge span.
  const platform=scene.getObjectByName('Kichijoji platform');
  function eastWalk({box,side},lo,hi){
    const z=(lo+hi)/2,L=hi-lo;
    box(1.992,-1.817,z,.606,.49,L,0x303c56,0x606e8a);
    box(2.199,-1.374,z,.183,.448,L,0x3f506a,0x8693ac);
    box(2.199,-1.132,z,.197,.038,L,0x657691,0x96a3b2);
    box(1.937,-1.541,z,.344,.069,L,0x39465b,0x666d85);
    box(2.282,-2.047,z,.135,.054,L,0x172038,0x4c5873);
    for(const y of [-.858,-.563])box(2.2,y,z,.063,.053,L,0x394666,0x93a6bb);
    for(let j=lo;j<hi;j+=2){
      box(2.2,-.849,j,.064,.696,.069,0x485473,0x91a2b8);
      box(2.2,-1.096,j,.126,.076,.132,0x3e4963,0x7b8ea6);
      if((j-lo)%4)continue;
      side(-1,2.297,-1.796,j+2,3.979,.435,0x8d94b0,'cement');
      side(1,2.106,-1.347,j+2,3.974,.351,0x9ba7c4,'cement');
      box(2.2,-.788,j,.087,.119,.077,0xdc9a5e,0xf3c991);
      box(1.967,-2.128,j,.689,.138,.164,0x202d48,0x535f7a);
      box(1.766,-2.301,j,.239,.236,.156,0x19223f,0x425476);
    }
  }
  const fullWalk=build(a=>eastWalk(a,-20,20));
  const endWalks=build(a=>{eastWalk(a,-100,-72);eastWalk(a,12,20)});
  for(let i=0;i<6;i++) {
    const batch=build(a=>neighborhood(a,i));
    const walkway=i===0?fullWalk:fullWalk.clone();
    batch.add(walkway);
    for(const s of [-1,1])for(const z of [-9.5,10.5])
      shafts(batch,14.15*s,-2.25,z,2.81,5.79,2.93,s===1&&i===2?0x7edeff:0xffd498,.093);
    // Reuse the end blocks on the other side of the loop so the skyline
    // never cuts out while a viaduct section is crossing the wrap point.
    const distant=batch.clone();
    city.add(distant);
    blocks.push({batch,distant,walkway});
  }

  // Quiet traffic below the track. The same clock as the train keeps seeks deterministic.
  for(let i=0;i<6;i++){
    const direction=i%2?1:-1;
    const car=build(({box,glow,quad,floor})=>{
      const color=pick([0x3c5581,0x633354,0x353351,0x78799a,0x303e60]);
      const dark=0x0e1328,bright=0x98afd2;
      let prev;
      function shell(y,w,z0,z1,k,tint,lo,hi){
        const points=[[-w+k,y,z1],[w-k,y,z1],[w,y,z1-k],[w,y,z0+k],
          [w-k,y,z0],[-w+k,y,z0],[-w,y,z0+k],[-w,y,z1-k]];
        if(prev)for(let j=0;j<8;j++){
          const n=(j+1)%8,a=j===2?1.17:j%2?.69:.93;
          quad(prev[j],prev[n],points[n],points[j],tint,'flat',lo*a,hi*a)
        }
        prev=points;
      }
      shell(.179,.714,-1.84,1.8,.16,dark,.3,.65);
      shell(.235,.806,-2.03,2,.123,dark,.6,1.1);
      shell(.43,.84,-2.072,2.067,.129,color,.4,.75);
      shell(.463,.843,-2.07,2.07,.13,0x6988ac,.5,1.12);
      shell(.717,.841,-2.065,2.05,.14,color,.49,1.07);
      shell(.761,.827,-2.022,2.024,.142,color,1.13,2.37);
      shell(.855,.801,-1.895,1.34,.13,color,1.37,1.46);
      shell(.878,.782,-1.639,1.152,.12,0xabb9d1,.45,.97);
      shell(.91,.775,-1.591,1.141,.115,dark,.72,.95);
      shell(1.327,.654,-1.056,.476,.094,0x3b537e,.16,.81);
      shell(1.358,.642,-1.01,.43,.08,0x415178,.78,1.05);
      shell(1.404,.592,-.96,.372,.07,color,1.06,1.85);
      floor(0,1.404,-.294,1.18,1.332,color,'flat',1.86,1.8);
      floor(0,.18,-.04,-1.46,3.8,dark);
      for(const f of [-1,1]){
        for(const [x0,z0,x1,z1] of [[.766,-.247,.674,-.225],[.774,1.059,.66,.401],[.779,-1.52,.663,-.99]]){
          const a=[f*x0,.9,z0-.055],b=[f*x0,.9,z0+.055],c=[f*x1,1.364,z1+.048],d=[f*x1,1.364,z1-.048];
          if(f<0)quad(a,b,c,d,color);else quad(b,a,d,c,color);
        }
        for(const z of [-1.229,1.285]){
          for(let k=0;k<18;k++){
            function rim(j,r,x){let u=j*Math.PI/9*f;return [x*f,.32+Math.cos(u)*r,z+Math.sin(u)*r]}
            for(const [r,s,col,x] of [[.33,.21,0x080d1a,.869],[.21,.185,bright,.873],[.185,.061,k%3?0x282e4a:0x6c7893,.874],[.061,0,0x8690b5,.875]]){
              quad(rim(k,r,x),rim(k+1,r,x),rim(k+1,s,x),rim(k,s,x),col);
            }
            quad(rim(k,.33,.67),rim(k+1,.33,.67),rim(k+1,.33,.869),rim(k,.33,.869),0x0e1422);
          }
        }
        box(f*.845,.976,.843,.194,.089,.125,color,bright);
        for(const z of [-.91,.003])box(f*.84,.762,z,.021,.039,.144,bright);
        for(const j of [-1,1]){
          const col=j===1?0xc7f2ff:0xff2538;
          box(f*.524,.634,2.060*j,.344,.133,.05,dark);
          box(f*.524,.643,2.091*j,.329,.094,.021,col);
          box(f*.536,.718,2.081*j,.334,.012,.037,bright);
          glow(f*.527,.64,2.116*j,col,j===1?1.19:.853);
          // The existing glow batch also carries two foreshortened pools
          // on the wet road. Each moves rigidly with its own pair of lamps.
          glow(f*.527,.058,j>0?3.733:-2.477,col,j>0?-3.137:-1.211);
          box(f*.66,.384,2.059*j,.119,.038,.017,0xff9349);
        }
      }
      box(0,.609,2.065,.608,.202,.024,dark);
      for(let n=0;n<4;n++)box(0,.539+n*.049,2.084,.582,.012,.012,0x8494b0);
      for(const s of [-1,1])box(0,.409,2.086*s,.311,.15,.019,0xc5d7cc);
      if(i%3===2){box(0,1.47,-.194,.348,.132,.194,0xffefa1);box(0,1.476,-.091,.218,.055,.013,0x915132)}
    },true);
    car.rotation.y=direction===1?0:Math.PI;
    car.position.x=(i<3?1:-1)*(11.56+2*direction);
    car.position.y=-7.986;
    cars.push({car,start:i*46,speed:direction*(7+i*.82)});
  }
  const wrap=z=>z-240*Math.floor((z+120)/240);
  function update(t,trainZ,energy) {
    activity.value=Math.min(1,Math.max(0,energy||0));
    halo.uniforms.time.value=t;halo.uniforms.strength.value=energy;
    endWalks.visible=!!platform?.visible;
    for(let i=0;i<blocks.length;i++){
      const {batch,distant,walkway}=blocks[i], z=wrap(i*40-trainZ);
      batch.position.z=trainZ+z;
      const throughStation=batch.position.z>-92&&batch.position.z<32;
      walkway.visible=!throughStation||!endWalks.visible;
      // At the first visible sample the inner edge is still over 164 m away.
      distant.visible=Math.abs(z)>49;
      if(distant.visible)distant.position.z=batch.position.z-Math.sign(z)*240;
    }
    for(const {car,start,speed} of cars)car.position.z=trainZ+wrap(start+speed*t-trainZ);
  }
  update(0,0,0);
  return {city,update};
}
