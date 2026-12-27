export async function handle(req,db,page){
 const path=new URL(req.url).pathname
 if(path==='/' && req.method==='GET')return new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8'}})
 if(path!='/contact'||req.method!=='POST')return new Response(null,{status:404})
 const data=await req.json().catch(()=>null)
 const values=['name','email','message'].map(k=>typeof data?.[k]==='string'?data[k].trim():'')
 if(values.some((v,i)=>!v||v.length>[80,150,2000][i])||!/^\S+@\S+\.\S+$/.test(values[1]))return new Response(null,{status:400})
 await db.exec('CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,name TEXT,email TEXT,message TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)')
 await db.prepare('INSERT INTO messages(name,email,message) VALUES(?,?,?)').bind(...values).run()
 return new Response(null,{status:201})
}
