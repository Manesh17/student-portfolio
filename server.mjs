import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {openDatabase} from './postgres.mjs'
import {handle} from './api.mjs'
const origin='http://127.0.0.1:3080'
const db=await openDatabase(process.env.DATABASE_URL)
if(process.argv.includes('--messages')){
  try { console.table(await db.messages()) } finally { await db.close() }
}else{
  const server=createServer(async(req,res)=>{
    try{
      if(req.headers.host!=='127.0.0.1:3080'){res.writeHead(403).end();return}
      let body=''
      req.setEncoding('utf8')
      for await(const chunk of req){body+=chunk;if(body.length>20000){res.writeHead(413).end();return}}
      const page=readFileSync('index.html','utf8').replace('saved and may be emailed to me through Resend','saved locally in PostgreSQL')
      const r=await handle(new Request(origin+req.url,{method:req.method,headers:req.headers,body:body||undefined}),db,page)
      res.writeHead(r.status,Object.fromEntries(r.headers)).end(await r.text())
    }catch{res.writeHead(500).end()}
  })
  server.listen(3080,'127.0.0.1',()=>console.log('Open '+origin))
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>db.close()))
}
