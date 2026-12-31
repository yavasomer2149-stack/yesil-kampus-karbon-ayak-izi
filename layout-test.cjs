const {chromium}=require('playwright')
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage()
p.setDefaultTimeout(4000)
const issues=[]
async function check(name){
for(const width of [320,375,390,768,801,920,1280]){
await p.setViewportSize({width,height:700})
const errors=await p.evaluate(()=>{
const els=[document.documentElement,...document.querySelectorAll('main,header>.row,.row,button,.identity,.overview,.hero,.goalCard,.surface,.line,.amount,.item,.insights,.metrics,.profileActions,dialog[open],nav')]
return els.filter(x=>x.clientWidth>0&&x.scrollWidth-x.clientWidth>2).map(x=>x.tagName+'.'+x.className+' '+(x.scrollWidth-x.clientWidth))
})
if(errors.length)issues.push({name,width,errors})
if(name==='profile'&&width===1280)await p.screenshot({path:'profil-panel-web.png'})
}}
await p.route('**/account',r=>r.fulfill({json:{profile:{id:'demo',name:'Deniz Eylül Yılmaz',u:0,fav:[0,1],logs:{[new Date().toLocaleDateString('sv-SE')]:{Otobüs:8,Kahve:2,Elektrik:1.7}}}}}))
await p.goto('http://127.0.0.1:4818/')
await p.waitForSelector('.overview')
await check('campus')
await p.click('nav button:last-child')
await check('profile')
await p.click('.goalCard h3+button')
await check('goal')
await p.keyboard.press('Escape')
await p.click('.profileActions button:first-child')
await check('edit')
await p.click('form .primary')
await check('categories')
await p.reload()
await p.click('header .primary')
for(let i=0;i<8;i++){
await check('dialog'+i)
if(i<7)await p.click('dialog .primary')
}
console.log(JSON.stringify(issues))
}finally{await b.close()}
})()
