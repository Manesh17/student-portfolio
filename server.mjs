import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {handle} from './api.mjs'
const sql=new DatabaseSync('portfolio.sqlite')
const db={exec:q=>sql.exec(q),prepare:q=>({bind:(...v)=>({run:()=>sql.prepare(q).run(...v)})})}
if(process.argv.includes('--messages')){
 if(sql.prepare("SELECT name FROM sqlite_master WHERE name='messages'").get())console.table(sql.prepare('SELECT * FROM messages').all())
 else console.log('No messages yet.')
}else createServer(async(req,res)=>{
 try{
 let body=''
 for await(const chunk of req){body+=chunk;if(body.length>20000){res.writeHead(413).end();return}}
 let r=await handle(new Request('http://localhost'+req.url,{method:req.method,body:body||undefined}),db,readFileSync('index.html'))
 res.writeHead(r.status,Object.fromEntries(r.headers)).end(await r.text())
 }catch{res.writeHead(500).end()}
}).listen(3080,'127.0.0.1',()=>console.log('Open http://127.0.0.1:3080'))
