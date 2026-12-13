const esbuild=require('esbuild'), fs=require('fs'), p=require('path')
process.chdir(__dirname)
fs.mkdirSync('review',{recursive:true})
// Explicit inputs prevent local music or subtitle files from entering the build.
const asset=file=>fs.readFileSync(file,'base64')
const app=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['./edition.js'],bundle:true,format:'iife',target:'es2020',minify:true,legalComments:'none',write:false}).outputFiles[0].text
const data={timing:require('./cues.json')}
let source=fs.readFileSync('frame.html','utf8')
.replace('</style>',()=>require('./type-style.cjs')()+'</style>')
.replace('%%IMG%%',()=>asset('../../docs/assets/poster.jpg')).replace('%%MP3%%',()=>asset('../rain.mp3'))
.replace('%%DATA%%',()=>JSON.stringify(data).replace(/</g,'\\u003c'))
.replace('%%APP%%',()=>app.replace(/<\/script/gi,'<\\/script'))
.replace('%%LICENSE%%',()=>['node_modules/three/LICENSE','art/type-notice.txt','art/type-OFL.txt'].map(f=>fs.readFileSync(f,'utf8')).join('\n'))
source=source.replace('｜ 雨夜吉祥寺</title>','｜ 云灯</title>')
  .replace('<script>const sourceData=',()=>require('./art-tags.cjs')()+'<script>const sourceData=')
const dest=p.resolve('../../docs/experience/index.html')
fs.mkdirSync(p.dirname(dest),{recursive:true})
fs.writeFileSync(dest,source)
console.log(dest, (Buffer.byteLength(source)/1048576).toFixed(2)+' MiB')
