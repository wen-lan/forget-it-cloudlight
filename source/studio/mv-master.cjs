const esbuild=require('esbuild'),fs=require('fs'),path=require('path'),http=require('http')
const {once}=require('events'),{randomBytes}=require('crypto'),{spawn,execFileSync}=require('child_process')
process.chdir(__dirname)
fs.mkdirSync('review',{recursive:true})
const cloud=true // enable full quality 2x render for every chapter
const stills=process.argv.includes('--stills')
const startTime=0
const shots=process.env.SHOTS?process.env.SHOTS.split(',').map(Number):[4,14,22,31,38,43,49,54,58,63,67,71,75,82,86,91,95,99,104,109,115,119,123,128,134,140,146,151,155,161,168,175,181,188,195]
const {ffmpeg,fps,duration,track}=JSON.parse(execFileSync('python',['spectrum.py'],{encoding:'utf8'}))
const indices=stills?shots.map(t=>Math.round(t*fps)):track.map((v,i)=>i)
if(stills)fs.writeFileSync('review/'+(process.env.PROOF_TAG||'cloudlight')+'.json',JSON.stringify(shots))
console.log({fps,duration,frames:indices.length})
const secret='/'+randomBytes(16).toString('hex')+'/'
const output=['../'+path.basename(process.env.MASTER_NAME||'Forget It - 云灯 (1080p60 无字幕).mp4')]
if(!stills&&fs.existsSync(output[0]))throw Error('Output already exists: '+output[0])
const working=['review/cloudlight-'+randomBytes(5).toString('hex')+'.mp4']
const content=fs.readFileSync('../../docs/experience/index.html','utf8').split('<script>const sourceData=')[0]
function sourceFile(file){return fs.readFileSync(file,'utf8').replace(/\r/g,'')}
function transform(file){
 let source=sourceFile(file)
 function replace(a,b){
  if(!source.includes(a))throw Error('Missing source fragment: '+a)
  source=source.replace(a,()=>b)
 }
 if(file==='film.js'){
   replace('main.samples=slow?0:Math.min(integrated?2:4,renderer.capabilities.maxSamples)','main.samples=4')
   replace('if(state.shot!==current){','if(false){')
   replace('let current,cut=-5','let offlineShot,current,cut=-5')
   replace('function render(t,state){','function render(t,state){offlineShot=state;')
   replace('pass(final,out);pass(blit,null)','u.transition.value=offlineShot.fade;pass(final,out);if(offlineShot.plate)pass(blit,prev)')
   replace('return {render,resize,prepareCloud}','return {render,resize,texture:out.texture}')
   if(cloud){
     replace('STEPS:slow?14:integrated?20:30,FAR_STEPS:slow?10:integrated?15:24','STEPS:98,FAR_STEPS:70')
     replace('const cloudScale=slow?.33:integrated?.44:.59','const cloudScale=.615')
     replace('const factor=slow?.52:integrated?.61:.84','const factor=.53')
     replace('final.uniforms.px.value.set(1/w,1/h)','final.uniforms.px.value.set(1.64/w,1.64/h)')
   }
 }else if(file==='dusk.js'){
   if(cloud)replace('size*1030./-v.z,1.46,82.','size*2060./-v.z,2.92,164.')
 }else{
   source=source.replaceAll('innerWidth',cloud?'3840':'1920').replaceAll('innerHeight',cloud?'2160':'1080').replaceAll('devicePixelRatio','1')
   replace("const read=createPlayer()","import {createCapture} from './export-pass'")
   replace('const cuts=', 'const cuts=window.edits=')
   replace('cuts.findLast(([s])=>t>=s)','window.edits[track.index]')
   replace('let pixels=slow?550000:integrated?1480000:3100000',cloud?'let pixels=3840*2160':'let pixels=1920*1080')
   replace('let start=performance.now(),last=start,first=true,frames=0,since=start', 'const grab=createCapture(renderer,effect.texture)')
   const a=source.indexOf(' function render(now){'),b=source.indexOf('   const {cabin,station,trainZ'),c=source.indexOf('   effect.render(time,shot)'),d=source.indexOf('\n}\nmain().catch')
   if(Math.min(a,b,c,d)<0)throw Error('Source layout changed')
   source=source.slice(0,a)+' function draw(time,track,plate,fade){\n   const shot=frame(time,1/60,track)\n'+source.slice(b,c)+
   '   effect.render(time,{...shot,plate,fade})\n }\n'+
   ' window.record={draw,grab,adapter}\n'+source.slice(d)
 }
 return source
}
async function build(){
 const app=await esbuild.build({absWorkingDir:__dirname,entryPoints:['./edition.js'],bundle:true,write:false,format:'iife',target:'es2020',
 plugins:[{name:'offline-frames',setup(build){
   build.onLoad({filter:/[\\/](edition|film|dusk)\.js$/},args=>({contents:transform(path.basename(args.path)),loader:'js'}))
 }}]})
 return content+'<script>'+app.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script></body></html>'
}
function encoder(){
 {
   const input=['-v','error','-nostdin','-y','-f','rawvideo','-pixel_format','yuv420p','-video_size','1920x1080','-framerate','60','-color_range','tv','-colorspace','bt709','-i','pipe:0']
   const args=stills?[...input,'-vf','scale=in_color_matrix=bt709:in_range=tv:out_range=full,format=rgb24','-start_number','0','review/'+(process.env.PROOF_TAG||'cloudlight')+'-%02d.png']:
     [...input,'-ss',String(startTime),'-i','../rain.mp3','-map','0:v:0','-map','1:a:0','-c:v','h264_nvenc','-preset','p7','-tune','hq','-profile:v','high','-level:v','4.2',
      '-rc','vbr','-cq','14','-b:v','32M','-maxrate','55M','-bufsize','68M','-rc-lookahead','32','-bf','3','-b_ref_mode','middle','-g','120','-spatial-aq','1','-aq-strength','6',
      '-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-fps_mode','cfr',
      '-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0','-c:a','aac','-b:a','320k','-ar','44100','-movflags','+faststart','-metadata','title=forget it · 云灯','-metadata','comment=Procedural rain and train ambience',
      '-t',String(indices.length/fps),working[0]]
   return spawn(ffmpeg,args,{stdio:['pipe','ignore','pipe'],windowsHide:true})
 }
}
async function streamFrames({track,fps,indices,startTime}){
 const {draw,grab}=window.record
 const buffers=Array.from({length:10},()=>new Uint8Array(1920*1080*1.5))
 const pending=[],sending=[]
 const socket=new WebSocket(location.href.replace('http:','ws:')+'frames')
 await new Promise((ok,fail)=>{socket.onopen=ok;socket.onerror=fail})
 const acks=[];socket.onmessage=()=>acks.shift()();socket.onclose=()=>{if(acks.length)throw Error('Encoder disconnected')}
 let drawing=0,readingMs=0,sendingMs=0
 async function upload(i,buffer){
   const a=performance.now()
   socket.send(buffer);await new Promise(ok=>acks.push(ok))
   sendingMs+=performance.now()-a
   buffers.push(buffer)
 }
 async function send(){
   const {i,reading,buffer}=pending.shift(),a=performance.now()
   await reading
   readingMs+=performance.now()-a
   sending.push(upload(i,buffer))
   if(sending.length>=5)await sending.shift()
 }
 for(let i=0;i<indices.length;i++){
   if(pending.length>=5)await send()
   const before=performance.now()
   const n=indices[i],time=startTime+n/fps,[bass,high]=track[Math.round(time*fps)]
   const index=window.edits.findLastIndex(([s])=>time>=s),start=window.edits[index][0]
   let blend=Math.min(1,(time-start+.5/fps)/(window.edits[index][2]??(start===28.26?.27:.87)))
   const state={t:time,mode:0,bass,high,paused:false,custom:false,index}
   if(start>startTime&&index>0&&blend<1)draw(time,{...state,index:index-1},true,1)
   else blend=1
   draw(time,state,false,blend*blend*(3-2*blend))
   const buffer=buffers.pop()
   pending.push({i,reading:grab(buffer),buffer})
   drawing+=performance.now()-before
 }
 while(pending.length)await send()
 await Promise.all(sending);socket.close()
 return [drawing,readingMs,sendingMs].map(x=>Math.round(x/indices.length*100)/100)
}
async function run(){
 let app=await build()
 let child,active,start,count=0,streamError,worker
 let resolveWork,rejectWork
 const workerDone=new Promise((ok,fail)=>{resolveWork=ok;rejectWork=fail})
 const profile=path.resolve('review/offscreen-'+randomBytes(8).toString('hex'))
 app=app.replace('</body>',()=>`<script>
 const message=(type,text)=>fetch(type,{method:'POST',body:String(text)})
 const oldError=console.error
 console.error=(...args)=>{oldError(...args);if(args.join(' ').includes('Shader Error'))message('fail',args.join(' '))}
 onerror=(msg)=>message('fail',msg)
 ;(async()=>{
   for(let j=0;j<1800&&!window.record;j++)await new Promise(ok=>setTimeout(ok,30))
   stage.addEventListener("webglcontextlost",()=>message("fail","Context lost"))
   await message('ready',[record.adapter,stage.width,stage.height,window.edits.length])
   let timing=await (${streamFrames.toString()})(${JSON.stringify({track,fps,indices,startTime})})
   await message('finish',timing)
 })().catch(e=>message('fail',e.stack))
 </script></body>`)
 const server=http.createServer((req,res)=>{
   if(req.url.startsWith(secret)&&req.method==='POST'){
     let msg=''
     req.on('data',data=>msg+=data)
     req.on('end',()=>{
       res.writeHead(204);res.end()
       console.log(req.url.slice(secret.length),msg.slice(0,1024))
       if(req.url===secret+'finish')resolveWork()
       if(req.url===secret+'fail')rejectWork(Error(msg))
     })
     return
   }
   if(req.url!==secret){res.writeHead(404);return res.end()}
   res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(app)
 })
 const ws=new (require('playwright-core/lib/utilsBundle').wsServer)({server,path:secret+'frames',perMessageDeflate:false,maxPayload:3110400})
 ws.on('connection',sock=>{
   sock.on('message',chunk=>{
     if(!active||streamError||chunk.length!==3110400){sock.close();return}
     child.stdin.write(chunk,err=>{
       if(err){streamError=err;sock.close();return}
       count++
       if(count%120===0||count===indices.length){
         const elapsed=(Date.now()-start)/1000
         console.log('Frames',count,'/',indices.length,'elapsed',Math.round(elapsed),'s, rate',(count/elapsed).toFixed(1),'fps, remaining',Math.ceil(elapsed*(indices.length-count)/count),'s')
       }
       sock.send('ok')
     })
   })
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const site='http://127.0.0.1:'+server.address().port+secret
 try{
   child=encoder();active=true
   child.stderr.on('data',m=>process.stderr.write(m))
   child.stdin.on('error',e=>{streamError=e})
   const finished=once(child,'close')
   child.on('exit',code=>{if(code!==0){streamError=Error('FFmpeg exited: '+code);active=false;rejectWork(streamError)}})
   start=Date.now()
   worker=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',[
      '--headless=new','--no-first-run','--no-default-browser-check','--disable-extensions','--disable-background-networking',
      '--enable-gpu','--use-angle=d3d11','--force-high-performance-gpu','--ignore-gpu-blocklist','--disable-software-rasterizer',
      '--disable-background-timer-throttling','--disable-renderer-backgrounding','--mute-audio','--window-size=1920,1080','--user-data-dir='+profile,site
   ],{windowsHide:true,stdio:'ignore'})
   worker.on('exit',code=>rejectWork(Error('Renderer exited: '+code)))
   let lastCount=-1
   const watchdog=setInterval(()=>{if(lastCount===count)rejectWork(Error('Renderer stalled'));lastCount=count},90000)
   try{await workerDone}finally{clearInterval(watchdog)}
   child.stdin.end()
   const [code]=await finished
   if(code||streamError||count!==indices.length)throw streamError||Error('Unexpected end')
   if(stills)return
   for(let i=0;i<output.length;i++){
     if(fs.existsSync(output[i]))throw Error('File already exists: '+output[i])
     fs.renameSync(working[i],output[i])
     console.log(output[i],fs.statSync(output[i]).size,'bytes')
   }
 }finally{
   if(child&&child.exitCode==null)child.kill()
   if(worker&&worker.exitCode==null)worker.kill()
   for(const sock of ws.clients) sock.terminate()
   ws.close()
   server.closeAllConnections()
   server.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
