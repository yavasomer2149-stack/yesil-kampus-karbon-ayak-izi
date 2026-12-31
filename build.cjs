const fs=require('node:fs')
fs.mkdirSync('public',{recursive:true})
for(const file of ['index.html','app.js','style.css','lucide.min.js','manrope-latin-ext-wght-normal.woff2','manrope-latin-wght-normal.woff2','yesil-kampus.svg','LICENSE-lucide.txt','LICENSE-manrope.txt']){
 fs.copyFileSync(file,'public/'+file)
}
