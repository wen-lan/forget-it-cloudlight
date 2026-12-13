import {starGlare} from './star-glare'
import * as T from 'three';

// A small hand-painted texture sheet shared between both cuts. The opaque
// metal, lettering, glass reflections and signal lenses never need a repaint.
function northAtlas(uv){
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=2048;
  const c=canvas.getContext('2d');
  let seed=5134327;
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const fill=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
  function grad(x,y,w,h,colors,horizontal=false){
    const g=c.createLinearGradient(x,y,horizontal?x+w:x,horizontal?y:y+h);
    colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));fill(x,y,w,h,g);
  }
  function type(txt,x,y,size,width,color='#edebe0',weight=600,family='Arial'){
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.font=weight+' '+size+'px '+family+',"Yu Gothic","Meiryo","Microsoft YaHei",sans-serif';
    c.fillText(txt,x,y,width);
  }
  function line(x,y,u,v,s,color){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=s;c.stroke()}
  function disc(x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function soft(x,y,w,h,color){
    c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');disc(0,0,1,g);c.restore();
  }
  function drips(w,h,n){
    for(let j=0;j<n;j++){
      const x=w*r(),y=h*r(),v=1+17*r()**3;
      fill(x,y,.35+r(),v,'#d1eaff35');fill(x-.65,y+v,1.7,1,'#eeffff6d');
    }
  }
  function tile(id,x,y,w,h,fn){
    uv[id]=[(x+2)/2048,1-(y+h-2)/2048,(x+w-2)/2048,1-(y+2)/2048];
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn(w,h);c.restore();
  }
  tile('northName',0,0,1648,332,(w,h)=>{
    grad(0,0,w,h,['#323845','#252a37','#202538','#1a2339','#3e4750']);
    for(let y=5;y<h;y+=4)fill(0,y,w,1,'#12172355');
    for(let x=5;x<w;x+=84)fill(x,0,1,h,'#d6c1ac0b');
    for(let j=1;j<7;j++)soft(j*237,2,170,218,'#b2abba3e');
    c.save();c.shadowColor='#aaf6c7';c.shadowBlur=12;
    c.translate(68,79);c.scale(1.26,1.26);c.fillStyle='#58d785';
    c.fill(new Path2D('M0 53H36V72Q36 83 47 83H52Q61 83 61 73V0H141Q176 0 176 35Q176 57 151 64L186 116H143L111 66H98V80Q98 116 50 116Q0 116 0 77ZM98 25V44H130Q141 44 141 34Q141 25 130 25Z'));
    c.restore();
    c.shadowBlur=11;c.shadowColor='#bbd9e962';
    [...'吉祥寺駅'].forEach((ch,i)=>type(ch,457+212*i,142,182,193,'#e4ede7',600,'"Yu Gothic"'));
    type('Kichijōji Station',773,268,57,690,'#bcced7',500);
    fill(1252,73,3,190,'#83939b');
    type('北 口',1431,146,102,278,'#e4dcbb');
    type('North Exit',1431,241,38,267,'#c7c3b2',500);
    drips(w,h,364);
  });
  tile('platformStop',1650,0,398,808,(w,h)=>{
    grad(0,0,w,h,['#cad6d9','#91a6be','#5d7292']);
    grad(4,4,w-8,124,['#143a53','#217889']);
    disc(62,66,43,'#add1d4');type('1',62,71,68,70,'#162f47',700);
    type('関東バス',242,54,47,241);type('KANTO BUS',246,99,19,207,'#e3e0d8');
    fill(0,128,w,9,'#a64253');
    type('吉祥寺駅北口',199,193,49,351,'#1e2c44',800);
    type('Kichijoji Sta. North Exit',199,236,22,351,'#162f45');
    fill(16,272,364,62,'#253551');
    type('運行予定時刻表',199,305,29,350,'#d1dee8');
    for(let i=0;i<2;i++){
      let x=21+i*183;
      fill(x,343,172,29,i?'#924859':'#2a5461');
      type(i?'土休日':'平日',x+86,359,17,164);
      for(let j=0;j<18;j++){
        const y=375+20*j;fill(x,y,172,19,j%2?'#d0d0c0':'#b5c1c3');
        fill(x,y,32,19,'#587083');type(''+(j+6),x+16,y+11,14,31);
        for(let p=0;p<6;p++)if(r()>.25)type(''+(p*10+Math.floor(r()*9)),x+46+p*22,y+12,12,21,'#273552');
      }
    }
    fill(20,746,357,38,'#435270');type('バスのご案内　 /　 Bus Information',199,767,15,342);
    drips(w,h,502);
  });
  tile('wayfind',0,334,1648,210,(w,h)=>{
    grad(0,0,w,h,['#232e40','#1c2231','#2c3341']);
    fill(5,5,860,9,'#44bf75');fill(885,5,758,9,'#578ea5');
    type('↑',91,114,139,120,'#f7f1d7');
    for(let i=0;i<3;i++){
      const x=[147,273,934][i];fill(x,46,111,114,['#e88038','#ffd265','#47acc3'][i]);
      fill(x+11,57,89,92,'#e7e2d5');type(['JC','JB','IN'][i],x+55,104,53,79,'#16263c',800);
    }
    type('中央改札',595,87,77,390);type('Central Gate',591,160,33,369);
    type('京王井の頭線',1277,87,69,407);type('Keio Inokashira Line',1277,159,33,390);
    type('↑',1563,114,129,117);
  });
  tile('terminal',0,546,832,144,(w,h)=>{
    fill(0,0,w,h,'#171827');c.shadowColor='#ff9714';c.shadowBlur=6;
    type('吉祥寺駅北口',414,62,83,751,'#fac05c',600);
    type('KICHIJOJI STA. NORTH EXIT',417,121,22,656,'#eeae54',500);
    c.shadowBlur=0;
    for(let y=0;y<h;y+=5)fill(0,y,w,1,'#26243e8f');
    for(let x=0;x<w;x+=5)fill(x,0,1,h,'#26243e87');
  });
  tile('atrium',836,546,812,144,(w,h)=>{
    grad(0,0,w,h,['#50343a','#2d262d','#322735']);
    type('atré',182,67,116,316,'#ffe4b9',500,'Georgia');
    type('アトレ吉祥寺',570,69,52,410,'#f4d2ac',500);
  });
  tile('map',0,694,360,496,(w,h)=>{
    grad(0,0,w,h,['#b4c9d3','#d7d1c2','#8e9eb0']);fill(0,1,w,81,'#245069');
    type('周辺案内図',180,33,36,341);type('AREA INFORMATION',182,63,15,286);
    for(let i=0;i<6;i++)for(let j=0;j<7;j++){
      let x=i*55+10,y=j*49+95;fill(x,y,51,44,r()>.32?'#8197a0':'#708678');
      fill(x+4,y+6,27,23,'#5a7381');fill(x+6,y+34,27,3,'#d1d4be');
    }
    line(0,179,w,333,12,'#eec057');line(154,78,206,h,10,'#e6c688');
    disc(179,258,17,'#ac363b');disc(179,258,6,'#e7d8b9');
    fill(5,445,w-10,45,'#203960');type('i    Information',180,468,26,318);
  });
  tile('cafeWall',364,694,906,496,(w,h)=>{
    grad(0,0,w,h,['#443d52','#cc996e','#d3a681','#8c6c63','#44334b']);
    for(let i=0;i<6;i++)soft(70+150*i,147,117,124,'#ffdda6bf');
    for(let j=0;j<3;j++){
      const x=17+j*298;
      fill(x,148,267,282,'#63454a');
      for(let k=0;k<4;k++){
        const y=174+59*k;fill(x+12,y,243,47,'#41374a');
        for(let t=0;t<26;t++){
          let m=10+35*r();fill(x+14+9*t,y+46-m,7,m,['#b46055','#898c87','#e9b477','#b1907b'][r()*4|0]);
        }
        fill(x+12,y-3,243,3,'#efbd85');
      }
    }
    for(let j=0;j<3;j++){
      const x=152+301*j;
      line(x,0,x,125,3,'#453245');fill(x-45,109,90,18,'#544050');
      fill(x-40,127,80,6,'#fff3c7');soft(x,135,98,103,'#ffc06c73');
    }
    fill(0,432,w,h-432,'#372b3e');fill(0,428,w,6,'#b27a56');
  });
  tile('rainDoor',1273,812,394,570,(w,h)=>{
    grad(0,0,w,h,['#234369b2','#689cb743','#507cac94','#23395491','#142549ce']);
    for(let i=0;i<13;i++){
      let x=r()*w;
      line(x,0,x+54,h,1+39*r()**4,'#b7cfff20');
    }
    for(let i=0;i<5;i++){
      let x=r()*w;fill(x,243,2+12*r(),115*r(),r()>.3?'#e7ac772a':'#fbd7c14b');
    }
    drips(w,h,1019);
  });
  tile('wetAlloy',1273,694,374,114,(w,h)=>{
    grad(0,0,w,h,['#d0e2ec','#7489a9','#3b495e','#303750','#566372','#bac7d4'],true);
    drips(w,h,230);
  });
  for(let i=0;i<2;i++)tile('levelLamp'+i,1670,815+i*373,374,372,(w,h)=>{
    const g=c.createRadialGradient(180,220,0,185,187,189);
    ['#961722','#70101d','#340e20','#160f1c','#060b14'].forEach((k,j)=>g.addColorStop(j/4,k));
    disc(187,186,186,g);
    for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++){
      const d=Math.hypot(x,y);if(d>12.65)continue;
      const px=187+13*x,py=186+13*y;
      disc(px,py,6,i?'#f82519':'#240b17');disc(px,py+1,4.5,i?'#ff6846':'#471428');
      if(i)disc(px,py+2,2.5,'#ffb283');
    }
    if(!i){
      grad(25,134,320,56,['#947aa42c','#b3caff19','#61334221']);
      soft(108,258,97,81,'#ef383736');soft(191,95,132,151,'#070917c0');
      line(67,171,108,163,5,'#d464665c');line(242,157,312,161,6,'#a4819243');
    }
    drips(w,h,150);
  });
  tile('parting',0,1194,1256,850,trainArt);
  function trainArt(w,h){
    grad(0,0,w,h,['#2d344e','#687690','#99a5b8','#6d84a2','#495d84','#62718d','#384965','#384463','#222d49']);
    for(let i=0;i<281;i++)fill(0,r()*h,w,.66,'#aac7f123');
    for(let i=0;i<18;i++)fill(r()*w,0,17*r(),h,'#688ab020');
    for(const y of [42,143,155,513,697,708,782,826]){
      fill(0,y,w,4,'#273856');fill(0,y-3,w,3,'#98acbc');
    }
    grad(0,528,w,72,['#f8a160','#e97c3e','#c04d2a']);fill(0,611,w,15,'#d46835');
    fill(0,813,w,37,'#1a1f34');
    function pane(x,y,width,height,door){
      c.save();c.beginPath();c.roundRect(x,y,width,height,21);c.clip();
      fill(x,y,width,height,'#11172c');c.beginPath();c.roundRect(x+10,y+10,width-20,height-20,14);c.clip();
      grad(x,y,width,height,['#d2a886','#ebd2a2','#b39b90','#967579','#626475','#495173']);
      fill(x,y+21,width,12,'#ffebc3');fill(x,y+51,width,6,'#ae8372');
      if(!door){
        fill(x+44,y+82,width-88,68,'#ead7aa');
        for(let i=0;i<6;i++){
          const u=x+52+i*101;fill(u,y+88,83,56,['#b09881','#8c9695','#b97765'][i%3]);
          fill(u+9,y+94,48,4,'#e2d2b7');fill(u+9,y+103,24,3,'#f1dcbd');
        }
        fill(x+42,y+161,width-84,160,'#393b56');fill(x+42,y+169,width-84,142,'#4b4c69');
        fill(x+42,y+185,width-84,8,'#b7a596');
        for(let i=0;i<8;i++){
          const u=x+54+87*i;line(u,y+4,u,y+60,6,'#554853');
          line(u,y+60,u-15,y+85,7,'#4b4051');line(u,y+60,u+15,y+85,7,'#4b4051');line(u-17,y+85,u+18,y+85,8,'#4b4051');
        }
        for(const u of [x+96,x+width/2,x+width-96]){
          fill(u,y,6,height,'#725868');fill(u,y,2,height,'#d4c6b2');
        }
        fill(x,y+132,width,5,'#3f3649');
      }else{
        fill(x+23,y+99,width-52,171,'#564f5d');fill(x+28,y+111,width-63,151,'#6d6670');
        fill(x+53,y+99,6,176,'#9a8d82');fill(x+10,y+182,width-20,16,'#d4a481');
      }
      for(let i=0;i<29;i++)fill(r()*width+x,y,1+31*r(),height,'#a7c9e319');
      grad(x,y,width,height,['#f9debc3b','#a8cde329','#638cbd2d','#28386899']);
      c.restore();
    }
    for(let i=0;i<2;i++){
      const x=36+207*i;
      fill(x,123,207,659,'#1e2536');fill(x+5,130,197,646,'#72849a');
      fill(x+6,201,192,569,'#8490a3');fill(x+6,528,193,72,'#d87440');fill(x+6,610,193,15,'#d56833');
      fill(x+11,633,186,128,'#62708c');pane(x+21,186,165,312,true);
      fill(x+57,219,84,13,'#419674');fill(x+61,221,72,6,'#d4d6b9');
    }
    fill(34,781,417,11,'#b1bdc5');pane(497,181,727,321,false);
    drips(w,h,1936);
  }
  tile('rapidLED',1260,1935,362,108,()=>{
    fill(0,0,362,108,'#13182a');type('快速  高尾',181,57,60,323,'#fbb269');
    for(let j=0;j<108;j+=4)fill(0,j,362,1,'#2223337a');
  });
  tile('alarm',1258,1386,407,207,()=>{
    fill(0,0,407,207,'#ceb888');fill(8,8,391,77,'#b32a2e');
    type('非常ボタン',204,47,54,390);type('踏切に異常を感じたら',201,118,31,372,'#2e2638');
    type('押してください',203,170,39,369,'#2e2638');
  });
  tile('stationSkin',1258,1598,788,334,(w,h)=>{
    grad(0,0,w,h,['#27334b','#5a5660','#605664','#353b52','#222c43']);
    for(let i=0;i<1800;i++)fill(w*r(),h*r(),.7+3*r(),135*r(),'#d6cfd209');
    for(let i=0;i<10;i++)fill(i*79,0,1,h,'#12192861');
    for(let i=0;i<5;i++)fill(0,i*89,w,1,'#1416236a');
    for(let i=0;i<4;i++)soft(96+i*198,h,119,369,'#f1a96d93');
    drips(w,h,194);
  });
  const map=new T.CanvasTexture(canvas);map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
  const panel=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide});
  const glass=panel.clone();glass.transparent=true;glass.forceSinglePass=true;glass.depthWrite=false;
  const lens=panel.clone();lens.alphaTest=.5;
  return {panel,glass,lens};
}

// Both red modules retain a solid lens and flange underneath the lit layer.
// Wet rolled lips catch a narrow band of reflected sky along the hoods.
function crossing(level,{geom,glow,post,uv},{panel,lens}){
  const signals=[],dull=0x141727,bright=0xb5c7da,steel=0x606b82;
  geom(level,a=>{
    const {box,rod,face,wire,ball,quad}=a;
    for(const s of [-1,1]){
      const x=s*2.73,z=s===-1?.22:-6.4;
      const pillar=(a,b,r,c)=>rod([x,a,z],[x,b,z],r,c,r,16);
      pillar(.031,4.63,.085,0x232239);
      for(let j=0;j<10;j++)pillar(.14+j*.436,.355+j*.436,.087,0xf7b943);
      for(const y of [1.3,1.65,2.314,2.91,3.29,3.953,4.131,4.595]){
        pillar(y,y+.048,.101,steel);pillar(y+.04,y+.051,.103,bright);
        box(x-.096,y+.023,z,.057,.036,.098,dull);
      }
      ball(x,4.645,z,.097,.038,.093,steel);
      rod([x-.085,1.14,z-.052],[x-.12,3.06,z-.033],.021,dull);
      box(x,3.082,z+.021,1.007,.098,.109,0x343949);
      box(x,3.106,z+.081,.985,.026,.011,steel);
      box(x,3.05,z+.108,.17,.276,.093,dull);
      for(const f of [-1,1]){
        const p=(t,k,d)=>[x+t*.807-k*f*.59,4.021+t*.59*f+k*.807,z+.146+.022*f+d];
        function strip(t,u,l,h,col,d,lo=.77,hi=1.05){
          quad(p(t,l,d),p(u,l,d),p(u,h,d),p(t,h,d),col,'flat',lo,hi);
        }
        strip(-.965,.965,-.134,.134,0x202534,0);
        strip(-.965,.965,.124,.134,0x95877b,.002);
        for(let j=-4;j<=4;j++){
          const t=j*.21;
          strip(t-.104,t+.104,-.12,.12,j%2?0x1c1824:0xfbc145,.005,.8,1.08);
          strip(t-.104,t+.104,.111,.12,j%2?0x625660:0xffde82,.007);
          if(!(j%2))for(let i=0;i<5;i++)strip(t-.09+i*.038,t-.087+i*.038,-.11,.11,0xe8b142,.006);
        }
        for(const v of [-1,1]){
          quad(p(-.965,.133*v,-.036),p(.965,.133*v,-.036),p(.965,.133*v,.002),p(-.965,.133*v,.002),0x31344b);
          const b=p(v*.876,0,.011);ball(...b,.015,.015,.011,0x826b56,6,4);
        }
        const X=x+.34*f,y=3.052;wire([x,2.835,z-.025],[X,3.01,z-.118],.136,.019,dull);
        const cylinder=(a,b,r,c,r2=r)=>rod([X,y,z+a],[X,y,z+b],r,c,r2,32);
        cylinder(-.165,.059,.15,0x252739,.265);
        cylinder(.058,.18,.265,0x292938);
        cylinder(.174,.196,.27,steel,.266);
        cylinder(.195,.225,.266,dull,.255);
        ball(X,y,z+.222,.256,.256,.014,0x0c101c,32,6);
        cylinder(.229,.241,.199,0x484758,.187);
        cylinder(.24,.25,.187,0x171425,.179);
        for(let j=0;j<6;j++){
          const t=j*Math.PI/3;ball(X+.226*Math.cos(t),y+.226*Math.sin(t),z+.24,.011,.011,.014,steel,6,4);
        }
        const pt=(a,r,d)=>[X+r*Math.cos(a),y+r*Math.sin(a),z+.222+d*(.12+.165*Math.sin(a))];
        for(let j=0;j<23;j++){
          const a=-.19+j*(Math.PI+.38)/23,b=a+(Math.PI+.38)/23;
          const arc=(r,d,c,e,k)=>quad(pt(a,r,d),pt(b,r,d),pt(b,c,e),pt(a,c,e),k);
          arc(.212,0,.212,1,0x0d101d);arc(.222,0,.222,1,0x262939);
          arc(.212,1,.222,1,Math.sin(a)>.71?0x748099:0x363a53);
          arc(.222,.92,.222,.98,0x555a69);
        }
        const pane=(a,n,k)=>a.face(X,y,z+.253+n*.002,.36,.36,k,'levelLamp'+n,.872,1.23);
        geom(level,a=>pane(a,0,0xffffff),lens);
        const bulb=geom(level,a=>pane(a,1,new T.Color(2,1,1)),lens);
        const h=glow(level,X,y,z+.532,0xff120b,1.68,.79);
        starGlare(bulb,X,y,z+.283,0xff8e61,1.72,.586)
        signals.push({bulb,h,f});
      }
      box(x,4.023,z+.194,.106,.144,.011,0x302635);
      for(const y of [3.985,4.061])ball(x,y,z+.207,.021,.021,.016,steel);
      // Counterweight housing and the emergency button unit.
      box(x,.613,z,.489,1.208,.437,0x515063);
      box(x,.631,z+.229,.403,1.032,.048,0x33354b);
      box(x,1.232,z,.531,.067,.479,steel);
      face(x,.45,z+.26,.322,.496,0xda9c53,'hazard');
      box(x-.148,1.696,z+.126,.292,.374,.216,0xb3392b);
      box(x-.148,1.897,z+.136,.321,.049,.296,0xcb4b33);
      ball(x-.148,1.671,z+.235,.081,.081,.022,dull);
      ball(x-.148,1.671,z+.244,.058,.058,.032,0xd92923);
      geom(level,a=>a.face(x-.148,1.802,z+.238,.243,.102,0xffffff,'alarm'),panel);
      const hinge=x-s*.307;
      box(hinge,.962,z,.194,.273,.275,0x252d40);
      ball(hinge,.952,z+.147,.101,.101,.066,steel);
      ball(hinge,.952,z+.202,.037,.037,.021,dull);
      const arm=(u,h,d,c)=>rod([u,h,z],[d,h,z],c===0x202237?.043:.046,c,c===0x202237?.043:.046,10);
      arm(-2.532,.974,2.532,0x202237);
      for(let j=0;j<12;j++)arm(-2.52+j*.42,.974,-2.31+j*.42,0xf4b849);
      for(let j=-1;j<=1;j++){
        box(j*1.68,.964,z+.038,.162,.078,.028,0x7b392e);
        box(j*1.68,.972,z+.055,.126,.035,.008,0xf74e31);
      }
      post(a,s*5.832,-3.875,6.81);
      wire([s*5.832,6.64,-3.875],[s*19,6.306,-4.5],.953);
      for(const y of [.55,.854])box(s*6.3,y,-.177,5.329,.066,.077,0x707791);
      for(let j=0;j<5;j++)box(s*(3.9+j*1.297),.442,-.186,.071,.883,.086,0x4c5666);
    }
    for(let j=0;j<4;j++)wire([-14,5.683+j*.23,-3.91],[14,5.76+j*.31,-3.91],.853+j*.094,.015);
    for(const z of [-2.49,-3.71])box(0,.054,z,33,.11,.123,0x545776);
  });
  const crossingTrain=new T.Group();level.add(crossingTrain);
  geom(crossingTrain,({box,rod})=>{
    for(let j=-2;j<=2;j++){
      const x=j*18.173;
      box(x,2.331,0,17.933,3.374,2.9,0x637292,0x8490a6);
      box(x,.634,0,16.612,1.05,2.741,0x20263a);
      box(x,4.143,0,12,.244,2.365,0x353d68);
      box(x,4.036,1.38,17.953,.051,.161,0x859bb7);
      for(const f of [-1,1]){
        box(x+f*8.981,2.205,.002,.189,2.88,2.132,0x211e32);
        for(const dx of [-1,1])rod([x+f*6.9+dx,.49,1.17],[x+f*6.9+dx,.49,1.33],.37,0x1c2034,.37,12);
        box(x+f*6.9,.406,1.334,2.755,.439,.069,0x272c42);
      }
    }
  });
  geom(crossingTrain,({face})=>{
    for(let j=-2;j<=2;j++){
      for(let k=0;k<4;k++)face(j*18.173+(k-1.5)*4.482,2.33,1.459,4.483,3.373,0xd1cee3,'parting',.73,.92);
      face(j*18.173-2.13,3.621,1.463,.912,.255,0xffdda7,'rapidLED');
    }
  },panel);
  // A second, much dimmer layer of glass for this passing train only.
  // People overlap the far-side advertisements and remain within the
  // rounded light opening. Most windows have an unbroken sightline.
  const ghosts=document.createElement('canvas');
  ghosts.width=1024;ghosts.height=512;
  const ctx=ghosts.getContext('2d');
  for(let k=0;k<4;k++){
    const ox=(k%2)*512,oy=(k>>1)*256;
    uv['passing'+k]=[ox/1024,1-(oy+252)/512,(ox+512)/1024,1-oy/512];
    ctx.save();ctx.translate(ox,oy);
    ctx.beginPath();ctx.roundRect(0,0,512,252,9);ctx.clip();
    function figure(x,y,s,flip,hair,strap){
      ctx.save();ctx.translate(x,y);ctx.scale(s*flip,s);
      ctx.fillStyle='#192039';
      const shape=new Path2D('M-25 11 C-31 -16 -23 -37 -1 -37 Q25 -36 24 -9 L29 2 L25 4 Q25 21 10 21 L11 33 Q42 37 43 58 L52 231 L-54 231 L-47 63 Q-46 38 -15 33 L-13 19 Z');
      ctx.fill(shape);
      if(hair)ctx.fill(new Path2D('M-24 -20 Q-38 8 -32 54 L-12 48 L-7 10 L13 -16 L21 3 Q25 -6 22 -21 Z'));
      ctx.strokeStyle='#192039';ctx.lineWidth=16;ctx.lineCap='round';
      if(strap){
        ctx.beginPath();ctx.moveTo(22,59);ctx.lineTo(56,8);ctx.lineTo(48,-54);ctx.stroke();
      }else{
        ctx.beginPath();ctx.moveTo(21,64);ctx.lineTo(40,98);ctx.lineTo(78,56);ctx.stroke();
        ctx.translate(80,51);ctx.rotate(.29);ctx.fillRect(-6,-19,12,29);
      }
      ctx.restore();
    }
    if(k===0)figure(153,124,1,1,true,false);
    if(k===1){figure(349,97,1.07,-1,false,true);figure(122,210,.95,1,true,false)}
    if(k===2)figure(402,184,.96,-1,false,false);
    if(k===3){figure(139,191,.91,1,false,false);figure(312,213,.95,-1,true,false)}
    ctx.globalCompositeOperation='source-atop';
    const veil=ctx.createLinearGradient(0,30,0,255);
    veil.addColorStop(0,'#ffd6a52e');veil.addColorStop(1,'#4563916e');
    ctx.fillStyle=veil;ctx.fillRect(0,0,512,252);
    for(const x of [63,256,449]){ctx.fillStyle='#ffdaaf4a';ctx.fillRect(x,0,4,252)}
    ctx.restore();
  }
  const silhouettes=new T.CanvasTexture(ghosts);
  silhouettes.colorSpace=T.SRGBColorSpace;silhouettes.anisotropy=4;
  const riders=new T.MeshBasicMaterial({map:silhouettes,depthWrite:false,transparent:true,
    opacity:.78,side:T.DoubleSide,forceSinglePass:true});
  geom(crossingTrain,({face})=>{
    const row=[-1,0,2,-1,3,-1,-1,1,-1,0,-1,3,2,-1,1,-1,0,-1,-1,2];
    row.forEach((kind,i)=>{
      if(kind<0)return;
      const x=((i>>2)-2)*18.173+((i%4)-1.5)*4.482;
      face(x+.831,2.66,1.464,2.496,1.161,0xffffff,'passing'+kind);
    });
  },riders);
  return {signals,crossingTrain};
}

function terminus(square,{geom,post,glow},{panel,glass}){
  const white=0xffffff,dark=0x151d32,slate=0x344159,metal=0x70798c,cream=0xf9d7ab;
  const supports=[-9.651,-4.053,1.846,7.464];
  geom(square,a=>{
    const {box,face,rod,wire,quad,floor}=a;
    // Deep soffit, recessed stairwell and two glazed shop fronts.
    box(0,6,-17.09,33,12,.47,0x344057);
    box(0,4.128,-11.919,33,.431,9.32,0x586278);
    box(-1.255,7.51,-9.612,32.4,6.457,.779,0x223250);
    for(let i=0;i<22;i++){
      const y=.075+i*.145,z=-10.539-i*.29;
      box(-.929,y,z,4.536,.163,.294,0x786b61,0xb5957d);
      box(-.929,y+.083,z+.139,4.536,.017,.037,0xdbba8e);
    }
    for(const x of [-3.245,-1.091,1.38]){
      for(let j=0;j<8;j++)box(x,.484+j*.38,-10.48-.762*j,.066,.876,.065,metal);
      rod([x,.908,-10.317],[x,3.836,-16.173],.049,0xc4b4a6);
    }
    for(const f of [-1,1]){
      const x=-.929+f*2.436;
      box(x,1.858,-13.574,.32,3.719,6.224,0x524852);
      for(let i=0;i<12;i++)box(x-f*.15,1.888,-10.52-i*.53,.036,3.733,.023,0x3d3643);
      rod([x-.19*f,.341,-10.468],[x-.19*f,3.407,-16.6],.027,0xefba79);
    }
    for(let i=0;i<6;i++){
      const z=-9.111-i*1.303;box(0,3.845,z,29.931,.074,.125,0x8e7e73);
      for(let j=-2;j<=2;j++)box(-1+3.348*j,3.791,z,2.972,.063,.115,0xffdfa7);
    }
    for(const x of [-10.52,-4.37,1.812,7.962]){
      box(x,1.893,-12.63,.427,3.836,7.597,0x696271);
      box(x,1.915,-8.441,.527,3.819,.682,0x554e51);
    }
    for(const s of [-1,1]){
      const x=-1.28+s*6.183;
      box(x,1.709,-8.452,5.801,3.45,.137,0x282c3e);
      for(let i=-3;i<=3;i++){
        const X=x+i*.905;
        box(X,1.431,-8.176,.059,2.776,.109,0x997e68);
        box(X,1.431,-8.11,.024,2.776,.029,0xbed2d9);
        for(const y of [1.029,1.253])face(X+.447,y,-8.099,.868,.024,0xb5afa6);
        if(i!==0)box(X+.057,1.164,-8.058,.027,.424,.057,0xd3cdb4);
      }
      for(const y of [.072,2.734])box(x,y,-8.15,5.508,.119,.113,0x8a7c7a);
      box(x,3.073,-8.147,5.772,.643,.234,dark);
    }
    for(const X of supports){
      box(X,1.875,-5.588,.342,3.742,.391,slate);
      box(X,1.893,-5.381,.282,3.475,.078,metal);
      box(X,.275,-5.579,.388,.524,.467,0x303848);
      box(X,.548,-5.579,.384,.037,.461,0xcdb89e);
      box(X,3.545,-5.639,.526,.203,.686,0x7b716b);
    }
    // A bronze canopy in front of the illuminated name board.
    box(0,3.856,-6.432,32.993,.246,3.913,0x3b3845);
    floor(0,3.727,-6.432,32.993,3.913,0x846653);
    for(let i=0;i<26;i++)box(0,3.717,-4.523-i*.149,31,.019,.026,0x392e32);
    for(let j=-6;j<7;j++){
      const X=-1.203+2.33*j;
      box(X,3.684,-6.358,.094,.133,3.844,slate);
      for(const z of [-7.822,-5.19]){
        box(X+1.16,3.686,z,1.85,.078,.236,0x2a2839);
        floor(X+1.16,3.639,z,1.742,.186,0xffe1b9,'flat',2,2);
      }
    }
    box(0,3.875,-4.44,32.951,.297,.103,0x453e46);
    for(const [y,h,k] of [[4.026,.058,0x90949d],[3.991,.029,0x23293c],[3.773,.047,0xc0885b],[3.719,.038,0x273044],[3.661,.04,0x968b81]]){
      box(0,y,-4.371,32.951,h,.124,k);
    }
    for(let i=-6;i<=6;i++)box(i*1.863,3.886,-4.385,.028,.199,.021,0x242736);
    box(-.868,2.99,-8.328,5.159,.718,.285,0x1b2231);
    for(const x of [-3.174,1.444])rod([x,3.257,-8.338],[x,3.907,-8.338],.02,0x3c475f);
    for(let i=-8;i<=8;i++){
      const x=-1.017+i*1.667;
      box(x,7.472,-7.693,.131,6.16,.294,0x37384a);
      face(x-.037,7.464,-7.538,.029,6.125,0x8c8884);
      box(x+.835,8.651,-7.915,.065,3.689,.129,0x655a55);
      for(let j=0;j<3;j++)box(x+.153+j*.143,8.853,-7.613,.069,3.969,.235,0x95775f);
      box(x+.841,7.085,-8.635,1.591,.088,.317,0x755945);
      box(x+.841,7.151,-8.633,1.523,.031,.164,cream);
      if(i%3!==0){
        const y=7.938+.235*Math.sin(i*25.17);
        rod([x+.81,9.439,-8.517],[x+.81,y,-8.517],.018,0x43323b);
        rod([x+.81,y,-8.517],[x+.81,y-.121,-8.517],.074,0x83654a,.181,12);
        box(x+.81,y-.136,-8.517,.314,.023,.143,0xffc38c);
      }
    }
    for(const y of [4.542,6.818,7.054,8.58,10.352]){
      box(-1,y,-7.767,31,.105,.429,slate);box(-1,y+.057,-7.536,31,.017,.044,0xa5998d);
    }
    for(const x of [-10.211,-6.885,4.793,8.119]){
      box(x,7.435,-7.565,.409,6.188,.494,0x84756d);
      box(x-.106,7.28,-7.298,.037,5.893,.041,0xe2b383);
      box(x+.106,7.28,-7.298,.041,5.893,.03,0x473845);
    }
    const X=-1.185;
    box(X,5.875,-7.415,7.78,1.731,.571,dark);
    for(const f of [-1,1]){
      box(X,5.875+f*.859,-7.106,7.812,.062,.081,0x8d8f96);
      box(X+3.862*f,5.875,-7.105,.072,1.751,.087,0x5e6272);
      box(X+f*3.061,4.732,-7.419,.121,.555,.164,metal);
    }
    // Stop pole, curb and fine tactile guide strips beneath the umbrellas.
    for(const f of [-1,1]){
      post(a,10.25*f,-2.19,7);
      box(f*10,6.12,-2.2,1.512,.141,.257,0xffefd3);
      glow(square,f*10,6.08,-2.045,0xffddb6,3.93,.71);
    }
    for(const x of [-8.18,-5.504,-3.263,-.33,1.919,4.982,7.341]){
      for(const [y,h,r,k] of [[.345,.69,.061,0x566279],[.754,.131,.064,0xbca77b],[.839,.045,.062,metal],[.073,.146,.084,dark]]){
        rod([x,y-h*.5,-2.61],[x,y+h*.5,-2.61],r,k,r,10);
      }
      a.ball(x,.86,-2.61,.062,.024,.061,0xa29da0);
    }
    for(let j=0;j<5;j++){
      floor(-.25,.013,-4.107+j*.064,26,.05,0xbc8a4d);
      floor(-2.453+j*.06,.0131,-7.301,.043,6.201,0xbc8a4d);
    }
    rod([-6,0,-1.637],[-6,3.636,-1.637],.072,slate,.072,12);
    rod([-6.03,.109,-1.572],[-6.03,1.74,-1.572],.008,0x7d8693);
    rod([-6,.132,-1.637],[-6,.171,-1.637],.125,metal,.125,12);
    for(const y of [1.617,.494,.571])rod([-6,y,-1.637],[-6,y+.048,-1.637],.077,0xb79d71,.077,12);
    box(-6,2.736,-1.628,.997,1.998,.193,0x242c41);
    box(-6,3.761,-1.615,1.1,.058,.268,0x49566c);
    box(-6,3.726,-1.487,1.081,.032,.059,0xcabf9f);
    for(const f of [-1,1])box(-6+.498*f,2.74,-1.528,.026,1.974,.078,metal);
  });
  geom(square,({face})=>{
    for(let i=-3;i<=3;i++){
      face(-1.02+4.9*i,5.596,-7.827,4.921,2.57,white,'stationSkin');
      face(-1.15+4.9*i,8.723,-8.99,4.907,3.61,i%3?0xf5cea0:0xfce5c4,'stationSkin',1.44,.71);
      face(-1.15+4.9*i,2.211,-16.791,4.907,3.61,0xf7dfce,'stationSkin',.89,1.19);
    }
    for(const s of [-1,1]){
      const x=-1.28+s*6.183;
      face(x,1.412,-8.367,5.731,2.782,0xe5d5de,'cafeWall');
      face(x,3.064,-8.018,3.229,.552,white,'atrium');
    }
    face(-1.185,5.876,-7.097,7.673,1.589,white,'northName',.96,1.13);
    face(-.868,2.99,-8.174,5.052,.631,white,'wayfind',1.24,1.44);
    face(-6,2.738,-1.519,.938,1.907,0xeeefff,'platformStop',.67,1.08);
    for(const x of supports)face(x,2.011,-5.33,.269,2.887,0xc2c3c7,'wetAlloy');
    for(const x of [-4.369,1.812])face(x,1.608,-8.086,.51,.824,0xf2f0df,'map');
  },panel);
  geom(square,({face})=>{
    for(let i=-8;i<=8;i++)face(-.184+i*1.667,8.751,-8.011,1.661,3.448,0x9e7984,'rainDoor');
    for(const f of [-1,1])for(let j=-3;j<3;j++)face(-1.28+f*6.183+(j+.5)*.905,1.39,-8.21,.906,2.73,white,'rainDoor');
  },glass);
  for(const x of [-7.032,-2.319,2.352,7.028])glow(square,x,3.581,-5.107,0xffcc89,3.08,.33,1.661);
  for(const i of [-4,-2,1,2,4])glow(square,-.207+1.667*i,7.754+.235*Math.sin(i*25.17),-8.257,0xffbd64,2.43,.41);
  glow(square,-.874,2.79,-12.095,0xffbd78,7.43,.32,4.556);
  glow(square,-6.795,2.064,-8.153,0xefbc82,3.781,.22,3.191);
  return localBus(square,{geom,glow},{panel,glass});
}

function localBus(square,{geom,glow},{panel,glass}){
  const bus=new T.Group();square.add(bus);bus.rotation.y=-.301;
  const black=0x151a2a,rim=0x828b99;
  geom(bus,({box,face,side,ball,ring,rod})=>{
    box(0,.811,0,8.911,.986,2.389,0xa39e9d);
    box(0,.383,0,8.948,.171,2.421,0x535369);
    box(0,1.977,-1.142,8.941,1.36,.077,0x243049);
    box(0,2.839,0,8.953,.35,2.44,0xbebfc0);
    box(0,.967,0,8.977,.267,2.445,0x922839);
    box(0,1.201,0,8.971,.071,2.445,0xe66839);
    box(0,3.029,0,6.033,.259,1.976,0x52576b);
    box(-1.126,2.605,0,6.329,.071,.116,0xffd19d);
    box(-4.404,1.972,0,.103,1.352,2.438,0x263146);
    box(-4.445,2.776,0,.073,.388,2.368,black);
    box(-4.463,1.972,.005,.07,1.335,.055,black);
    for(const y of [1.34,2.24,2.609])box(.573,y,1.207,7.818,.066,.06,black);
    for(let j=0;j<9;j++){
      const x=-4.436+j*1.112;
      box(x,1.987,1.177,.076,1.377,.111,black);
      if(j>1){
        box(x-.456,1.416,.629,.124,.423,.636,0x43516a);
        box(x-.469,1.623,.627,.16,.093,.675,0x818696);
        box(x-.454,2.036,.943,.033,1.103,.035,0xb57b3c);
      }
    }
    box(-3.87,.884,1.25,1.142,1.248,.086,black);
    for(const x of [-4.394,-3.872,-3.349])box(x,2.002,1.25,.079,1.343,.123,black);
    box(-3.85,2.627,1.251,1.197,.117,.089,black);
    box(-3.782,2.587,.868,.84,.039,.122,0xffdcac);
    box(-3.761,1.739,-.691,.388,.995,.534,0x36455c);
    for(const f of [-1,1]){
      const X=-3.875+f*.26;
      box(X,.982,1.303,.465,1.047,.038,0x263044);
      box(X,1.43,1.33,.46,.062,.027,rim);
      box(X,1.272,1.311,.443,.039,.023,0x916b4b);
      box(X,.621,1.312,.417,.061,.021,0x5f6172);
      box(X,1.721,1.074,.031,1.364,.034,0xb06937);
      box(X,1.654,1.333,.252,.123,.017,0xb2a791);
      box(X,1.656,1.343,.172,.053,.011,0x874132);
      box(X+.198*f,1.473,1.324,.016,2.119,.029,0x596274);
      rod([-4.48,2.524,f*1.124],[-4.723,2.594,1.476*f],.026,black);
      box(-4.722,2.394,1.473*f,.122,.405,.176,black);
      rod([-4.48,1.41,.48*f],[-4.481,1.626,1.138*f],.017,black);
      ball(f*2.697,.501,1.142,.523,.52,.185,black,24,12);
      ring(f*2.697,.501,1.294,.369,.011,0x373b50,26);
      ball(f*2.697,.501,1.298,.324,.324,.062,0x727a8c,24,10);
      ring(f*2.697,.501,1.339,.271,.023,0x343544,24);
      ring(f*2.697,.501,1.365,.246,.012,0xa4a7ac,24);
      ball(f*2.697,.501,1.367,.141,.141,.033,0x414860);
      ball(f*2.697,.501,1.395,.096,.096,.026,rim);
      const hub=geom(bus,({ball})=>{
        for(let j=0;j<8;j++){
          const x=.19*Math.cos(j*Math.PI/4),y=.19*Math.sin(j*Math.PI/4);
          ball(x,y,0,.035,.035,.012,black,6,4);
          ball(x*.61,y*.61,.016,.014,.014,.019,0xbfc6d5,5,4);
        }
      });
      hub.position.set(f*2.697,.501,1.372);
      (bus.userData.hubs??=[]).push(hub);
      box(-4.486,.738,f*.788,.086,.233,.578,black);
      box(-4.532,.742,f*.788,.041,.144,.429,0xffedbe);
      box(-4.507,.742,f*1.115,.108,.144,.103,0xff923c);
    }
    box(-4.49,.55,.007,.066,.206,.416,0x245547);
    box(-2.268,2.482,1.25,1.958,.327,.096,black);
    face(-2.169,.689,1.223,.123,.09,0xe8a053);
    for(let j=0;j<6;j++)box(-4.486,1.269-j*.038,.019,.042,.013,1.017,black);
    for(const x of [-2.002,-.765,.648,1.796]){
      box(x,.789,1.225,.011,.854,.016,0x5d5360);
      box(x+.041,.509,1.227,.01,.049,.021,0xc6c8c0);
      box(x+.138,.722,1.232,.169,.031,.016,0x49465a);
    }
  });
  geom(bus,({face,side})=>{
    face(-2.268,2.482,1.309,1.942,.306,0xffffff,'terminal',1.08,1.19);
    side(-4.496,2.777,0,2.224,.353,0xffffff,'terminal');
  },panel);
  geom(bus,({face,side})=>{
    for(let i=0;i<7;i++)face(-2.768+i*1.112,1.982,1.186,1.106,1.28,0xc2cef2,'rainDoor');
    for(const f of [-1,1]){
      face(-3.875+f*.26,1.511,1.329,.457,2.049,0x9492a7,'rainDoor');
      side(-4.462,1.995,f*.585,1.116,1.244,0xaccde1,'rainDoor');
    }
  },glass);
  const busLights=[-1,1].map(f=>glow(square,-4.72,.731,f*.788,0xffe9be,2.716,.65));
  return {bus,busLights};
}

export function northEntrance(level,square,kit){
  const sheet=northAtlas(kit.uv);
  return {...crossing(level,kit,sheet),...terminus(square,kit,sheet)};
}
