import {parse,lyricStage} from './vertical'
const $=id=>document.getElementById(id)
const icons={
 play:'<path d="M6 4.3 Q6 2.8 7.4 3.6 L20.2 11.1 Q21.7 12 20.2 12.9 L7.4 20.4 Q6 21.2 6 19.7Z"/>',
 pause:'<rect x="5.5" y="4" width="4.1" height="16" rx="1"/><rect x="14.4" y="4" width="4.1" height="16" rx="1"/>',
 film:'<rect x="2" y="5.5" width="13.5" height="13" rx="2.5"/><path d="M15.5 9.8 21 6.6Q22 6 22 7.1v9.8q0 1.1-1 .5l-5.5-3.2Z"/>',
 down:'<path d="m5 9 7 7 7-7"/>',eye:'<path d="M1.5 12 Q5.7 4.7 12 4.7T22.5 12Q18.3 19.3 12 19.3T1.5 12Z"/><circle cx="12" cy="12" r="3.4"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',exit:'<path d="M9 4v5H4m11-5v5h5M9 20v-5H4m11 5v-5h5"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 8a5.5 5.5 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',muted:'<path d="M2 9h4l5-4v14l-5-4H2Zm14 0 6 6m-6 0 6-6"/>',
 cc:'<rect x="1.7" y="4.5" width="20.6" height="15" rx="3.4"/><path d="M10 10a2.7 3.1 0 1 0 0 4m8-4a2.7 3.1 0 1 0 0 4"/>',
 folder:'<path d="M2 7V6c0-1.2.8-2 2-2h5l2.2 2.6H20c1.2 0 2 .8 2 2v9.2c0 1.2-.8 2.2-2 2.2H4a2 2 0 0 1-2-2Zm0 2.5h20"/>',
 note:'<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/>',
 add:'<path d="M12 4v16M4 12h16"/>',reset:'<path d="M3 5v6h6m-6 0a9 9 0 1 1 2 7"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',
 window:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 15h18m-10-8-3 3m7-2-4 4"/>',
 station:'<path d="M2 7 12 3l10 4M4 10h16v7H4Zm3 7v4m10-4v4M9 13.5h6"/>',
 train:'<rect x="5" y="2" width="14" height="16" rx="4"/><path d="M5 10h14M9 18l-3 4m9-4 3 4M9 14h.4m5.2 0h.4M9 6h6"/>',
 free:'<circle cx="12" cy="12" r="9.6"/><path d="m16.5 7.5-2.9 6.1-6.1 2.9 2.9-6.1Z"/>',tick:'<path d="m5 12 4 4L19 6"/>'
}
function icon(el,k){el.setAttribute('viewBox','0 0 24 24');el.innerHTML=icons[k]}
let timer
export function toast(s,ms=2600){
 $('toast').textContent=s;$('toast').classList.add('on')
 clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('on'),ms)
}
const asClock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const clamp=n=>Math.max(0,Math.min(1,n))
export function createPlayer(){
 const audio=$('audio'),play=$('play'),seek=$('seek'),wave=$('wave'),ctx=wave.getContext('2d')
 const original=audio.getAttribute('src')
 // Chapter links only apply on initial load. Local file imports still start at zero.
 const chapter=Number(new URLSearchParams(location.hash.slice(1)).get('t'))
 if(Number.isFinite(chapter)&&chapter>0){
   const cue=()=>{
     if(audio.getAttribute('src')===original&&chapter<audio.duration)audio.currentTime=chapter
   }
   if(audio.readyState>=1)cue()
   else audio.addEventListener('loadedmetadata',cue,{once:true})
 }
 const all=[],paint=lyricStage($('lines'),all)
 let cues=all,caption=0,mode=0,customURL,context,analyser,spectrum,bass=0,high=0,peaks=[],mark,lastT=-10
 let viewNames=['自动运镜','车厢窗边','站台守望','车尾追随','自由探索'],viewKeys=['film','window','station','train','free']
 $('views').innerHTML=viewNames.map((v,i)=>'<button><svg data-icon="'+viewKeys[i]+'"></svg>'+v+'<small>'+(i+1)+'</small></button>').join('')
 const views=Array.from($('views').children),subs=Array.from($('subs').children).slice(0,4)
 document.querySelectorAll('[data-icon]').forEach(e=>icon(e,e.dataset.icon))
 function closeMenus(){
   document.querySelectorAll('.menu').forEach(el=>el.hidden=true)
   document.querySelectorAll('[data-menu]').forEach(el=>el.setAttribute('aria-expanded',false))
 }
 document.querySelectorAll('[data-menu]').forEach(btn=>btn.onclick=()=>{
   let m=$(btn.dataset.menu),open=m.hidden; closeMenus();m.hidden=!open;btn.setAttribute('aria-expanded',open)
 })
 document.addEventListener('pointerdown',ev=>{if(!ev.target.closest('.anchor'))closeMenus()})
 document.querySelectorAll('.menu button').forEach(b=>b.addEventListener('click',closeMenus))
 function select(i){
   mode=i; views.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
   icon($('choose').firstElementChild,viewKeys[i]);$('choose').querySelector('span').textContent=viewNames[i]
   $('stage').classList.toggle('free',i===4)
   if(i===4)toast('拖动环顾　·　滚轮前进或后退　·　WASD 移动　·　Q / E 升降',4200)
 }
 function chooseSub(i){
   caption=i;subs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('sub').classList.toggle('off',i===3)
   mark=null;captions(audio.currentTime)
 }
 views.forEach((b,i)=>b.onclick=()=>select(i));subs.forEach((b,i)=>b.onclick=()=>chooseSub(i))
 function captions(t){
   paint(cues,t,caption,bass,high)
   const line=cues.find(c=>c.start<=t&&t<c.end&&(!cues.authored||c.start>=.47))
   if(line===mark)return
   mark=line
   const [a,...b]=line?.lines||[]
   const jp=caption===3?'':caption===2?b.join(' ')||a:a, zh=caption===0?b.join(' '):''
   $('jp').textContent=jp||'';$('zh').textContent=zh||''
 }
 select(0);chooseSub(0)
 async function start(){
   try {
     if(!context){
       context=new AudioContext()
       const source=context.createMediaElementSource(audio)
       analyser=context.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=.74
       spectrum=new Uint8Array(analyser.frequencyBinCount)
       source.connect(analyser);analyser.connect(context.destination)
     }
     if(context.state!=='running')await context.resume()
     if(audio.ended)audio.currentTime=0
     await audio.play()
   }catch(e){if(e.name!=='AbortError')toast('播放失败，请在文件菜单中重新选择音频')}
 }
 function playing(){
   let p=!audio.paused
   icon(play.firstElementChild,p?'pause':'play')
   play.title=(p?'暂停':'播放')+' (空格)';play.setAttribute('aria-label',p?'暂停':'播放')
 }
 audio.onplay=audio.onpause=audio.onended=playing
 play.onclick=()=>audio.paused?start():audio.pause()
 audio.volume=.85
 $('vol').oninput=e=>{audio.muted=false;audio.volume=+e.target.value}
 audio.onvolumechange=()=>{icon($('volume').firstElementChild,!audio.muted&&audio.volume?'sound':'muted');$('vol').value=audio.muted?0:audio.volume}
 function meta(){if(isFinite(audio.duration)){seek.max=audio.duration;$('duration').textContent=asClock(audio.duration);lastT=-1}}
 audio.ondurationchange=meta;meta()
 function graph(t){
   const w=wave.clientWidth,h=wave.clientHeight,d=Math.min(devicePixelRatio,2)
   if(w<1)return
   if(wave.width!==Math.round(w*d)||wave.height!==Math.round(h*d)){wave.width=Math.round(w*d);wave.height=Math.round(h*d)}
   ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
   const n=Math.floor((w-4)/3.7),pos=3+(w-6)*clamp(t/Number(seek.max))
   ctx.lineWidth=1.95;ctx.lineCap='round'
   for(let i=0;i<n;i++){
     const x=3+(w-6)*i/n,v=peaks[Math.floor(i/n*peaks.length)]??.16
     const r=1+Math.pow(v,1.35)*12
     ctx.strokeStyle=x<pos?'#ffe2ad':'rgba(230,236,255,.52)'
     ctx.beginPath();ctx.moveTo(x,h/2-r);ctx.lineTo(x,h/2+r);ctx.stroke()
   }
   ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(pos-1.4,h/2-15,2.8,30,2);ctx.fill()
 }
 new ResizeObserver(()=>graph(audio.currentTime)).observe(wave)
 let request=0
 async function waveform(file){
   const version=++request
   const buffer=file?await file.arrayBuffer():Uint8Array.from(atob(original.split(',')[1]),c=>c.charCodeAt(0)).buffer
   try{
     const decoder=new OfflineAudioContext(1,1,16000)
     const pcm=(await decoder.decodeAudioData(buffer)).getChannelData(0)
     if(version!==request)return
     let data=[],max=.001
     for(let i=0;i<900;i++){
       let a=Math.floor(pcm.length*i/900),b=Math.floor(pcm.length*(i+1)/900),sum=0
       for(let j=a;j<b;j++)sum+=pcm[j]*pcm[j]
       let v=Math.sqrt(sum/Math.max(b-a,1));data.push(v);max=Math.max(max,v)
     }
     peaks=data.map(v=>v/max);graph(audio.currentTime)
   }catch{}
 }
 waveform()
 seek.oninput=()=>{if(isFinite(audio.duration))audio.currentTime=+seek.value;graph(+seek.value)}
 seek.onpointermove=ev=>{
   const r=seek.getBoundingClientRect(),s=clamp((ev.clientX-r.left)/r.width)
   $('tip').hidden=false;$('tip').style.left=s*100+'%';$('tip').textContent=asClock(s*seek.max)
 }
 seek.onpointerleave=()=>{$('tip').hidden=true}
 function loadAudio(f){
   audio.pause();if(customURL)URL.revokeObjectURL(customURL)
   customURL=f?URL.createObjectURL(f):null
   audio.src=customURL||original
   $('album').querySelector('h1').textContent=f?f.name.replace(/\.[^./]+$/,''):'forget it'
   $('album').querySelector('.by').innerHTML=f?'本地音频':'云灯<i></i>雨夜环境音'
   $('art').hidden=!!f;$('album').disabled=!!f
   cues=all
   peaks=[];lastT=-1;chooseSub(0);waveform(f);audio.load()
   if(f)start();else toast('已恢复雨夜环境音')
 }
 async function loadText(f){
   const bytes=await f.arrayBuffer()
   let str=new TextDecoder().decode(bytes)
   if(str.includes('\u0000')||str.startsWith('��'))str=new TextDecoder(new Uint8Array(bytes)[0]===254?'utf-16be':'utf-16le').decode(bytes)
   else if(str.includes('�'))str=new TextDecoder('gb18030').decode(bytes)
   const parsed=parse(str)
   if(!parsed.some(c=>c.lines.length))return toast('没有读到时间轴，请选择 SRT 或 LRC 文件')
   // Only numerical cue times are shipped. Use authored placements for
   // a matching local score, otherwise use the general vertical layout.
   const live=parsed.filter(c=>c.lines.length)
   const timing=sourceData.timing
   const same=live.length===timing.length &&
     live.every((c,i)=>Math.abs(c.start*1000-timing[i][0])<1) &&
     [3,15,16,53,56].every(k=>live[k-1].lines[0].includes(' '))
   if(same){
     cues=live.map((c,i)=>({...c,end:Math.min(c.end,timing[i][1]/1000)}))
     cues.authored=true
   }else cues=parsed
   chooseSub(0);toast('已加载 '+live.length+' 条字幕')
 }
 $('addAudio').onclick=()=>$('localAudio').click()
 $('addSubs').onclick=$('subFile').onclick=()=>$('localSubs').click()
 $('reset').onclick=()=>loadAudio()
 for(const el of [$('localAudio'),$('localSubs')])el.onchange=()=>{if(el.files[0])(el===$('localAudio')?loadAudio:loadText)(el.files[0]);el.value=''}
 window.ondragover=e=>e.preventDefault()
 window.ondrop=e=>{
   e.preventDefault()
   const files=[...e.dataTransfer.files],song=files.find(f=>f.type.startsWith('audio/')||/\.(mp3|flac|wav|m4a|ogg|aac)$/i.test(f.name)),sub=files.find(f=>/\.(srt|lrc)$/i.test(f.name))
   if(song)loadAudio(song);if(sub)loadText(sub);if(!song&&!sub)toast('支持拖入本地音频和 SRT 或 LRC 字幕')
 }
 const dialog=$('cover')
 $('album').onclick=()=>{dialog.querySelector('img').src=$('art').src;dialog.showModal()}
 dialog.onclick=e=>{if(e.target.closest('button')||e.target===dialog)dialog.close()}
 function hide(){
   const hidden=document.body.classList.toggle('hidden-ui')
   if(hidden)toast('轻触画面或按 H 恢复界面',1700)
   closeMenus()
 }
 $('hide').onclick=hide
 $('stage').addEventListener('click',()=>{if(document.body.classList.contains('hidden-ui'))hide()})
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前浏览器不支持全屏，请使用浏览器的全屏功能')}}
 document.onfullscreenchange=()=>{icon($('full').firstElementChild,document.fullscreenElement?'exit':'full')}
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||dialog.open)return
   const k=e.key.toLowerCase()
   if(k==='escape'){closeMenus();if(document.body.classList.contains('hidden-ui'))hide();return}
   if(k===' '){e.preventDefault();if(!e.repeat)play.click();return}
   if(e.target.type==='range'&&k.startsWith('arrow'))return
   if(k==='arrowleft'||k==='arrowright'){e.preventDefault();if(isFinite(audio.duration))audio.currentTime+=k==='arrowleft'?-5:5}
   if(e.repeat)return
   if(k>='1'&&k<='5'&&k.length===1){select(+k-1);closeMenus()}
   if(k==='c')chooseSub((caption+1)%4)
   if(k==='m')audio.muted=!audio.muted
   if(k==='h')hide()
   if(k==='f')$('full').click()
 })
 function read(dt){
   const t=audio.currentTime
   if(lastT!==t){captions(t);$('now').textContent=asClock(t);seek.value=t;graph(t);lastT=t}
   let lo=0,hi=0
   if(analyser&&!audio.paused){
     analyser.getByteFrequencyData(spectrum)
     let b=Math.round(130/(context.sampleRate/analyser.fftSize))
     for(let i=1;i<=b;i++)lo+=spectrum[i]
     lo=clamp((lo/b-110)/124)
     for(let i=92;i<246;i++)hi+=spectrum[i]
     hi=clamp(hi/(154*140))
   }
   bass+=(lo-bass)*(1-Math.exp(-dt*(lo>bass?18:6)))
   high+=(hi-high)*(1-Math.exp(-dt*10))
   return {t,mode,bass,high,paused:audio.paused,custom:!!customURL}
 }
 return read
}
