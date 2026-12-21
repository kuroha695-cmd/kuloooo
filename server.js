import {createServer} from 'node:http'
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {onRequest} from './functions/api/leads.js'
process.chdir(import.meta.dirname)
mkdirSync('.local',{recursive:true})
const token='.local/admin.txt'
if(!existsSync(token))writeFileSync(token,crypto.randomUUID())
const db=new DatabaseSync('.local/data.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, info TEXT)')
const env={ADMIN_TOKEN:readFileSync(token,'utf8').trim(),localStore(method,row,id){
 if(method==='GET')return db.prepare('SELECT info FROM leads ORDER BY rowid DESC').all().map(x=>JSON.parse(x.info))
 if(method==='POST')db.prepare('INSERT INTO leads VALUES(?,?)').run(row.id,JSON.stringify(row))
 else if(!db.prepare("UPDATE leads SET info=json_set(info,'$.status',?) WHERE id=?").run(row.status,id).changes)return []
 return [row]
}}
const host='127.0.0.1:'+(process.env.PORT||4173)
createServer(async (req,res)=>{
 try{
 if(req.headers.host!==host)throw Error()
 let path=req.url.split('?')[0]
 if(path==='/api/leads'){
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>16000)throw Error()}
 const result=await onRequest({request:new Request('http://'+host+path,{method:req.method,headers:req.headers,body:body||undefined}),env})
 res.writeHead(result.status,Object.fromEntries(result.headers))
 return res.end(await result.text())
 }
 if(path==='/')path='/index.html'
 if(!/^\/(?:(?:index|admin)\.html|img\/(?:logo\.jpg|\d+\.webp))$/.test(path))throw Error()
 const data=readFileSync('public'+path)
 res.setHeader('Content-Type',path.endsWith('.html')?'text/html;charset=utf-8':path.endsWith('.jpg')?'image/jpeg':'image/webp')
 res.end(data)
 }catch{res.writeHead(404);res.end()}
}).listen(Number(host.split(':')[1]),'127.0.0.1',()=>console.log('http://'+host))

