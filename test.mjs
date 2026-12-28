import test from 'node:test'
import assert from 'node:assert/strict'
import {openDatabase} from './postgres.mjs'
import {handle} from './api.mjs'
import {readFileSync} from 'node:fs'
const page=readFileSync(new URL('./index.html',import.meta.url),'utf8')
test('portfolio loads with project and profile',async()=>{
 const result=await handle(new Request('http://localhost/'),null,page)
 assert.equal(result.status,200)
 assert.match(await result.text(),/Manesh Gowda[\s\S]*Student portfolio/)
})
test('only valid messages are stored',async()=>{
 const db=await openDatabase(null,'memory://')
 const send=data=>handle(new Request('http://localhost/contact',{method:'POST',body:JSON.stringify(data)}),db,page)
 const data={name:'Student',email:'student@example.org',message:"It's a test"}
 assert.equal((await send(data)).status,201)
 for(const invalid of [{},{...data,email:'invalid'},{...data,message:' '},{...data,message:'x'.repeat(2001)}])assert.equal((await send(invalid)).status,400)
 assert.deepEqual((await db.messages()).map(r=>r.message),[data.message])
 await db.close()
})
test('Resend notifies only the owner after saving, including when delivery fails',async()=>{
 let saved=0
 const db={saveMessage:async()=>{saved++}}
 const send=async (key,relay)=>handle(new Request('https://example.org/contact',{method:'POST',body:JSON.stringify({name:'Student',email:'visitor@example.org',message:'Hello',to:'other@example.org'})}),db,page,'owner@example.org',key,undefined,relay)
 let request
 const response=await send('test-only',async(url,options)=>{
  request={url,body:JSON.parse(options.body),saved}
  return Response.json({id:'mock'})
 })
 assert.equal((await response.json()).notification,'accepted')
 assert.equal(request.saved,1)
 assert.equal(request.url,'https://api.resend.com/emails')
 assert.deepEqual(request.body.to,['owner@example.org'])
 assert.equal(request.body.reply_to,'visitor@example.org')
 assert.equal((await (await send('test-only',async()=>new Response(null,{status:429}))).json()).notification,'unconfirmed')
 assert.equal((await (await send('',null)).json()).notification,'disabled')
 assert.equal(saved,3)
})
