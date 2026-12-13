import {lastWindow} from './last-window'
import * as T from 'three';
import {taxiFleet} from './tokyo-taxi';
import {makeCommuter} from './commuters';
import {northEntrance} from './north-entrance';
import {contactShadows} from './cinema';
import {coffeePair} from './coffee-cans';

// Original illustrated city textures. All signs are painted in the same atlas
// as the concrete, windows, drink labels and woodgrain.
function streetAtlas(R){
  const sheet=document.createElement('canvas');
  sheet.width=4096;sheet.height=2048;
  const c=sheet.getContext('2d'),uv={};
  const pick=a=>a[Math.floor(R()*a.length)];
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const fade=(x,y,u,v,...cols)=>{
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g;
  };
  const spot=(x,y,w,h,col)=>{
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col+'94');g.addColorStop(.42,col+'38');g.addColorStop(1,col+'00');
    rect(-1,-1,2,2,g);c.restore();
  };
  function type(text,x,y,n,width,col,serif=false){
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;
    c.font='bold '+n+'px '+(serif?'"Yu Mincho","SimSun",serif':'"Yu Gothic","Microsoft YaHei",sans-serif');
    c.fillText(text,x,y,width);
  }
  const tile=(key,x,y,w,h,fn,pad=5)=>{
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
    fn(w,h);c.restore();
    uv[key]=[(x+pad)/4096,1-(y+h-pad)/2048,(x+w-pad)/4096,1-(y+pad)/2048];
  };
  const grain=(w,h,n)=>{
    for(let j=0;j<n;j++)rect(R()*w,R()*h,R()*3.7,1+R()*1.3,j%2?'#080d2826':'#ffe4cb1a');
  };
  for(let i=0;i<8;i++)tile('wall'+i,i%4*512,Math.floor(i/4)*512,512,512,()=>{
    rect(0,0,512,512,fade(0,0,270,510,'#384169','#25284a','#131730'));
    grain(512,512,1600);
    const cols=i<4?6:9,w=500/cols;
    for(let k=0;k<7;k++){
      const top=k*71+9;
      rect(0,top,512,6,'#181d35');rect(0,top+6,512,2,'#4d577f');
      for(let j=0;j<cols;j++){
        const x=j*w+6+(i<4?10:3),width=w-(i<4?20:6),y=top+13;
        const on=R()<(i<4?.31:.48);
        const col=on?pick([['#fffbe3','#fbab70','#915464'],['#d8f6ff','#7ad5ee','#4654a5'],['#ffe7c9','#ff9786','#71385c'],['#fff8c8','#f7c17c','#b16464']]):['#354272','#273359','#151a36'];
        rect(x-3,y-2,width+6,53,'#0f1431');rect(x,y,width,48,fade(0,y,0,y+48,...col));
        if(on){
          rect(x+4,y+2,width-8,2,'#fffbcf');
          if(R()<.4)for(let k=0;k<9;k++)rect(x,y+5*k,width,2,'#28254780');
          else rect(x+width*.69,y,width*.31,48,'#25204477');
          for(let k=0;k<5;k++){const h=R()*15;rect(x+R()*(width-8),y+48-h,7,h,'#29233d81')}
          spot(x+width/2,y,width,24,col[1]);
        }
        rect(x+width*.5,y,2,48,'#202040');rect(x-2,y+50,width+5,2,'#566085');
        if(i%3===0){rect(x-7,y+38,w,3,'#111831');for(let k=0;k<w;k+=8)rect(x+k,y+38,1,15,'#171c38')}
      }
    }
    spot(16,478,127,296,i%2?'#ad3664':'#3957c5');
    for(let k=0;k<40;k++)rect(R()*512,0,2+R()*7,512,'#0d133114');
  });
  const words=['夜の映画館','星空レコード','珈琲と音楽','井の頭通り','ホテル雨音','吉祥寺書店','月の食堂','夢の写真館','カラオケ','楽器店','中華そば','薬局','生ビール','炭火焼鳥','おでん','酒処　月灯'];
  const inks=[['#812058','#fb4974','#fff4d1'],['#153279','#307cd5','#cdfaff'],['#263881','#724194','#ffabc0'],['#1e506e','#23bbb7','#effff5'],['#b54630','#ff733d','#fff3b7'],['#2c224b','#664986','#f4cb91']];
  for(let i=0;i<16;i++)tile('v'+i,2048+i*128,0,128,512,(w,h)=>{
    const [a,b,f]=inks[i%6];
    rect(0,0,w,h,fade(0,0,w,0,a,b,b,a));c.lineWidth=2;c.strokeStyle=f;c.strokeRect(11,11,w-22,h-22);
    const arr=[...words[i]];
    for(let j=0;j<arr.length;j++)type(arr[j],64,28+452*(j+.5)/arr.length,81,92,f,i>11);
    for(let k=0;k<512;k+=4)rect(0,k,w,1,'#030a331c');
  });
  const names=['吉祥寺駅','中央口　北口広場','井の頭公園　→','東京光学','吉祥寺シネマ','星空レコード','珈琲と音楽','中央通り','関東バス','吉祥寺駅北口','月灯　炭火焼鳥','深夜営業','珈琲と本','古書　夏の庭','音楽室','小さな花屋'];
  for(let i=0;i<16;i++)tile('h'+i,2048+i%4*512,512+Math.floor(i/4)*128,512,128,(w,h)=>{
    const [a,b,f]=inks[(i+1)%6];
    rect(0,0,w,h,i===0?'#1a2940':i===9?'#191520':i===10?'#1f141f':fade(0,0,0,h,a,b,b,a));
    if(i===0){
      type('吉 祥 寺 駅',256,47,84,460,'#eeffec');
      type('K I C H I J O J I    S T A T I O N',256,105,20,448,'#96d0db');
    }else type(names[i],256,67,76,476,i===9?'#ffb756':i===10?'#ffe09f':f,i===10);
    if(i===9)for(let j=0;j<128;j+=4)rect(0,j,w,1.6,'#20122998');
    grain(w,h,200);
  });
  tile('poster',0,1024,512,512,(w,h)=>{
    const art=document.getElementById('art');
    rect(0,0,w,h,'#182349');
    if(art?.naturalWidth)c.drawImage(art,0,0,w,h);
    rect(0,0,w,h,fade(0,0,0,h,'#43234b33','#734b7700','#1b1434be'));
    type('forget it',256,383,85,420,'#fff5d6',true);
    type('ロ ク デ ナ シ',256,461,27,330,'#ffe8d0');
  });
  tile('store',512,1024,1024,192,(w,h)=>{
    rect(0,0,w,h,fade(0,0,0,h,'#c7dbda','#fff9d9','#ceefe2'));
    rect(0,4,w,22,'#16ae95');rect(0,166,w,23,'#117891');rect(0,151,w,10,'#e29434');
    type('M I D N I G H T',446,92,86,660,'#006882');
    rect(827,42,131,90,'#056883');type('24',891,93,78,109,'#fffccb');
    c.fillStyle='#f6aa41';c.beginPath();c.arc(83,80,40,0,Math.PI*2);c.fill();
    c.fillStyle='#fffde3';c.beginPath();c.arc(103,64,37,0,Math.PI*2);c.fill();
  });
  tile('shelf',512,1216,1024,320,(w,h)=>{
    rect(0,0,w,h,fade(0,0,0,h,'#eee3bd','#c89879','#6a5556'));
    for(let j=0;j<4;j++)for(let k=0;k<48;k++){
      const x=k*21.3,y=75+j*79,n=40+R()*19;
      const col=pick(['#dc4a3b','#ed6931','#f4be39','#7fbbac','#336aa1','#b23e5f','#53343c','#fff7c5']);
      rect(x+1,y-n,18,n,col);rect(x+6,y-n-6,9,7,col);rect(x+5,y-n-8,11,3,'#f1dba0');
      rect(x+2,y-n*.71,15,13,'#fff1c5bd');rect(x+3,y-n+2,3,n-5,'#ffffff55');
      rect(x,y,23,8,'#44364b');rect(x,y+2,14,5,'#ffe8a7');
      // Groups of boxes, cans, foil sachets, drinks and a few empty facings.
      const block=Math.floor(k/4),kind=(block+j*3)%5;
      if(kind!==1){
        rect(x,y-70,21,70,fade(0,y-70,0,y,'#483743','#987360','#644952'));
        const tint=['#fae7b2','#c88643','#3e8179','#955449','#322f4b','#cf6d3e'][(block+2*j)%6];
        if(kind===2&&k%10===1)continue;
        const h=kind===0?58:kind===3?38:47;
        rect(x+2,y-h,18,h,tint);
        rect(x+3,y-h+2,14,4,'#fee4a6');
        rect(x+5,y-h+14,11,h*.26,'#f2d398');rect(x+2,y-h,3,h,'#edebd541');
        rect(x+13,y-h,7,h,'#1514275a');
      }
    }
  });
  tile('wood',0,1536,512,512,(w,h)=>{
    rect(0,0,w,h,'#392235');
    for(let i=0;i<17;i++){
      const x=i*31;
      rect(x,0,30,512,fade(x,0,x+29,0,'#2f2332','#724033','#59303c'));
      rect(x,0,2,512,'#a36c4c');rect(x+27,0,4,512,'#1c1829');
    }
    grain(w,h,1400);spot(210,22,310,460,'#f8953d');
    for(let i=0;i<600;i++)rect(R()*512,R()*510,1,10+42*R(),'#1a122431');
  });
  tile('flat',512,1536,128,128,(w,h)=>rect(0,0,w,h,'#ffffff'),48);
  tile('hazard',640,1536,384,128,(w,h)=>{
    rect(0,0,w,h,'#d4923c');
    c.rotate(-Math.PI*.25);for(let i=-6;i<7;i++)rect(i*83,0,43,490,'#171731');
  });
  tile('menu',512,1664,512,384,(w,h)=>{
    rect(0,0,w,h,'#ffdda0');spot(160,240,240,200,'#ff9647');
    const a=['本日のおすすめ','炙りしめ鯖','鶏の唐揚げ','出汁巻玉子','つくね串','冷やっこ','焼きおにぎり'];
    a.forEach((m,i)=>{[...m].forEach((ch,k)=>type(ch,468-71*i,43+k*42,42,45,i?'#3a1e2a':'#992526',true));if(i)type((i%4+3)+'80',468-71*i,341,27,57,'#7c2828',true)});
    grain(w,h,800);
  });
  for(let i=0;i<2;i++)tile('can'+i,1024+i*256,1536,256,512,(w,h)=>{
    rect(0,0,w,h,i?'#e6c68e':'#263457');
    const foil=i?'#803838':'#bf8e51';
    rect(0,57,w,13,foil);rect(0,75,w,2,foil);
    rect(0,439,w,3,foil);rect(0,446,w,13,'#ac5b33');
    const q=i?'#512f3a':'#ffdda1';
    type(i?'M I L K':'B L A C K',128,133,36,223,q);
    type('珈琲',128,235,84,226,q,true);type('COFFEE',128,320,48,239,q,true);
    type(i?'カフェオレ':'無  糖',128,396,31,210,q);
    rect(0,0,w,h,fade(0,0,w,0,'#030d2288','#ffefad33','#ffe7ac12','#1113227a'));
    grain(w,h,580);
  });
  tile('plaster',1536,1024,512,512,(w,h)=>{
    rect(0,0,w,h,fade(20,0,111,h,'#181e39','#374366','#242842'));
    for(let j=0;j<510;j+=85){rect(0,j,w,2,'#10152f');rect(0,j+3,w,1,'#4d5175')}
    for(let j=0;j<512;j+=122){rect(j,0,2,h,'#171d32');for(let k=0;k<12;k++)rect(j+11,k*43,2,2,'#0e1733')}
    grain(w,h,2400);
    for(let j=0;j<55;j++)rect(R()*512,0,R()*7,512,'#1715321a');
  });
  tile('paper',1536,1536,512,512,(w,h)=>{
    rect(0,0,w,h,fade(0,0,w,0,'#7c1626','#f93425','#ff7329','#fa3622','#7b1426'));
    for(let j=0;j<512;j+=15)rect(0,j,w,3,'#761629bb');
    type('酒',256,244,293,320,'#321425',true);type('月  灯',256,425,59,252,'#2e1523',true);
  });
  tile('window',2048,1024,512,512,(w,h)=>{
    rect(0,0,w,h,fade(0,0,0,512,'#fff1bc','#ffb865','#aa4f45'));
    for(let i=0;i<=512;i+=23)rect(i,0,22,512,fade(i,0,i+22,0,'#59243d50','#ffffd331','#2f183833'));
    rect(0,397,w,115,'#6d34446e');
    for(let j=0;j<4;j++)rect(j*166,0,9,512,'#20182d');
    rect(0,124,w,7,'#2b1f33');rect(0,403,w,7,'#4b2630');grain(w,h,1300);
  });
  tile('metal',2560,1024,512,512,(w,h)=>{
    rect(0,0,w,h,'#343753');for(let j=0;j<512;j+=12)rect(0,j,w,13,fade(0,j,0,j+12,'#172344','#4a5072','#222a4f'));
    spot(122,429,175,280,'#605078');grain(w,h,1600);
  });
  tile('flyer',3072,1024,512,512,(w,h)=>{
    rect(0,0,w,h,'#f6d39b');rect(0,0,w,124,'#a53132');
    type('あたたかい',256,68,80,460,'#ffefca');type('珈琲',256,277,196,438,'#41253a',true);type('今夜も、ここで。',256,443,46,450,'#925444',true);
  });
  tile('glass',2048,1536,512,512,(w,h)=>{
    rect(0,0,w,h,fade(0,0,76,512,'#7e9fbf','#e8daac','#cc9673','#875e61'));
    // Fluorescent perspective lines and a second bank of shop windows.
    for(let i=0;i<5;i++){
      rect(i*116,32,96,7,'#ffffe6');rect(i*116+12,109,83,5,'#f6ffd6');
      rect(i*116+18,157,64,24,'#464767');rect(i*116+23,164,42,4,'#ded9d5');
    }
    for(let k=0;k<4;k++){
      const x=k*122+13;
      rect(x,191,114,225,'#303557');
      rect(x+6,196,102,201,fade(0,197,0,399,'#657b9a','#8493a5','#493b4e'));
      rect(x+7,239,100,3,'#192442');rect(x+51,242,4,154,'#252f46');
      for(let j=0;j<6;j++)rect(x+8+16*j,294,13,51,k%2?'#c7935b':'#596d7d');
    }
    rect(0,389,512,123,fade(0,390,0,512,'#5c4c61','#aa9480','#d4aa79'));
    for(const x of [7,248,501]){
      rect(x,0,8,h,'#191b37');rect(x+8,0,2,h,'#afafb4');
    }
    rect(0,106,w,9,'#2a3346');rect(0,255,w,13,'#e6bd7971');
    rect(0,0,w,h,fade(0,0,502,182,'#66457683','#d8d3f207','#21488744','#dac7c532'));
    grain(w,h,900);
  });
  tile('plate',3584,1024,512,250,(w,h)=>{
    rect(0,0,w,h,'#ced2c7');rect(10,10,w-20,h-20,'#134333');
    type('多 摩  5 0 0',256,64,55,302,'#faf5da');
    type('あ',61,161,56,62,'#fcf6d9');
    type('・ ・ 4 1',296,157,124,328,'#faf7e0');
    for(const x of [99,412])rect(x,51,12,15,'#a9c3b6');
  });
  tile('roofLight',3584,1274,512,254,(w,h)=>{
    rect(0,0,w,h,fade(0,0,0,h,'#e6bd72','#fff4c7','#fff8db','#ecc780'));
    type('T A X I',256,139,136,406,'#152445');
  });
  tile('cab',2560,1536,512,128,(w,h)=>{
    rect(0,0,w,h,'#20283e');type('東 京   T A X I',256,65,78,463,'#f6b459');
  });
  tile('seat',2560,1664,512,384,(w,h)=>{
    rect(0,0,w,h,fade(0,0,0,h,'#965e45','#875641','#904f39','#764333'));
    grain(w,h,2650);
    for(let i=0;i<660;i++){
      rect(R()*512,R()*384,52*R()+4,R()*3,i%2?'#230d1729':'#ce794a20');
    }
    spot(137,46,210,170,'#c17843');
  });
  for(let j=0;j<5;j++)tile('noren'+j,3072+204*j,1536,204,256,(w,h)=>{
    rect(0,0,w,h,fade(0,0,w,0,'#18182c','#333454','#222239','#313254','#18172d'));
    type(['酒','処','・','月','灯'][j],101,133,128,149,'#ffd6a0',true);
    for(let k=0;k<5;k++)rect(0,229+k*3,w,1,'#ab8476');
    grain(w,h,650);
  });
  for(let j=0;j<8;j++)tile('aisle'+j,3072+j%4*256,1792+Math.floor(j/4)*128,256,128,(w,h)=>{
    rect(0,0,w,h,['#5c7567','#9b4226','#285764','#99543c'][j%4]);
    type(['飲料','お菓子','お弁当','おにぎり','日用品','新発売','雑誌','お惣菜'][j],128,54,51,232,'#ffedbf');
    type(['DRINKS','SNACKS','BENTO','RICE BALLS','GOODS','NEW','MAGAZINES','DELI'][j],128,101,20,203,'#ffe3a8');
  });
  const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=6;
  return {texture,uv};
}

export function makeStreets(scene,kit){
  const {sin,cos,PI}=Math, V=(...q)=>new T.Vector3(...q);
  let seed=44197;
  const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(R()*a.length)];
  const {texture,uv}=streetAtlas(R);
  const mat=new T.MeshBasicMaterial({map:texture,vertexColors:true,side:T.DoubleSide});
  const film=new T.MeshBasicMaterial({map:texture,vertexColors:true,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:.23,forceSinglePass:true});
  const paint=new T.MeshBasicMaterial({map:texture,vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.43,forceSinglePass:true});
  const colors=new Map(),white=0xffffff,ink=0x151b32;
  function tint(t){if(!colors.has(t))colors.set(t,new T.Color(t));return colors.get(t)}
  const halo=document.createElement('canvas');halo.width=halo.height=128;
  const hc=halo.getContext('2d'),hf=hc.createRadialGradient(64,64,0,64,64,64);
  for(const [n,a]of [[0,1],[.05,.73],[.19,.29],[.47,.072],[1,0]])hf.addColorStop(n,'rgba(255,255,255,'+a+')');
  hc.fillStyle=hf;hc.fillRect(0,0,128,128);
  const hm=new T.CanvasTexture(halo);
  const group=p=>{const g=new T.Group();p.add(g);return g};
  function glow(p,x,y,z,c,r,a=.56,h=r){
    const s=new T.Sprite(new T.SpriteMaterial({map:hm,color:c,blending:T.AdditiveBlending,opacity:a,depthWrite:false}));
    s.position.set(x,y,z);s.scale.set(r,h,1);p.add(s);return s;
  }
  // A small mesh builder: quads, tapered rods, swept rings and ellipsoids,
  // all baked into vertex-coloured surfaces at build time.
  function geom(parent,fn,material=mat){
    const P=[],I=[],C=[],UV=[];
    function node(q,c,l,u,v){
      P.push(...q);const col=tint(c);C.push(col.r*l,col.g*l,col.b*l);UV.push(u,v);
    }
    function quad(a,b,c,d,k,key='flat',lo=.76,hi=1,range=null,rightLight=1){
      const i=P.length/3;let [l,v,r,t]=uv[key];
      if(range){
        const w=r-l,h=t-v;
        r=l+w*range[2];t=v+h*range[3];l+=w*range[0];v+=h*range[1];
      }
      node(a,k,lo,l,v);node(b,k,lo*rightLight,r,v);node(c,k,hi*rightLight,r,t);node(d,k,hi,l,t);
      I.push(i,i+1,i+2,i,i+2,i+3);
    }
    const face=(x,y,z,w,h,...s)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],...s);
    const side=(x,y,z,w,h,...s)=>quad([x,y-h/2,z-w/2],[x,y-h/2,z+w/2],[x,y+h/2,z+w/2],[x,y+h/2,z-w/2],...s);
    const floor=(x,y,z,w,d,...s)=>quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],...s);
    function box(x,y,z,w,h,d,k,cap=k){
      for(const f of [-1,1]){
        face(x,y,z+f*d/2,w*f,h,k,'flat',.54,.94);
        side(x+f*w/2,y,z,d,h,k,'flat',.39,.71);
      }
      floor(x,y+h/2,z,w,d,cap,'flat',1.2,1.31);floor(x,y-h/2,z,w,d,k,'flat',.32,.32);
    }
    function rod(a,b,r,k,r2=r,N=6){
      const link=V(...b).sub(V(...a)).normalize();
      const left=link.clone().cross(Math.abs(link.y)>.97?V(1,0,0):V(0,1,0)).normalize(),up=left.clone().cross(link);
      const d=(p,l,ang)=>[0,1,2].map((j)=>p[j]+l*(left.getComponent(j)*cos(ang)+up.getComponent(j)*sin(ang)));
      for(let j=0;j<N;j++){
        const t=2*PI*j/N,t1=2*PI*(j+1)/N,s=.62+.28*cos(t-.48);
        quad(d(a,r,t),d(a,r,t1),d(b,r2,t1),d(b,r2,t),k,'flat',s*.78,s*1.16);
      }
    }
    function ball(x,y,z,sx,sy,sz,k,N=10,M=6){
      const d=(p,t)=>[x+sx*cos(p)*cos(t),y+sy*sin(t),z+sz*sin(p)*cos(t)];
      for(let j=0;j<N;j++)for(let i=0;i<M;i++){
        const a=j*2*PI/N,b=(j+1)*2*PI/N,c=PI*(i/M-.5),u=c+PI/M;
        const s=.35+.56*i/M+.28*cos(a-1.6);
        quad(d(a,c),d(b,c),d(b,u),d(a,u),k,'flat',s,s+.55/M);
      }
    }
    function ring(x,y,z,r,size,k,N=24){
      const at=a=>[x+cos(a)*r,y+sin(a)*r,z];
      for(let j=0;j<N;j++)rod(at(j*2*PI/N),at((j+1)*2*PI/N),size,k,size,4);
    }
    function wire(a,b,sag,size=.013,k=ink,N=10){
      let prev=a;for(let j=1;j<=N;j++){
        const p=j/N,cur=a.map((n,l)=>n+(b[l]-n)*p-(l===1?sag*4*p*(1-p):0));
        rod(prev,cur,size,k,size,3);prev=cur;
      }
    }
    fn({quad,face,side,floor,box,rod,ball,ring,wire});
    const g=new T.BufferGeometry();g.setIndex(I);
    for(const [key,v,n]of [['position',P,3],['color',C,3],['uv',UV,2]])g.setAttribute(key,new T.Float32BufferAttribute(v,n));
    const mesh=new T.Mesh(g,material);parent.add(mesh);return mesh;
  }
  const scenes=Array.from({length:6},()=>group(scene));
  scenes.forEach(g=>{g.userData.streetSet=true});
  const [cross,shop,level,square,bar,home]=scenes;
  function city(p,near=-19,height=1,depth=4){
    geom(p,({box,side,face,rod,wire})=>{
      for(const s of [-1,1]){
        for(let i=0;i<depth;i++){
          const z=near-12*i,x=(13.6+R()*3.8)*s,h=(i?10+19*R():14+6*R())*height;
          box(x,h/2,z,12,h,11.5,0x252941,0x4c5979);
          face(x,h/2,z+5.76,11.94,h,white,'wall'+(i+(s>0?1:4))%8,.67,1.04);
          side(x-6.01*s,h/2,z,11.39*s,h,0xc4c3e2,'wall'+(i+5)%8);
          box(x,h+.7,z,4,1.38,3.44,0x293555);
          rod([x,h,z],[x,h+4.32,z],.067,0x27243f);
          box(x,h+4.3,z,.22,.23,.22,0xff274c);
          for(let j=0;j<3;j++)box(x,h+3+j*.44,z,1.4,.042,.04,0x3e4163);
          const n=(i*3+(s>0?2:0))%12;
          if(height>.61){
            const ww=1.48+R()*.62,xx=x-s*(6.12+ww*.46),hh=Math.min(ww*4,h*.74);
            box(xx,h*.56,z+4.87,ww+.1,hh+.09,.53,0x393454);
            face(xx,h*.56,z+5.152,ww,hh,white,'v'+n,1,1);
            side(xx-s*ww*.52,h*.56,z+4.87,.45,hh,s===1?0x277cb5:0x8e3353);
            for(const f of [-1,1])box(xx+s*1.1,h*.56+f*hh*.4,z+4.87,.73,.16,.21,0x232745);
            if(i%2===0){
              box(x,h+1.75,z+4.14,9.3,2.26,.29,0x3f445e);
              face(x,h+1.75,z+4.292,9.17,2.15,0xefeafa,'h'+(i+4+(s>0?5:0)));
              for(const f of [-1,1])rod([x+f*3.7,h,z+4.15],[x+f*3.7,h+1,z+4.15],.074,0x313251);
            }
            face(x,3.75,z+5.797,11.2,1.23,0xece0ea,'h'+(n+4));
            for(let j=0;j<5;j++){
              face(x-4.54+2.3*j,1.55,z+5.798,2.18,2.88,0xc79981,'window');
              box(x-5.7+2.3*j,1.5,z+5.923,.093,3,.28,0x323959);
            }
          }
        }
        for(let k=0;k<7;k++){
          const x=s*(3.6+k*5.4),h=6+R()*21,z=near-42-R()*13;
          box(x,h/2,z,6.2,h,6.5,0x273053);
          face(x,h/2,z+3.26,6.12,h,0xb4cdef,'wall'+(k+1)%8);
          box(x,h+.56,z,2.3,1.3,2.67,0x282d54);
        }
        wire([s*6,6.7,near+10],[s*6,6.3,near-31],1.71,.027);
      }
    });
  }
  function post(a,x,z,height=6.7){
    const {rod,box}=a;
    rod([x,0,z],[x,height,z],.119,0x444960,.084,8);
    rod([x,0,z],[x,.59,z],.165,0x272c49);
    for(let k=0;k<3;k++)box(x,height-.27-.66*k,z,1.97,.092,.116,0x292f4e);
    for(const f of [-1,1]){
      box(x+f*.19,height-2.13,z,.31,.75,.44,0x464866);
      rod([x+f*.76,height-1.53,z],[x+f*.76,height-.17,z],.055,0x474c6c);
    }
  }
  const taxi=taxiFleet({geom,group,glow,contactShadows});
  function pedestrian(parent,index,pose,facing,umbrella,scale){
    const actor=makeCommuter({index,pose,facing,umbrella,scale});
    parent.add(actor.group);
    // Both footprints and the diffuse shadow move with the actor. Keep them
    // just above the crosswalk paint, which is 13 mm above the reflector.
    const walking=pose==='walk';
    contactShadows(actor.group,[
      [0,.019,0,walking?1.23:.965,.53,.47],
      [0,.021,0,walking?.89:.525,.254,.67]
    ]);
    return actor;
  }
  // Positions are in metres at the 47 s composition. Two separated streams
  // have independent speeds and drift. Nobody wraps at the edge of the shot.
  // The long gap in the near lane opens over the girl's shoulder on the push-in.
  const crowd=[
    [1,-12.54,-1.44, 1.168,.948],[6,-7.77,-1.54,1.167,1.035],
    [3,  2.83,-1.72, 1.074,.936],[2, 5.93,-1.47,1.118,1.032],
    [1, 11.35,-1.31, 1.136,.969],[4,16.43,-1.52,1.180,.989],
    [5,-14.64,-3.04,-1.019,.988],[0,-7.53,-3.19,-1.164,1.012],
    [7, -3.90,-3.11,-.998,.932],[5,3.44,-3.17,-1.042,.963],
    [1,  8.89,-3.16,-1.108,.964],[0,13.26,-3.09,-1.058,.989]
  ].map(([style,x,z,v,size],i)=>{
    const actor=pedestrian(cross,style+8*i,'walk',Math.sign(v),true,size);
    return {...actor,x,z,v,size};
  });
  const crossingFoot=[[-4.44,-17.21,1.16],[4.26,-18.64,-1.21],[-5.93,-17.18,1.09]].map(([x,z,v],i)=>{
    const actor=pedestrian(cross,[2,0,7][i],'walk',Math.sign(v),true,1-.035*i);
    return {...actor,x,z,v};
  });
  const lamps=[[],[],[]],walk=[group(cross),group(cross)];
  // Keep the illustrated city layout independent of crowd size.
  seed=2356055232;
  const memory=makeCommuter({index:4,pose:'stand',facing:1,scale:1.061,memory:true});
  contactShadows(kit.girl,[[-.035,.018,.009,.81,.52,.37],[-.022,.021,-.024,.403,.31,.47]])
  const echo=memory.group;cross.add(echo);
  echo.position.set(-.638,0,1.02);echo.visible=false;
  // The companion is visible only to the ground's virtual camera.
  const reflect=kit.ground.onBeforeRender;
  let pair=false;
  kit.ground.onBeforeRender=function(...args){
    echo.visible=pair;
    try{reflect.apply(this,args)}finally{echo.visible=false}
  };
  city(cross,-24,1.23,4);
  geom(cross,({box,rod,face,side,wire,quad,ball})=>{
    for(const s of [-1,1]){
      const x=15.85*s;
      box(x,7.41,-6.918,10.6,14.82,5.836,0x2d3156);
      face(x,7.4,-3.98,10.53,14.64,0xd3dfef,'wall'+(s>0?4:1));
      side(s*10.52,7.4,-6.918,s*5.786,14.64,white,'wall'+(s>0?7:0));
      for(let j=0;j<4;j++){
        box(s*10.48,4.33+j*2.63,-6.918,.26,.19,5.822,0x323855,0x626286);
        box(x,4.33+j*2.63,-4.026,10.69,.19,.32,0x313653,0x647692);
      }
      box(s*10.28,8.42,-3.84,1.49,6.39,.41,0x482e5a);
      face(s*10.28,8.42,-3.611,1.4,6.23,white,'v'+(s<0?8:4));
      for(let j=0;j<4;j++){
        face(x,5.04+j*2.28,-3.834,7.72,1.91,0xebdfea,'h'+(s===1&&j===0?12:j+(s===1?3:11)));
        if(j>=2)continue;
        const zz=-5.51-j*2.827;
        side(10.312*s,2.5,zz,2.922*s,4.65,j%2?0xfbd6c3:0xe4dbf7,'glass');
        if(j%2===0)side(10.297*s,2.17,zz,1.497*s,1.77,0xcbafae,j===0?'flyer':'poster');
        box(10.23*s,4.856,zz,.72,.177,3.13,0x4d4d70);
        box(10.14*s,4.693,zz,.229,.062,2.729,0xffba91);
      }
      // The mast is at the outer edge of the pedestrian landing. Each
      // vehicle head looks down its approach, rather than into the plaza.
      const sx=s*7.73;
      box(sx,2.91,-9.44,.142,5.82,.166,0x484965);
      box(sx,5.32,-11.56-s*.73,.108,.12,4.36+s*1.46,0x43496b);
      rod([sx,4.37,-9.44],[sx,5.34,-11.35],.044,0x43496b);
      const mast=group(cross);
      mast.position.set(sx,5.27,-13.68-s*1.46);
      mast.rotation.y=-s*1.34;
      geom(mast,a=>{
        a.box(0,0,0,1.42,.55,.31,0x191f38);
        for(let k=-1;k<=1;k++){
          a.ball(k*.44,0,.16,.172,.172,.052,0x383552);
          a.box(k*.44,.189,.253,.391,.035,.247,0x232c47);
        }
      });
      for(let k=0;k<3;k++){
        const on=group(mast),x=(k-1)*.44,col=[0x47ffd2,0xffb433,0xff3626][k];
        geom(on,a=>a.ball(x,0,.195,.15,.15,.052,col));
        glow(on,x,0,.26,col,1.87,.75);lamps[k].push(on);
      }
      box(sx,2.77,-9.4,.462,.872,.33,0x141c37);
      for(let l=0;l<2;l++){
        const y=2.562+l*.414;
        box(sx,y,-9.215,.399,.386,.052,0x273652);
        face(sx,y,-9.181,.352,.351,l?0x30253e:0x153145);
        box(sx,y+.188,-9.133,.449,.025,.191,0x12192d);
        const c=l?0xff5538:0x63ffe1,Q=(u,v)=>[sx+u,y+v,-9.163];
        geom(walk[l],a=>{
          a.ball(sx-.022,.116+y,-9.163,.039,.039,.021,c);
          a.rod(Q(-.014,.067),Q(.005,-.034),.037,c,.029);
          for(const n of [-1,1]){
            a.rod(Q(.005,-.018),Q(n*(l?.027:.089),-.14),.019,c);
            a.rod(Q(-.011,.048),Q(n*(l?.058:.094),l?-.047:-.012),.013,c);
          }
        });
        glow(walk[l],sx,y,-9.09,c,1.38,.64);
      }
      const bx=s*8.16;
      box(bx,4.05,-2.42,.149,8.1,.147,0x333855);
      rod([bx,7.91,-2.42],[bx-s*1.38,7.91,-2.42],.048,0x434667);
      box(bx-s*1.41,7.866,-2.42,.76,.108,.346,0xffeace);
      glow(cross,bx-s*1.4,7.82,-2.34,0xffc783,4.2,.71);
      wire([bx,7.53,-2.42],[bx,7.02,-22],1.33,.021);
      wire([bx,7.41,-2.42],[bx,6.92,-22],1.4,.021);
      for(let i=0;i<4;i++){
        const x=s*(5.3+i*4.63);
        box(x,.434,.76,.106,.86,.106,0x415173);box(x,.82,.76,.124,.064,.12,0xeaba83);
      }
    }
    box(-10.347,9.04,-17.41,6.4,6.63,.43,0x292847);
    face(-10.347,9.04,-17.18,6.24,6.43,white,'poster',1.14,1.49);
    box(11.4,8.11,-17.35,9.07,4.44,.46,0x202741);
    face(11.4,8.11,-17.104,8.85,4.21,white,'h3');
    wire([-12,9,-17],[12,9,-17],1.38,.023);
    wire([-12,8.72,-17],[12,8.95,-17],1.31,.019);
  });
  // Three arms of one T junction. Wet paving remains unpainted between
  // the two tactile routes, particularly under the double exposure.
  geom(cross,({floor})=>{
    for(let j=-4;j<=4;j++)floor(j*.795,.013,-18.009,.411,2.927,0xe3ebf4);
    floor(1.785,.013,-20.38,3.36,.267,0xd3deed);
    for(const f of [-1,1]){
      for(let j=-3;j<=3;j++)floor(f*5.65,.013,-13.48+.825*j,3.13,.438,0xe0ecfa);
      floor(f*3.5,.013,-38.47,.115,37.46,0x95abca);
      floor(f*16.55,.013,-16.394,18.02,.104,0x929dbb);
      floor(f*16.55,.013,-10.56,18.02,.104,0x929dbb);
      floor(f*8.19,.013,-13.49+f*1.47,.264,2.77,0xdbe5fc);
      for(let j=0;j<5;j++)floor(f*(9.4+3.13*j),.013,-13.49,1.65,.086,0xa0b1c8);
    }
    for(let j=0;j<12;j++)floor(0,.013,-21.13-j*3.1,.102,1.69,0x92a2cb);
  },paint);
  geom(cross,({floor,box,rod})=>{
    for(const f of [-1,1]){
      const x=f*5.65;
      for(let j=0;j<23;j++){
        const z=-9.71+j*.413;
        floor(x,.009,z,.396,.403,0xcb8e46,'flat',.55,.77);
        for(let h=-2;h<=2;h++)floor(x+h*.071,.012,z,.034,.351,0xefa949);
      }
      for(const z of [-10.11,-16.86])for(let j=-3;j<=3;j++){
        floor(x+j*.404,.009,z,.393,.396,0xc29448);
        for(let k=-1;k<=1;k++)for(let l=-1;l<=1;l++)floor(x+j*.404+k*.108,.012,z+l*.104,.044,.042,0xf8b758);
      }
      for(const [p,w] of [[1.93,3.86],[12.86,11.014]]){
        box(f*p,.028,-10.37,w,.055,.162,0x515570,0x7b869d);
        for(let i=0;i<w-.4;i+=.5)floor(f*(p-w/2+i+.24),.012,-10.208,.46,.117,0x141932);
      }
      // Bumper rails protect the closed side of the T.
      for(let i=0;i<3;i++){
        const u=f*(.586+1.423*i);
        rod([u,0,-9.95],[u,.78,-9.95],.048,0x647189);
        rod([u,.68,-9.95],[u,.722,-9.95],.05,0xf3b563);
      }
      for(const y of [.32,.647])rod([0,y,-9.95],[3.42*f,y,-9.95],.023,0x606a83);
    }
  });
  const traffic=Array.from({length:5},()=>taxi(cross));
  function bicycle(p,x,z,teal=false){
    const bike=group(p);bike.position.set(x,.013,z);bike.rotation.z=-.023;bike.rotation.y=.19;
    geom(bike,({box,rod,ring,ball})=>{
      const tube=(a,b,r=.021,k=0x8393aa)=>rod([...a,0],[...b,0],r,k,r,5);
      for(const f of [-1,1]){
        const cx=.584*f;
        ring(cx,.347,0,.327,.026,0x10152a,28);
        ring(cx,.347,0,.299,.011,0xbbad96,28);
        for(let j=0;j<15;j++){
          const a=j*2*PI/15;
          tube([cx,.347],[cx+cos(a)*.296,.347+sin(a)*.296],.0044,0x697897);
        }
        tube([cx,.347],[f===1?.4:-.18,.87]);
        tube([cx,.347],[0,.29],.012);
        box(.606,.791,.128*f,.396,.035,.021,0x6b7893);
        for(let j=0;j<6;j++)rod([.428+j*.064,.777,f*.128],[.421+j*.071,1.02,f*.15],.006,0x596683);
      }
      tube([-.202,.982],[.015,.291],.028,teal?0x167c82:0x992e47);
      tube([.014,.303],[.428,.73],.036,teal?0x32b7a6:0xb74249);
      tube([-.105,.636],[.421,.781],.027,teal?0x37c5bb:0xbf4355);
      tube([.393,.804],[.316,1.12],.024,0xd7b287);
      rod([.314,1.124,-.232],[.314,1.124,.228],.024,0x5a5065);
      box(.602,1.02,0,.408,.018,.319,0x495064);
      ball(-.196,.97,0,.158,.051,.106,0x221e2c);
      ring(0,.29,.046,.103,.015,0x53536a,16);
      tube([0,.31],[.065,.141],.014);box(.065,.141,.062,.087,.03,.141,0x151b2c);
      rod([-.051,.316,.024],[-.121,.018,.192],.013,0x68758d);
    });
  }
  // Short drinks ledge built into a planter. Preserve the original tabletop
  // coordinates so the rings, contact shadows and paired insert stay aligned.
  function ledge(a){
    const x=1.991;
    a.box(x,.231,.297,2.15,.366,.664,0x394259,0x637085);
    a.box(x,.086,.297,1.982,.17,.524,0x1a1c31);
    a.box(x,.409,.316,2.257,.052,.76,0x565262);
    for(let j=0;j<6;j++){
      const z=.656-.117*j;
      a.box(x,.458,z,2.29,.054,.109,0x824837,0x935847);
      a.floor(x,.486,z,2.29,.109,0xffe4ce,'seat',.88,.96);
      for(const f of [-1,1])a.ball(x+f*1.052,.486,z,.008,.002,.008,0x595461,6,3);
    }
    // Low rain garden against the back edge; long arching leaves have a
    // central crease, a gently rolled edge and a different tilt on each stem.
    a.box(x,.19,-.589,2.261,.38,.581,0x4f5367,0x746959);
    a.box(x,.377,-.589,2.161,.024,.459,0x27232e);
    a.box(x,.37,-.284,2.271,.043,.04,0x685343,0xad845a);
    for(let j=0;j<248;j++){
      const u=x+2.06*((j*71%249)/249-.5),w=-.588+.167*cos(j*7.412);
      const phi=2.4*j,dx=sin(phi),dz=cos(phi);
      const h=.144+.041*cos(j*7.218)+.019*cos(4*u);
      const arc=.08+.08*(.5+.5*sin(41.54*j));
      const k=[0x365e58,0x39504b,0x608052,0x59745d,0x2d5654,0x4f6e56][j%6];
      const leaf=(t,s)=>{
        const across=s*.024*Math.pow(Math.max(0,sin(t*PI)),.77);
        return [u+dx*arc*t*t+across*dz,.374+h*(1.56*t-.48*t*t)-arc*.5*t*t*t-.22*Math.abs(across),w+dz*arc*t*t-across*dx];
      };
      for(let q=0;q<6;q++){
        const t=q/6,v=(q+1)/6;
        for(const s of [-1,1]){
          const lit=.49+.29*s*dx+.16*dz;
          a.quad(leaf(t,0),leaf(t,s),leaf(v,s),leaf(v,0),k,'flat',lit*(.29+t),lit*(.29+v),null,.82);
        }
      }
      if(j%8===5){
        const [lx,ly,lz]=leaf(.78,0);
        a.ball(lx,ly+.001,lz,.0026,.0016,.0025,0x96a6a2,5,3);
      }
    }
    // A few pinpoints of amber light reflected in the varnish of the ledge.
    for(let j=0;j<115;j++){
      const u=x+1.1*sin(2.24*j),w=.068+.117*(j%6)+.041*sin(9.448*j);
      if(Math.hypot(u-1.587,w-.552)<.054||Math.hypot(u-1.8,w-.531)<.054)continue;
      const r=.00087+.00146*(1+cos(j*6.485));
      a.ball(u,.486,w,r,.41*r,.88*r,0x9d684d,6,3);
      a.ball(u+.19*r,.486+.39*r,w+.23*r,r*.25,.121*r,.24*r,0xffd595,5,3);
    }
  }
  city(shop,-22,.88,2);
  const door=-2.753,opening=1.06;
  const panes=[-7.66,-6.363,-4.873,door-opening,door+opening,-.633,1.08,2.796,4.425,6.04,7.66];
  geom(shop,a=>{
    const {box,side,face,rod,wire,floor}=a;
    // Deep floor plate, refrigerator wall and a continuous open entrance aisle.
    box(0,2.93,-8.381,15.67,5.88,1.052,0x2b395c);
    face(0,1.96,-7.824,15.47,3.86,0xffedcb,'flat',.56,.88);
    face(0,4.51,-2.172,15.62,2.62,0x8e98b9,'plaster');
    floor(0,.017,-4.893,15.52,5.879,0xd2b9a0,'flat',.54,.97);
    floor(0,3.123,-4.936,15.56,5.97,0xdac4ad,'flat',.59,.94);
    for(let j=0;j<12;j++)floor(0,.02,-2.194-j*.484,15.54,.011,0x947c73);
    for(let j=-13;j<=13;j++)floor(j*.565,.02,-4.923,.011,5.819,0x947c73);
    for(let j=0;j<8;j++){
      const x=-6.65+j*1.9;
      box(x,1.29,-7.556,1.893,2.56,.522,0x46505a,0xffeac8);
      face(x,1.25,-7.281,1.816,1.99,j<4?0xe7ecff:0xffe7c9,'shelf');
      face(x,2.409,-7.28,1.801,.233,0xfff8d9);
      for(const f of [-1,1]){
        box(x+.919*f,1.262,-7.234,.039,2.12,.081,0x4a5262);
        box(x+.91*f,1.262,-7.183,.012,2.046,.02,0xffecdb);
        box(x+.075*f,1.269,-7.174,.019,.533,.065,0x514950);
      }
      box(x,1.269,-7.22,.039,2.088,.094,0x515667);
      for(let k=0;k<2;k++)box(x,3.078,-3.38-k*2.61,.133,.041,2.034,0xfffada);
    }
    // Shelves face the aisles, with short end displays towards the street.
    for(const [i,x] of [-1.058,1.248,3.688,6.063].entries()){
      const z=-4.823;
      box(x,.793,z,.855,1.516,2.667,0x7f5b4e,0xfbe2b5);
      face(x,.856,-3.478,.823,1.273,0xffeccb,'shelf',.68,1.02,[i*.2,0,.235+i*.2,1]);
      for(const f of [-1,1])side(x+f*.438,.856,z,2.648*f,1.274,0xffdfb3,'shelf',.65,1.04,[0,0,.736,1]);
      for(let n=0;n<5;n++){
        const y=.222+n*.321;
        box(x,y,z,.942,.047,2.792,0xffdba9);
        for(let b=0;b<5;b++)face(x-.359+b*.18,y,-3.422,.108,.037,b===2?0xe77341:0xffebd0);
      }
      for(const f of [-1,1]){
        rod([x+.293*f,2.654,-3.88],[x+.293*f,3.12,-3.88],.008,0x564658);
      }
      face(x,2.46,-3.88,.846,.409,0xffefde,'aisle'+[2,1,4,7][i]);
    }
    // Side checkout, small register displays and coffee machine.
    box(-5.786,.485,-3.438,3.39,.971,.796,0xbc7a50);
    box(-5.786,1.008,-3.438,3.471,.102,.899,0xe8cfa9,0xffdfbe);
    for(const x of [-4.655,-5.852]){
      box(x,1.193,-3.457,.114,.334,.159,0x434357);
      box(x,1.408,-3.431,.534,.33,.081,0x3c455c);
      face(x,1.41,-3.379,.474,.273,0x85bcca);
    }
    box(-6.889,1.562,-3.361,.776,1.011,.633,0x252938);
    face(-6.889,1.798,-3.039,.62,.29,0xeac3a4,'h6');
    for(const f of [-1,1]){
      const x=f*7.799;
      box(x,1.78,-4.906,.289,3.59,5.961,0x4b5b7d);
      box(x,1.76,-1.977,.41,3.54,.387,0x435574);
      box(x,1.568,-.283,.211,3.138,.21,0x38415a);
      box(x,1.56,-.989,.17,3.15,1.819,0x2e3853);
    }
    for(const x of panes){
      box(x,1.565,-1.98,.059,3.122,.131,0x465467,0x79869b);
      box(x+.026,1.556,-1.906,.012,3.117,.021,0xb9b7ac);
    }
    for(const [x,w] of [[-5.732,3.81],[2.988,9.339]]){
      box(x,.122,-1.967,w,.242,.244,0x465967);
      box(x,1.179,-1.887,w,.071,.022,0x238499);
      box(x,1.244,-1.887,w,.026,.022,0xe3ae62);
    }
    for(const y of [2.58,3.058])box(0,y,-1.969,15.426,.072,.155,0x536475);
    // Two automatic leaves slide in front of fixed sidelights. No sill,
    // centre mullion, merchandise or parked bicycles in the 2.12 m route.
    floor(door,.027,-2.051,2.276,1.647,0x26374a);
    for(let i=0;i<31;i++)floor(door,.031,-1.282-i*.05,2.176,.013,0x465567);
    box(door,.032,-1.852,2.168,.028,.108,0x9399a4);
    for(const f of [-1,1]){
      const u=door+f*opening*.5;
      for(const dx of [-.513,.513])box(u+dx,1.29,-1.817,.034,2.515,.071,0x354559);
      box(u,.131,-1.812,1.049,.152,.063,0x788796);
      box(u,1.181,-1.786,1.042,.071,.018,0x239a91);
      box(u,1.246,-1.786,1.042,.026,.018,0xe8b24e);
      face(u,1.433,-1.767,.484,.123,white,'h11');
      for(const l of [-1,1])rod([u+f*.284,1.433,-1.768],[u+f*.235,1.433+l*.04,-1.768],.009,0xf5ebce);
    }
    box(door,2.592,-1.85,4.301,.168,.214,0x425266);
    box(door,2.558,-1.713,.356,.089,.081,0x141830);
    box(door,2.558,-1.667,.025,.024,.006,0x5af0c3);
    face(-5.61,1.948,-1.872,.994,1.019,0xffdfcd,'poster');
    face(3.61,1.831,-1.872,.838,.939,white,'flyer');
    face(5.25,1.702,-1.872,.593,.674,0xffdfbc,'poster');
    // A single illuminated fascia with matching trim returning at the sides.
    box(0,3.531,-1.115,16,.76,2.226,0x273b53);
    face(0,3.526,.012,5.254,.704,white,'store',.96,.98);
    for(const f of [-1,1]){
      face(f*5.288,3.526,.012,5.322,.704,white,'store',.96,.98,[.012,0,.026,1]);
      for(const x of [2.63,5.278])box(f*x,3.526,.016,.021,.739,.035,0x44706d);
    }
    box(0,3.137,-1.059,15.882,.031,2.106,0x917867);
    for(let i=0;i<5;i++){
      box(-6.32+i*3.158,3.102,-.39,2.452,.051,.171,0xfff5d3);
      glow(shop,-6.32+i*3.158,3.052,-.37,0xffd59e,2.92,.41,.88);
    }
    box(0,5.801,-2.242,15.8,.13,.155,0x444569);
    for(const f of [-1,1]){
      post(a,f*8.49,-.33,7.49);
      wire([f*8.49,6.55,-.33],[f*16,5.79,-16],1.38,.022);
      box(f*11,5,-5,4.7,10.03,8.746,0x2e3353);
      face(f*11,5,-.618,4.66,10,white,'wall'+(f>0?0:1));
      face(f*9.1,3.873,-.572,1.171,4.68,white,'v'+(f>0?3:5));
    }
    wire([-8.49,7.13,-.33],[8.49,7.42,-.33],1.243,.029);
    wire([-8.49,6.99,-.33],[8.49,7.34,-.33],1.29,.021);
    // Leave an uninterrupted driving lane in front of the convenience store.
    floor(0,.012,1.909,24,.103,0xa5acbc);
    for(const x of [-7.7,-5.9,door-1.31,door+1.31,1.098,3.859,5.954,7.7]){
      box(x,.214,1.639,.106,.428,.106,0x48516b);
      box(x,.352,1.639,.112,.039,.112,0xf6d79b);
    }
    ledge(a);
    for(let j=0;j<3;j++){
      const x=-6.111-j*.539;
      box(x,.445,-1.372,.512,.86,.546,0x596777,0x798a94);
      face(x,.701,-1.096,.366,.148,0x242b3e);
      face(x,.474,-1.093,.318,.122,0xe7efd3,'metal');
    }
    for(const f of [-1,1]){
      const x=door+f*1.31;
      for(let n=0;n<7;n++)floor(x,.015,-1.458+n*.395,.045,.369,0xb2a38d);
      box(x,.332,1.64,.139,.031,.141,0xd1b47f);
    }
  });
  contactShadows(shop,[[1.99,.017,.135,3.94,1.953,.71],[-6.65,.017,-1.36,2.45,.98,.56],
    [-5.122,.017,.068,2.36,.61,.54],[5.021,.017,-.213,2.36,.61,.54]]);
  coffeePair(shop,geom);
  geom(shop,({face})=>{
    for(let j=0;j<panes.length-1;j++){
      const w=panes[j+1]-panes[j],x=panes[j]+w*.5;
      if(j===3){
        for(const f of [-1,1])face(door+f*.53,1.328,-1.832,.986,2.373,0x7593a3);
      }else face(x,1.355,-1.947,w-.035,2.405,0x8ea9b8);
      face(x,2.845,-1.947,w-.035,.461,0xa3baca);
      face(x,2.064,-1.792,w-.046,.065,0xb4ccda);
    }
  },film);
  bicycle(shop,-5.122,.068);bicycle(shop,5.021,-.213,true);
  const cab=taxi(shop);
  // The station montage is deliberately built as four independent sets.
  city(level,-21,.76,3);
  city(square,-27,1,3);
  const {signals,crossingTrain,bus,busLights}=northEntrance(level,square,{geom,glow,post,uv});
  // Separate the waiting figures in both depth and projection. One waits
  // beside the bus stop in the rain, the other is under the station canopy.
  // The only moving passenger walks away along the rear arcade.
  const waitAtStop=pedestrian(square,4,'stand',1,true,1.035);
  waitAtStop.group.position.set(-4.823,.003,-3.456);
  const waitAtEntrance=pedestrian(square,3,'stand',1,false,.958);
  waitAtEntrance.group.position.set(-1.513,.003,-5.148);
  const departing=pedestrian(square,10,'walk',-1,false,.988);
  seed=299595678;
  city(bar,-23,.61,2);
  geom(bar,a=>{
    const {box,quad,rod,face,wire,ball}=a;
    box(0,2.61,-3.05,14.655,5.345,2.782,0x332238);
    face(0,2.627,-1.641,14.62,5.228,white,'wood');
    face(-.408,1.19,-1.61,4.662,2.323,0xffc486,'window');
    for(let j=0;j<19;j++)box(-2.78+j*.257,1.166,-1.511,.056,2.336,.073,0x5a3433);
    for(const y of [.177,1.169,2.186])box(-.466,y,-1.455,4.83,.052,.134,0x482838);
    for(let j=0;j<5;j++){
      const x=-2.231+j*.904;
      box(x,1.883,-1.287,.87,.716,.042,0x242344);
      face(x,1.879,-1.251,.866,.708,0xf5e4d8,'noren'+j);
    }
    box(-.41,2.309,-1.273,5.019,.061,.07,0x875139);
    quad([-7,2.459,-.17],[7,2.459,-.17],[7,3.187,-1.668],[-7,3.187,-1.668],white,'metal');
    box(0,2.42,-.158,14.209,.182,.196,0x4d2d3a);
    box(-.25,3.673,-1.355,5.03,1.03,.398,0x502a2c);
    face(-.25,3.675,-1.143,4.873,.968,white,'h10');
    face(2.889,1.544,-1.6,1.615,1.229,0xe5c6b2,'menu');
    face(-3.99,1.33,-1.59,1.582,1.196,white,'menu');
    for(let i=0;i<7;i++){
      const x=(i-3)*1.798;
      rod([x,2.452,-.179],[x,2.136,-.179],.014,0x241725);
      box(x,2.203,-.187,.247,.087,.267,0x281931);
      box(x,1.484,-.187,.237,.081,.258,0x281930);
      const q=(p,t)=>[x+.268*cos(p)*cos(t),1.851+.397*sin(t),-.187+.268*sin(p)*cos(t)];
      for(let j=0;j<40;j++)for(let k=0;k<14;k++){
        const d=PI*1.254-j*PI/20,e=d-PI/20,v=-1.164+k*.1664;
        const l=.57+.32*sin(d-.51)+.19*cos(v);
        quad(q(d,v),q(e,v),q(e,v+.1664),q(d,v+.1664),0xffe1bd,'paper',l*.87,l,[j%20/20,k/14,(j%20+1)/20,(k+1)/14]);
      }
      glow(bar,x,1.831,.127,0xff411a,1.751,.27);
    }
    for(let j=0;j<11;j++){
      const x=2.274+j*.166;
      const k=pick([0x453126,0x372438,0x2d3841]);
      rod([x,.655,-1.248],[x,.957,-1.248],.073,k,.069,10);
      rod([x,.949,-1.248],[x,1.077,-1.248],.071,k,.022,10);
      box(x,1.091,-1.247,.051,.046,.052,0x926949);
      face(x,.8,-1.168,.109,.147,0xd4b283,'menu');
    }
    box(3.097,.615,-1.202,2.019,.076,.404,0x794135);
    box(-3.296,.525,-.076,1.04,1.049,.29,0x552938);
    face(-3.295,.579,.078,.944,.803,white,'menu');
    wire([-7,4.373,-.476],[7,4.322,-.476],.672);
    for(let j=0;j<4;j++){
      const x=11.4+j*6.848;
      box(x,4,-2.76,6.628,8,6.4,0x292d55);
      face(x,4,.455,6.59,7.94,white,'wall'+(1+j));
      face(x,2.937,.48,5.933,1.262,white,'h'+(4+j));
      a.side(x-3.36,4,-2.76,6.39,7.935,0xe4eeff,'wall'+(5-j));
      a.side(x-3.57,3.4,.05,1.41,5.64,white,'v'+(1+j));
      box(x-3.549,3.41,.05,.242,5.713,1.49,0x3c3444);
      a.side(x-3.693,3.4,.05,1.41,5.64,white,'v'+(1+j));
    }
    for(let j=0;j<3;j++){
      const x=7.51+j*4.51;
      box(x,1.52,1.41,.128,3.04,.114,0x292846);
      box(x,2.98,1.41,.47,.171,.211,0xffd1a4);
      glow(bar,x,2.897,1.483,0xff8c4c,1.82,.58);
    }
  });
  bicycle(bar,4.076,.431);
  city(home,-27,.42,3);
  geom(home,a=>{
    const {box,face,wire,rod,quad}=a;
    for(let j=0;j<5;j++)for(const f of [-1,1]){
      const x=f*(5.94+j*.932),z=-3.71-j*5.119,h=4.9+R()*3.495;
      box(x,h/2,z,5.655,h,4.04,0x343d60);
      face(x,h/2,z+2.03,5.58,h,white,'plaster');
      face(x,h-.987,z+2.044,2.173,1.324,0x353656,'window');
      box(x,h-1.934,z+2.384,3.684,.134,.921,0x293151);
      box(x,h-1.712,z+2.829,3.68,.428,.08,0x3e4667);
      for(let l=-5;l<=5;l++)box(x+l*.342,h-1.429,z+2.828,.03,.386,.03,0x18213c);
      box(x,h-1.24,z+2.818,3.68,.04,.049,0x273054);
      box(x,1.221,z+2.153,1.428,2.44,.1,0x19253c);
      box(x,h+.087,z,6.119,.219,4.41,0x151c39);
      if(j%2===0)post(a,x-f*2.47,z+2.333,7.122);
    }
    for(let k=0;k<5;k++)wire([-3.47,6.158+k*.234,-1.339],[3.47,6.233+k*.172,-1.339],.638+k*.14,.018);
    for(const f of [-1,1])for(let k=0;k<5;k++)wire([f*3.47,6.162+k*.202,-1.339],[f*6.252,5.862+k*.252,-16.658],1.159,.018);
    box(-.162,3.312,-15.4,8.04,6.624,3.274,0x263050);
    face(-.162,3.312,-13.743,7.979,6.49,0xc4bdd1,'plaster');
    box(-.162,6.659,-15.4,8.42,.236,3.662,0x172340);
    for(let i=0;i<3;i++){
      const x=-2.658+i*2.51;
      face(x,4.983,-13.721,2.182,1.89,0x373957,'window');
      face(x,1.791,-13.721,2.182,1.89,0x3f3d55,'window');
    }
    box(-.148,3.912,-13.257,7.916,.163,1.192,0x262e46);
    box(-.148,4.614,-12.699,7.922,.067,.09,0x19213a);
    for(let j=0;j<39;j++)box(-3.93+j*.201,4.221,-12.704,.023,.753,.023,0x242a45);
    box(1.925,2.469,-6.034,.08,4.934,.088,0x384260);
    box(1.428,4.929,-6.031,1.129,.125,.175,0x778292);
    box(.974,4.824,-6.015,.413,.081,.204,0xffedc1);
    glow(home,.987,4.765,-6.013,0xffac70,2.437,.88);
  });
  const reflectWindow=lastWindow(home,geom,glow);
  const lastLight=geom(home,({face})=>face(-.148,4.983,-13.677,2.187,1.89,0xffd7b3,'window'));
  const lastGlare=glow(home,-.146,4.976,-13.276,0xf59e52,5.317,.64);
  const ss=T.MathUtils.smoothstep;
  return function update(t,camera,state){
    const id=t<56.08?0:t<69.933?1:t<73.439?2:t<76.767?3:t<80.341?4:5;
    scenes.forEach((o,i)=>o.visible=i===id);
    const girl=kit.girl,umb=kit.umbrella;
    // Keep both reflections in the frame saved for the dissolve into the shop.
    pair=state.shot==='streets-3';
    girl.visible=umb.visible=id<2;
    if(kit.rain.material.uniforms.shop)kit.rain.material.uniforms.shop.value=id===1?1:0;
    const a=id===0?.08:-.37;
    girl.position.set(id===0?.139:-.319,0,id===0?1.111:.794);
    girl.rotation.y=a;
    const beat=state.beat||0;
    function shot(x,y,z,tx,ty,tz,fov,focus,aperture=1.11){
      const amp=Math.min(1,focus/3);
      camera.position.set(x+amp*.014*sin(t*1.571),y+amp*(.019*sin(t*1.731)+beat*.023),z);
      camera.lookAt(tx,ty,tz);
      camera.rotateZ(.0023*sin(1.457*t)+.0034*beat);
      camera.fov=fov+Math.max(0,1.35-camera.aspect)*17;
      state.focus=focus;
      state.aperture=aperture;
    }
    if(id===0){
      memory.update(t,state.rain);
      crowd.forEach(({group:g,update,x,z,v,size},i)=>{
        const travel=(t-47)*v,along=x+travel;
        g.visible=Math.abs(along)<22;
        const path=z+.094*sin(.41*travel+i*2.76);
        const clear=1-ss(Math.abs(Math.abs(along)-8.16),.32,1.44);
        g.position.set(along,.004,path+clear*(v>0?.18:-.086));
        update((t-47)*Math.abs(v)/(1.19*size)+i*1.761,state.rain);
      });
      // The last through vehicles clear the crossing before walk is lit.
      const phase=t<42.56?0:t<43.86?1:2;
      lamps.forEach((pair,i)=>pair.forEach(light=>light.visible=i===phase));
      walk[0].visible=t>=44.82;walk[1].visible=!walk[0].visible;
      crossingFoot.forEach(({group:g,update,x,z,v},i)=>{
        const dt=Math.max(0,t-45.03-i*.233);
        const stride=dt-.29*(1-Math.exp(-dt/.29));
        const along=x+v*stride;
        g.position.set(along,.003,z+(-17.24-z)*ss(Math.abs(along),4.29,6.67));
        update(stride*Math.abs(v)/1.16+i*1.47,state.rain);
      });
      const approach=-23.19-.67*Math.max(0,44.41-t)**2;
      const outbound=-21.3-(t-41)*4.32;
      const braking=11.038+.715*Math.max(0,44.73-t)**2;
      traffic[0]((42.33-t)*5.1,-12.038,0,(t-42.33)*5.1);
      traffic[1]((t-41.52)*5.37,-14.971,PI,(t-41.52)*5.37);
      traffic[2](1.768,approach,PI*.5,approach);
      traffic[3](-1.759,outbound,-PI*.5,-outbound);
      traffic[4](braking,-12.038,0,-braking);
      if(t<49.06){
        const u=ss(t,40.32,49.77),angle=-.501+.836*u,r=10.72-u*5.62;
        shot(sin(angle)*r,4.87-3.676*u,1.111+cos(angle)*r,.11,1.14+.66*u,-2.66+2.124*u,51-6*u,r,1.32);
      }else if(!pair){
        const u=ss(t,48.48,53.26);
        shot(1.587-2.483*u,1.38+.23*u,4.493-.471*u,.111,1.381,.935,36.5,3.233,2.34);
      }else{
        const u=ss(t,52.33,56.47);
        shot(-.631+.764*u,.994+.461*u,4.011-.491*u,-.231,-.761,1.051,41.5,2.034,1.03);
      }
    }else if(id===1){
      const drive=(t-67.92)*7.64;
      cab(-drive,3.178,0,drive);
      if(t<62.95){
        const u=ss(t,55.631,63.822);
        shot(-4.612+6.239*u,1.562-.627*u,10.381-3.362*u,.377,1.68-.16*u,-.42,47.34,9.27-2.34*u,1.64);
      }else if(t<66.45){
        // A short, tripod-mounted push. Keep the label plane in focus with
        // no roll, beat offsets or camera bob on this macro insert.
        const u=T.MathUtils.smootherstep(t,62.95,66.45);
        camera.position.set(1.622+.05*u,.738-.026*u,1.214-.04*u);
        camera.lookAt(1.692,.557,.542);
        state.focus=Math.hypot(camera.position.x-1.692,camera.position.y-.557,camera.position.z-.581);
        camera.fov=Math.max(32,2*Math.atan(.183/(.612*camera.aspect))*180/PI);
        state.aperture=2.41;
      }else{
        const u=ss(t,66.022,70.523);
        shot(3.71-1.73*u,1.152+.209*u,8.349-.364*u,.21,1.537,.63,36.5,7.63,2.14);
      }
    }else if(id===2){
      const u=ss(t,69.74,73.61);
      crossingTrain.position.set(36.43-19.1*(t-69.933),0,-3.33);
      for(const {h,bulb,f} of signals)h.visible=bulb.visible=f*sin((t-69.933)*6.518+.21)>=0;
      shot(-1.37-1.016*u,1.492+.463*u,5.78-.749*u,-1.659-.149*u,2.667,.246,47.8,5.35-u*.7,1.83);
    }else if(id===3){
      const u=ss(t,73.15,77.02);
      bus.position.set(5.573-2.202*u,0,-.71);
      for(const hub of bus.userData.hubs)hub.rotation.z=2.202*u/.52;
      busLights.forEach((s,i)=>s.position.copy(V(-4.666,.769,i>0?.79:-.79).applyEuler(bus.rotation)).add(bus.position));
      waitAtStop.update(t,state.rain);
      waitAtEntrance.update(t,state.rain);
      departing.group.position.set(-7.986-.935*(t-73.439),.004,-6.751-.127*(t-73.439));
      departing.update(t*.796,state.rain);
      shot(-5.081+1.392*u,1.331+.401*u,8.159-.732*u,-1.224,3.594,-7.743,37,15.79,1.18);
    }else if(id===4){
      const u=ss(t,76.41,80.636);
      shot(-3.36+1.49*u,1.331+.391*u,3.18-.728*u,-.592+.67*u,1.857,.026,42,3.451-.683*u,1.863);
    }else{
      const u=ss(t,80.11,84.112);
      lastLight.visible=lastGlare.visible=t<82.837;reflectWindow(lastLight.visible);
      shot(-1.212+1.11*u,1.474+.597*u,1.019-3.516*u,-.137,4.411,-12.744,37.562-7.23*u,14.128-3*u,1.562);
    }
  };
}
