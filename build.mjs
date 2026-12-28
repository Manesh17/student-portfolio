import fs from 'node:fs'
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js',fs.readFileSync('api.mjs','utf8')+'\nconst page='+JSON.stringify(fs.readFileSync('index.html','utf8'))+';export default {fetch(req,env){return handle(req,env.DB,page,env.PORTFOLIO_INBOX,env.RESEND_API_KEY,env.RESEND_FROM)}}')
