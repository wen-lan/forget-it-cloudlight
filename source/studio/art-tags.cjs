// Embedded at build time so all three editions of the desk scene work offline.
const fs = require('node:fs'), path = require('node:path')
module.exports = function artwork(prefix = '') {
  const stills = {groveArt:'rain-grove.png', flowerArt:'../../../docs/assets/bridge.jpg', snowArt:'../../../docs/assets/moon.jpg'}
  return Object.entries(stills).filter(([id])=>!prefix.includes('id="'+id+'"')).map(([id,file])=>{
    const data = fs.readFileSync(path.join(__dirname,'art',file),'base64')
    const mime = file.endsWith('.png') ? 'png' : 'jpeg'
    return '<img id="'+id+'" alt="" hidden src="data:image/'+mime+';base64,'+data+'">'
  }).join('')
}
