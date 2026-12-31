const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage({viewport:{width:390,height:1400}})
p.setDefaultTimeout(3000)
p.on('pageerror',e=>console.error(e.message))
await p.clock.setFixedTime(new Date(2026,11,30,12))
let id='a',logs={'2026-12-30':{Otobüs:20},'2026-12-23':{Otobüs:25},'2026-11-30':{Otobüs:16},'2026-12-28':{Otobüs:15}}
await p.route('**/account',r=>r.fulfill({json:{profile:{id,name:'Deniz',u:0,fav:[],logs}}}))
const open=async()=>{await p.goto('http://127.0.0.1:4818/');await p.click('nav button:last-child')}
await open()
assert.match(await p.innerText('.change'),/20,0 azalma/)
assert.match(await p.innerText('.rise'),/25,0 artış/)
for(const [i,value] of ['15','10'].entries()){
 await p.locator('.goalCard h3 + button').nth(i).click()
 await p.fill('[name=rate]',value)
 await p.click('#targetForm .primary')
}
await open();assert.match(await p.innerText('.goals'),/Hedef %15/);assert.match(await p.innerText('.goals'),/Hedef %10/)
await p.locator('.goals').screenshot({path:'hedefler.png'})
await p.setViewportSize({width:320,height:800})
assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
await p.locator('.goalCard h3 + button').first().click();await p.click('.removeTarget')
assert.match(await p.innerText('.goals'),/Hedef %10/)
id='b';logs['2026-12-23']={'Bisiklet ve yürüyüş':10};delete logs['2026-11-30']
await open();assert.doesNotMatch(await p.innerText('.goals'),/Hedef %10/);assert.match(await p.innerText('.goals'),/Yüzde hesaplanamıyor/);assert.match(await p.innerText('.goals'),/Ortak kayıt yok/)
console.log('PASS')
}finally{await b.close()}
})()
