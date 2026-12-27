import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {handle} from './api.mjs'
import {readFileSync} from 'node:fs'
const page=readFileSync(new URL('./index.html',import.meta.url),'utf8')
test('portfolio loads with project and profile',async()=>{
 const result=await handle(new Request('http://localhost/'),null,page)
 assert.equal(result.status,200)
 assert.match(await result.text(),/Manesh Gowda[\s\S]*Student portfolio/)
})
test('only valid messages are stored',async()=>{
 const sql=new DatabaseSync(':memory:')
 const db={exec:q=>sql.exec(q),prepare:q=>({bind:(...v)=>({run:()=>sql.prepare(q).run(...v)})})}
 const send=data=>handle(new Request('http://localhost/contact',{method:'POST',body:JSON.stringify(data)}),db,page)
 const data={name:'Student',email:'student@example.org',message:"It's a test"}
 assert.equal((await send(data)).status,201)
 for(const invalid of [{},{...data,email:'invalid'},{...data,message:' '},{...data,message:'x'.repeat(2001)}])assert.equal((await send(invalid)).status,400)
 assert.deepEqual(sql.prepare('SELECT message FROM messages').all().map(r=>r.message),[data.message])
 sql.close()
})
