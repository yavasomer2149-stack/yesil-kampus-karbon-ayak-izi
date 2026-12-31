const {createClient}=require('@supabase/supabase-js')
const cats=require('./categories')
const factors=new Map(cats.flatMap(c=>c[2].split(',').map(s=>{const [name,,rate]=s.split('|');return [name,Number(rate)]})))
const bucket='yesil-kampus-private-v1'
function client(){
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY
 if(!url||!key)throw Error('missing configuration')
 return createClient(url.trim(),key.trim(),{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
}
function token(req){return req.headers.cookie?.match(/(?:^|; *)yk_access=([^;]+)/)?.[1]}
async function identify(req){
 const jwt=token(req)
 if(!jwt)return null
 const {data,error}=await client().auth.getUser(jwt)
 if(error&&error.status>=500)throw error
 return data?.user||null
}
async function storage(){
 const store=client().storage
 let result=await store.getBucket(bucket)
 if(result.error){
  await store.createBucket(bucket,{public:false,allowedMimeTypes:['application/json']})
  result=await store.getBucket(bucket)
 }
 if(result.error||result.data?.public!==false)throw Error('private storage unavailable')
 return store.from(bucket)
}
function profile(d){
 if(typeof d?.name!=='string'||!d.name.trim()||d.name.length>36||!Number.isInteger(d.u)||d.u<0||d.u>=10||!Array.isArray(d.fav)||d.fav.length>7||!d.fav.every(i=>Number.isInteger(i)&&i>=0&&i<cats.length))return null
 return {name:d.name.trim(),u:d.u,fav:[...new Set(d.fav)]}
}
function total(values){
 if(!values||typeof values!=='object'||Array.isArray(values))return null
 let n=0
 for(const [key,value] of Object.entries(values)){
  if(!factors.has(key)||!Number.isFinite(value)||value<0||value>100000)return null
  n+=factors.get(key)*value
 }
 return n
}
async function read(store,file){
 const {data,error}=await store.download('profiles/'+file)
 if(error)throw error
 return JSON.parse(await data.text())
}
async function load(store,user){
 const file=user.id+'.json'
 const {data,error}=await store.list('profiles',{search:file})
 if(error)throw error
 if(data.some(row=>row.name===file))return read(store,file)
 const details=profile(user.user_metadata?.yk_signup)
 if(!details)return null
 return {...details,id:user.id,logs:{}}
}
async function save(store,p){
 const {error}=await store.upload('profiles/'+p.id+'.json',Buffer.from(JSON.stringify(p)),{contentType:'application/json',cacheControl:'0',upsert:true})
 if(error)throw error
}
function failure(res,e){
 console.error('Yeşil Kampüs',e.name,e.statusCode||e.status||'configuration')
 return res.status(503).json({message:'Supabase bağlantısı hazır değil. Proje ayarlarını kontrol et.'})
}
module.exports={client,token,identify,storage,read,load,save,total,profile,failure}
