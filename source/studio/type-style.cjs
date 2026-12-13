const fs=require('fs'),path=require('path')
const asset=(file,format='utf8')=>fs.readFileSync(path.join(__dirname,file),format)
module.exports=()=>asset('vertical.css')
 .replace('%%MINCHO%%',asset('art/NightMincho.woff2','base64'))
 .replace('%%KANA%%',asset('art/NightKana.woff2','base64'))
 +'\n/* '+asset('art/type-notice.txt')+asset('art/type-OFL.txt')+' */\n'
