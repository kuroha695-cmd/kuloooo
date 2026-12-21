const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}})
export async function onRequest({request,env}){
 const method=request.method
 if(!['GET','POST','PATCH'].includes(method))return reply({},405)
 if(method!=='POST'&&(!env.ADMIN_TOKEN||request.headers.get('authorization')!=='Bearer '+env.ADMIN_TOKEN))return reply({},401)
 let row,filter=''
 if(method!=='GET'){
  if(!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>16000)return reply({},400)
  const data=await request.json().catch(()=>null)
  if(!data)return reply({},400)
  if(method==='PATCH'){
   if(!/^[a-f0-9-]{36}$/.test(data.id)||!Number.isInteger(data.status)||data.status<0||data.status>5)return reply({},400)
   row={status:data.status}
   filter='?id=eq.'+data.id
  }else{
   row={id:crypto.randomUUID(),created_at:new Date().toISOString(),status:0}
   for(const field of ['name','company','email','country','whatsapp','qty','message','fabric']){
    const v=data[field]??''
    if(typeof v!=='string'||v.length>(field==='message'?2000:180))return reply({},400)
    row[field]=v.trim()
   }
   if(!row.name||!row.company||!/^\S+@[^@\s]+\.\S+$/.test(row.email)||row.qty&&!(Number.isFinite(+row.qty)&&+row.qty>0))return reply({},400)
  }
 }else filter='?order=created_at.desc'
 try{
  let records
  if(env.localStore)records=env.localStore(method,row,dataId(filter))
  else{
   const key=env.SUPABASE_SERVICE_ROLE_KEY
   if(!key||!env.SUPABASE_URL)return reply({},503)
   const result=await fetch(env.SUPABASE_URL+'/rest/v1/fudiyu_leads'+filter,{
    method,headers:{apikey:key,...(key.startsWith('sb_secret_')?{}:{Authorization:'Bearer '+key}),'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(row)})
   if(!result.ok)return reply({},502)
   records=await result.json()
  }
  if(method==='GET')return reply(records)
  return records.length?reply({ok:true}):reply({},404)
 }catch{return reply({},503)}
}
function dataId(filter){return filter.split('eq.')[1]}
