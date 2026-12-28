export async function handle(req,db,page,inbox,key,from,send=fetch){
 const path=new URL(req.url).pathname
 if(path==='/' && req.method==='GET')return new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8'}})
 if(path!='/contact'||req.method!=='POST')return new Response(null,{status:404})
 if(req.headers.get('origin') && req.headers.get('origin')!==new URL(req.url).origin)return new Response(null,{status:403})
 const data=await req.json().catch(()=>null)
 const values=['name','email','message'].map(k=>typeof data?.[k]==='string'?data[k].trim():'')
 if(data?.website || /[\r\n]/.test(values[0]+values[1]) || values.some((v,i)=>!v||v.length>[80,150,2000][i])||!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(values[1]))return new Response(null,{status:400})
 if(db.saveMessage) await db.saveMessage(...values)
 else {
   await db.exec('CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,name TEXT,email TEXT,message TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)')
   await db.prepare('INSERT INTO messages(name,email,message) VALUES(?,?,?)').bind(...values).run()
 }
 if(!inbox && !key)return new Response(null,{status:201})
 const saved=notification=>Response.json({notification},{status:201})
 if(!inbox || !key)return saved('disabled')
 const [name,email,message]=values
 try{
  const response=await send('https://api.resend.com/emails',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
   headers:{Authorization:'Bearer '+key.trim(),'Content-Type':'application/json'},
   body:JSON.stringify({
    from:from || 'Student Portfolio <onboarding@resend.dev>',
    to:[inbox.trim()],reply_to:email,subject:'New student portfolio message',
    text:['From: '+name,'Email: '+email,'',message].join('\n')
   })
  })
  if(response.ok && (await response.json()).id)return saved('accepted')
  console.warn('Resend declined the notification',response.status)
 }catch{console.warn('Resend notification unavailable')}
 return saved('unconfirmed')
}
