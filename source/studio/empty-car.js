import {carriageGrips} from './cabin-grips'

// The inside set uses metres. Door centres on a 4.85 m pitch flank a
// seven-place bench. Windows are holes in the mesh, including the doors.
export function buildCabin({THREE,batch,painter,interior,PI,random}){
  const {box:b,beam:p,panel:s,quad:q,finish}=batch(interior)
  const {grip,mount}=carriageGrips(interior,batch,{box:b,beam:p})
  const metal='#a5a7b1',dark='#242537',paper='#dedad3'
  const cloth=painter(256,288,(c,r,T,g)=>{
    r(0,0,256,288,'#f2e5dd')
    for(let i=0;i<19000;i++){
      const x=random()*256,y=random()*288
      r(x,y,1+random()*2,random()*2,i%2?'#f3c38823':'#2f18261c')
    }
    for(let y=0;y<302;y+=16)for(let x=(y%32)-6;x<256;x+=32){
      r(x,y,9,2,'#f5ca9943');r(x+4,y+4,11,2,'#58294232')
      r(x+9,y+9,5,1.8,'#ffcca541')
    }
    r(0,0,256,288,g(0,0,['#3414287b','#381b2607','#fff3da08','#3015280c','#3414287b'],0,256))
    for(const x of [7,249])for(let y=0;y<288;y+=8)r(x,y,1,4,'#efbc925f')
  })
  const floor=painter(512,896,(c,r,T,g)=>{
    r(0,0,512,896,g(0,0,['#2c202e','#543834','#855643','#946f56','#997762','#92705d','#875b46','#45323b','#282035'],0,512))
    for(let x=0;x<512;x+=.9)r(x,0,.7+random()*1.2,896,random()<.48?'#22182b0a':'#ffd8b209')
    for(let i=0;i<25000;i++)r(random()*512,random()*896,random()*1.7,2+random()*8,i%2?'#efb2890f':'#170c2d0c')
    for(const x of [166,346]){
      r(x-48,0,96,896,g(0,0,['#fff6dc00','#ffcdb322','#ffeac241','#ffc7a321','#fff6dc00'],x-48,x+48))
    }
    r(0,0,512,896,g(0,896,['#29234328','#492e4301','#ffcaa612','#492e4301','#29234328']))
  })
  const lcd=painter(1600,416,(c,r,T,g,line)=>{
    r(0,0,1600,416,'#171e30')
    r(21,20,748,376,g(20,396,['#10305f','#4282a3','#fdcb92','#395476']))
    for(let i=0;i<4;i++){
      const pts=[20,396]
      for(let j=0;j<=40;j++)pts.push(20+18.74*j,224+31*i+35*Math.sin(j*.22+i)+random()*17)
      line([...pts,769,396],['#8e8192','#595a81','#313e64','#182342'][i],1,true)
    }
    r(598,116,66,66,'#ffd599',33)
    T('高 尾 山',71,123,76,'#fff1e2','left',400,'serif')
    T('M T .   T A K A O',78,201,27,'#faf6e2','left',400)
    r(830,20,748,376,'#d7dfdf')
    r(830,21,748,82,'#223556')
    r(830,21,144,82,'#de5d20')
    T('快速',902,65,48,'#ffffff');T('高尾 ゆき',1101,65,41,'#ffffff')
    T('for Takao',1546,65,34,'#ebecf6','right',400)
    T('つぎは',932,175,46,'#142139')
    T('三　鷹',1214,166,87,'#171e35');T('Mitaka',1214,244,40,'#1a2d4d')
    r(830,297,748,17,'#d96930')
    ;['吉祥寺','三鷹','武蔵境','東小金井'].forEach((n,i)=>{
      const x=928+180*i
      r(x-17,288,34,34,i===1?'#e96224':'#233854',17)
      T(n,x,358,30,'#162239')
    })
    for(let y=21;y<396;y+=5)r(17,y,1560,1,'#141d3440')
  })
  const alert=painter(512,140,(c,r,T)=>{
    r(0,0,512,140,'#c6cace')
    r(4,4,504,68,'#be4e31')
    T('ド ア に ご 注 意 く だ さ い',256,38,32,'#fff5d9')
    T('Please stand clear of the doors',256,103,26,'#292f4a')
  })
  const call=painter(220,288,(c,r,T,g,line)=>{
    r(0,0,220,288,g(0,288,['#a4a6ad','#d1d2cc','#afb4c1']))
    r(5,7,210,84,'#a74135',4)
    T('非常通報器',110,33,35,'#ffeed9')
    T('Emergency call',110,69,24,'#fff0e0')
    for(let j=0;j<4;j++)r(62,109+j*9,96,4,'#434354',2)
    r(42,154,136,111,'#4d4c55',13)
    r(46,159,128,102,'#878991',11)
    r(68,168,84,84,'#633145',42)
    r(71,170,78,76,g(170,246,['#ed7952','#af3f30']),37)
    T('押す',110,205,24,'#fff1d9')
    for(const x of [20,200])for(const y of [116,267]){
      r(x-6,y-6,12,12,'#4d5063',6)
      line([x-3,y+3,x+3,y-3],'#d7d3c6',2)
    }
  })
  const airIntake=painter(512,640,(c,r,T,g)=>{
    r(0,0,512,640,g(0,0,['#8f8790','#c2bbb5','#bdb7bb','#918997'],0,512))
    for(const x of [9,503])r(x,0,2,640,'#d1c7ba')
    r(31,26,450,588,'#5d5a67',12)
    r(37,32,438,576,'#aaa5ad',8)
    for(let i=0;i<21;i++)for(const x of [51,264]){
      const y=45+26.5*i
      r(x,y,196,15,'#525265',3)
      r(x,y+2,196,6,'#6f6c79')
      r(x,y+15,196,4,'#d6cec7')
    }
    for(const x of [19,493])for(const y of [34,320,606]){
      r(x-6,y-6,12,12,'#484956',6);r(x-4,y-4,8,4,'#d9cdc1',2)
    }
  })
  // Allow the slot pattern to resolve to its mean at grazing angles.
  airIntake.anisotropy=1
  const poster=painter(300,380,(c,r,T,g,line)=>{
    r(0,0,300,380,g(0,360,['#113765','#48679d','#dd93a0','#ffc77c','#373e65']))
    for(let i=0;i<3;i++){
      const nodes=[0,380]
      for(let x=0;x<=300;x+=6)nodes.push(x,254+i*34+29*Math.sin(i+x*.019))
      line([...nodes,300,380],['#95617a','#5d4d73','#282f57'][i],1,true)
    }
    r(185,129,57,57,'#ffce96',29);T('高 尾 山',120,88,43,'#fffce8')
    T('M T .   T A K A O',120,139,15,'#fdf2e1')
  })
  const marker=painter(300,90,(c,r,T,g)=>{
    r(0,0,300,90,g(0,90,['#d7dadf','#acb9c8']))
    r(0,0,78,90,'#253454');T('7',39,46,60,'#f3f3e8')
    r(78,0,12,90,'#d2532b');T('中央線',188,31,32,'#27334a')
    T('Chūō Line',188,67,23,'#27334a')
  })
  const route=painter(2000,148,(c,r,T,g)=>{
    r(0,0,2000,148,g(0,148,['#7e8998','#c1c5ca','#d3ccbe','#9b99a0']))
    r(0,77,2000,10,'#c9652d')
    const names='東京 神田 御茶ノ水 四ツ谷 新宿 中野 高円寺 阿佐ケ谷 荻窪 西荻窪 吉祥寺 三鷹 武蔵境 東小金井 武蔵小金井 国分寺 西国分寺 国立 立川 日野 豊田 八王子 西八王子 高尾'.split(' ')
    names.forEach((n,i)=>{
      const x=46+i*83
      if(i===10)r(x-39,11,78,127,'#e28648',5)
      r(x-13,69,26,26,'#a14215',13);r(x-8,74,16,16,'#ffddb2',8)
      T(n,x,43,Math.min(23,75/n.length),'#161f31')
      T('JC '+String(i+1).padStart(2,'0'),x,115,16,'#282539')
    })
  })

  // Upholstery profiles sampled from the aisle, across the squab to the
  // wall. Each section turns under its neighbour at the seam.
  function seat(d,z){
    const profile=[
      [.842,.344,'#562334'],[.809,.363,'#873839'],[.799,.405,'#a64e3c'],
      [.809,.441,'#dd7546'],[.853,.467,'#f09962'],[.909,.466,'#e18050'],
      [1.03,.453,'#b7553c'],[1.179,.431,'#753139'],[1.193,.442,'#552035'],
      [1.172,.508,'#933c37'],[1.17,.554,'#a04b36'],[1.186,.622,'#ac543f'],
      [1.237,.841,'#de7345'],[1.244,.87,'#ef925a'],[1.276,.891,'#faad70'],
      [1.342,.896,'#cd734c'],[1.365,.87,'#6a3740']]
    const distance=[0]
    for(let i=1;i<profile.length;i++){
      const [x,y]=profile[i-1],[X,Y]=profile[i]
      distance.push(distance[i-1]+Math.hypot(X-x,Y-y))
    }
    for(let i=1;i<profile.length;i++){
      const [x,y,a]=profile[i-1],[X,Y,h]=profile[i]
      const at=(u,v,l)=>[u*d,v,z+l]
      const u=i<9?0:8,v=i<9?8:profile.length-1
      const uv=j=>(distance[j]-distance[u])/(distance[v]-distance[u])
      q(at(x,y,-.229),at(x,y,.229),at(X,Y,.229),at(X,Y,-.229),a,a,h,h,cloth,uv(i-1),uv(i))
      for(const f of [-.229,.229]){
        const [x0,y0]=i<9?[1.28,.344]:[1.363,.451]
        q(at(x,y,f),at(X,Y,f),at(x0,y0,f),at(x0,y0,f),'#6d3337')
      }
    }
  }

  // Extrude a rounded rectangular gasket around a real cutout. The black
  // return curves around to the silver bevel on the cabin side.
  function frame(d,z,y,w,h,R){
    let prev
    for(let corner=0;corner<=4;corner++){
      const k=corner%4
      const ang=PI*.5*corner
      const u=z+(k===0||k===3?1:-1)*(w/2-R)
      const v=y+(k<2?1:-1)*(h/2-R)
      for(let i=0;i<=(corner===4?0:6);i++){
        const co=Math.cos(ang+PI*i/12),si=Math.sin(ang+PI*i/12)
        const out=(x,l)=>[d*x,v+(R+l)*si,u+(R+l)*co]
        const row=[out(1.449,0),out(1.385,0),out(1.373,.015),out(1.372,.024),out(1.36,.039),out(1.361,.047),out(1.4,.057),[1.403*d,v+(k<2?1:-1)*(R+.049),u+(k===0||k===3?1:-1)*(R+.049)]]
        if(prev){
          const tones=['#202037','#232637','#191c2c','#5a5864','#bcbec5','#e1d8c5','#888390','#d6cbb9']
          for(let j=1;j<8;j++)q(prev[j-1],row[j-1],row[j],prev[j],tones[j-1],tones[j-1],tones[j],tones[j])
        }
        prev=row
      }
    }
  }
  function portal(d,z){
    const x=1.44*d
    b(d*1.38,1.994,z,.12,.064,1.404,'#534f5a','#c0b7b0')
    b(d*1.365,2.17,z,.118,.289,1.477,'#847d80','#c2bdb5')
    s(d*1.303,2.167,z,1.026,.261,lcd,-d*PI/2)
    b(d*1.328,.008,z,.209,.016,1.36,'#626273')
    b(d*1.22,.009,z,.034,.015,1.36,'#be7f36')
    for(const sign of [-1,1]){
      const u=z+sign*.33
      // Clear door light 410 x 835, with an enamelled lower kick panel.
      b(x,.508,u,.072,.969,.653,'#a99fa1','#ece6d7')
      b(x,1.908,u,.072,.119,.653,'#c4c0be','#d1c5b8')
      b(d*1.397,.094,u,.022,.148,.645,'#77727a',metal)
      for(const a of [-1,1])b(x,1.417,u+.265*a,.072,.83,.093,'#cec7c7',paper)
      frame(d,u,1.413,.41,.835,.058)
      s(1.394*d,.884,u,.302,.082,alert,-d*PI/2)
      b(d*1.388,.992,z+.66*sign,.098,1.974,.047,'#545265',metal)
      b(d*1.363,1.1,z+.685*sign,.041,2.185,.013,'#f08740')
      grip(d*.785,u,true)
    }
    b(d*1.395,.989,z,.076,1.97,.022,'#262233')
  }
  // Continuous tubing. Shared radial sections at each bend remove the
  // triangular gaps between the ends of independently extruded pipes.
  function stanchion(d,z,bend,radius){
    let last=null
    const path=[bend[0]]
    for(let i=1;i<bend.length-1;i++){
      const a=bend[i-1],b=bend[i],c=bend[i+1]
      const short=P=>Math.min(.45,.035/Math.hypot(P[0]-b[0],P[1]-b[1]))
      const h=short(a),k=short(c)
      for(const u of [0,.5,1]){
        const A=h*(1-u)**2,C=k*u*u
        path.push([0,1].map(j=>a[j]*A+b[j]*(1-A-C)+c[j]*C))
      }
    }
    path.push(bend[bend.length-1])
    const shades=['#716d81','#898698','#b6b7c2','#e2d3c1','#a5a4b2','#77758b','#75788a','#a4aab7','#cdd4d6','#9294a4','#767788','#8b8a9c']
    for(let i=0;i<path.length;i++){
      const [x,y]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
      const next=shades.map((_,j)=>{
        const t=PI*j/6,r=radius*Math.cos(t)
        return [d*(x-Math.sin(angle)*r),y+Math.cos(angle)*r,z+radius*Math.sin(t)]
      })
      if(last)for(let j=0;j<12;j++){
        const k=(j+1)%12
        q(last[j],next[j],next[k],last[k],shades[j],shades[j],shades[k],shades[k])
      }
      last=next
    }
  }
  function bench(d,z,n){
    const w=n*.46,win=n===7?2.75:1.09
    b(d*1.44,.456,z,.076,.912,w+.316,'#9c9395','#d4cfca')
    b(d*1.438,2.149,z,.08,.314,w+.316,'#a69fa2','#d5c9bb')
    const part=(w+.316-win)/2-.021
    for(const sign of [-1,1]){
      b(d*1.44,1.457,z+sign*(win+part+.042)/2,.076,1.02,part,'#c4bec1',paper)
      const u=z+sign*(w/2+.022)
      // Side partition, curved upper return and aisle stanchion.
      b(d*1.157,.58,u,.491,.717,.048,'#847a7e','#d1c9bf')
      b(d*1.08,.538,u,.393,.556,.063,'#c3aaa0','#e4d1b8')
      b(d*1.08,.804,u,.391,.014,.067,'#c7b9b5','#ffe0b5')
      b(d*.896,.524,u,.054,.623,.064,'#8d8183',metal)
      const bend=[[1.385,.944],[.954,.944],[.897,.926],[.867,.891],[.851,.844],[.85,.339],[.877,.236],[.927,.210],[1.39,.21]]
      stanchion(d,u,bend,.017)
      p([d*.85,.79,u],[d*.85,2.063,u],.017,metal,10)
      p([d*.85,2.063,u],[d*1.36,2.063,u],.017,metal,8)
      b(d*.85,.912,u,.055,.051,.062,'#6d6972',metal)
      for(const y of [.929,1.996])p([d*.85,y,u],[d*.85,y+.024,u],.02,'#c7bbac',10)
      p([d*.785,2.165,u],[d*.785,2.361,u],.013,metal,8)
      p([d*.782,2.165,u],[d*.85,2.04,u],.015,metal,8)
      b(d*.85,2.061,u,.041,.063,.049,metal)
    }
    frame(d,z,1.457,win,1.026,.078)
    b(d*1.359,.923,z,.127,.031,win+.112,'#6e6370','#bcaea8')
    b(d*1.296,.921,z,.012,.013,win+.112,'#6a626a','#d3c5af')
    if(n===7){
      b(d*1.408,1.454,z,.055,1.043,.03,dark)
      b(d*1.369,1.454,z,.026,1.022,.017,'#737583','#b4b8c0')
      // Stainless sliding-window stop, knurled latch and small keeper.
      b(d*1.356,1.109,z,.027,.088,.041,'#434051','#bab7b8')
      b(d*1.336,1.128,z-.013,.024,.029,.069,'#514f60','#e0c7ac')
      b(d*1.334,1.116,z-.047,.024,.047,.018,'#635f6e','#bbb8b4')
      for(const y of [1.078,1.14])b(d*1.34,y,z+.009,.009,.006,.007,'#81808a','#bcb8bc')
      for(const k of [-1,1]){
        const a=z+k*1.506
        if(k<0){
          b(d*1.396,1.493,a,.021,.203,.154,'#706f82','#aca8a5')
          s(d*1.384,1.495,a,.144,.192,call,-d*PI/2)
        }
        b(d*1.357,.942,z+k*.906,.052,.042,.235,'#595967','#b9b5b3')
        b(d*1.332,.957,z+k*.906,.016,.011,.212,'#a1998f','#e2d7c3')
      }
      s(d*1.386,2.17,z,2.38,.176,route,-d*PI/2)
    }
    for(let k=0;k<7;k++)p([d*(.886+k*.074),2.07,z-w/2],[d*(.886+k*.074),2.07,z+w/2],k===0?.014:.009,metal,6)
    for(let j=-1;j<=1;j++)p([d*.886,2.047,z+j*w*.39],[d*1.37,2.047,z+j*w*.39],.012,metal,6)
    b(d*1.231,.228,z,.29,.253,w,'#343143','#66565c')
    b(d*1.086,.315,z,.55,.059,w,'#342c3b','#6b5660')
    b(d*.816,.339,z,.036,.023,w,'#4a434e','#9d8170')
    for(let i=0;i<n;i++){
      const u=z+.46*(i-(n-1)*.5)
      seat(d,u)
      grip(d*.785,u,(i===1||i===n-2))
    }
    if(n===7)for(const k of [-.69,.69]){
      const u=z+k
      const bend=[[1.22,.67],[1.039,.66],[.928,.656],[.886,.671],[.864,.707],[.839,1.21],[.868,1.887],[.878,2.071]]
      stanchion(d,u,bend,.015)
      for(const [x,y] of [[1.185,.664],[.868,2.034]])b(d*x,y,u,.049,.05,.05,'#625f6c',metal)
      p([d*1.139,.663,u],[d*1.172,.664,u],.02,'#cbc1b8',10)
      p([d*.87,1.983,u],[d*.873,2.008,u],.0195,'#c5b9ac',10)
    }
  }

  for(let j=-2;j<=2;j++){
    const z=j*4.85
    q([-1.46,0,z+2.425],[1.46,0,z+2.425],[1.46,0,z-2.425],[-1.46,0,z-2.425],paper,paper,paper,paper,floor)
  }
  b(0,2.451,0,2.96,.16,19.25,'#eedbbf')
  b(0,2.376,0,.63,.116,19.25,'#b5acab')
  for(let k=-3;k<=3;k++){
    b(.065*k,2.314,0,.025,.012,19.25,'#676779')
    b(.065*k-.011,2.308,0,.005,.004,19.25,'#ccc2b6')
  }
  for(let i=-4;i<=4;i++){
    const z=i*2.135
    b(0,2.307,z,.589,.023,.749,'#6e6b79','#cac1b1')
    const light='#f0ecea'
    q([-.289,2.294,z-.366],[.289,2.294,z-.366],[.289,2.294,z+.366],[-.289,2.294,z+.366],light,light,light,light,airIntake)
    for(const k of [-1,1])b(.411*k,2.362,z,.18,.023,.017,'#938894','#cec4b6')
  }
  for(const d of [-1,1]){
    for(let i=-1;i<=1;i++)bench(d,4.85*i,7)
    for(const i of [-1.5,-.5,.5,1.5])portal(d,i*4.85)
    for(const end of [-1,1])bench(d,end*8.786,3)
    p([d*.785,2.165,-9.59],[d*.785,2.165,9.59],.019,metal,9)
    b(d*1.17,2.35,0,.593,.156,19.25,'#c9bcb2')
    b(d*.638,2.356,0,.246,.092,19.25,'#bfb6ac')
    for(let i=-4;i<=4;i++){
      const v=i*2.135
      b(d*.638,2.289,v,.197,.059,2.072,'#f0dab2','#d0b997')
      const light=new THREE.Color(3.45,2.84,2.21)
      b(d*.638,2.258,v,.152,.015,2.046,light)
      for(const sign of [-1,1]){
        b(d*.638+sign*.087,2.258,v,.012,.016,2.041,'#897a74','#cfb7a1')
        b(d*.638+sign*.074,2.251,v,.011,.006,2.04,'#f0dab3')
        b(d*.638,2.262,v+sign*1.023,.19,.043,.032,'#8a8181','#958982')
        b(d*.638,2.24,v+sign*1.021,.121,.006,.017,'#cbbeb5')
      }
      b(d*1.086,2.262,v,.366,.02,.025,metal)
    }
    for(let j=-3;j<=3;j++){
      const h=j*2.425
      b(d*.175,2.308,h,.299,.008,.024,'#414458','#a5a8b1')
      b(d*.28,2.307,h+.042,.024,.01,.025,metal)
      b(d*.044,2.307,h+.042,.024,.01,.025,metal)
    }
    // End vestibule, rubber gangway bellows, a glimpse into a second car.
    b(0,1.184,d*10.31,2.92,2.37,.112,'#594153','#566079')
    b(0,1.45,d*10.24,.552,1.05,.07,'#282237','#888395')
    for(const f of [-1,1]){
      b(f*.943,1.186,d*9.624,1.02,2.372,.083,'#887877','#d5c9bc')
      b(f*.408,1.052,d*9.565,.06,2.104,.045,'#585668',metal)
      b(f*.592,1.076,d*9.561,.206,2.05,.064,'#705f63',metal)
      b(f*.447,1.012,d*9.961,.058,2.024,.71,dark)
      b(f*.316,1.563,d*10.11,.012,1.3,.021,paper)
    }
    b(0,2.197,d*9.624,.88,.351,.083,'#ad9e98','#cabbaf')
    b(0,2.094,d*9.554,.914,.176,.063,'#635969',metal)
    b(0,.354,d*9.605,.803,.708,.052,'#958990',paper)
    b(0,1.91,d*9.604,.803,.223,.053,'#73717a',paper)
    b(0,1.24,d*9.554,.772,.05,.028,'#da6a33')
    b(0,2.056,d*9.939,.92,.09,.7,'#e2d3be')
    b(0,1.973,d*10.114,.569,.032,.059,new THREE.Color(2.1,1.68,1.26))
    b(.338,1.27,d*9.542,.019,.516,.056,metal)
    for(const y of [1.014,1.53])b(.338,y,d*9.555,.045,.046,.064,'#aba69e')
    s(0,2.073,d*9.519,.352,.106,marker,d>0?PI:0)
    for(const k of [-1,1]){
      b(k*.95,1.431,d*9.56,.52,.7,.043,'#5a5864',metal)
      b(k*.95,1.431,d*9.534,.484,.667,.013,'#293851','#597099')
      s(k*.95,1.43,d*9.524,.453,.547,poster,d>0?PI:0,'#ccd5db')
      b(k*.95,.134,d*9.563,.91,.225,.059,'#404053',metal)
    }
  }
  finish()
  const poseGrips=mount()
  // Light from passing lamps tracks train translation. Keep occlusion
  // local to the bench and the vestibule rather than darkening the windows.
  for(const mesh of interior.children){
    const mat=mesh.material
    if(!mat)continue
    const original=mat.onBeforeCompile
    const key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>'carriage-'+key+'-'+(mat.map?'map':'metal')
    mat.onBeforeCompile=(sh,renderer)=>{
      original.call(mat,sh,renderer)
      sh.vertexShader='varying vec4 vCab;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 carriagePosition=position;
        #ifdef USE_INSTANCING
          carriagePosition=(instanceMatrix*vec4(position,1.)).xyz;
        #endif
        vCab=vec4(carriagePosition,modelMatrix[3].z+carriagePosition.z);`)
      sh.fragmentShader='varying vec4 vCab;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        float z=abs(mod(vCab.z+2.425,4.85)-2.425);
        float x=abs(vCab.x), y=vCab.y;
        float endFade=smoothstep(5.6,10.,abs(vCab.z));
        float aisle=(1.-smoothstep(.02,.5,y));
        float bench=1.-smoothstep(1.54,1.89,z);
        float edgeAO=1.-.49*aisle*smoothstep(.52,1.,x)*bench;
        edgeAO*=1.-.33*exp(-abs(z-1.629)*15.)*smoothstep(.67,1.15,x)*(1.-smoothstep(.5,1.35,y));
        float downlight=.5+.5*cos(2.943*vCab.z);
        float shaft=pow(.5+.5*cos(.644*vCab.w+.6*x-1.1*y),9.);
        float rail=pow(.5+.5*sin(.398*vCab.w-1.48*y),5.);
        float tint=mix(.22,1.,smoothstep(.38,1.1,x))*(1.-smoothstep(1.91,2.35,y));
        vec3 cool=vec3(.15,.46,1.)*(.072+.32*shaft);
        vec3 sodium=vec3(1.,.56,.27)*.19*rail;
        vec3 light=vec3(.49,.50,.62)+vec3(.19,.144,.108)*downlight;
        light+=tint*(cool+sodium);
        light*=edgeAO*(1.-.59*endFade)*(.77+.23*smoothstep(.2,1.3,y));
        float bulb=smoothstep(1.15,2.46,diffuseColor.r)*smoothstep(2.19,2.24,y);
        outgoingLight=mix(outgoingLight*light,diffuseColor.rgb*1.21,bulb);
        outgoingLight+=tint*(cool+sodium)*.039;
        outgoingLight+=vec3(.072,.055,.056)*aisle*exp(-13.*abs(x-.57))*(.2+.8*downlight);
        // Warm strips wash the ceiling above a cooler shadow on the rack.
        float ceiling=smoothstep(2.15,2.35,y);
        outgoingLight+=vec3(.192,.113,.058)*ceiling*exp(-6.*abs(x-.638))*(.46+.54*downlight);
        float sill=exp(-15.*abs(y-.905))*smoothstep(.97,1.26,x);
        outgoingLight*=1.-.26*sill;
        float poleShadow=exp(-38.*abs(z-.69))*smoothstep(.79,1.08,x)*(1.-smoothstep(.42,.87,y));
        outgoingLight*=1.-.31*poleShadow;
        ${mat.map?'':`
          vec3 metalRay=reflect(-normalize(vViewPosition),normal);
          vec3 chrome=inverseTransformDirection(metalRay,viewMatrix);
          float post=(1.-smoothstep(.899,.94,x))*smoothstep(.71,.82,x)*smoothstep(.52,.69,y)*(1.-smoothstep(2.12,2.2,y));
          float metalMask=post*smoothstep(.08,.28,diffuseColor.b);
          float glint=exp(-14.*abs(abs(chrome.x)-.64));
          vec3 shine=vec3(.158,.27,.47)*glint+vec3(.32,.188,.086)*exp(-7.*abs(chrome.z+.6));
          outgoingLight=mix(outgoingLight,outgoingLight*.72+shine*(.46+.54*light),metalMask);
        `}
        #include <opaque_fragment>`)
    }
  }
  return poseGrips
}
