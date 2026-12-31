const http=require('http'),fs=require('fs'),crypto=require('crypto')
fs.mkdirSync('.private',{recursive:true})
const path='.private/data.json',data=fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):{}
const key=crypto.randomUUID()
fs.writeFileSync('.private/Yonetici.url','[InternetShortcut]\r\nURL=http://127.0.0.1:4818/#'+key+'\r\n')
http.createServer(async(req,res)=>{
const send=x=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(x))}
if(req.headers.host!=='127.0.0.1:4818')return res.writeHead(403).end()
if(req.headers.origin==='http://127.0.0.1:4817'&&['/account','/api'].includes(req.url)){
 res.setHeader('Access-Control-Allow-Origin',req.headers.origin)
 res.setHeader('Access-Control-Allow-Credentials','true')
 res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization')
 res.setHeader('Access-Control-Allow-Methods','POST, GET, OPTIONS')
 if(req.method==='OPTIONS')return res.writeHead(204).end()
}
if(req.url==='/account')return require('./accounts')(req,res,send,data,()=>fs.writeFileSync(path,JSON.stringify(data)))
if(req.url==='/api'){
res.setHeader('Cache-Control','no-store')
if(req.method!=='GET')return res.writeHead(405).end()
let rows=Object.values(data),groups={}
for(let r of rows){let g=groups[r.u+'_'+r.day]??={u:r.u,day:r.day,n:0,sum:0};g.n++;g.sum+=r.total}
return send({groups:Object.values(groups),admin:req.headers.authorization===key?rows:null})}
let f=req.url==='/'?'index.html':req.url.slice(1)
if(!/^(index.html|app.js|style.css|lucide.min.js|manrope-latin(-ext)?-wght-normal.woff2)$/.test(f)||!fs.existsSync(f))return res.writeHead(404).end()
res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html','woff2':'font/woff2'})[f.split('.').pop()])
res.end(fs.readFileSync(f))
}).listen(4818,'127.0.0.1')
