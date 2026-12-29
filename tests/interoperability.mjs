import { spawn } from 'node:child_process'
import http from 'node:http'
import { randomBytes } from 'node:crypto'
import { build } from 'esbuild'
import assert from 'node:assert/strict'

const script = (await build({entryPoints:['electron/main/sync.ts'],bundle:true,write:false,platform:'node',format:'esm'})).outputFiles[0].text
const {lan, merge} = await import('data:text/javascript;base64,' + Buffer.from(script).toString('base64'))
const code = randomBytes(16).toString('hex')
const pack = (id,name) => ({version:1,rows:[{kind:'longTasks',id,stamp:1,author:'pc',value:{id,name,start:'2026-03-01',end:'2026-06-01'}}]})
let saved
const pc = lan(code, doc => merge(doc, pack('b','电脑同步')))
const dav = http.createServer(async (req,res) => {
  if(req.headers.authorization !== 'Basic dTpw')return res.writeHead(401).end()
  if(req.method==='GET')return res.writeHead(200,{ETag:'"1"'}).end(JSON.stringify(pack('c','云端目标')))
  if(req.headers['if-match']!=='"1"')return res.writeHead(412).end()
  let data=''
  req.setEncoding('utf8')
  for await(const chunk of req)data+=chunk
  saved=JSON.parse(data)
  res.writeHead(204).end()
})
await new Promise(ok=>pc.listen(38421,'127.0.0.1',ok))
await new Promise(ok=>dav.listen(0,'127.0.0.1',ok))
try {
  const jvm = spawn('java',['-cp',process.env.TEST_CP,'dev.yingcheng.MobileTestKt',code,'http://127.0.0.1:'+dav.address().port+'/nas'],{stdio:'inherit'})
  assert.equal(await new Promise(ok=>jvm.on('exit',ok)),0)
  assert.equal(saved.rows.length,3)
  assert.equal(saved.rows.find(r=>r.kind==='shortTasks').value.title,'拍照')
} finally {pc.close();dav.close()}
