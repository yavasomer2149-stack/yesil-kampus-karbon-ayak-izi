const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage()
p.setDefaultTimeout(3500)
p.on('pageerror',e=>console.error(e.message))
const shot=async(name,w=390,h=844)=>{
 await p.setViewportSize({width:w,height:h})
 await p.evaluate(()=>document.fonts.ready)
 assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),name)
 await p.screenshot({path:name+'.png'})
}
const url='http://127.0.0.1:4818/'
await p.goto(url);await p.waitForSelector('.auth');await shot('giris');await shot('giris-web',1200,780)
await p.click('.switch');await p.fill('[name=email]','demo@example.org');await p.fill('[name=password]','example123');await p.click('form button');await p.fill('form input','Deniz');await p.click('form .primary');await shot('secim')
let admin=false
await p.route('**/account',r=>r.fulfill({json:{profile:{id:'demo',name:'Deniz',u:0,fav:[0,1],logs:{[new Date().toLocaleDateString('sv-SE')]:{Otobüs:8,Kahve:2,Elektrik:1.7}}}}}))
await p.route('**/api',r=>r.fulfill({json:{groups:[],admin:admin?[]:null}}))
for(const name of ['ogrenci','yonetici']){
 await p.goto(url);await p.waitForSelector('.overview')
 for(const width of [1360,390,320])await shot(name+width,width,width===1360?920:844)
 if(!admin){
 await p.click('nav button:last-child');await shot('profil')
 await p.click('nav button:nth-child(2)');await shot('gunluk')
 await p.click('header .primary');await shot('kayit')
 }
 admin=true
}
}finally{await b.close()}
})()
