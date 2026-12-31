const fs=require('fs'),crypto=require('crypto'),path=require('path')
const dir=path.join(process.env.LOCALAPPDATA,'YesilKampus')
fs.mkdirSync(dir,{recursive:true})
const file=path.join(dir,'users.json')
const users=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):[]
const sessions=new Map()
const persist=()=>{fs.writeFileSync(file+'.tmp',JSON.stringify(users));fs.renameSync(file+'.tmp',file)}
const hash=require('util').promisify(crypto.scrypt)
function profile(v){
 if(!v||typeof v.name!=='string'||!v.name.trim()||v.name.length>36||!Number.isInteger(v.u)||v.u<0||v.u>9||!Array.isArray(v.fav)||!v.fav.every(n=>Number.isInteger(n)&&n>=0&&n<7))throw Error()
 return {name:v.name.trim(),u:v.u,fav:[...new Set(v.fav)]}
}
function validDay(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)}
function amounts(v){
 if(!v||typeof v!=='object'||Array.isArray(v)||!Object.values(v).every(n=>Number.isFinite(n)&&n>=0&&n<=100000))throw Error()
 return v
}
module.exports=async function(req,res,send,data,saveData){
 res.setHeader('Cache-Control','no-store')
 const sid=(req.headers.cookie||'').match(/(?:^|; *)yk_session=([a-f0-9]+)/)?.[1]
 const session=sessions.get(sid)
 const user=session?.until>Date.now()?session.user:null
 const fail=(message,status=400)=>{res.statusCode=status;return send({message})}
 if(req.method==='GET')return send({profile:user?.p||null})
 if(req.method!=='POST'||!['http://127.0.0.1:4817','http://127.0.0.1:4818'].includes(req.headers.origin))return fail('İstek reddedildi.',403)
 try{
 let raw='';req.setEncoding('utf8')
 for await(const chunk of req){raw+=chunk;if(raw.length>1000000)throw Error()}
 const {action,email,password,legacy,details,id,day,total,values}=JSON.parse(raw)
 if(action==='logout'){
 sessions.delete(sid);res.setHeader('Set-Cookie','yk_session=; Max-Age=0; HttpOnly; SameSite=Strict; Path=/')
 return send({})
 }
 if(action==='login'||action==='register'){
 if(typeof email!=='string'||email.length>254||!/^\S+@[^@\s]+\.[^@\s]+$/.test(email)||typeof password!=='string'||password.length<8||password.length>128)return fail('Geçerli bir e-posta ve en az 8 karakterli bir şifre gir.')
 const address=email.trim().toLowerCase()
 let account=users.find(x=>x.email===address)
 const salt=account?.salt||crypto.randomBytes(16).toString('hex')
 const digest=await hash(password,salt,64)
 if(action==='login'){
 if(!account||!crypto.timingSafeEqual(digest,Buffer.from(account.digest,'hex')))return fail('E-posta veya şifre hatalı.')
 }else{
 if(users.some(x=>x.email===address))return fail('Bu e-posta kayıtlı. Giriş yapmayı dene.')
 let p={...profile(details),id:crypto.randomUUID(),logs:{}}
 if(legacy){
 if(!/^[a-f0-9-]{36}$/.test(legacy.id)||users.some(x=>x.p.id===legacy.id))return fail('Bu profil daha önce bağlanmış.')
 p.id=legacy.id
 for(const [d,v] of Object.entries(legacy.logs)){if(!validDay(d))throw Error();p.logs[d]=amounts(v)}
 }
 account={email:address,salt,digest:digest.toString('hex'),p}
 users.push(account);persist()
 }
 sessions.delete(sid)
 const next=crypto.randomBytes(32).toString('hex')
 sessions.set(next,{user:account,until:Date.now()+86400000})
 res.setHeader('Set-Cookie','yk_session='+next+'; HttpOnly; SameSite=Strict; Path=/')
 return send({profile:account.p})
 }
 if(!user||user.p.id!==id)return fail('Oturum değişti. Yeniden giriş yap.',401)
 if(action==='edit'){
 const fields=profile(details)
 if(Object.keys(user.p.logs).length&&fields.u!==user.p.u)throw Error()
 Object.assign(user.p,fields)
 }else if(action==='log'){
 if(!validDay(day)||!Number.isFinite(total)||total<0)throw Error()
 user.p.logs[day]=amounts(values)
 data[id+day]={u:user.p.u,day,total};saveData()
 }else throw Error()
 persist();return send({profile:user.p})
 }catch{return fail('Bilgiler kaydedilemedi. Lütfen tekrar dene.')}
}
