import * as THREE from 'three'
import {enamel,shafts,contactShadows} from './cinema'
import {makeCommuter} from './commuters'
import {buildCabin} from './empty-car'
import {buildChuo} from './chuo-exterior'
import {turnWheelsets} from './running-gear'

// The lighting lives in the paint and vertex colours. Each object uses one
// batched mesh for its metalwork and one per illustrated surface.
export function makeModels(scene) {
  const station = new THREE.Group(), train = new THREE.Group(), interior = new THREE.Group()
  station.name='Kichijoji platform'
  scene.add(station, train, interior)
  const lights = { station: [], train: [], interior: [] }
  let seed = 76831
  const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  const colors = new Map()
  function col(c) {
    if (typeof c !== 'string') return c
    if (!colors.has(c)) colors.set(c, new THREE.Color(c))
    return colors.get(c)
  }
  function tone(c,l) { return col(c).clone().multiplyScalar(l) }
  function painter(w,h,fn) {
    const el = document.createElement('canvas')
    el.width = w; el.height = h
    const c = el.getContext('2d')
    const rect = (x,y,w,h,f,r=0) => {
      c.fillStyle=f
      if (r) { c.beginPath(); c.roundRect(x,y,w,h,r); c.fill() }
      else c.fillRect(x,y,w,h)
    }
    const label = (s,x,y,size,color,align='center',bold=700,font='Arial,"Yu Gothic","Microsoft YaHei",sans-serif')=>{
      c.fillStyle=color; c.textAlign=align; c.textBaseline='middle'
      c.font=bold+' '+size+'px '+font; c.fillText(s,x,y)
    }
    function grad(y,Y,palette,x=0,X=0) {
      const g=c.createLinearGradient(x,y,X,Y)
      palette.forEach((a,i)=>g.addColorStop(i/(palette.length-1),a))
      return g
    }
    function line(points,stroke,width=2,closed=false) {
      c.beginPath()
      for (let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1])
      if (closed) { c.closePath(); c.fillStyle=stroke; c.fill() }
      else { c.lineWidth=width; c.strokeStyle=stroke; c.stroke() }
    }
    fn(c,rect,label,grad,line)
    const t = new THREE.CanvasTexture(el)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy=8
    return t
  }
  function batch(group) {
    const chunks = new Map()
    function quad(a,b,c,d,c0,c1=c0,c2=c0,c3=c0,tex=null,v0=0,v1=1) {
      if(!chunks.has(tex)) chunks.set(tex,{p:[],rgb:[],uv:[],ids:[]})
      const {p,rgb,uv,ids}=chunks.get(tex)
      const i=p.length/3
      p.push(...a,...b,...c,...d)
      for (const color of [c0,c1,c2,c3]) { const v=col(color); rgb.push(v.r,v.g,v.b) }
      if(tex) uv.push(0,v0,1,v0,1,v1,0,v1)
      ids.push(i,i+1,i+2,i,i+2,i+3)
    }
    function panel(x,y,z,w,h,tex,direction=0,tint='#ffffff') {
      const u=Math.cos(direction)*w*.5,v=-Math.sin(direction)*w*.5
      quad([x-u,y-h/2,z-v],[x+u,y-h/2,z+v],[x+u,y+h/2,z+v],[x-u,y+h/2,z-v],tint,tint,tint,tint,tex)
    }
    // base colour is the lit face, with separate bottom-to-top bounce.
    function box(x,y,z,w,h,l,base,top=base) {
      const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2,j=z-l/2,k=z+l/2
      const low=tone(base,.58), high=tone(top,.67)
      quad([a,u,k],[b,u,k],[b,v,k],[a,v,k],base,base,top,top)
      quad([b,u,j],[a,u,j],[a,v,j],[b,v,j],base,base,top,top)
      quad([a,u,j],[a,u,k],[a,v,k],[a,v,j],low,low,high,high)
      quad([b,u,k],[b,u,j],[b,v,j],[b,v,k],low,low,high,high)
      quad([a,v,k],[b,v,k],[b,v,j],[a,v,j],tone(top,1.33))
      quad([a,u,j],[b,u,j],[b,u,k],[a,u,k],tone(base,.47))
    }
    function beam(a,b,r,color,n=6) {
      const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b)
      const axis=vb.clone().sub(va).normalize()
      const u=axis.clone().cross(Math.abs(axis.z)<.95 ? new THREE.Vector3(0,0,1) : new THREE.Vector3(0,1,0)).normalize()
      const v=axis.clone().cross(u)
      let px,py
      for(let i=0;i<=n;i++) {
        const angle=2*Math.PI*i/n
        const off=u.clone().multiplyScalar(r*Math.cos(angle)).addScaledVector(v,r*Math.sin(angle))
        const x=off.clone().add(va).toArray(),y=off.clone().add(vb).toArray()
        if(i) quad(px,py,y,x,tone(color,[.37,.64,1,1.42,.7,.42,.43,.85,1.16,.93][(i-1)%10]))
        px=x; py=y
      }
    }
    function finish() {
      for(const [map,{p,rgb,uv,ids}] of chunks){
        const geo=new THREE.BufferGeometry()
        geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
        geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
        if (map) geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
        geo.setIndex(ids)
        const kind=!map?'metal':map===soda||map===album?'glass':'print'
        const material=kind!=='print'?enamel(map,kind):new THREE.MeshBasicMaterial({map,vertexColors:true,side:THREE.DoubleSide})
        group.add(new THREE.Mesh(geo,material))
      }
      chunks.clear()
    }
    return {box,beam,quad,panel,finish}
  }
  const PI=Math.PI, ink='#10172d',mid='#43547c',steel='#8097bb',glow='#fff2cf'
  function patina(r,w,h,count,scale=1){
    for(let i=0;i<count;i++){
      const x=random()*w,y=random()*h,a=random()
      const l=scale*(.8+2*random()),k=scale*(.6+Math.pow(random(),5)*18)
      r(x,y,l,k,a<.4?'#d0e2fd26':a<.75?'#121a3330':'#522c2242')
    }
  }

  const sign=painter(1536,496,(c,r,T,g,path)=>{
    const blue='#0f182f',orange='#c45925',white='#d4cebf'
    r(0,0,1536,496,g(0,496,['#7e8ba1','#acb9c5','#bac6d1','#a6bdca','#97a4b7']))
    for (const [x,name,num,y,w,h,sz] of [[370,'JC','11',48,128,147,52],[78,'JC','12',351,92,111,36],[1458,'JC','10',351,92,111,36]]) {
      r(x-w/2,y,w,h,orange,13); r(x-w/2+10,y+10,w-20,h-20,white,6)
      T(name,x,y+h*.34,sz,blue); T(num,x,y+h*.71,sz+7,blue)
    }
    T('吉 祥 寺',768,116,171,blue)
    T('き ち じ ょ う じ',770,235,46,blue)
    T('Kichijōji',768,408,91,blue)
    T('三 鷹',202,378,52,blue,'left');T('Mitaka',202,440,43,blue,'left')
    T('西 荻 窪',1331,378,52,blue,'right');T('Nishi-Ogikubo',1331,440,43,blue,'right')
    r(0,276,1536,54,orange);r(701,276,134,54,'#992917')
    path([124,276,79,303,124,330,65,330,21,303,65,276],white,1,true)
    r(1390,36,107,110,'#178667',12);T('JR',1441,98,62,white)
    r(0,0,1536,496,g(0,0,['#14172b48','#17213900','#16243800','#16243800','#16243800','#17213900','#14172b48'],0,1536))
    for(const x of [17,1519])for(const y of [17,477]){r(x-6,y-6,12,12,'#36485d',6);r(x-4,y-5,7,4,'#96aed0',2)}
    patina(r,1536,496,3650,.7)
  })
  const platform=painter(768,384,(c,r,T,g,path)=>{
    r(0,0,768,384,g(0,384,['#8b9bb2','#b2c4ce','#8c9aaf']))
    r(0,0,217,384,'#17233a'); T('3',108,187,261,'#e7dcb6')
    r(217,0,42,384,'#c35a23')
    T('中央線',310,90,79,ink,'left'); T('Chūō Line',314,161,45,ink,'left')
    r(284,202,463,3,mid);T('立川・八王子方面',310,256,47,ink,'left');T('for Tachikawa & Hachiōji',310,325,33,ink,'left')
  })
  const soda=painter(768,1192,(c,r,T,g,path)=>{
    r(0,0,768,1192,g(0,1192,['#d4f5ff','#bae9ff','#93a4c1','#63698a','#495571']))
    r(23,26,722,653,ink,16);r(33,34,702,620,g(34,654,['#ffffff','#e3ffff','#ffffff','#bdedff']),8)
    const palette=['#178ec3','#ff723c','#dc5651','#4888e8','#fde698','#cd3434','#ffe34a','#41b56d','#163f73','#303755']
    for(let j=0;j<3;j++) {
      let y=38+j*205
      for(let i=0;i<11;i++){
        const x=45+i*62,col=palette[Math.floor(random()*palette.length)]
        let bottle=random()>.5
        if(bottle) { r(x+14,y+11,19,40,'#96d0e5',4);r(x+12,y+5,23,11,col,2) }
        const b=y+(bottle?34:61)
        r(x,b,48,y+140-b,g(b,b,[col,'#ffffff',col,col,col,'#334479'],x,x+48),7)
        r(x,b+15,46,32,col,4);r(x,b+21,46,3,'#ffebb8')
        T(['茶','水','ラムネ','生','珈琲','SODA'][i%6],x+24,b+35,15,'#fff')
        r(x+6,y+140,35,5,'#6b8aa3')
        r(x+6,y+159,39,25,ink,7)
        r(x+10,y+169,31,8,j===2?'#ff7b45':'#20d8ff',6)
      }
      r(34,y+143,699,6,'#627391'); r(34,y+150,699,5,'#eee'); r(34,y+189,699,14,'#b5bdd9')
      r(34,y+200,699,4,'#faffff')
    }
    r(34,692,185,29,'#f2f6ff');T('つめた〜い',126,710,21,'#0370ce')
    r(23,752,379,186,'#266cb4',6);T('水と、暮らす。',214,812,41,'#ffffff');T('A Q U A',215,884,52,'#a8ecff')
    r(461,720,245,208,ink,15);r(480,742,137,43,'#6baec9',4)
    T('¥ 150',548,763,39,'#1e3e46');r(638,739,42,48,'#90bad8',25)
    r(499,806,162,37,'#fd672d',9);r(481,875,151,30,'#354668')
    r(63,973,520,150,ink,14); r(76,990,492,99,'#333b54',11);r(76,1039,492,34,'#494f62')
    for(let k=0;k<10;k++) r(618,981+k*14,81,6,ink)
  })
  const route=painter(768,896,(c,r,T)=>{
    r(0,0,768,896,'#c4d6ed')
    r(0,0,768,105,'#233249'); T('時 刻 表     Train Timetable',32,52,46,'#d4edff','left')
    for(let k=0;k<2;k++){
      const x=16+k*378
      r(x,124,356,52,k?'#a34441':'#235e9e')
      T(k?'土曜・休日':'平 日',x+177,148,30,'#eee')
      for(let j=0;j<20;j++){
        const y=191+34*j
        r(x,y,356,33,j%2?'#e1f6ff':'#bfd1e5')
        r(x,y,42,33,'#4d7596');T((j+5)%24,x+20,y+16,22,'#fff')
        for(let i=0;i<10;i++) T(('0'+Math.floor(i*6+random()*6)).slice(-2),x+63+i*30,y+16,19,random()<.2?'#ba6454':ink)
      }
    }
  })
  const album=painter(768,1048,(c,r,T)=>{
    r(0,0,768,1048,'#142039')
    const art=document.getElementById('art')
    if(art?.naturalWidth) c.drawImage(art,0,0,768,768)
    T('点 線',56,877,113,glow,'left',400,'"Yu Mincho",serif')
    T('ロクデナシ',701,868,50,'#fff0d6','right')
    T('R O K U D E N A S H I',701,928,22,'#f6cf96','right')
    r(63,963,634,3,'#c78561')
    T('N E W    A L B U M',67,1002,21,'#d8e2fc','left')
  })
  // Oxidised painted steel, pooled light around the fixtures, rain run-off
  // and small fasteners. The flanges cast short dark bands onto the web.
  const girder=painter(2048,104,(c,r,T,g)=>{
    r(0,0,2048,104,g(0,104,['#141937','#283452','#3a4360','#505174','#272e4a']))
    r(0,0,2048,104,g(0,0,['#23325955','#cb9b6f67','#21305400','#18304d45','#4f51732a','#87d9f949','#34476a22'],0,2048))
    r(0,93,2048,6,'#b99f8b45')
    for(let i=0;i<61;i++){
      const X=random()*2048
      r(X,0,5+random()*19,random()*47,g(0,46,['#14122d9f','#2d324900']))
      r(X,0,random()*4,random()*102,'#291c3643')
    }
    for(const x of [43,245,681,1299,1618,1839]){
      r(x-32,3,67,100,'#161b2f7a'); r(x-29,2,55,100,'#394762')
      r(x-28,2,3,100,'#8492a9')
      r(x-31,4,59,7,'#191f38')
      for(const dx of [-16,13])for(const y of [23,76]){
        r(x+dx-8,y-5,16,15,'#131828',8);r(x+dx-7,y-7,12,13,'#646a83',6)
        r(x+dx-5,y-7,7,4,'#a1abb1',3)
        r(x+dx-7,y+10,11,17,'#75372a5d')
      }
    }
    patina(r,2048,104,3055,1.3)
  })
  const column=painter(144,1216,(c,r,T,g)=>{
    r(0,0,144,1216,g(0,1216,['#1c2c50','#77798d','#8b8c90','#5b698a','#1d2748']))
    r(0,0,144,1216,g(0,0,['#cdb4a047','#50322f00','#131c3d51'],0,144))
    for(const x of [1,137]){
      r(x,0,5,1216,'#bfb8b6')
      for(let j=0;j<128;j++)r(x+random()*8,random()*1216,random()*9,random()*57,'#552b236a')
    }
    for(const y of [120,778,1095]){
      r(0,y,144,8,'#2a3451'); r(0,y+8,144,6,'#b1acb1')
      for (const x of [16,113]) {r(x-6,y+24,14,18,'#16223d',6);r(x-5,y+22,12,11,'#a3adc1',4)}
    }
    patina(r,144,1216,2381)
  })
  const roofPaint=painter(1536,768,(c,r,T,g)=>{
    r(0,0,1536,768,g(0,768,['#111931','#1c2546','#283451','#171e38']))
    r(0,0,1536,768,g(0,0,['#111d345e','#c4987934','#14172900','#04092061','#6f6b872c','#90daef44','#171c315a'],0,1536))
    for(let i=0;i<240;i++)r(random()*1536,random()*658,2+random()*11,43+143*random(),'#100e291f')
    for(const y of [73,633]){
      r(0,y,1536,9,'#111626bb')
      for(let x=0;x<1536;x+=40)r(x,y-3,7,7,'#717083')
    }
    patina(r,1536,768,8700,1.5)
  })
  function buildStation(){
    const {box:b,beam:p,panel:s,quad:q,finish}=batch(station)
    // The slab widens into the station here. Its rear handrail turns across
    // the two end faces, leaving the whole boarding side clear.
    b(5.917,-1.078,-30,8.24,.265,84,'#252f4c','#505978')
    b(1.824,-.982,-30,.172,.198,84,'#182238','#4a586e')
    for(const f of [-1,1]){
      const end=-30+41.94*f
      b(2.201,-.602,end,.112,1.795,.114,mid,steel)
      for(const y of [.304,.739,1.138])b(6.062,y,end,7.79,.051,.056,mid,steel)
      for(let j=0;j<=8;j++){
        const x=2.201+.964*j
        b(x,.564,end,.054,1.21,.051,mid,steel)
        b(x,.049,end,.097,.121,.109,ink,mid)
      }
    }
    for(let z=-70;z<=10;z+=10){
      b(5.9,-1.446,z,8.141,.484,.912,'#202639','#394866')
      b(5.9,-1.751,z,7.352,.134,1.094,'#1b223e','#2b3855')
      for(const x of [3.556,8.237]){
        b(x,-4.806,z,.884,6.4,.948,'#1e233f','#35405f')
        b(x,-1.89,z,1.337,.38,1.113,'#272e49','#46506b')
        b(x,-7.786,z,1.18,.442,1.233,'#1d223a','#323c55')
      }
    }
    // One bent polypropylene shell. The waist is hollow, the front edge
    // rolls under its seat and the flanks rise a little toward the armrests.
    function seatShell(x,z){
      const section=[
        [-.192,.413,'#392a3c'],[-.24,.428,'#753b3b'],[-.266,.456,'#aa5942'],
        [-.267,.478,'#d28057'],[-.252,.497,'#e6a575'],[-.225,.505,'#dfa06b'],
        [-.173,.499,'#bd7757'],[.014,.462,'#8f4c40'],[.094,.462,'#82423a'],
        [.138,.472,'#6b3840'],[.168,.496,'#79403e'],[.18,.532,'#86403b'],
        [.182,.602,'#9c513e'],[.179,.658,'#af6149'],[.209,.84,'#c27854'],
        [.232,.894,'#d2875c'],[.248,.909,'#e2a97e'],[.268,.911,'#edb27a'],
        [.285,.896,'#bf754e'],[.284,.876,'#87473e'],[.24,.682,'#753b3d'],
        [.238,.543,'#70353a'],[.214,.483,'#502d3b'],[.179,.439,'#452938'],
        [.114,.412,'#43283b']]
      let prev
      for(const [w,shade] of [[-.259,.53],[-.254,.82],[-.242,1.12],[-.222,.97],[-.137,.92],[0,.89],[.137,.92],[.222,.97],[.242,1.12],[.254,.82],[.259,.53]]){
        const curve=(w/.26)**2
        const row=section.map(([a,h,c],i)=>{
          const seat=i>3&&i<11,front=i===5||i===4
          const bend=i>10&&i<19?-.041*curve:front?.012*curve:0
          return [[x+a+bend,h+curve*(seat?.027:i>=15&&i<=19?-.011:.005),z+w],tone(c,shade)]
        })
        if(prev)for(let i=0;i<row.length;i++){
          const j=(i+1)%row.length
          q(prev[i][0],row[i][0],row[j][0],prev[j][0],prev[i][1],row[i][1],row[j][1],prev[j][1])
        }
        if(Math.abs(w)>.258){
          const rim=(a,b,c,d)=>q(row[a][0],row[b][0],row[c][0],row[d][0],row[a][1],row[b][1],row[c][1],row[d][1])
          for(const f of [[0,1,2,3],[0,3,4,5],[0,5,6,7],[0,7,8,24],[8,9,23,24],[9,10,22,23],[10,11,21,22],[11,12,20,21],[12,13,14,20],[14,15,19,20],[15,16,18,19],[16,17,18,18]])rim(...f)
        }
        prev=row
      }
      // A slotted drain at the bottom of each pan and exposed rivet heads.
      for(const f of [-.093,.093])b(x+.109,.477,z+f,.022,.005,.079,'#502c39')
      for(const f of [-.182,.182]){
        p([x+.19,.518,z+f],[x+.264,.857,z+f],.016,steel,6)
        b(x+.157,.649,z+f,.012,.018,.019,'#5f3438','#bf8a71')
      }
    }
    const boarding=painter(512,192,(c,r,T,g,line)=>{
      r(0,0,512,192,g(0,192,['#48526a','#323d55','#495575']))
      r(5,6,502,180,'#acb2b9',10);r(9,10,494,172,'#242f4a',8)
      r(13,14,106,164,'#b05836',4)
      T('快',66,58,58,'#e0d5c9');T('速',66,133,58,'#e0d5c9')
      T('乗 車 口',272,72,57,'#bec6cc')
      T('Boarding point',272,134,32,'#909eb5')
      line([406,90,447,40,488,90,461,90,461,144,432,144,432,90],'#c0c4c2',1,true)
      for(let i=0;i<512;i++)r(i,(i*i*11)%192,3,1.5,'#9fb5cc24')
    })
    for(const z of [-4.56,-8.7,-12.84,-16.98,-22.05,-26.45,-30.86,-35.26,-40.33,-44.47,-48.61,-52.75]){
      q([3.131,.005,z+.435],[3.131,.005,z-.435],[2.805,.005,z-.435],[2.805,.005,z+.435],
        '#9daac3','#9daac3','#8e97ae','#8e97ae',boarding)
      for(const f of [-1,1]){
        b(3.048,.003,z+f*.62,.455,.003,.031,'#807e7f')
        b(3.273,.003,z+f*.526,.032,.003,.209,'#8e745f')
      }
    }
    const board=painter(1344,370,(c,r,T,g)=>{
      r(0,0,1344,370,g(0,370,['#253554','#0c142b']))
      r(0,0,1344,76,'#d4dbe7')
      r(0,72,1344,9,'#d5713a')
      T('発車ご案内',27,35,42,'#1c2b42','left')
      T('Departure time',319,37,30,'#38485c','left')
      T('中央線　立川・高尾方面',1307,36,38,'#1c2b42','right')
      for(const [j,hr,to,dest] of [[0,'23:43','高　尾','Takao'],[1,'23:56','豊　田','Toyoda']]){
        const y=151+j*136
        r(24,y-49,207,95,'#df652e',6)
        T('快 速',127,y,55,'#fff6da')
        T(hr,410,y,82,'#ffd090')
        T(to,758,y,72,'#d6f7fd')
        T(dest,1090,y,49,'#97c9ca')
        r(16,y+68,1312,2,'#354460')
      }
      for(let i=83;i<370;i+=6)r(0,i,1344,1.5,'#0a1b3540')
    })
    b(6.05,4.46,-31,8.7,.125,82,'#283251')
    for(let i=0;i<49;i++) {
      const x=1.82+.177*i
      b(x,4.366,-31,.058,.076,82,i%7===0?'#344060':'#273254')
    }
    for(const x of [1.74,4.62,7.21,9.96]) {
      b(x,4.23,-31,.114,.318,82,'#262e4a','#424766')
      b(x,4.05,-31,.23,.056,82,'#3e4867')
      b(x-.095,4.087,-31,.041,.026,82,'#8191af')
    }
    b(1.66,4.43,-31,.088,.355,82,'#344475','#566797')
    b(1.61,4.512,-31,.034,.064,82,'#8a9fca')
    p([1.727,3.9,10],[1.727,3.9,-72],.069,'#212a48',9)
    for(const x of [2.04,2.14,2.225,6,6.1,9.46]) p([x,3.92,10],[x,3.92,-72],.033,x===2.04?steel:ink)
    for(let i=0;i<11;i++){
      const z=8.58-8*i
      // Braced eaves with gussets, rivets and a weathered lower flange.
      for(const x of [1.83,9.818]){
        b(x,3.56,z-3.96,.092,.055,7.96,'#293858','#77829b')
        for(let j=0;j<8;j++){
          const h=z-j
          p([x,j%2?3.56:3.93,h],[x,j%2?3.93:3.56,h-.996],.027,'#7587a0',5)
          b(x,3.584,h,.096,.128,.103,'#425575')
          b(x+(x<4?.05:-.05),3.587,h,.02,.03,.027,'#b6bbc1')
        }
      }
      for (const x of (i===1?[9.52]:[5.03,9.52])){
        // Steel H-section columns with ceramic tiled footings
        b(x,2.02,z,.104,4.04,.244,'#465477','#6d789d')
        for (const f of [-1,1]) b(x,2.02,z+f*.116,.27,4.04,.036,'#596485','#9f9da3')
        b(x,.13,z,.392,.26,.399,'#1c2138','#3c4763')
        b(x,.61,z,.343,.81,.347,'#24314a','#516088')
        b(x,1.03,z,.375,.078,.373,'#7484a1')
        s(x,2.42,z+.138,.268,2.735,column)
        b(x,1.29,z,.304,.121,.288,'#aa4e29')
        b(x,1.41,z,.304,.063,.288,'#9fabb7')
        for(let n=0;n<4;n++)b(x,.263+.191*n,z,.35,.017,.352,'#181e35')
        b(x-.113,.644,z+.175,.015,.748,.01,'#758592')
        b(x+.103,.644,z+.175,.014,.748,.01,'#263554')
        b(x,3.696,z,.334,.385,.332,'#3b4362')
        for(const d of [-1,1]){
          p([x,3.08,z],[x+d*.747,3.917,z],.075,'#71748a',4)
          p([x,3.063,z],[x,3.956,z+d*1.23],.07,'#53617a',4)
        }
        p([x+.151,1.5,z+.146],[x+.151,3.901,z+.146],.024,'#b9b8ae')
        b(x+.14,1.89,z+.16,.16,.24,.085,'#8c8c9b')
        b(x+.14,1.9,z+.21,.085,.088,.015,'#fa632e')
        if(i%2===0) {
          b(x,2.56,z+.166,.697,.745,.106,ink);s(x,2.56,z+.22,.652,.689,route,0,'#adb9c6')
        }
      }
      for(let k=0;k<2;k++){
        const Z=z-4*k
        const white='#ffffff'
        if(Z>=-71.5 && Z<8) q([1.72,4.389,Z],[10.37,4.389,Z],[10.37,4.389,Z+4],[1.72,4.389,Z+4],white,white,white,white,roofPaint)
        b(6.07,4.082,Z,8.59,.348,.089,'#394460','#646480')
        s(6.07,4.094,Z+.05,8.59,.331,girder)
        b(6.07,3.904,Z,8.61,.063,.18,'#343f5c')
        b(6.07,3.917,Z+.092,8.61,.018,.013,'#7d8090')
        b(2.141,3.875,Z,.391,.115,.131,'#2c364f')
        b(1.73,3.916,Z,.148,.157,.097,'#677183')
        if(Z>8) continue
        for(const X of [2.315,6.171]){
          const sag=.106+.136*random()
          for(let j=0;j<6;j++){
            const pt=h=>[X+.055*Math.sin(PI*h/6),3.886-Math.sin(PI*h/6)*sag,Z+4*h/6]
            p(pt(j),pt(j+1),.012,'#111527',4)
          }
          b(X,3.859,Z+.067,.198,.146,.109,'#222840','#53617e')
          b(X,3.852,Z+.127,.153,.085,.016,'#59627c','#83838d')
          for(const f of [-1,1])b(X+.06*f,3.853,Z+.138,.012,.017,.01,'#b5b3ab')
        }
        for(const x of [3.206,7.857]){
          b(x,3.807,Z+1.389,.321,.158,2.593,'#5d5f6f','#2d3550')
          b(x,3.71,Z+1.389,.3,.082,2.528,'#c8ad9e')
          for(const d of [-1,1]){
            b(x,3.67,Z+1.389+1.17*d,.268,.12,.053,'#434551','#c6b3a3')
            b(x+.169*d,3.719,Z+1.389,.041,.061,2.587,'#c7b2a3','#60565b')
            b(x,3.864,Z+1.389+.88*d,.393,.04,.096,'#363d50')
            const anchor=Z+1.389+.88*d
            for(const f of [-1,1])p([x+.114*f,3.882,anchor],[x+.114*f,4.389,anchor],.011,steel,5)
            b(x,4.326,anchor,.338,.051,.104,'#454e68','#747e94')
            for(const f of [-1,1]){
              const end=Z+1.389+1.132*d
              b(x+.065*f,3.659,end,.094,.077,.044,'#aba297','#6c686e')
              b(x+.065*f,3.612,end,.078,.014,.027,'#6d6667','#e7c298')
            }
            p([x+.132*d,3.619,Z+.211],[x+.132*d,3.619,Z+2.56],.006,x<4?'#eac69d':'#a4d6e6',5)
          }
          for(const f of [-1,1])p([x+f*.065,3.653,Z+.212],[x+f*.065,3.653,Z+2.558],.041,x<4?'#fff7d8':'#dbfaff',6)
          lights.station.push([x,3.62,Z+1.39,x<4?'#ffce93':'#89dbff'])
        }
      }
    }
    // The inner pair of columns ends just outside the sightline.
    for(const z of [-4.36,-28.36,-52.36]){
      b(8.568,4.084,z,2.82,.086,.091,'#354057','#6e819b')
      for(const x of [7.97,9.116]){
        b(x,3.536,z,.055,1.054,.059,'#425377','#94a1b4')
        b(x,3.048,z,.121,.077,.133,ink)
      }
      b(8.567,2.754,z,1.805,.567,.205,ink,'#516482')
      b(8.567,2.492,z+.1,1.8,.032,.043,'#9a8474')
      s(8.567,2.754,z+.105,1.731,.478,board)
      s(8.567,2.754,z-.105,1.731,.478,board,PI)
    }
    for(const z of [-4.8,-28.8,-52.8]){
      const x=5.9,y=2.99
      b(x,y,z,3.61,1.204,.235,ink,'#75829a')
      b(x,y,z+.119,3.578,1.167,.047,'#536075')
      b(x,y-.581,z+.143,3.56,.027,.021,'#8aa3b8')
      s(x,y,z+.145,3.532,1.132,sign)
      s(x,y,z-.12,3.532,1.132,sign,PI)
      for(const X of [x-1.22,x+1.22]){
        b(X,3.819,z,.065,.502,.065,'#47536a')
        b(X,3.61,z,.172,.087,.179,'#28304d')
      }
      lights.station.push([x,y,z+.17,'#a4dcff'])
      b(3.262,2.911,z-6,1.622,.853,.183,ink)
      s(3.262,2.911,z-5.906,1.565,.785,platform)
      b(3.184,3.892,z-6,2.944,.078,.099,'#2b3752','#58677e')
      for(const f of [-1,1])b(3.184+1.425*f,3.974,z-6,.094,.19,.104,'#394460',steel)
      for(const X of [2.78,3.75])b(X,3.57,z-6,.046,.603,.071,steel)
    }
    for(const [x,z] of [[7.64,-1.78],[8.96,-1.78],[7.64,-24.5],[7.64,-50.8]]){
      b(x,1.09,z,1.312,1.991,.874,'#35415c','#97a9b9')
      b(x,.086,z,1.196,.169,.756,ink)
      s(x,1.09,z+.44,1.256,1.938,soda,0,'#c8d8e8')
      b(x-.658,1.294,z,.027,1.034,.782,'#1a2342')
      s(x-.674,1.294,z,.734,.996,album,-PI*.5)
      for(let n=0;n<7;n++)b(x-.659,.423+n*.031,z,.017,.014,.573,'#202c4a')
      b(x,2.023,z+.449,1.197,.029,.035,'#dfffff')
      b(x,1.01,z+.45,1.196,.034,.038,'#8ba9c6')
      lights.station.push([x,1.575,z+.49,'#67cfff'])
    }
    for (const z of [-.124,-8,-16,-25,-35,-46,-55,-65]){
      const x=6.496
      for(const d of [-.926,.926]){
        b(x,.082,z+d,.51,.165,.182,'#242d4b')
        b(x,.265,z+d,.13,.456,.116,'#6f7b8d')
      }
      b(x,.398,z,.148,.101,2.804,mid)
      for(let i=-2;i<=2;i++){
        const zz=z+i*.56
        seatShell(x,zz)
        const arm=zz+.28
        const way=[[.006,.397],[-.123,.428],[-.152,.464],[-.152,.587],[-.142,.623],[-.119,.647],[-.081,.655],[.138,.655],[.177,.648],[.2,.627],[.204,.586],[.177,.472],[.124,.426],[.01,.397]]
        if(i!==2)for(let j=1;j<way.length;j++){
          const f=j=>[x+way[j][0],way[j][1],arm]
          p(f(j-1),f(j),.017,j>4&&j<10?'#c0bdba':'#8591a8',7)
        }
      }
    }
    for(const y of [.325,1.126,1.204]) b(9.9,y,-30,.069,.057,84,mid)
    for(let i=0;i<=84;i++) b(9.9,.59,12-i,.057,1.18,.057,mid)
    for(const z of [8.58,-7.42,-23.42,-39.42,-55.42]){
      p([9.73,4.293,z],[9.73,-1.226,z],.063,'#546583',8)
      p([9.73,4.293,z],[10.318,4.293,z],.066,'#7a889d',8)
      p([9.73,-1.226,z],[8.825,-1.713,z],.069,'#3a4863',8)
      for(const y of [.169,1.35,2.622,3.804]){
        b(9.659,y,z,.193,.058,.158,mid,steel)
        b(9.788,y,z,.042,.058,.116,steel)
      }
    }
    finish()
    // Light pools from the two rows of fixtures and the vending machine.
    // The same local coordinates hold in both the direct and mirrored views.
    for(const obj of station.children){
      const mat=obj.material
      if(!mat||mat.map)continue
      const previous=mat.onBeforeCompile
      mat.customProgramCacheKey=()=>'kichijoji-canopy'
      mat.onBeforeCompile=(sh,renderer)=>{
        previous.call(mat,sh,renderer)
        sh.vertexShader='varying vec3 platformPos;\n'+sh.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n platformPos=position;')
        sh.fragmentShader='varying vec3 platformPos;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 P=platformPos;
          float gap=max(0.,abs(mod(P.z+.031,4.)-2.)-1.04);
          float height=abs(P.y-3.64);
          float distance2=gap*gap+height*height;
          float amber=1./(1.+distance2*1.84+pow2(P.x-3.206)*1.35);
          float ice=1./(1.+distance2*1.84+pow2(P.x-7.857)*1.35);
          vec3 v=P-vec3(7.53,1.61,-1.36);
          float vending=1./(1.+5.*dot(v,v));
          float shine=smoothstep(.045,.77,max(diffuseColor.r,diffuseColor.b));
          vec3 pool=vec3(.46,.245,.09)*amber+vec3(.086,.223,.382)*ice+vec3(.075,.341,.57)*vending;
          outgoingLight*=vec3(.88,.91,.987)+pool*.93;
          outgoingLight+=pool*(.06+.16*shine);
          #include <opaque_fragment>`)
      }
    }
  }

  // Same datum for the slab, the wet mirror, casting and contact shadows.
  station.position.y=.07
  buildStation()
  const glazing=buildChuo({THREE,batch,painter,patina,random,train,lights,PI,ink,mid,steel,glow})
  const wheels=train.getObjectByName('Chuo wheelsets')
  const poseGrips=buildCabin({THREE,batch,painter,interior,PI,random})
  const cast=[],shadows=[]
  for(const [x,y,z,color] of lights.station)if(y===3.62){
    shafts(station,x,y,z,1.46,3.67,2.65,color,x<4?.058:.049)
  }
  for(const z of [-.124,-8,-16,-25,-35,-46,-55,-65]){
    shadows.push([6.496,.004,z,1.87,4.89,.63])
    for(const f of [-.926,.926])shadows.push([6.496,.007,z+f,.981,.782,.92])
  }
  for(const [x,z] of [[7.64,-1.78],[8.96,-1.78],[7.64,-24.5],[7.64,-50.8]])
    shadows.push([x,.004,z,2.92,2.03,.86],[x,.006,z,2.03,1.316,.97])
  for(let i=0;i<11;i++)for(const x of i===1?[9.52]:[5.03,9.52])shadows.push([x,.003,8.58-8*i,1.28,1.18,.76])
  function passenger(parent,x,z,index,pose,facing,umbrella,scale=1){
    const actor=makeCommuter({index,pose,facing,umbrella,scale})
    actor.group.position.set(x,.007,z);parent.add(actor.group)
    cast.push({actor,parent})
    if(parent===station)shadows.push([x,.008,z,1.12,.81,.77])
  }
  passenger(station,4.31,-2.15,1,'stand',-1,false)
  passenger(station,3.28,-8.54,0,'stand',-1,false,1.04)
  passenger(station,5.9,-11.3,4,'stand',-1,false)
  passenger(station,3.05,-16.45,5,'stand',1,true,.963)
  passenger(station,3.77,-22.72,3,'stand',-1,false,.98)
  passenger(station,4.19,-23.3,7,'stand',-1,false,.96)
  passenger(station,2.91,-37.8,4,'stand',-1,true)
  contactShadows(station,shadows)
  const beneath=new THREE.Group()
  scene.add(beneath)
  const wheelShadows=[]
  for(let j=0;j<3;j++){
    const z=-18*j-.19
    wheelShadows.push([0,-1.419,z-8.73,5.93,31.6,.87])
    for(const k of [-2.22,-15.34])wheelShadows.push([0,-1.411,z+k,3.99,6.66,.98])
  }
  contactShadows(beneath,wheelShadows)
  function update(t,energy=0){
    for(const {actor,parent} of cast)if(parent.visible)actor.update(t,energy)
    beneath.visible=train.visible;beneath.position.z=train.position.z
    if(train.visible){turnWheelsets(wheels,train.position.z);glazing(t)}
    if(interior.visible)poseGrips(-interior.position.z)
  }
  return { station, train, interior, lights, update }
}
