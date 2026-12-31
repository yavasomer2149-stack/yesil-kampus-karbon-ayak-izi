const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage({viewport:{width:390,height:1600}})
p.setDefaultTimeout(3500)
p.on('pageerror',e=>console.log(e.message))
await p.clock.setFixedTime(new Date(2026,11,30,12))
const logs={'2026-12-30':{Otobüs:8,Kahve:2,Elektrik:1.7,Sigara:5},'2026-12-29':{'Bisiklet ve yürüyüş':4},'2026-12-28':{Otobüs:10}}
for(let i=1;i<27;i++)if(i%5)logs['2026-12-'+String(i).padStart(2,'0')]={Otobüs:5+i%8,Kahve:i%3,Elektrik:1+i%4}
await p.route('**/account',r=>r.fulfill({json:{profile:{id:'demo',name:'Deniz',u:0,fav:[0,1],logs}}}))
await p.goto('http://127.0.0.1:4818/');await p.click('nav button:last-child')
await p.evaluate(()=>document.fonts.ready)
const grab=async n=>{await p.locator('.insights').screenshot({path:'profil-'+n+'.png'});assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))}
assert.equal(await p.innerText('.donut b'),'1,821')
assert.match(await p.innerText('.habits'),/0,070/)
await grab('gun')
await p.click('[aria-label="Önceki dönem"]');assert.equal(await p.innerText('.donut b'),'0,000')
await p.click('[aria-label="Önceki dönem"]');await p.click('[aria-label="Önceki dönem"]');await p.waitForSelector('.noLog')
await p.click('.periods button:nth-child(2)');assert.equal(await p.innerText('.subtotal b'),'2,721 kg CO₂e')
await p.click('.column:first-child');await grab('hafta')
await p.click('[aria-label="Önceki dönem"]');assert.match(await p.innerText('.range'),/21 Ara/)
await p.click('.periods button:last-child');assert.equal(await p.locator('.column').count(),31)
await p.click('.column:nth-child(30)');await grab('ay')
await p.setViewportSize({width:320,height:700});assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
await p.click('[aria-label="Önceki dönem"]');await p.waitForSelector('.noLog')
await p.setViewportSize({width:1360,height:900});await p.click('.periods button:first-child');await grab('web')
console.log('PASS')
}finally{await b.close()}
})()

