import {runningGear} from './running-gear'

// Chuo line E233-0. The three short cars share an axis along -Z.
// Service equipment, seats and the cab live behind actual apertures.
// Lettering is applied from the outside of each car, never mirrored.
export function buildChuo({THREE,batch,painter,patina,random,train,lights,PI,ink,mid,steel,glow}){
  const paneClock={value:0}
  const {sin,cos,abs,max,min,pow}=Math
  const shell=batch(train), room=batch(train), glass=batch(train)
  const {box:b,beam:p,panel:s,quad:q}=shell
  const {box:B,beam:P,quad:Q,panel:S}=room
  const silver='#a4b5ca',fog='#8696ac',chrome='#d6dbe2',rubber='#0a101f'
  const white='#ffffff',lamp=new THREE.Color(2.18,1.51,.803)
  const bodyLength=17.53
  const daylight='#ffeacc'
  const marker='#f5c88d'
  const led=painter(1056,184,(c,r,T,g)=>{
    r(0,0,1056,184,g(0,184,['#0e1b2a','#0b1122','#0d1223']))
    c.shadowColor='#eaf7d2';c.shadowBlur=6
    T('2067T',173,81,89,'#edffe7','center',500,'Consolas, monospace')
    c.shadowColor='#ff822d'
    r(336,19,245,143,'#d96322',3)
    T('快 速',458,72,84,'#fff2d0');T('Rapid',458,136,38,'#fff5dc')
    c.shadowColor='#ffdfb5'
    T('高   尾',805,68,107,'#fff7dc');T('Takao',806,142,43,'#ffebc6')
    c.shadowBlur=0
    for(let i=3;i<184;i+=7)r(3,i,1050,1.7,'#0a081555')
    for(let i=3;i<1056;i+=7)r(i,3,1.2,178,'#0906154c')
  })
  const sideLed=painter(624,126,(c,r,T,g)=>{
    r(0,0,624,126,g(0,126,['#11142b','#120f1f','#141f35']))
    r(15,13,201,97,'#db6529',3)
    T('快 速',115,51,64,'#fff5e0');T('Rapid',115,92,29,glow)
    T('高    尾',418,47,72,'#fff7d6');T('Takao',415,98,32,glow)
    for(let y=0;y<126;y+=6)r(0,y,624,1,'#160e1f66')
  })
  const frontWord=painter(836,126,(c,r,T,g)=>{
    r(0,0,836,126,g(0,126,['#131d2e','#141f30','#111b2c']))
    T('EAST JAPAN RAILWAY COMPANY',614,88,38,'#d3e3e7','right')
    jr(c,657,19,154,89)
  })
  function jr(c,x,y,w,h){
    c.save(); c.translate(x,y);c.scale(w/155,h/88)
    c.fillStyle='#e5eaee';c.beginPath();c.moveTo(0,42);c.lineTo(23,42)
    c.bezierCurveTo(23,72,59,70,59,50);c.lineTo(59,0);c.lineTo(122,0)
    c.bezierCurveTo(155,0,164,44,131,55);c.lineTo(155,87);c.lineTo(124,87)
    c.lineTo(89,37);c.lineTo(119,37);c.bezierCurveTo(129,37,129,23,119,23)
    c.lineTo(84,23);c.lineTo(84,51);c.bezierCurveTo(84,101,0,100,0,51);c.fill();c.restore()
  }
  const lineWord=painter(244,96,(c,r,T,g)=>{
    r(0,0,244,96,g(0,96,['#ca672b','#c75924','#b24823']));jr(c,57,9,132,77)
  })
  const series=painter(240,108,(c,r,T)=>{
    r(0,0,240,108,'#111c29');T('T11',116,56,82,'#c5d7d6','center',500,'Consolas, monospace')
  })
  const plates=['クハE233-11','モハE233-11','クハE232-11'].map((name,i)=>{
    const id=['1','2','10'][i]
    return {
      serial:painter(438,58,(c,r,T,g)=>{
        r(0,0,438,58,g(0,58,['#5d6f89','#596881']));T(name,215,30,44,'#142139')
      }),
      number:painter(120,132,(c,r,T)=>{
        r(0,0,120,132,'#8598aa');r(4,4,112,124,'#19243c',11);T(id,60,68,93,'#ebf4fa')
      })
    }
  })
  const safety=painter(256,86,(c,r,T)=>{
    r(0,0,256,86,'#eddcb2');r(4,5,248,36,'#b9492a')
    T('ドアにご注意',128,25,31,'#fffbea')
    T('戸袋に手を入れないで',128,65,22,'#312b35')
  })
  const insideLed=painter(448,132,(c,r,T,g)=>{
    r(0,0,448,132,'#252636')
    r(9,7,213,116,g(7,123,['#efe0c7','#c6ced7']))
    r(11,12,45,30,'#df6c33');T('快速',33,28,16,white);T('次は',88,29,20,'#374154')
    T('三  鷹',112,69,42,'#243959');T('Mitaka',113,105,17,'#435777')
    r(230,7,209,116,'#e7ddc9');r(236,60,198,8,'#df7032')
    for(let i=0;i<5;i++)r(246+i*42,55,14,16,i===2?'#993120':'#4e4750',6)
    T('中央線  ·  CHŪŌ LINE',333,29,17,'#465275')
  })
  // Streaks are a thin separate surface. No distant lights or buildings
  // are painted behind the windshield, even in the reverse end cab.
  function rainPane(width,height,front=false){
    return painter(width,height,(c,r,T,g,line)=>{
      r(0,0,width,height,g(0,height,front?
        ['#142340dc','#2555878a','#30608868','#15294979','#0c182cb5']:
        ['#7a98ae62','#84b8cf31','#57769a43','#2429475a']))
      if(front){
        r(0,0,width,.22*height,g(0,.22*height,['#102340cf','#263b6100']))
        line([0,height*.43,width*.89,0,width,0,width,height*.04,0,height*.53],'#b7ebff17',1,true)
        line([0,height*.557,width,height*.07,width,height*.085,0,height*.572],'#bfe5ff1d',1,true)
      }
      for(let i=0;i<width*(front?.045:.031);i++){
        const x=random()*width,y=random()*height,len=height*(.027+.38*random()),w=.75+random()*(front?3.15:2.2)
        const a=[x+3,y-len,x-.5,y-len*.48,x+1,y-len*.34,x,y]
        line(a,'#17274965',w*1.8);line(a,front?'#bedfff79':'#bedfff53',w)
        r(x-w,y,w*2,w*3,'#bce6ff92',w)
      }
      for(let i=0;i<width*height*.00147;i++){
        const x=random()*width,y=random()*height,z=1.2+random()**4*(front?7.3:5.)
        r(x,y,z,z*1.28,'#0e234687',z)
        r(x+.3,y+.72*z,z*.86,z*.51,'#d9f8ffb7',z)
      }
    })
  }
  const windscreen=rainPane(1456,650,true),pane=rainPane(657,561),pane2=rainPane(667,559)
  const enamelStrip=painter(1152,216,(c,r,T,g)=>{
    r(0,0,1152,216,g(0,216,['#879eb9','#697e98','#56657d','#3e4e70']))
    for(let i=0;i<181;i++)r(0,random()*216,1152,1,'#eef5ff0c')
    for(let i=0;i<85;i++){
      let x=1152*random(),y=216*random()
      r(x,y,random()*6,168,'#101b3912');r(x+.8,y,1,168,'#badfff19')
    }
    patina(r,1152,216,356,.61)
  })
  const bellows=painter(415,408,(c,r,T,g)=>{
    r(0,0,415,408,g(0,408,['#546680','#2f4266','#495c7a','#17233a']))
    for(let i=0;i<123;i++)r(9,i*3.19,397,1,'#0b182c63')
    for(const x of [12,186,216,396])r(x,2,5,406,'#192b43')
  })
  function buildTrain(){
    for(let j=0;j<3;j++){
      const z=-18*j-.19
      const bays=j===0?[2.67,6.81,10.95,15.09]:j===1?[2.16,6.563,10.967,15.37]:[2.44,6.58,10.72,14.86]
      const start=j===0?1.747:0,end=j===2?bodyLength-1.747:bodyLength
      const length=end-start,center=z-(start+end)*.5
      // The floor and overhead liner are continuous through each saloon.
      b(0,-.015,z-8.765,2.717,.175,bodyLength,'#1a2740','#53607a')
      B(0,.082,center,2.761,.026,length,'#74564c','#926f61')
      B(0,2.38,center,2.774,.112,length,'#f3e2c6','#d5bb9d')
      B(0,2.313,center,.777,.043,length,'#ddcdb7')
      for(const m of [-1,1]){
        side(j,z,bays,start,end,m)
        B(.622*m,2.281,center,.19,.048,length,daylight)
        B(.622*m,2.253,center,.141,.019,length,lamp)
        B(.881*m,2.291,center,.083,.039,length,'#b79479')
        B(1.231*m,2.265,center,.275,.099,length,'#a68b74','#d9bb96')
        B(m*1.165,.102,center,.052,.004,length,'#d5a971')
        for(let k=1;k<9;k++){
          let zz=center-length*.5+k*length/9
          B(m*.622,2.248,zz,.207,.036,.057,'#8a7364','#d5bc9a')
          B(m*1.128,2.221,zz,.529,.083,.026,'#b39174')
        }
      }
      for(const d of [1,-1]){
        if((j===0&&d===1)||(j===2&&d===-1))continue
        const ez=z-(d>0?.075:bodyLength-.075)
        b(0,1.419,ez,2.847,2.919,.103,mid,steel)
        for(const m of [-1,1]){
          B(.86*m,1.175,ez-.071*d,.943,2.25,.053,'#b29078','#f7ddbb')
          B(.413*m,1.137,ez-.099*d,.047,2.14,.081,'#775957','#f6d5a9')
        }
        B(0,1.206,ez-.076*d,.797,2.239,.034,'#977666','#d6b997')
        B(0,1.482,ez-.115*d,.541,.801,.041,'#432f40','#986e5e')
        B(0,1.812,ez-.145*d,.512,.037,.019,lamp)
      }
      roof(z,j)
      chassis(z,j)
    }
    for(const m of [1,-1])cab(m)
    finish()
  }
  // The same stations cut the sheet metal, the inside liner and the glazing.
  function side(j,z,bays,start,end,m){
    const A=(x,y,t)=>[m*x,y,z-t]
    function belt(l,r,Y,H,X,U,lo,hi=lo,tex=null){
      q(A(X,Y,l),A(X,Y,r),A(U,H,r),A(U,H,l),lo,lo,hi,hi,tex)
    }
    function wall(l,r,Y,H,X=1.436,lo='#7c8da7',hi='#aab7c3',back='#ebd1ad'){
      if(r-l<.001)return
      belt(l,r,Y,H,X,X,lo,hi)
      B(m*(X-.076),(Y+H)*.5,z-(l+r)*.5,.099,H-Y,r-l,'#b99177',back)
    }
    function orange(l,r,x=1.444,tilt=.029){
      belt(l,r,.411,.764,x-tilt,x,'#ab451e','#d26527')
      belt(l,r,.764,.772,x,x,'#f8a75a')
      belt(l,r,.392,.411,x-tilt-.002,x-tilt,'#703228','#9b4323')
    }
    function opening(l,r,y0,y1,x,door=false,crew=false,odd=false){
      const w=r-l,h=y1-y0,midZ=z-(l+r)/2,Y=(y1+y0)/2
      const cut=door?.051:.071
      const X=x-.012
      // Shadowed reveal, rubber gasket and a narrow bright aluminium return.
      for(const d of [-1,1]){
        const edgeZ=midZ+d*w*.5
        b(m*(X-.033),Y,edgeZ,.11,h+.03,.046,'#2a3041','#41475b')
        b(m*(x+.003),Y,edgeZ+.021*d,.008,h,.009,d>0?'#a3b6c9':'#e5eaf2')
        b(m*(X-.023),Y+d*h*.5,midZ,.106,.039,w+.041,d<0?'#637185':'#1e293a','#20263b')
        b(m*(x+.009),Y+d*(h*.5+.021),midZ,.007,.009,w,d>0?'#bdccde':'#d9dbe6')
        for(const k of [-1,1]){
          const z0=edgeZ-cut*d,y=Y+k*(h*.5-cut)
          for(let i=0;i<4;i++){
            const a=PI*i/8,aa=a+PI/8
            const R=(f,rad)=>[m*(x+.012),y+k*sin(f)*rad,z0+d*cos(f)*rad]
            q([m*(x+.012),y+k*(cut+.022),edgeZ+d*.021],R(a,cut),R(aa,cut),R(aa,cut),loFrame)
            q(R(a,cut),R(a,cut-.018),R(aa,cut-.018),R(aa,cut),rubber)
          }
        }
      }
      glass.panel(m*X,Y,midZ,w-.007,h-.009,odd?pane2:pane,m*PI/2,crew?'#92afce':white)
      if(door&&!crew) s(m*x,Y-h*.5+.131,midZ,.268,.093,safety,m*PI/2)
      if(!door&&!crew&&w>1.44){
        b(m*X,Y,midZ,.045,h,.042,'#171f31','#263346')
        b(m*(x+.011),Y,midZ-.014,.011,h,.013,chrome)
        b(m*X,y1-.181,midZ-w*.247,.024,.027,w*.49,'#1c2233','#8c9ab0')
      }
    }
    const loFrame='#738299'
    function keySwitch(t){
      const zz=z-t
      b(1.46*m,1.239,zz,.023,.144,.1,'#35425a',silver)
      b(1.479*m,1.237,zz,.017,.088,.079,'#f0cc7c')
      b(1.489*m,1.24,zz,.01,.049,.052,'#519879')
      b(1.48*m,1.306,zz,.017,.009,.06,'#d4ead2')
    }
    const D=.638,top=2.287
    for(let i=0;i<4;i++){
      const t=bays[i],l=t-D,r=t+D
      // Recessed paired sliding leaves and 93 mm threshold.
      for(const d of [-1,1]){
        const c=t+d*.319,a=c-.319,h=c+.319
        wall(a,h,.107,.405,1.396,'#454f66','#8290a9')
        wall(a,h,.405,.763,1.396,'#ac491e','#ce6726')
        wall(a,h,.763,.947,1.396,'#91a1b1','#aab7c2')
        wall(a,a+.121,.947,2.041,1.396,'#8794a9','#abacb6')
        wall(h-.121,h,.947,2.041,1.396,'#8794a9','#abacb6')
        wall(a,h,2.041,top,1.396,'#b1adb0','#79869b')
        opening(a+.121,h-.121,.947,2.041,1.397,true,false,d>0)
        b(m*1.439,1.197,z-t-d*.642,.041,2.19,.035,'#3a465c','#141f2d')
        b(m*1.46,1.197,z-t-d*.666,.013,2.19,.012,chrome)
        B(m*1.303,1.173,z-t-d*.034,.014,2.145,.032,'#ffc852')
        B(m*1.291,.14,z-c,.039,.066,.606,'#b8a289')
      }
      b(m*1.406,1.195,z-t,.032,2.185,.031,'#1d2333')
      b(m*1.457,top,z-t,.031,.055,1.337,'#17243c',silver)
      b(m*1.407,.076,z-t,.151,.038,1.369,'#475066','#c3c9ce')
      b(m*1.48,.093,z-t,.018,.009,1.32,chrome)
      B(m*1.258,.1,z-t,.107,.012,1.318,'#f3b440')
      B(m*1.287,2.158,z-t,.068,.24,1.293,'#c7a983','#efd5b9')
      S(m*1.246,2.156,z-t,.691,.193,insideLed,-m*PI*.5)
      keySwitch(r+.087)
    }
    function bench(l,r,w){
      const c=z-(l+r)/2,yellow='#f7ba6c',length=r-l-.247,n=w?6:3
      const fixture=(a,y)=>B(m*a,y,c,.044,.044,length,'#92715e','#e8ceaa')
      B(1.106*m,.346,c,.417,.385,length,'#573c44','#c37941')
      B(1.241*m,.746,c,.114,.488,length,'#8b4c3a','#e9974d')
      B(1.237*m,.966,c,.137,.061,length,'#dc7e48','#f3b471')
      B(1.131*m,1.913,c,.409,.036,length,'#c7a677','#edc68b')
      fixture(.917,1.904);fixture(.772,1.974)
      for(let h=0;h<n;h++){
        const at=c+length*((h+.5)/n-.5)
        B(m*1.098,.505,at,.479,.122,length/n-.017,'#a34529','#e6833c')
        B(m*1.163,.745,at,.053,.369,length/n-.022,'#ad4832','#d17240')
        B(m*.771,1.849,at,.018,.24,.027,'#986450','#6b554c')
        const e=h%4===0?yellow:'#f5dfbe',str=.015
        P([m*.771,1.757,at],[m*.771,1.643,at+.077],str,e,4)
        P([m*.771,1.757,at],[m*.771,1.643,at-.077],str,e,4)
        B(m*.771,1.642,at,.027,.027,.179,e)
      }
      for(const d of [-1,1]){
        const zz=c+d*(length*.5-.011)
        B(1.071*m,.743,zz,.51,.969,.042,'#cd9364','#f6dfbe')
        B(1.078*m,1.223,zz,.481,.034,.059,'#fff2d4')
        P([m*.835,.527,zz],[m*.78,1.489,zz],.018,'#eace9f',6)
        P([m*.78,1.489,zz],[m*.772,2.235,zz],.02,'#ccad8b',6)
        B(.78*m,1.452,zz,.052,.074,.061,'#f8b54b')
      }
      if(w)for(const d of [-1,1]){
        let zz=c+d*length*.205
        P([.905*m,.537,zz],[.757*m,1.008,zz],.018,'#d0a879',6)
        P([.757*m,1.008,zz],[.77*m,1.979,zz],.018,'#eed1a5',6)
      }
    }
    for(let i=0;i<5;i++){
      const l=i===0?start:bays[i-1]+D,r=i===4?end:bays[i]-D
      const space=r-l,L=l+.242,R=r-.242,c=(r+l)*.5,zz=z-c
      if(space<=.86){wall(l,r,.107,top);orange(l,r,1.444,0);continue}
      belt(l,r,.089,.407,1.37,1.415,white,white,enamelStrip)
      orange(l,r)
      wall(l,r,.773,.921,1.444,'#b0adac','#8b98ad')
      wall(l,L,.921,2.109,1.444,'#8b98ad','#a3abb6')
      wall(R,r,.921,2.109,1.444,'#8b98ad','#a3abb6')
      wall(l,r,2.109,top,1.444,'#a3abb6','#878fa2')
      opening(L,R,.921,2.109,1.446,false,false,i%2)
      bench(l,r,space>2.35)
      if(i===1||i===3){
        const key=i===1?L-.105:R+.102
        s(m*1.456,1.987,z-key,.141,.155,plates[j].number,m*PI*.5)
        s(m*1.445,2.469,zz,1.037,.193,sideLed,m*PI*.5)
        b(m*1.433,2.468,zz,.021,.207,1.08,ink)
        if(i===1)s(m*1.444,.591,zz,.432,.167,lineWord,m*PI*.5)
        if(i===3)s(m*1.414,.287,zz,.74,.099,plates[j].serial,m*PI*.5)
      }
    }
    belt(start,end,2.286,2.361,1.444,1.444,'#566780','#949eb2')
    belt(start,end,2.361,2.566,1.444,1.407,'#b44623','#ee8f46')
    belt(start,end,2.566,2.71,1.407,1.36,'#7a8a9d','#aabdd2')
    const span=end-start,c=z-(start+end)/2
    b(1.417*m,2.568,c,.031,.024,span,'#1e2737','#afc4db')
    b(1.447*m,2.34,c,.021,.013,span,chrome)
    b(m*1.379,.066,c,.031,.046,span,'#212d44','#c4d0de')
    // Drivers' narrow side doors and fixed quarter lights.
    const cab=j===0?1:j===2?-1:0
    if(!cab)return
    function zone(a,b){return cab===1?[a,b]:[bodyLength-b,bodyLength-a]}
    const tip=.294,stop=1.747
    const [l,r]=zone(tip,stop)
    belt(l,r,2.286,2.71,1.444,1.36,'#8697b0','#9daabd')
    const [u,k]=zone(tip,1.027)
    wall(u,k,.096,1.414,1.444)
    orange(u,k,1.452,0)
    wall(u,u+.073,1.414,2.114,1.444)
    wall(k-.073,k,1.414,2.114,1.444)
    wall(u,k,2.114,top,1.444)
    opening(u+.073,k-.073,1.414,2.114,1.445,false,true)
    const [a,h]=zone(1.027,stop)
    wall(a,h,.089,.988,1.419,'#394858','#68768c')
    wall(a,a+.173,.988,2.119,1.419)
    wall(h-.173,h,.988,2.119,1.419)
    wall(a,h,2.119,top,1.419)
    opening(a+.173,h-.173,.988,2.119,1.42,true,true,true)
    for(const t of [a,h]){
      b(m*1.441,1.197,z-t,.023,2.206,.025,'#161b31')
      b(m*1.453,1.197,z-t-.019,.009,2.206,.008,chrome)
    }
    b(m*1.445,top,z-1.387*cab-(cab<0?bodyLength:0),.031,.041,.74,ink)
    const doorZ=z-(a+h)/2
    b(m*1.447,.087,doorZ,.079,.043,.701,silver)
    b(m*1.442,.881,doorZ-.251*cab,.043,.129,.067,ink,steel)
    b(m*1.467,.902,doorZ-.209*cab,.031,.024,.137,chrome)
  }
  function cab(m){
    const z0=m===1?0:-53.91,A=(x,y,depth=0)=>[x*m,y,z0-depth*m]
    const depth=(x,y)=>.011*y*y+.281*max(0,abs(x)-.858)**2-.029
    const edge=y=>1.161+.069*(y-.774)
    const V=(x,y,offset=0)=>A(x,y,depth(x,y)-offset)
    const panel=(l,r,y,h,map,tint=white,extra=.013)=>{
      Q(V(l,y,extra),V(r,y,extra),V(r,h,extra),V(l,h,extra),tint,tint,tint,tint,map)
    }
    const bx=(x,y,z,w,h,d,c,C=c)=>b(...A(x,y,z),w,h,d,c,C)
    const bxI=(x,y,z,w,h,d,c,C=c)=>B(...A(x,y,z),w,h,d,c,C)
    const seam=(x,y,X,Y,w,c,offset=.024)=>p(V(x,y,offset),V(X,Y,offset),w,c,6)
    // Arched roof over a single wide windscreen and two swept-back cheeks.
    const curve=u=>1.-u*u
    const roofEdge=u=>2.873+.256*curve(u)
    const visor=u=>2.794+.204*curve(u)
    const N=24
    for(let i=0;i<N;i++){
      const u=i*2/N-1,U=u+2/N
      const head=t=>V(t*edge(visor(t)),visor(t))
      const cap=t=>A(1.322*t,roofEdge(t),.201-.066*curve(t))
      const back=t=>A(1.319*t,roofEdge(t),.488)
      q(head(u),head(U),cap(U),cap(u),'#172438','#172438','#566781','#566781')
      q(cap(u),cap(U),back(U),back(u),'#465573','#465573','#7788a0','#7788a0')
      const F=(t,y)=>V(t*edge(y),y)
      q(F(u,2.468),F(U,2.468),head(U),head(u),'#141a2d','#141a2d','#0d172a','#0d172a')
      // Thin overhanging black enamel gutter.
      const down=t=>V(t*edge(visor(t)),visor(t)-.022,.007)
      q(down(u),down(U),head(U),head(u),'#162138','#162138','#99b1cc','#99b1cc')
      for(const [y,Y,lo,hi] of [
        [1.318,1.348,'#1a2435','#2b3850'],[1.046,1.318,'#0a1020','#151e2f'],
        [1.002,1.046,'#38425b','#161c2c'],[.977,1.002,'#142037','#8092ac'],
        [.764,.977,'#101625','#1b2437'],[.413,.764,'#9cadc6','#c5ccd4'],
        [.393,.413,'#788297','#b5c5d3'],[.178,.393,'#738097','#4d5971'],
        [.145,.178,'#465572','#b4c8d7'],[.087,.145,'#4a5876','#758ba6']
      ]) q(F(u,y),F(U,y),F(U,Y),F(u,Y),lo,lo,hi,hi)
    }
    // Cylindrical windscreen triangulated continuously, with an unbroken
    // texture across all facets. Added as one mesh per end.
    const coords=[],uv=[],ids=[]
    for(let i=0;i<=N;i++){
      const t=i/N,u=2*t-1
      for(const y of [1.348,2.468])coords.push(...V(u*edge(y),y,-.004))
      uv.push(t,0,t,1)
      if(i){const h=2*i;ids.push(h-2,h,h+1,h-2,h+1,h-1)}
    }
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3))
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geo.setIndex(ids)
    const windowMesh=new THREE.Mesh(geo,wet(windscreen,true))
    windowMesh.name='Chuo windshield';train.add(windowMesh)
    panel(-.865,.865,2.485,2.799,led,new THREE.Color(1.74,1.58,1.35))
    panel(.187,1.124,.785,.926,frontWord,white,.031)
    panel(-1.145,-.968,1.374,1.453,series,white,.021)
    for(const k of [-1,1]){
      // Elliptic edge section transitions from painted FRP to stainless steel.
      const corner=(u,y)=>{
        const t=u*PI/2,r=edge(y),x=r+(1.444-.085*max(0,y-2.288)/.422-r)*sin(t)
        const z=depth(r,y)
        return A(k*x,y,z+(.486-z)*(1.-cos(t)))
      }
      const levels=[.087,.145,.178,.393,.413,.764,1.343,2.288,2.71]
      const pigment=['#4a5876','#758ba6','#8197ae','#546078','#b34b20','#da722d','#b6c5d6','#a8bbd0','#8f9ab4']
      const tints=[1.,1.04,1.077,.97,.84,.77,.81,.88]
      for(let j=0;j<7;j++){
        const u=j/7,U=(j+1)/7,T=(c,j)=>new THREE.Color(c).multiplyScalar(tints[j])
        for(let i=0;i<levels.length-1;i++){
          const y=levels[i],Y=levels[i+1],lo=i===5?'#beccda':pigment[i],hi=i===3?pigment[3]:i===5?'#adbbcb':pigment[i+1]
          q(corner(u,y),corner(U,y),corner(U,Y),corner(u,Y),T(lo,j),T(lo,j+1),T(hi,j+1),T(hi,j))
        }
        const high=t=>A(k*(1.322+.034*sin(t*PI/2)),2.873-.163*t,.201+.285*(1.-cos(t*PI/2)))
        q(corner(u,2.71),corner(U,2.71),high(U),high(u),T('#8f9ab4',j),T('#8f9ab4',j+1),steel,steel)
        q(high(u),high(U),A(k*1.319,2.873,.488),A(k*1.319,2.873,.488),steel)
      }
      q(corner(0,2.71),V(k*edge(2.794),2.794),A(k*1.322,2.873,.201),A(k*1.322,2.873,.201),silver)
      for(const [y,h] of [[.764,1.348],[1.348,2.468],[2.468,2.794]]){
        seam(k*edge(y),y,k*edge(h),h,.011,'#0a1224',.006)
      }
      // Rectangular red LED marker inboard of an unlit paired headlamp.
      const x=1.056*k,off=depth(x,2.636)
      bx(x,2.636,off+.015,.174,.202,.058,'#080e19','#374559')
      bx(x,2.636,off-.019,.13,.178,.024,'#771628','#a51e29')
      const tone=m===1?new THREE.Color(3.12,.036,.021):new THREE.Color(.058,.012,.022)
      bxI(x,2.636,off-.038,.111,.141,.023,tone)
      for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
        bxI(x+i*.019,2.636+j*.025,off-.053,.013,.013,.009,m===1?new THREE.Color(6.1,.214,.125):'#521120')
      const X=k*.935
      for(const y of [2.591,2.681]){
        const D=depth(X,y)
        p(A(X,y,D+.029),A(X,y,D-.021),.046,'#49516b',9)
        bxI(X,y,D-.022,.073,.073,.008,m===1?'#101727':lamp,m===1?'#333e55':lamp)
        bxI(X-.009,y+.016,D-.028,.037,.009,.006,m===1?'#747e97':lamp)
      }
      lights.train.push([1.075*k,2.636,z0+.065*m,'#ff323c'])
      // Driver's zone is raised. A glazed bulkhead looks into the empty saloon.
      bxI(k*1.186,1.47,.538,.217,2.042,.031,'#253447','#4b5b74')
      bxI(k*1.225,1.278,1.911,.251,2.259,.068,'#40546d','#788498')
      bxI(k*.386,1.38,1.911,.137,2.248,.067,'#334057','#52617b')
      bxI(k*.783,.821,1.914,.742,1.215,.07,'#283348','#3a4c62')
      bxI(k*.783,2.284,1.913,.766,.284,.072,'#474e60','#7c899e')
      bxI(k*.776,1.414,1.86,.68,.032,.043,'#111a2e','#909cb3')
      bxI(k*.778,2.148,1.86,.68,.049,.046,'#131c29','#d2b99f')
      bxI(k*.779,2.038,1.856,.68,.109,.047,'#30333d','#6b7182')
      bxI(k*.573,2.393,1.07,.113,.036,1.144,'#998575')
      bxI(k*.573,2.372,1.07,.063,.009,1.056,'#d6c092')
      bxI(k*.779,1.975,1.856,.66,.045,.039,'#181e29')
      bxI(k*.777,1.484,1.835,.652,.026,.034,'#283653','#948f8f')
      bxI(k*1.102,1.71,1.847,.032,.461,.021,'#182139','#536179')
      bxI(k*.467,1.71,1.847,.032,.461,.021,'#182139','#536179')
      bxI(k*.432,1.651,1.817,.041,.088,.019,'#ddc59f')
      bxI(k*1.04,1.921,1.063,.029,.681,.029,'#716962','#c8b297')
      for(let t=0;t<8;t++)bxI(k*.782,2.272+t*.011,1.865,.535,.004,.029,ink)
      bxI(k*1.116,1.171,.668,.096,1.186,.645,'#21293d','#3d4b60')
      P(A(k*1.06,1.176,.106),A(k*1.277,2.552,.297),.062,'#29384e',7)
      // Roll-over sill, exposed hoses, coupler cutout and skirt.
      bx(k*.804,.015,.128,.884,.147,.213,'#2e3b56','#7687a3')
      bx(k*1.253,.016,.127,.057,.146,.248,steel,silver)
      bx(k*.722,-.283,.53,1.147,.569,.388,'#060b16','#121b2f')
      bx(k*.528,-.269,.114,.138,.342,.187,'#24344c','#56667c')
      for(let j=0;j<6;j++)bx(k*.528,-.173-j*.031,.01,.094,.015,.015,ink)
      p(A(k*.681,-.094,.186),A(k*.641,-.461,.122),.043,'#313951')
      p(A(k*.473,-.416,.083),A(k*.278,-.37,.078),.037,'#435069')
      p(A(k*.275,-.369,.078),A(k*.177,-.298,.067),.041,'#4a566d')
      for(const x of [.793,.856,.993]){
        p(A(k*x,-.056,.109),A(k*(x-.037),-.281,.178),.039,'#192138',7)
        p(A(k*(x-.037),-.281,.178),A(k*(x-.091),-.402,.245),.033,'#37425a',7)
        bx(k*x,-.137,.129,.08,.037,.092,'#334562','#68748a')
      }
      for(const x of [.482,.579])for(const y of [-.106,-.415])bx(k*x,y,.011,.025,.026,.026,'#a1a8b2')
      const e=(x,y,z)=>A(k*x,y,z)
      q(e(.379,-.842,.101),e(1.154,-.829,.118),e(1.21,-.409,.08),e(.697,-.409,.062),'#4a5b7b','#657590','#b7c1ce','#899eb6')
      q(e(1.154,-.829,.118),e(1.302,-.78,.365),e(1.319,-.411,.343),e(1.21,-.409,.08),mid,'#30435d','#7b91ab','#a1b1c5')
      q(e(.379,-.842,.101),e(1.154,-.829,.118),e(1.16,-.785,.111),e(.379,-.791,.098),'#334565','#334565','#7d8ba3','#7d8ba3')
      bx(k*.968,-.458,.051,.235,.032,.022,ink)
      bx(k*.968,-.515,.061,.236,.034,.022,ink)
    }
    bx(0,-.703,.228,1.946,.274,.178,'#151b2c','#343e53')
    bx(0,-.219,.179,.397,.241,.451,ink,steel)
    bx(0,-.208,-.071,.289,.173,.074,'#485675','#8792a0')
    bx(.048,-.223,-.118,.152,.109,.052,'#121827','#39455b')
    for(let i=-1;i<=1;i++)bx(i*.068,-.149,-.124,.029,.027,.029,'#101728')
    // Dark centre access door, warm glimpses through its narrow window.
    bxI(0,.687,1.856,.623,1.172,.056,'#242d40','#4d5b6f')
    bxI(0,2.217,1.854,.619,.356,.069,'#303c51','#546980')
    for(const d of [-1,1])bxI(d*.277,1.663,1.859,.069,.821,.068,'#293548','#495063')
    bxI(0,2.435,1.137,2.775,.077,1.746,'#3c485e')
    bxI(0,2.382,.54,2.469,.078,.069,'#171f31','#26354a')
    bxI(0,2.287,.547,1.918,.121,.041,'#22314c','#141e2e')
    bxI(0,2.225,.547,1.921,.018,.053,'#465877','#18243a')
    bxI(-.412,1.835,1.808,.069,.134,.028,'#b38870','#b6a987')
    bxI(.427,1.835,1.808,.058,.094,.028,'#6e909e','#91a196')
    bxI(.216,1.571,1.8,.021,.113,.046,'#202632','#ac9d8d')
    bxI(0,.203,1.091,2.701,.308,1.692,ink,mid)
    bxI(0,1.004,.544,2.382,.762,.779,'#0b1220','#141b28')
    bxI(0,1.353,.427,2.374,.092,.627,'#0d1423','#2e3645')
    bxI(.695,1.433,.538,.884,.163,.473,'#0d1423','#202d40')
    bxI(.645,1.358,1.426,.406,.533,.192,'#101627','#192639')
    bxI(.645,1.617,1.424,.387,.038,.156,'#28394d')
    bxI(.645,1.656,1.424,.30,.063,.124,'#141d2f','#27384a')
    bxI(.645,1.693,1.424,.246,.019,.121,'#2e3e55')
    bxI(-.718,1.388,.587,.501,.093,.245,'#141a27','#37435a')
    for(const x of [-.986,-.87,-.289,.44,.597,.717,.777,.912]){
      bxI(x,x>0?1.469:1.389,.281,.037,.01,.01,x>.56?'#7db9a4':'#d89454')
    }
    for(const [x,c] of [[.861,.19],[.204,-.491]]){
      bx(x,1.035,-.047,.082,.034,.042,ink,steel)
      seam(x,1.035,c,1.217,.013,'#0c1220',.044)
      seam(x,1.044,c,1.229,.005,'#8993a1',.046)
      seam(c-.348,1.226,c+.336,1.238,.016,'#060a15',.053)
      seam(c-.32,1.242,c+.296,1.253,.005,'#657793',.047)
    }
    seam(.919,1.046,1.194,1.508,.015,'#0a1120',.052)
  }
  function roof(z,j){
    let front=z-(j===0?.294:0),back=z-bodyLength+(j===2?.294:0)
    const center=(front+back)/2,length=front-back
    b(0,2.548,center,2.691,.252,length,ink,'#818ea2')
    for(const k of [-1,1]){
      const curve=[[1.36,2.71,'#3d4e68'],[1.35,2.824,'#70849c'],[1.319,2.873,'#acbbd1']]
      for(let i=1;i<=8;i++){
        const t=1.-i/8
        curve.push([1.319*t,2.873+.256*(1-t*t),i===1?'#93a9bf':i<4?'#6d7e95':'#596f8c'])
      }
      for(let i=1;i<curve.length;i++){
        const [x,y,c]=curve[i-1],[X,Y,C]=curve[i]
        q([x*k,y,front],[x*k,y,back],[X*k,Y,back],[X*k,Y,front],c,c,C,C)
      }
      b(1.368*k,2.739,center,.058,.044,length,'#394863',silver)
      b(k*.959,3.007,center,.036,.052,length,mid,chrome)
    }
    const Z=z-8.775
    b(0,3.114,Z,1.82,.24,6.476,'#435470','#adb8c3')
    b(0,3.232,Z,1.706,.183,6.146,'#748aa8','#a4adbb')
    for(const k of [-1,1]){
      s(k*.916,3.167,Z,4.84,.167,bellows,k*PI/2)
      for(let h=0;h<2;h++){
        const zz=Z+k*(.777+h*1.371)
        b(0,3.329,zz,1.286,.021,1.226,'#26364d')
        for(let a=0;a<16;a++)b(0,3.347,zz-.544+a*.073,1.326,.032,.028,'#71859c','#92a6be')
      }
    }
    if(j!==1){
      const k=j===0?1:-1,X=Z+k*7.263
      b(0,3.146,X,.462,.074,.646,mid,steel)
      b(0,3.278,X,.119,.247,.176,steel,silver)
      p([-.667,3.046,X],[ -.667,3.236,X],.067,steel,8)
    }else{
      for(const zz of [z-2.271,z-15.108]){
        for(const f of [-1,1]){
          b(.431*f,3.246,zz,.134,.29,1.488,mid)
          p([.431*f,3.357,zz-.638],[0,3.997,zz+.638],.044,ink)
          p([0,3.997,zz+.638],[.39*f,4.383,zz-.324],.032,ink)
          for(const d of [-1,1])for(let h=0;h<4;h++)b(.434*f,3.178+h*.054,zz+.45*d,.196,.031,.197,steel)
        }
        b(0,4.402,zz-.324,1.815,.057,.228,ink)
        b(0,4.446,zz-.324,1.745,.027,.077,steel)
      }
    }
  }
  function chassis(z,j){
    // A shallow solebar leaves room for the wheels to turn underneath it.
    b(0,-.149,z-8.731,2.17,.178,16.818,'#10172a','#202a43')
    for(const m of [-1,1]){
      b(m*1.211,-.135,z-8.731,.121,.124,16.879,'#142037','#45516e')
      b(m*1.264,-.171,z-8.731,.039,.022,16.902,'#333c58','#697993')
      for(const y of [-.258,-.314])p([.364*m,y,z-.367],[.364*m,y,z-17.152],.032,'#303c57')
    }
    for(let i=0;i<6;i++){
      const Z=z-5.058-1.472*i
      const raised=(i+j)%3===1?.081:0
      b(0,-.419+.5*raised,Z,2.197,.607-raised,1.416,'#1e293f','#4a5772')
      for(const k of [-1,1]){
        s(1.106*k,-.416+.36*raised,Z,1.239,.43-raised,bellows,k*PI/2,'#a9b4c2')
        b(1.127*k,-.296,Z,.04,.045,1.357,'#52637a')
        b(1.103*k,-.681+raised,Z,.051,.035,1.362,'#202944','#60718b')
        for(const dz of [-.48,.48])b(1.146*k,-.308,Z+dz,.04,.079,.063,mid,'#9aa7b7')
        if((i+j)%2===0)b(1.117*k,-.476,Z-.387,.014,.114,.267,'#526378','#8f9aaa')
      }
    }
    if(j<2){
      b(0,1.319,z-17.761,2.32,2.877,.519,ink)
      for(let i=0;i<6;i++)b(0,1.319,z-17.571-.065*i,2.377,2.953,.025,'#424e69')
      b(0,-.238,z-17.761,.432,.216,1.282,'#151b32','#43516e')
      for(const k of [-1,1]){
        p([.645*k,-.156,z-17.25],[.643*k,-.471,z-17.759],.044,mid)
        p([.643*k,-.471,z-17.759],[.645*k,-.156,z-18.267],.044,mid)
      }
    }
  }
  // Wet film carries only the streaks. A shallow Fresnel lobe reflects the
  // overhead strip lights, moving with the eye instead of a painted skyline.
  function wet(map,front=false){
    const mat=new THREE.MeshPhysicalMaterial({map,transparent:true,depthWrite:false,side:THREE.DoubleSide,
      roughness:.158,metalness:.11,clearcoat:.69,clearcoatRoughness:.103,flatShading:true})
    mat.userData.duskFinish=true
    mat.forceSinglePass=true
    mat.onBeforeCompile=sh=>{
      sh.uniforms.paneClock=paneClock
      sh.vertexShader='varying vec3 cabEye,cabPoint;\n'+sh.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\n cabPoint=position; cabEye=(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*mat3(modelMatrix);')
      sh.fragmentShader='uniform float paneClock; varying vec3 cabEye,cabPoint;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 v=normalize(cabEye);
        float paneAngle=${front?'abs(v.z)':'abs(v.x)'};
        float f=pow(1.-min(1.,paneAngle),3.);
        float strip=exp(-40.*abs(.14-v.y-.318*vMapUv.y+.046*vMapUv.x));
        float bounce=exp(-11.*abs(vMapUv.y-.75-.12*v.x));
        vec3 paneLobe=totalSpecular+material.clearcoat*(clearcoatSpecularDirect+clearcoatSpecularIndirect);
        outgoingLight=diffuseColor.rgb*.82+paneLobe/(1.+paneLobe)*(.98+.31*f);
        #ifdef SUNSET_TRAIN
          outgoingLight+=vec3(.085,.038,.063)*f+vec3(.133,.061,.036)*strip+vec3(.064,.028,.068)*bounce;
        #else
          outgoingLight+=vec3(.07,.11,.18)*f+vec3(.087,.078,.058)*strip+vec3(.017,.026,.051)*bounce;
          // Water accumulates at the limits of the last wiper sweep. The
          // rubber blades stay parked and fresh drops slowly cross the arcs.
          float swept=0.;
          float windowX=${front?'cabPoint.x':'cabPoint.z+.23*sign(cabPoint.x)'};
          ${front?`
          vec2 frontUV=vec2(cabPoint.x,cabPoint.y-1.033);
          float rim=0.;
          for(int i=0;i<2;i++){
            vec2 rel=frontUV-vec2(i==0?.861:.204,0.);
            float radial=length(rel);
            float arc=smoothstep(-.51,-.32,-rel.x)*smoothstep(.31,.51,rel.y);
            float gap=radial-1.064;
            rim+=arc*exp(-abs(gap)*121.);
            swept=max(swept,arc*(1.-smoothstep(-.023,.014,gap)));
          }
          diffuseColor.a*=1.-.228*swept;
          outgoingLight+=rim*vec3(.075,.129,.194);
          vec2 ledDelta=(vec2(abs(cabPoint.x),cabPoint.y)-vec2(1.055,2.62))*vec2(3.9,3.1);
          outgoingLight+=vec3(.26,.044,.022)*exp(-dot(ledDelta,ledDelta)*1.72);
          `:''}
          float u=windowX*12.6;
          float cell=floor(u);
          float seed=fract(sin(cell*37.811+13.4)*1171.33);
          float age=fract(seed*8.+paneClock*(.119+.078*seed));
          float fall=1.23*age+.035*sin(12.*age+5.*seed);
          float y=vMapUv.y+fall-1.02;
          float along=fract(u)-.5-.16*sin(cell*28.5)-.032*sin(21.*vMapUv.y+cell);
          float aa=max(.012,fwidth(u)*.51);
          float throat=abs(along)+.021*abs(sin(53.*y+cell));
          float run=(1.-smoothstep(.027-aa,.05+aa,throat))*smoothstep(-.007,.016,y)*(1.-smoothstep(.026,.21,y));
          float bead=length(vec2(along,9.7*y));
          float head=(1.-smoothstep(.067-aa,.099+aa,bead));
          float glint=(1.-smoothstep(.01,.14+aa,length(vec2(along+.04,9.7*y+.055))));
          float amount=smoothstep(.0,.09,age)*(1.-smoothstep(.87,1.,age))*(1.-smoothstep(.069,.38,aa))*(1.-.46*swept);
          outgoingLight+=amount*(vec3(.096,.186,.278)*run+vec3(.28,.52,.71)*glint);
          diffuseColor.a+=amount*(.212*run+.41*head);
        #endif
        diffuseColor.a=min(.93,diffuseColor.a+.23*f+.027*strip);
        #include <opaque_fragment>`)
    }
    mat.customProgramCacheKey=()=>front?'chuo-front-clear':'chuo-side-clear'
    return mat
  }
  // A fine anisotropic hairline finish, overlaid with streaks of rain.
  // Coordinates stay continuous across door reveals and corner sections.
  function steelSkin(material){
    const grain=painter(1024,768,(c,r,T,g,line)=>{
      r(0,0,1024,768,'#808080')
      for(let i=0;i<1240;i++)r(0,random()*768,1024,.4+random(),i%2?'#573a660d':'#f3eaf116')
      for(let i=0;i<322;i++){
        const x=1024*random(),y=728*random(),l=18+random()*284,w=2+random()*9
        r(x,y,w,l,'#130e261f')
        r(x+.5,y,1.2,l*.8,'#d7ffff51')
        if(i%5===0)line([x,y,x+.5,y+l*.89,x+1.5,y+l],'#12142046',2)
      }
      patina(r,1024,768,5400,1.34)
    })
    grain.wrapS=grain.wrapT=THREE.RepeatWrapping
    grain.colorSpace=THREE.NoColorSpace
    material.roughness=.235
    material.clearcoat=.53
    material.clearcoatRoughness=.164
    material.metalness=.56
    material.userData.duskFinish=true
    material.onBeforeCompile=function(sh,renderer){
      sh.uniforms.grainSteel={value:grain}
      sh.vertexShader='varying vec3 shellPos,shellEye;varying float blockZ;\n'+sh.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\n shellPos=position; blockZ=position.z+modelMatrix[3].z; shellEye=(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*mat3(modelMatrix);')
      sh.fragmentShader='uniform sampler2D grainSteel;varying vec3 shellPos,shellEye;varying float blockZ;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eyeZ=normalize(shellEye);
        float axis=shellPos.x+shellPos.z;
        vec2 sp=vec2(axis*.292,shellPos.y*.407);
        float streak=texture2D(grainSteel,sp).r;
        float level=clamp(.43+.38*streak,.45,.81);
        float trim=smoothstep(.053,.34,max(diffuseColor.r,diffuseColor.b));
        float edge=abs(shellPos.x);
        float corner=1.-smoothstep(.84,1.43,edge);
        float tilt=eyeZ.y+.046*sin(axis*3.32)+.049*shellPos.y;
        float lineLamp=exp(-abs(tilt-.05)*23.);
        float city=.3+.7*pow(max(0.,sin(1.44*axis+3.*eyeZ.z)),5.);
        float glows=exp(-abs(tilt-.008)*8.)*city;
        vec3 reflected=mix(vec3(.04,.067,.136),vec3(.103,.062,.049),smoothstep(-.84,.62,sin(axis*1.57-eyeZ.x)));
        float ledge=exp(-abs(shellPos.y-.146)*29.)+exp(-abs(shellPos.y-2.74)*26.);
        vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
        float edgeF=pow(1.-clamp(abs(dot(eyeZ,nWorld)),.0,1.),2.65);
        vec3 glossy=totalSpecular+material.clearcoat*(clearcoatSpecularDirect+clearcoatSpecularIndirect);
        glossy=glossy/(1.+2.8*glossy);
        #ifdef SUNSET_TRAIN
          // Local -Z leads. Dark violet under the cab brow, copper on the
          // rounded roof and the wet rolled edges that actually face the sun.
          vec3 sun=normalize(vec3(.377,.0457,-1.));
          float toward=smoothstep(-.18,.48,dot(nWorld,sun));
          float arch=smoothstep(2.58,2.94,shellPos.y);
          float rim=edgeF*(.12+.88*toward)+.28*arch*max(.0,nWorld.y);
          vec3 shadow=diffuseColor.rgb*vec3(.185,.196,.366);
          vec3 key=reflectedLight.directDiffuse*1.28+reflectedLight.indirectDiffuse*.75;
          outgoingLight=(shadow+key)*(.93+.13*streak)+glossy*(.52+.26*toward);
          outgoingLight+=vec3(1.,.396,.133)*rim*(.13+.51*trim);
          outgoingLight+=vec3(.082,.026,.039)*trim*ledge;
        #else
          outgoingLight=diffuseColor.rgb*level*vec3(.627,.702,.818)+totalDiffuse*.38+glossy*.39;
          outgoingLight+=trim*(reflected*glows+vec3(.079,.084,.102)*(lineLamp*.39+ledge*.8))*(.94-.36*corner);
          // Fixed fluorescent housings on 4 m centres, moving shop-front
          // reflections along the viaduct. The brushed surface elongates
          // the vertical highlights while a fine bead catches each edge.
          float onPlatform=smoothstep(-76.,-69.,blockZ)*(1.-smoothstep(10.,14.,blockZ));
          float pool=abs(mod(blockZ+.031,4.)-2.);
          float fixture=(1.-smoothstep(.57,2.12,pool))*smoothstep(-.34,1.48,shellPos.x);
          float brush=clamp(.53+(streak-.5)*1.98,.26,.9);
          float crown=smoothstep(.35,2.82,shellPos.y);
          float rolled=exp(-15.*abs(edge-1.288))+exp(-32.*abs(shellPos.y-.415));
          float sourceZ=blockZ+1.72*eyeZ.z+.061*sin(shellPos.y*4.74);
          float tower=pow(.5+.5*sin(sourceZ*.941),9.);
          float upright=pow(.5+.5*sin(sourceZ*2.65+.49),19.);
          vec3 railGlow=mix(vec3(.08,.159,.34),vec3(.36,.135,.092),.5+.5*sin(blockZ*.327));
          vec3 skyline=railGlow*(.54*tower+.37*upright)*(.28+.72*edgeF);
          vec3 sodium=vec3(.249,.129,.043)*fixture*(.31+.69*crown);
          vec3 shine=mix(skyline,sodium,onPlatform)+vec3(.061,.108,.182)*rolled;
          float bareSteel=trim*mix(.17,.85,smoothstep(.22,.67,diffuseColor.b/max(.01,diffuseColor.r)));
          outgoingLight+=bareSteel*(shine*brush+vec3(.032,.051,.081)*edgeF*(.83+brush));
        #endif
        outgoingLight*=mix(.63,1.,smoothstep(-.53,.131,shellPos.y));
        #include <opaque_fragment>`)
    }
    material.customProgramCacheKey=()=>'chuo-steel-rain'
  }
  function destination(map,intensity){
    return new THREE.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffecd9,
       emissiveIntensity:intensity,flatShading:true,roughness:.4,side:THREE.DoubleSide,color:0x1e1823})
  }
  function finish(){
    let start=train.children.length
    shell.finish()
    for(const obj of train.children.slice(start)){
      if(!obj.material.map)steelSkin(obj.material)
      if(obj.material.map===enamelStrip){
        obj.material=new THREE.MeshPhysicalMaterial({map:enamelStrip,vertexColors:true,flatShading:true,side:THREE.DoubleSide,
          color:0xa1aac1,roughness:.244,metalness:.28,clearcoat:.42,clearcoatRoughness:.21})
      }
      if(obj.material.map===sideLed)obj.material=destination(sideLed,1.53)
      obj.name='Chuo shell'
    }
    start=train.children.length
    room.finish()
    for(const obj of train.children.slice(start)){
      if(!obj.material.map){
        obj.material.dispose()
        // Vertex radiance above 1 marks the bulbs in this single cabin batch.
        // Keep seats and partition walls out of the emissive and bloom masks.
        const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true,
          roughness:.56,emissive:0xfff5e3,emissiveIntensity:1.52})
        mat.onBeforeCompile=sh=>{
          sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
            float lampMask=smoothstep(1.06,1.96,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
            vec3 local=diffuseColor.rgb*vec3(.73,.568,.461)+totalDiffuse*.12+totalSpecular*.14;
            outgoingLight=mix(local,diffuseColor.rgb*totalEmissiveRadiance,lampMask);
            #include <opaque_fragment>`)
        }
        obj.material=mat
      }else if(obj.material.map===led)obj.material=destination(led,1.95)
      else if(obj.material.map===insideLed)obj.material=destination(insideLed,1.27)
      obj.name='Chuo saloon'
    }
    start=train.children.length
    glass.finish()
    for(const obj of train.children.slice(start)){
      const map=obj.material.map
      obj.material.dispose()
      obj.material=wet(map)
      obj.name='Chuo side glass'
    }
  }
  buildTrain()
  runningGear(train,batch)
  // A weak warm pool just ahead of the leading cab, inherited by both trains.
  const spill=new THREE.PointLight(0xffd197,5.8,7.8,2)
  spill.position.set(0,1.14,-55.04)
  train.add(spill)
  return t=>{paneClock.value=t}
}
