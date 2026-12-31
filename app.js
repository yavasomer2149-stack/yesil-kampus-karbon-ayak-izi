const $=s=>document.querySelector(s),icon=n=>'<i data-lucide="'+n+'"></i>',fmt=(n,d=2)=>n.toLocaleString('tr-TR',{maximumFractionDigits:d,minimumFractionDigits:d}),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const uni=['Bandırma Onyedi Eylül Üniversitesi','Bursa Uludağ Üniversitesi','İstanbul Medipol Üniversitesi','İstanbul Üniversitesi','Ege Üniversitesi','Ankara Üniversitesi','Boğaziçi Üniversitesi','İstanbul Teknik Üniversitesi','Orta Doğu Teknik Üniversitesi','Marmara Üniversitesi']
const cats=[
['bus','Ulaşım','Otobüs|km|.09,Metro ve tramvay|km|.035,Otomobil|km|.18,Servis|km|.08,Tren|km|.04,Vapur|km|.12,Uçak|km|.2,Motosiklet|km|.1,Bisiklet ve yürüyüş|km|0'],
['utensils','Beslenme','Kırmızı et|porsiyon|4,Tavuk|porsiyon|.8,Balık|porsiyon|.7,Bitkisel öğün|porsiyon|.4,Süt ürünleri|porsiyon|.3,Kahve|fincan|.15'],
['zap','Ev enerjisi','Elektrik|kWh|.43,Doğalgaz|m³|2'],
['droplets','Su ve atık','Su|litre|.0004,Gıda atığı|kg|.5,Karışık çöp|kg|.4'],
['shopping-bag','Alışveriş','Yeni giysi|adet|8,Kitap|adet|1,Kargo|adet|.5,Tek kullanımlık şişe|adet|.08'],
['monitor','Dijital kullanım','Video ve çevrim içi ders|saat|.04,Oyun|saat|.06'],
['cigarette','Sigara','Sigara|adet|.014']]
const day=(i=0)=>{let d=new Date();d.setDate(d.getDate()+i);return d.toLocaleDateString('sv-SE')},today=day(),date=new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})
let p=null,draft,values,steps,k,page=0,db,query='',token=location.hash.slice(1),admin=false
const logo=`<strong class="logo"><span class="emblem" aria-hidden="true"></span><span>Yeşil Kampüs</span></strong>`,paint=()=>lucide.createIcons({attrs:{'stroke-width':1.7}})

function setup(next=false){
if(!next)draft=structuredClone(p||{name:'',u:0,fav:[0,1],id:crypto.randomUUID(),logs:{}})
$('header').innerHTML='';$('main').innerHTML=`<article><div class="surface"><div class="setupHead">${logo}<div class="phase">${next?"02":"01"} / 02 <i></i><i class="${next?'done':''}"></i></div></div><form><h2>${next?'Günlük alışkanlıkların':'Seni tanıyalım'}</h2><p>${next?'Sık kullandığın kategorileri seç. Günlüğünde önce bunları soracağız.':'Adını yaz ve üniversiteni seç.'}</p>${next?'<section>'+cats.map(([ic,n],i)=>`<label class="opt" data-cat="${i}">${icon(ic)}${n}<input type="checkbox" value="${i}" ${draft.fav.includes(i)?'checked':''}></label>`).join('')+'</section>':`<label>Adın<span class="field">${icon("user-round")}<input required maxlength="36" autocomplete="given-name" placeholder="Örn. Deniz" value="${esc(draft.name)}"></span></label><label>Üniversiten<span class="field">${icon("landmark")}<select ${p&&Object.keys(p.logs).length?'disabled':''}>${uni.map((u,i)=>'<option '+(draft.u===i?'selected':'')+'>'+u+'</option>').join('')}</select>${icon("chevron-down")}</span></label><p class="note">${icon("info")}İlk kayıttan sonra üniversite seçimin sabitlenir.</p>`}<div class="row">${next||p||credentials?'<button type="button" onclick="'+(next?'setupBack()':credentials?"auth(&quot;register&quot;)":'render()')+'">Geri</button>':''}<button class="primary">${next?'Onayla':'Devam et'}${icon('arrow-right')}</button></div></form></div></article>`;paint()
$('form').onsubmit=e=>{e.preventDefault();if(!next){draft.name=$('input').value.trim();if(!draft.name)return $('input').focus();draft.u=$('select').selectedIndex;setup(true)}else{draft.fav=chosen();saveSetup()}}
}
const chosen=()=>Array.from(document.querySelectorAll('input:checked'),el=>+el.value)
function setupBack(){let old=draft;old.fav=chosen();let orig=p;p=old;setup();p=orig}
const backend=location.port==='4817'?'http://127.0.0.1:4818':''
async function sync(body){
let r=await fetch(backend+'/api',{method:body?'POST':'GET',headers:{Authorization:token},body:JSON.stringify(body)})
if(!r.ok)throw Error()
db=await r.json();admin=!!db.admin
}
function stats(i,d){
let g=db.groups.find(a=>a.day===d&&a.u===i),n=[824,1280,771,921,1164,967,689,1430,985,780][i],avg=[2.84,3.25,3.61,3.14,2.46,3.45,2.65,3.06,2.98,3.71][i]+[0,.33,.19,.51,.42,.66,.47][Math.round((new Date(today)-new Date(d))/86400000)]
let sum=n*avg+(g?.sum||0);n+=g?.n||0;return {i,n,sum,avg:sum/n}}
let selected=0
const ordered=()=>uni.map((_,i)=>stats(i,today)).sort((a,b)=>a.avg-b.avg)
function render(refresh=false){

if(!p&&!admin)return auth()
const list=ordered(),u=admin?selected:p.u,s=list.find(a=>a.i===u)
const tabs=admin?['Genel bakış','Sıralama']:['Kampüsüm','Günlüğüm','Profilim']
$('header').innerHTML=`<div class="row">${logo}<nav>${tabs.map((n,i)=>`<button class="${page===i?'active':''}" onclick="page=${i};query='';render()">${icon((admin?['layout-dashboard','list-ordered']:['landmark','book-open','user'])[i])}${n}</button>`).join('')}</nav>${admin?'<span class="role">'+icon('shield-check')+'Yönetici</span>':'<button class="primary" onclick="start()">'+icon('plus')+'Kayıt ekle</button>'}</div>`
const title=admin&&!page?'Yönetici paneli':tabs[page]
const chooser=`<label class="chooser">${icon('landmark')}<select aria-label="Üniversite seç" onchange="selected=this.selectedIndex;render()">${uni.map((name,i)=>'<option '+(u===i?'selected':'')+'>'+name+'</option>').join('')}</select>${icon('chevron-down')}</label>`
const overview=`<div class="overview"><div class="summary"><div class="indicator">${icon("leaf")} Kişi başına günlük emisyon</div><div class="number">${fmt(s.avg)} <span>kg CO₂e</span></div><div class="metrics">${metric(fmt(s.sum),"Toplam kg CO₂e")}${metric(fmt(s.n,0),"Katılımcı")}${metric(list.indexOf(s)+1+".","Sıralama")}</div></div>${chart(u)}</div>`
const ranking=`<div class="card board"><div class="row heading"><div><h2>${icon("trophy")} Üniversite sıralaması</h2><p>Kişi başına günlük emisyon, düşükten yükseğe</p></div><label class="search">${icon('search')}<input type="search" aria-label="Üniversite ara" placeholder="Üniversite ara" oninput="query=this.value;rank()"></label></div><div id="ranking"></div></div>`
$('main').innerHTML=`<div class="title"><div class="row"><small>${icon(admin?"shield-check":"landmark")} ${admin?"Yönetici paneli":page?"Öğrenci hesabı":"Kampüsüm"}</small><span>${icon("calendar-days")}${date}</span></div>${!page&&admin?chooser:"<h1>"+(!page?uni[u]:title)+"</h1>"}</div>`+(admin?(page?ranking:overview+recent(u)):(page?personal():overview+ranking))+'<footer>Prototip · Kampüs verileri örnek ve yerel kayıtları içerir. Emisyonlar tahminidir.</footer>'
if($('#ranking')){$('input[type=search]').value=query;rank()}
paint();if(!refresh)scrollTo(0,0)
}
function recent(u){
const records=db.admin.filter(r=>r.u===u).reverse().sort((a,b)=>b.day.localeCompare(a.day)).slice(0,5)
const examples=[2.15,3.43,1.72,2.86,3.21].map((total,i)=>({day:day(-Math.floor(i/2)),total:total+u*.03,sample:true}))
return `<div class="card board"><div class="row heading"><h2>${icon("history")} Son kayıtlar</h2><button onclick="page=1;render()">Sıralamayı gör ${icon('arrow-right')}</button></div>${[...records,...examples].slice(0,5).map(r=>`<div class="record">${icon('calendar-days')}${new Date(r.day).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})}<small>${r.sample?'Örnek':'Yerel'}</small><b>${fmt(r.total,3)} kg CO₂e</b></div>`).join('')}</div>`
}
function metric(a,b){return '<div><b>'+a+'</b>'+b+'</div>'}
function chart(u){
const vals=Array.from({length:7},(_,i)=>stats(u,day(i-6)).avg)
const diff=vals[6]-vals[5],max=Math.max(...vals),min=Math.min(...vals)
const pts=vals.map((v,i)=>[22+i*60,88-(v-min)*58/Math.max(.1,max-min)])
const line='M'+pts[0]+pts.slice(1).map(([x,y],i)=>' C'+(x-28)+' '+pts[i][1]+' '+(x-28)+' '+y+' '+x+' '+y).join('')
return `<div class="card trend"><div class="row"><h2>Son 7 gün</h2><span class="delta ${diff>0?'up':''}">${icon(diff>0?'trending-up':diff<0?'trending-down':'minus')} Düne göre ${diff>0?'+':''}${fmt(diff)}</span></div><svg class="plot" viewBox="0 0 404 122" role="img" aria-label="Son yedi günün kişi başı emisyonu ${vals.map(v=>fmt(v)).join(' · ')}"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#44bd8e" stop-opacity=".26"/><stop offset="1" stop-color="#44bd8e" stop-opacity="0"/></linearGradient></defs><path d="M22 39H382M22 70H382M22 100H382" stroke="#dfeae5" stroke-dasharray="4 4"/><path d="${line}V102H22Z" fill="url(#g)"/><path d="${line}" fill="none" stroke="#10845d" stroke-width="3"/>${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" stroke="#0a7956" stroke-width="2" fill="${i===6?'#0a7956':'white'}"/><text x="${x}" y="${y-12}" text-anchor="middle" font-size="12" font-weight="700" fill="#204b3b">${fmt(vals[i])}</text><text x="${x}" y="118" text-anchor="middle" font-size="12" fill="#63766e">${new Date(day(i-6)).toLocaleDateString('tr-TR',{weekday:'short'})}</text>`).join('')}</svg></div>`
}

function rank(){
$('#ranking').innerHTML='<div class="line labels"><div>#</div><div>Üniversite</div><div>Katılımcı</div><div>Toplam (kg CO₂e)</div><div>kg CO₂e / kişi</div></div>'+(uni.map((_,i)=>stats(i,today)).sort((a,b)=>a.avg-b.avg).map(({i,n,sum,avg},j)=>uni[i].toLocaleLowerCase('tr').includes(query.trim().toLocaleLowerCase('tr'))?`<div class="line ${!admin&&p.u===i?'mine':''}"><div><em data-rank="${j+1}">${j+1}</em></div><strong>${uni[i]}${!admin&&p.u===i?' <small>Kampüsüm</small>':''}</strong><div>${fmt(n,0)}</div><div>${fmt(sum)}</div><b>${fmt(avg)}</b></div>`:'').join('')||'<p>Üniversite bulunamadı.</p>')}
const fields=i=>cats[i][2].split(',').map(s=>s.split('|')),all=cats.flatMap((_,i)=>fields(i)),sum=v=>all.reduce((a,[n,u,f])=>a+(v[n]||0)*f,0),summary=v=>all.filter(([n])=>v[n]).map(([n,u])=>n+' · '+v[n]+' '+u).join('<br>')
let period=0,offset=0
const localDate=d=>new Date(d+'T12:00:00')
const shortDate=d=>localDate(d).toLocaleDateString('tr-TR',{day:'numeric',month:'short'})
const amountText=x=>x.toLocaleString('tr-TR',{maximumFractionDigits:6})
const kg=x=>x>0&&x<.001?amountText(x*1000)+' g CO₂e':fmt(x,3)+' kg CO₂e'
function breakdown(logs){
 return cats.flatMap(([ic,group],i)=>fields(i).map(([name,unit,f])=>{
  const qty=logs.reduce((n,v)=>n+(v[name]||0),0)
  return {ic,i,group,name,qty,unit,value:qty*f}
 })).filter(h=>h.qty>0).sort((a,b)=>b.value-a.value)
}
function habitRows(items,total){
 return items.map(h=>{
 const percent=total?h.value*100/total:0
 return `<div class="habit"><span class="symbol">${icon(h.ic)}</span><div><div class="row"><strong>${h.name}</strong><b>${kg(h.value)}</b></div>
 <div class="row"><span>${amountText(h.qty)} ${h.unit}</span><span>${percent>0&&percent<.1?'%0,1’den az':'%'+fmt(percent,1)}</span></div>
 <div class="track"><div style="width:${percent}%;background:${tones[h.i]}"></div></div></div></div>`
 }).join('')
}
const tones=['#095c43','#31a77b','#728457','#467e89','#af8541','#576e66','#8b695c']

function bars(days){
 const scores=days.map(d=>p.logs[d]?sum(p.logs[d]):null)
 const max=Math.max(...scores,0.000001)
 return `<div class="columns ${days.length>7?'month':''}">${days.map((d,i)=>{
 let x=scores[i],label=days.length===7?localDate(d).toLocaleDateString('tr-TR',{weekday:'short'}):i%5===0&&i<days.length-2||i===days.length-1?Number(d.slice(-2)):''
 const text=shortDate(d)+' · '+(x===null?(d>today?'Henüz gelmedi':'Kayıt yok'):kg(x))
 return `<button type="button" class="column" aria-label="${text}" title="${text}" onclick="pickDay(this)" ${d>today?'disabled':''}><span class="pillar">${x===null?'<i></i>':'<b style="height:'+100*x/max+'%"></b>'}</span><span>${label}</span></button>`
 }).join('')}</div><div class="barInfo" aria-live="polite">Bir güne dokunarak değerini gör.</div>`
}
function pickDay(btn){
 document.querySelectorAll('.column').forEach(el=>el.classList.toggle('picked',el===btn))
 $('.barInfo').textContent=btn.title
}

function ring(items,total){
 let angle=0,stops=[]
 const legend=cats.map(([,name],i)=>{
 const entries=items.filter(h=>h.i===i)
 if(!entries.length)return ''
 const value=entries.reduce((s,h)=>s+h.value,0)
 const start=angle
 angle+=total?value*100/total:0
 if(value)stops.push(tones[i]+' '+start+'% '+angle+'%')
 return `<div><i style="background:${tones[i]}"></i>${name}<b>${kg(value)}</b></div>`
 }).join('')
 return `<div class="ringBox"><div class="donut" style="background:${total?'conic-gradient('+stops.join(',')+')':'#e3ede7'}"><div><b>${total>0&&total<.001?amountText(total*1000):fmt(total,3)}</b>${total>0&&total<.001?'g':'kg'} CO₂e</div></div><div class="legend">${legend}</div></div>`
}
function dateRange(kind=period,shift=offset){
 let start=localDate(today),length=1
 if(kind===1){
 start.setDate(start.getDate()-(start.getDay()+6)%7+shift*7)
 length=7
 }else if(kind===2){
 start.setMonth(start.getMonth()+shift,1)
 length=new Date(start.getFullYear(),start.getMonth()+1,0).getDate()
 }else start.setDate(start.getDate()+shift)
 const days=Array.from({length},(_,i)=>{let d=new Date(start);d.setDate(d.getDate()+i);return d.toLocaleDateString('sv-SE')})
 const year=start.getFullYear(),last=days.at(-1)
 const label=kind===2?start.toLocaleDateString('tr-TR',{month:'long',year:'numeric'}):kind===1?shortDate(days[0])+(+last.slice(0,4)!==year?' '+year:'')+' – '+shortDate(last)+' '+last.slice(0,4):shortDate(days[0])+' '+year
 return {days,label}
}
const targetKey=kind=>'yk.reduction.'+p.id+'.'+kind
function getTarget(kind){
 const value=Number(localStorage.getItem(targetKey(kind)))
 return value>=0.1&&value<=100?value:null
}
function comparison(kind){
 const now=dateRange(kind,0).days,prior=dateRange(kind,-1).days
 let current=0,previous=0,count=0
 const paired=[],matched=[]
 now.forEach((d,i)=>{
  if(d>today||!prior[i]||!p.logs[d]||!p.logs[prior[i]])return
  current+=sum(p.logs[d]);previous+=sum(p.logs[prior[i]])
  count++
  matched.push(p.logs[d]);paired.push(shortDate(d)+' ↔ '+shortDate(prior[i]))
 })
 const delta=previous>0?(current-previous)*100/previous:null
 return {current,previous,count,paired,matched,delta:delta!==null&&Math.abs(delta)<1e-9?0:delta}
}
function planData(kind){
 const {previous,matched}=comparison(kind)
 const logs=matched.length?matched:dateRange(kind,0).days.filter(d=>d<=today&&p.logs[d]).map(d=>p.logs[d])
 const total=logs.reduce((s,v)=>s+sum(v),0),goal=getTarget(kind)
 const limit=goal&&previous>0?previous*(1-goal/100):null
 const swaps={'Otomobil':'Otobüs','Kırmızı et':'Bitkisel öğün','Tavuk':'Bitkisel öğün','Balık':'Bitkisel öğün'}
 const factor=name=>Number(all.find(([n])=>n===name)[2])
 const options=breakdown(logs).filter(h=>h.value>0).map(h=>{
 const to=swaps[h.name]||(['Otobüs','Metro ve tramvay','Motosiklet'].includes(h.name)?'Bisiklet ve yürüyüş':null)
 const saving=factor(h.name)-(to?factor(to):0)
 const step=['adet','fincan'].includes(h.unit)?1:h.qty>=10?1:h.qty>=1?.1:h.qty>=.1?.01:.001
 const max=Math.round(h.qty*1000)/1000
 const units=Math.ceil(max/step-1e-9)
 const cap=Math.min(units,Math.max(1,Math.round(max*.25/step)))
 const label=to?(to==='Bisiklet ve yürüyüş'?'Yürüyüş veya bisikletle değiştir':to==='Otobüs'?'Otobüsle değiştir':'Bitkisel öğünle değiştir'):'Miktarı azalt'
 return {...h,label,saving,max,step,units,cap}
 }).sort((a,b)=>b.saving*b.cap*b.step-a.saving*a.cap*a.step)
 let need=limit===null?total*.1:Math.max(0,total-limit)
 for(const o of options){
 o.initial=Math.max(0,Math.min(o.cap,Math.ceil(need/(o.saving*o.step)-1e-8)))
 need-=Math.min(o.max,o.initial*o.step)*o.saving
 }
 return {options,total,limit,matched:matched.length,days:logs.length}
}
const reduction=(o,n)=>Math.min(o.max,n*o.step)
function advice(kind){
 const {options,total,limit,days}=planData(kind)
 if(!days)return '<p>Öneriler için bu döneme bir kayıt ekle.</p>'
 if(!options.length)return '<p>Kayıtlarında azaltılabilecek emisyon görünmüyor.</p>'
 const first=options[0],qty=reduction(first,first.initial||1)
 const action=first.label==='Miktarı azalt'?'azalt':first.label==='Otobüsle değiştir'?'otobüsle git':first.label==='Bitkisel öğünle değiştir'?'yerine bitkisel öğün seç':'yürü veya bisiklet kullan'
 const message=limit!==null&&total<=limit+1e-9?'Hedefini korumak için mevcut düzenini sürdürebilirsin.':
 first.name+' · '+amountText(qty)+' '+first.unit+' '+action+'. Tahmini düşüş '+kg(qty*first.saving)+'.'
 return `<div class="tip"><small>${icon('lightbulb')} Sana özel öneri</small><p>${message}</p><button class="tryPlan" onclick="showPlan(${kind})">Azaltmayı dene ${icon('arrow-right')}</button></div>`
}
function showPlan(kind){
 const {options,total,limit,matched,days}=planData(kind)
 const dlg=$('dialog')
 dlg.dataset.cat='plan'
 dlg.innerHTML=`<div class="row"><h2>${kind===1?'Haftalık':'Aylık'} azaltma planı</h2><button aria-label="Kapat" onclick="this.closest('dialog').close()">${icon('x')}</button></div>
 <p>${days} ${matched?'ortak günün':'kayıtlı günün'} toplamı üzerinden dene. Kayıtların değişmez.</p>
 <div class="projection" aria-live="polite"></div>
 <div class="levers">${options.map((o,i)=>`<div class="lever">
 <div class="row"><strong>${icon(o.ic)} ${o.name}</strong><b></b></div>
 <span>${o.label}</span>
 <input type="range" aria-label="${o.name} azaltma miktarı" min="0" max="${o.units}" step="1" value="${o.initial}">
 <div class="row"><output></output><span>Kayıt: ${amountText(o.max)} ${o.unit}</span></div></div>`).join('')}</div>
 <p>Örnek katsayılarla hesaplanır. Değişimlerde alternatifin emisyonu düşülür. Yürüyüş ve bisiklet için sıfır kabul edilir.</p>
 <div class="row stepActions"><button class="clearPlan">Sıfırla</button><button class="primary restorePlan">Öneriyi geri yükle</button></div>`
 const inputs=Array.from(dlg.querySelectorAll('input'))
 function update(){
 let saved=0
 inputs.forEach((input,i)=>{
 const o=options[i],qty=reduction(o,+input.value),value=qty*o.saving
 saved+=value
 const block=input.closest('.lever')
 block.querySelector('b').textContent=kg(value)+' düşüş'
 block.querySelector('output').textContent=amountText(qty)+' '+o.unit
 input.setAttribute('aria-valuetext',amountText(qty)+' '+o.unit)
 })
 const after=Math.max(0,total-saved),gap=after-limit
 const status=limit===null?(getTarget(kind)?'Hedefle kıyaslamak için önceki dönemde eşleşen, sıfırdan büyük bir değer gerekiyor.':'Hedef belirleyerek bu senaryoyu hedefinle karşılaştırabilirsin.'):gap<=1e-9?'Bu senaryoda hedefine ulaşıyorsun.':'Hedef için '+kg(gap)+' daha azaltman gerekir.'
 dlg.querySelector('.projection').innerHTML=`<small>Tahmini düşüş · %${fmt(saved*100/total,1)}</small><b>${kg(saved)}</b><span>${kg(total)} → ${kg(after)}</span><p>${status}</p>`
 }
 inputs.forEach(el=>el.oninput=update)
 $('.clearPlan').onclick=()=>{inputs.forEach(el=>el.value=0);update()}
 $('.restorePlan').onclick=()=>{inputs.forEach((el,i)=>el.value=options[i].initial);update()}
 update();paint();dlg.showModal();dlg.scrollTop=0
}

function goalCard(kind){
 const {current,previous,count,paired,delta}=comparison(kind)
 const weekly=kind===1,goal=getTarget(kind)
 const label=weekly?'Haftalık':'Aylık'
 const pct=n=>Math.abs(n)<.1?'%0,1’den az':'%'+fmt(Math.abs(n),1)
 const change=!count?'Ortak kayıt yok':delta===null?'Yüzde hesaplanamıyor':delta===0?'Değişim yok':pct(delta)+(delta<0?' azalma':' artış')
 const progress=goal&&delta!==null?Math.min(100,Math.max(0,-delta/goal*100)):0
 const gap=goal&&delta!==null?current-previous*(1-goal/100):null
 const note=!count?'İki dönemde de kayıt olan günler karşılaştırılabilir.':delta===null?'Önceki değer sıfır olduğu için oran gösterilemiyor.':!goal?'Azaltma hedefini yüzde olarak belirle.':gap<=1e-9?'Şu an hedefine ulaştın.':'Hedefin '+kg(gap)+' üzerindesin.'
 return `<div class="goalCard">
 <div class="row"><h3>${icon(weekly?'calendar-days':'calendar-range')}${label}</h3><button onclick="editTarget(${kind})" aria-label="${label} hedefi ${goal?'düzenle':'belirle'}">${icon(goal?'pencil':'plus')}${goal?'Hedef %'+amountText(goal):'Hedef belirle'}</button></div>
 <div class="change ${delta>0?'rise':''}">${icon(delta===null||!delta?'minus':delta>0?'trending-up':'trending-down')}${change}</div>
 ${count?`<div class="compareValues"><div>Bu ${weekly?'hafta':'ay'}<b>${kg(current)}</b></div><div>Geçen ${weekly?'hafta':'ay'}<b>${kg(previous)}</b></div></div>`:''}
 ${goal&&delta!==null?`<div class="track"><div style="width:${progress}%;background:var(--green)"></div></div>`:''}
 <p>${note}</p>
 ${advice(kind)}
 ${count?`<details><summary>${count} ortak gün · Tarihleri gör</summary><p>${paired.join(' · ')}</p></details>`:''}
 </div>`
}
function goalsView(){
 return `<h2>Azaltma hedeflerim</h2><p>Yalnızca iki dönemde de kayıt girdiğin günler karşılaştırılır.</p><div class="goalGrid">${goalCard(1)}${goalCard(2)}</div>`
}
function editTarget(kind){
 const dlg=$('dialog'),goal=getTarget(kind),weekly=kind===1
 dlg.dataset.cat='target';dlg.innerHTML=`<form id="targetForm"><div class="row"><h2>${weekly?'Haftalık':'Aylık'} hedef</h2><button type="button" aria-label="Kapat" onclick="this.closest('dialog').close()">${icon('x')}</button></div>
 <p>${weekly?'Geçen haftanın aynı günlerine':'Geçen ayın aynı tarihlerine'} göre emisyonunu yüzde kaç azaltmak istiyorsun?</p>
 <label>Azaltma oranı (%)<input name="rate" type="number" inputmode="decimal" required min="0.1" max="100" step="0.1" placeholder="Örn. 10" value="${goal||''}"></label>
 <p>Hedef bu tarayıcıda hesabına özel kaydedilir ve her ${weekly?'hafta':'ay'} yenilenir.</p>
 <div class="row">${goal?'<button type="button" class="removeTarget">Hedefi kaldır</button>':''}<button class="primary">Kaydet</button></div></form>`
 const finishGoal=()=>{dlg.close();$('.goals').innerHTML=goalsView();paint()}
 $('#targetForm').onsubmit=e=>{e.preventDefault();localStorage.setItem(targetKey(kind),e.target.elements.rate.value);finishGoal()}
 if(goal)$('.removeTarget').onclick=()=>{localStorage.removeItem(targetKey(kind));finishGoal()}
 paint();dlg.showModal()
}
function changePeriod(index,shift=0){
 period=index;offset=shift?Math.min(0,offset+shift):0
 $('.insights').innerHTML=report();paint()
}
function report(){
 const {days,label}=dateRange()
 const logs=days.filter(d=>d<=today&&p.logs[d]).map(d=>p.logs[d])
 const items=breakdown(logs),total=logs.reduce((s,v)=>s+sum(v),0)
 return `<h2>Karbon ayak izim</h2>
 <div class="periods">${['Günlük','Haftalık','Aylık'].map((t,i)=>`<button aria-pressed="${period===i}" onclick="changePeriod(${i})">${t}</button>`).join('')}</div>
 <div class="row range"><button aria-label="Önceki dönem" onclick="changePeriod(period,-1)">${icon('chevron-left')}</button><strong>${label}</strong><button aria-label="Sonraki dönem" onclick="changePeriod(period,1)" ${offset===0?'disabled':''}>${icon('chevron-right')}</button></div>
 ${offset?'<button class="resetPeriod" onclick="changePeriod(period)">Güncel döneme dön</button>':''}
 ${!logs.length?'<div class="noLog">'+icon('calendar-days')+'<p>Bu '+(period?'dönemde':'gün için')+' kayıt yok.</p>'+(offset===0?'<button onclick="start()">Bugün için kayıt ekle</button>':'')+'</div>':
 `<div class="reportGrid"><div class="visual">${period?`<div class="row subtotal"><b>${kg(total)}</b><span>${logs.length} gün kayıtlı</span></div>${bars(days)}`:ring(items,total)}</div>
 <div class="habits"><h3>Alışkanlıkların etkisi</h3>${habitRows(items,total)}</div></div>
 <p class="estimate">Tahminler örnek katsayılara dayanır. ${period?'Toplama yalnızca kayıt girilen günler dahildir.':''}</p>`}`
}

function personal(){

let logs=Object.entries(p.logs).reverse()
return (page===2?`<div class="hero"><div class="identity"><div class="avatar">${esc(Array.from(p.name)[0].toLocaleUpperCase("tr"))}</div><div><h2>${esc(p.name)}</h2><span>${uni[p.u]}</span></div></div><div class="metrics">${metric(p.logs[today]?fmt(sum(p.logs[today]),3):'—','Bugün · kg CO₂e')}${metric(fmt(logs.reduce((a,[d,v])=>a+sum(v),0),3),'Toplam · kg CO₂e')}</div><div class="profileActions"><button onclick="setup()">${icon("pencil")} Profili düzenle</button><button class="logout" onclick="logout()">${icon("log-out")} Çıkış yap</button></div></div><div class="goals">${goalsView()}</div><div class="insights">${report()}</div>`:'')+'<h2>Günlük kayıtlar</h2>'+(logs.map(([d,v])=>`<div class="item"><div class="row itemTitle"><strong>${icon("calendar-check")} ${d===today?'Bugün':d}</strong><b>${fmt(sum(v),3)} kg CO₂e</b></div><div class="entries">${cats.map(([ic],i)=>fields(i).filter(([n])=>v[n]).map(([n,u])=>`<span data-cat="${i}">${icon(ic)}${n} · ${v[n]} ${u}</span>`).join("")).join("")}</div>${d===today?'<button onclick="start()">'+icon('pencil')+'Düzenle</button>':''}</div>`).join('')||'<div class="card empty">'+icon('book-open')+'<h2>Henüz kayıt yok</h2><p>Bugünkü alışkanlıklarını ekleyerek günlüğüne başla.</p><button class="primary" onclick="start()">İlk kaydını ekle</button></div>')
}
function start(){values={...p.logs[today]};steps=[...new Set([...p.fav,...cats.map((_,i)=>i)])];k=0;step();$('dialog').showModal()}
function step(){
let i=steps[k],end=i===undefined
$('dialog').dataset.cat=i??'done';$('dialog').innerHTML=`<div class="row"><small>BUGÜN · ${end?'ÖZET':(k+1)+' / 7'}</small><button aria-label="Kapat" onclick="$('dialog').close()">${icon('x')}</button></div><progress max="8" value="${k+1}"></progress>${end?'<h2>Gününü onayla</h2><p>'+(summary(values)||'En az bir miktar gir.')+'</p><h2>'+fmt(sum(values),3)+' kg CO₂e</h2><p>Bugünün kaydı bu değerlerle güncellenir.</p>':`<h2>${icon(cats[i][0])} ${cats[i][1]}</h2><p>${i===2?'Aylık tüketimi 30 güne ve evdeki kişi sayısına bölerek günlük payını gir.':'Bugünkü miktarları gir. Kullanmadıklarını boş bırakabilirsin.'}</p>${fields(i).map(([n,u],j)=>`<label class="amount"><strong>${n}</strong><input type="number" min="0" max="100000" step="${['adet','fincan'].includes(u)?1:.001}" value="${values[n]||''}" placeholder="0" oninput="values[fields(${i})[${j}][0]]=+this.value"><span>${u}</span></label>`).join('')}`}<p>Örnek katsayılarla hesaplanır.</p><div class="row stepActions">${k?'<button onclick="moveStep(-1)">Geri</button>':''}<button class="primary" onclick="${end?'finish(this)':'moveStep(1)'}" ${end&&!Object.values(values).some(Boolean)?'disabled':''}>${end?'Onayla ve kaydet':'Devam et'}</button></div>`;paint();$('dialog').scrollTop=0}
function moveStep(d){for(let el of document.querySelectorAll('dialog input'))if(!el.reportValidity())return;k+=d;step()}
async function finish(btn){btn.disabled=true;try{p=await account({action:'log',id:p.id,day:today,total:sum(values),values});await sync();$('dialog').close();period=offset=0;page=2;render()}catch{btn.disabled=false;btn.textContent='Tekrar dene'}}
let credentials=null
async function account(body){
 const r=await fetch(backend+'/account',body?{credentials:'include',method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{credentials:'include'})
 const result=await r.json()
 if(result.confirmEmail){auth();$('[role=alert]').textContent='E-postandaki doğrulama bağlantısını açtıktan sonra giriş yap.';return null}
 if(!r.ok){if(r.status===401)location.reload();throw Error(result.message)}
 return result.profile
}
function auth(mode='login'){
 p=draft=values=null;page=0;query='';credentials=null
 $('dialog').close();$('dialog').innerHTML='';$('header').innerHTML=''
 const login=mode==='login',link=mode==='link'
 $('main').innerHTML=`<article><div class="surface"><div class="setupHead">${logo}</div>
 <form class="auth"><h2>${login?'Giriş yap':link?'Profilini bağla':'Hesap oluştur'}</h2>
 <p>${login?'Yeşil Kampüs hesabına giriş yap.':link?'Bu tarayıcıdaki eski profilin ve kayıtların yeni hesabına taşınacak.':'Öğrenci hesabın için e-posta ve şifre belirle.'}</p>
 <label>E-posta<span class="field">${icon('mail')}<input type="email" name="email" required autocomplete="username" placeholder="ornek@universite.edu.tr" maxlength="254"></span></label>
 <label>Şifre<span class="field">${icon('lock-keyhole')}<input type="password" name="password" required minlength="8" maxlength="128" autocomplete="${login?'current-password':'new-password'}" placeholder="${login?'Şifren':'En az 8 karakter'}"></span></label>
 <p role="alert"></p><button class="primary">${login?'Giriş yap':link?'Bağla ve giriş yap':'Devam et'} ${icon('arrow-right')}</button></form>
 <button class="switch" onclick="auth('${login?'register':'login'}')">${login?'Hesap oluştur':'Giriş yap'}</button>
 ${login&&localStorage.green?'<button class="switch" onclick="auth(\'link\')">Mevcut profilimi bağla</button>':''}</div></article>`
 paint();scrollTo(0,0)
 $('form').onsubmit=async e=>{
 e.preventDefault()
 const info=Object.fromEntries(new FormData(e.target))
 if(!login&&!link){credentials=info;return setup()}
 const btn=$('.auth button');btn.disabled=true
 try{
 const legacy=link?JSON.parse(localStorage.green):undefined
 p=await account({...info,action:login?'login':'register',legacy,details:legacy})
 if(!p)return
 if(link){localStorage.removeItem('green');localStorage.removeItem('greenSignedOut')}
 await enter()
 }catch(err){btn.disabled=false;$('[role=alert]').textContent=err.message}
 }
}
async function enter(){
period=offset=0;
 credentials=null
 localStorage.ykChange=crypto.randomUUID()
 await sync()
 render()
}
async function saveSetup(){
 const btn=$('form .primary');btn.disabled=true
 try{
 p=await account({action:p?'edit':'register',...credentials,id:p?.id,details:draft})
 if(p)await enter()
 }catch(err){
 btn.disabled=false
 if(!p)auth('register')
 let alert=$('[role=alert]')
 if(!alert){alert=document.createElement('p');alert.role='alert';$('form').append(alert)}
 alert.textContent=err.message
 }
}
async function logout(){
 try{await account({action:'logout'});auth();localStorage.ykChange=crypto.randomUUID()}
 catch{alert('Çıkış yapılamadı. Lütfen tekrar dene.')}
}
window.addEventListener('storage',e=>{if(!admin&&e.key==='ykChange')location.reload()})
async function boot(){
 if(location.hash.includes("access_token=")) {history.replaceState(null,"",location.pathname);token=""}
 await sync()
 if(!admin)p=await account()
 render()
}
boot().catch(()=>{auth();$('[role=alert]').textContent='Sunucuya bağlanılamadı. Lütfen tekrar dene.'})
setInterval(async()=>{if(day()!==today)return location.reload();if(admin&&!page&&!$('select:focus')){await sync();if(!page)render(true)}},15000)
