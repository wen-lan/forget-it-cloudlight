export function parse(raw) {
 const str=raw.replace(/^\uFEFF/,'').replace(/\r/g,'').trim()
 if(str.includes('-->')){
   const seconds=v=>v.replace(',','.').split(':').reduce((a,b)=>a*60+Number(b),0)
   const stamps=[...str.matchAll(/^ *([\d:. ,]+?) *--> *([\d:.]+[,.]\d+).*$/gm)]
   return stamps.map((match,i)=>{
     const lines=str.slice(match.index+match[0].length,stamps[i+1]?.index).replace(/\n\s*\d+\s*$/,'').replace(/<[^>]*>|\{\\[^}]*\}/g,'').trim().split('\n').filter(Boolean)
     return {start:seconds(match[1]),end:seconds(match[2]),lines}
   }).filter(c=>isFinite(c.start)&&c.end>c.start&&c.lines.length).sort((a,b)=>a.start-b.start)
 }
 const lines=new Map()
 for(const line of str.split('\n')){
   const part=line.replace(/(\[\d+:[\d.]+\])+/g,'').trim()
   for(const [,m,s] of line.matchAll(/\[(\d+):([\d.]+)\]/g)){
     let t=m*60+Number(s)
     if(!lines.has(t))lines.set(t,[])
     if(part)lines.get(t).push(part)
   }
 }
 const keys=[...lines.keys()].sort((a,b)=>a-b)
 return keys.map((t,i)=>({start:t,end:keys[i+1]??t+5,lines:lines.get(t)}))
}

// Original SRT is preserved. Blank LRC timestamps trim the end of sung lines.
export function score(data){
 const all=parse(data.srt),lrc=parse(data.lrc)
 for(const c of all){
   const pair=lrc.find(l=>Math.abs(c.start-l.start)<.0001)
   if(pair)c.end=Math.min(c.end,pair.end)
 }
 return all
}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const bars=[
 // First source cue, final cue, Japanese column centres and starts (1920×1080).
 [3,3,[1632,1494],[460,391],41],
 [4,6,[1734,1604,1466],[164,284,219],36],
 [7,8,[455,306],[186,292],39],
 [9,10,[551,392],[161,272],39],
 [11,12,[1746,1602],[145,237],35],
 [13,14,[1660,1516],[185,265],35],
 [15,15,[447,280],[182,292],37],
 [16,16,[387,220],[212,328],37],
 [17,18,[325,184],[71,133],33],
 [19,20,[391,246],[275,392],38],
 [53,54,[626,481,341],[240,312,159],40],
 [55,56,[1000,839,679],[150,278,182],40]
]
export function plan(cues,original=true){
 let objects=[]
 const add=(kind,text,x,y,size,extra={})=>{
   if(!text)return
   objects.push({id:objects.length,kind,text,x,y,size,...extra})
 }
 const pair=(line,x,y,size,fields)=>{
   const [ja,...cn]=line.lines
   add('jp',ja,x,y,size,{...fields,mono:!cn.length})
   add('cn',cn.join(' '),x-size*.97,y+size*.22,Math.round(size*.59),fields)
 }
 if(!original){
   const live=cues.filter(c=>c.lines.length)
   for(let i=0;i<live.length;){
     let j=i+1
     while(j<live.length&&j<i+3&&live[j].start-live[j-1].end<.45&&live[j].start-live[i].start<19)j++
     for(let k=i;k<j;k++){
       const c=live[k],end=live[j-1].end
       const size=Math.max(12,Math.min(38,Math.floor(552/Math.max(1,...c.lines.map(l=>l.length)))))
       pair(c,1735-132*(k-i),[204,275,182,239][k-i],size,{start:c.start,end,next:live[k+1]?.start??end,rapid:c.end-c.start<1.3})
     }
     i=j
   }
   return objects
 }
 if(cues.length<56)return plan(cues,false)
 for(const [first,last,x,y,size] of bars){
   const block=[]
   for(let k=first;k<=last;k++){
     const line=cues[k-1]
     if([3,15,16,53,56].includes(k)){
       // Only these lines have two separate vocal pickups in the same SRT cue.
       const firstHalf=line.lines.map(v=>v.slice(0,v.indexOf(' ')))
       const lastHalf=line.lines.map(v=>v.slice(v.indexOf(' ')+1))
       block.push({...line,lines:firstHalf},{...line,lines:lastHalf,start:({3:5.99,15:85.49,16:92.34,53:157.43,56:178.06})[k]})
     }else block.push(line)
   }
   const end=cues[last-1].end
   block.forEach((c,j)=>{
     const timing={start:c.start,end,next:block[j+1]?.start??end,chorus:[7,9,17,19,53,55].includes(first),verse:first,index:j}
     // At the glass cut the left door frame crosses the old title area.
     // Let the same pair dissolve into the unbroken pane on the right.
     if(first===17){
       pair(c,x[j],y[j],size,{...timing,end:108.34,glassOut:true})
       pair(c,[1494,1351][j],[239,325][j],size,{...timing,start:108.34,glassIn:true})
       return
     }
     const [ja,...cn]=c.lines,latin=ja.match(/falling you$/i)
     if(!latin)return pair(c,x[j],y[j],size,timing)
     const prefix=ja.slice(0,latin.index)
     pair({lines:[prefix,...cn]},x[j],y[j],size,timing)
     add('latin',latin[0],x[j]-19,y[j]+size*4.14,32,timing)
   })
 }
 // 八つの「情」: one cue per attack, with a single translation. No cross-cue tail.
 const anchors=[[1178,210],[1156,114],[816,776],[418,156],[364,181],[364,181],[365,223],[365,223]]
 for(let i=0;i<32;i++){
   const c=cues[i+20],a=i>>2,cycle=i>>3,[x0,y0]=anchors[a]
   const x=x0+([0,-12,-22,-32,-5,-16,-28,-41][i%8]),y=y0+[0,18,4,30,9,25,9,36][i%8]
   const size=[62,66,69,72][cycle]
   const timing={start:c.start,end:c.end,emotion:i,cycle}
   Array.from(c.lines[0]).forEach((char,order)=>add('kanji',char,x,y+order*size*1.29,size,{...timing,order}))
   add('cn',c.lines[1],x-size*.91,y+size*.125,26,{...timing})
   add('ray','✦',x+size*.7,y,14,{...timing})
 }
 add('title','forget it',1338,264,88,{start:186.55,end:198.18,credit:true})
 add('artist','ロクデナシ',1338,386,24,{start:188.08,end:198.18,credit:true})
 return objects
}
// The HTML player and the 60 fps compositor call the same non-stateful function.
// Motion and blur are computed in reference pixels; seeking has zero warm-up.
export function pose(o,t,bass=0,high=0,mode=0){
 if(t<o.start||t>=o.end||mode===3)return
 if(mode===1&&o.kind==='cn')return
 if(mode===2&&((o.kind==='jp'&&!o.mono)||o.kind==='latin'||o.kind==='kanji'||o.kind==='ray'))return
 let x=o.x,y=o.y,angle=0,blur=0,alpha=1,scale=1
 const age=t-o.start,tail=o.end-t,sound=.8*bass+.2*high
 if(o.emotion!=null){
   const a=o.order??0,k=o.cycle,travel=age/(o.end-o.start)
   const gather=smooth((age-a*.055)/.155),release=smooth(1-tail/.154)
   const drift=Math.sin(5.2*age+.38*o.emotion)*1.6
   x+=drift+(1-gather)*(a?-1:1)*(3.8+k)+release*3
   y-=(1-gather)*(5+3*a)+release*4
   blur=(1-gather)*(1.55+.63*a)+release*1.23
   alpha=(.53+.47*gather-.20*a*(1-gather))*(1-.48*release)
   if(o.kind==='ray'){
     y=o.y-64+(165+9*k)*smooth(Math.min(1,travel*1.23))
     x=o.x+drift
     scale=.91+.17*sound+.045*k
     alpha=smooth(age/.068)*(1-smooth((travel-.56)/.38))*(.66+.11*sound+.046*k)
     blur=.22
   }else if(o.kind==='kanji')scale=1+.037*(1-gather)+.009*sound
 }else if(o.credit){
   const intro=smooth(age/2.18),fade=smooth(tail/2.84)
   alpha=intro*fade
   y+=14*(1-intro)-6*(1-fade)
   blur=6*(1-intro*fade)
 }else{
   const len=o.end-o.start
   const intro=smooth(age/Math.min(len*.35,o.glassIn?.31:o.rapid?.17:o.verse===55?.41:o.chorus?.61:.79))
   const fade=smooth(tail/Math.min(len*.38,o.glassOut?.31:o.rapid?.19:o.verse===55?.56:o.chorus?.99:.81))
   const old=smooth((t-o.next)/.88)
   alpha=intro*fade*(1-old*(o.kind==='cn'?.18:.218))
   blur=6*(1-intro*fade)
   y+=11*(1-intro)-7*(1-fade)
   if(o.chorus){
     const phase=t*Math.PI*2*138/60/8+.36*o.index
     x+=Math.sin(phase)*(2.42+1.62*sound)+.55*Math.sin(phase*2.03)
     angle=Math.sin(phase+.52)*(.28+.15*sound)
   }
 }
 if(mode===2&&o.kind==='cn'){x+=o.emotion!=null?60:38;scale=o.emotion!=null?1.87:1.47}
 if(alpha<.001)return
 return {x,y,alpha,blur,angle,scale}
}
export function makeGlyph(o){
 const element=document.createElement('div')
 element.className='ink '+o.kind+(o.emotion!=null?' single mood'+o.cycle:'')
 element.lang=o.kind==='cn'?'zh-CN':['latin','title'].includes(o.kind)?'en':'ja'
 element.style.fontSize=o.size+'px'
 element.textContent=o.kind==='ray'?'':o.text
 return element
}
export function lyricStage(root,all){
 let last,objects,nodes,layer=document.createElement('div')
 layer.className='verse'
 layer.setAttribute('aria-hidden','true')
 root.append(layer)
 return function frame(cues,t,mode,bass,high){
   if(cues!==last){
     objects=plan(cues,!!cues.authored)
     nodes=objects.map(makeGlyph)
     layer.replaceChildren(...nodes)
     last=cues
   }
   const w=innerWidth,h=innerHeight
   const compact=w/h<1.31
   const zoom=compact?Math.min(w/740,h/1100):Math.min(h/1080,w/1480)
   for(const o of objects){
     const el=nodes[o.id],p=pose(o,t,bass,high,mode)
     if(!p){if(!el.hidden)el.hidden=true;continue}
     if(el.hidden)el.hidden=false
     // Re-anchor the entire bilingual pair together, including on narrow screens.
     let x=w*p.x/1920
     if(compact){
       if(o.credit)x=w*.5+(p.x-1338)*zoom
       else if(o.emotion!=null){
         const anchor=[1178,1156,816,418,364,364,365,365][o.emotion>>2]
         x=w*(anchor>700?.72:.32)+(p.x-anchor)*zoom
       }else if(o.verse===55)x=w*.5+(p.x-812)*zoom
       else if(o.x>=1200)x=w-(1864-p.x)*zoom
       else x=p.x*zoom
     }
     const top=compact?.16*h+(p.y-80)*zoom:h*p.y/1080
     const fit=Math.min(1,(h*.89-top)/(el.offsetHeight*zoom*p.scale))
     el.style.transform='translate3d('+x+'px,'+top+'px,0) translateX(-50%) rotate('+p.angle+'deg) scale('+zoom*p.scale*Math.max(.01,fit)+')'
     el.style.opacity=p.alpha
     el.style.filter=p.blur>.01?'blur('+p.blur+'px)':'none'
   }
 }
}
