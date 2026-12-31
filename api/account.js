const {client,token,identify,storage,load,save,total,profile,failure}=require('../lib/cloud')
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 const fail=(message,status=400)=>res.status(status).json({message})
 try{
 if(req.method==='HEAD'){
  if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)return res.status(503).end()
  const {error}=await client().storage.listBuckets({limit:1})
  return res.status(error?502:204).end()
 }
 if(req.method==='GET'){
  const user=await identify(req)
  return res.json({profile:user?await load(await storage(),user):null})
 }
 if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host)return fail('İstek reddedildi.',403)
 const {action,email,password,details,id,day,values}=req.body||{}
 const cookie=(jwt,age)=>res.setHeader('Set-Cookie','yk_access='+jwt+'; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age='+age)
 if(action==='logout'){
  cookie('',0)
  if(token(req))await client().auth.admin.signOut(token(req),'local')
  return res.json({})
 }
 if(action==='login'||action==='register'){
  if(typeof email!=='string'||email.length>254||typeof password!=='string'||password.length<8||password.length>128)return fail('E-posta ve şifreyi kontrol et.')
  const fields=profile(details)
  if(action==='register'&&!fields)return fail('Profil bilgilerini kontrol et.')
  const auth=client().auth,login={email:email.trim().toLowerCase(),password}
  const result=action==='login'?await auth.signInWithPassword(login):await auth.signUp({...login,options:{data:{yk_signup:fields},emailRedirectTo:req.headers.origin+'/'}})
  if(result.error){
   if(result.error.status===429)return fail('Çok fazla istek. Biraz sonra tekrar dene.',429)
   if(result.error.code==='email_not_confirmed')return fail('Önce e-postanı doğrula.')
   return fail(action==='login'?'E-posta veya şifre hatalı.':'Hesap oluşturulamadı. E-posta ve şifreyi kontrol et.')
  }
  const {user,session}=result.data
  if(!session)return res.json({confirmEmail:true})
  const p=await load(await storage(),user)
  if(!p)return fail('Bu hesap için Yeşil Kampüs profili bulunamadı.')
  cookie(session.access_token,session.expires_in)
  return res.json({profile:p})
 }
 const user=await identify(req)
 if(!user||user.id!==id)return fail('Oturum süresi doldu.',401)
 const store=await storage(),p=await load(store,user)
 if(!p)return fail('Profil bulunamadı.')
 if(action==='edit'){
  const fields=profile(details)
  if(!fields||(Object.keys(p.logs).length&&fields.u!==p.u))return fail('Profil bilgilerini kontrol et.')
  Object.assign(p,fields)
 }else if(action==='log'){
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||total(values)===null)return fail('Günlük bilgilerini kontrol et.')
  p.logs[day]=values
 }else return fail('Geçersiz işlem.')
 await save(store,p)
 return res.json({profile:p})
 }catch(e){return failure(res,e)}
}
