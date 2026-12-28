export async function handle(req,db,page,inbox){
 const path=new URL(req.url).pathname
 if(path==='/' && req.method==='GET')return new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8'}})
 if(path!='/contact'||req.method!=='POST')return new Response(null,{status:404})
 if(req.headers.get('origin') && req.headers.get('origin')!==new URL(req.url).origin)return new Response(null,{status:403})
 const data=await req.json().catch(()=>null)
 const values=['name','email','message'].map(k=>typeof data?.[k]==='string'?data[k].trim():'')
 if(data?.website || /[\r\n]/.test(values[0]+values[1]) || values.some((v,i)=>!v||v.length>[80,150,2000][i])||!/^\S+@\S+\.\S+$/.test(values[1]))return new Response(null,{status:400})
 if(db.saveMessage) await db.saveMessage(...values)
 else {
   await db.exec('CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,name TEXT,email TEXT,message TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)')
   await db.prepare('INSERT INTO messages(name,email,message) VALUES(?,?,?)').bind(...values).run()
 }
 if(inbox){
  const [name,email,message]=values
  const origin=new URL(req.url).origin
  try{
   const res=await fetch('https://formsubmit.co/ajax/'+inbox.trim(),{
    method:'POST',redirect:'manual',
    headers:{'Content-Type':'application/json',Accept:'application/json',Origin:origin,Referer:origin+'/'},
    body:JSON.stringify({name,email,message,_subject:'New student portfolio message',_captcha:'false',_url:origin+'/'})
   })
   if(res.status>=300 && res.status<400){
    const target=new URL(res.headers.get('location')||'/',res.url)
    return Response.json({notification:target.hostname==='formsubmit.co'?'redirect':'external-redirect'},{status:201})
   }
   const result=await res.json().catch(()=>({}))
   if(/activat|confirm your email/i.test(String(result.message)))return Response.json({notification:'activation'},{status:201})
   if(res.ok && String(result.success)==='true')return Response.json({notification:'accepted'},{status:201})
   return Response.json({notification:res.ok?'unconfirmed':'http-'+res.status},{status:201})
  }catch(err){return Response.json({notification:typeof inbox!=='string'?'config':err instanceof TypeError?'connection':'unavailable'},{status:201})}

 }
 return new Response(null,{status:201})
}
