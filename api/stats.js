const {identify,storage,read,total,failure}=require('../lib/cloud')
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 if(req.method!=='GET')return res.status(405).end()
 try{
 const admin=!!process.env.YK_ADMIN_TOKEN&&req.headers.authorization===process.env.YK_ADMIN_TOKEN
 if(!admin&&!(await identify(req)))return res.json({groups:[],admin:null})
 const store=await storage(),groups={},rows=[]
 for(let offset=0;;offset+=20){
  const {data,error}=await store.list('profiles',{limit:20,offset,sortBy:{column:'name',order:'asc'}})
  if(error)throw error
  const profiles=await Promise.all(data.filter(r=>/^[a-f0-9-]{36}\.json$/.test(r.name)).map(r=>read(store,r.name)))
  for(const {u,logs} of profiles)for(const [day,values] of Object.entries(logs)){
   const value=total(values)
   if(value===null)continue
   const g=groups[u+day]??={u,day,n:0,sum:0}
   g.n++;g.sum+=value
   if(admin)rows.push({u,day,total:value})
  }
  if(data.length<20)break
 }
 return res.json({groups:Object.values(groups),admin:admin?rows:null})
 }catch(e){return failure(res,e)}
}
