import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { build } from 'esbuild'
import http from 'node:http'
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

const file = 'electron/main/sync.ts'
const script = existsSync(file) && (await build({ entryPoints: [file], bundle: true, write: false, platform: 'node', format: 'esm' })).outputFiles[0].text
const sync = script ? await import('data:text/javascript;base64,' + Buffer.from(script).toString('base64')) : {}
const item = (id, stamp, name, author = 'phone') => ({ kind: 'longTasks', id, stamp, author,
  value: name ? { id, name, start: '2026-05-01', end: '2026-06-01' } : null })
const pack = (...rows) => ({ version: 1, rows })

test('offline changes converge, equal stamps resolve deterministically, deletes survive stale peers', () => {
  const a = pack(item('a', 2, 'old'), item('b', 1, 'y'), item('c', 5, 'mobile'))
  const b = pack(item('a', 3, null), item('d', 4, 'new'), item('c', 5, 'desktop', 'pc'))
  const expected = pack(b.rows[0], a.rows[1], a.rows[2], b.rows[1])
  assert.deepEqual(sync.merge?.(a, b), expected)
  assert.deepEqual(sync.merge(b, a), expected)
  assert.deepEqual(sync.merge(expected, a), expected)
  assert.throws(() => sync.merge(a, { version: 0, rows: [] }))
  assert.throws(() => sync.merge(a, pack({ ...item('a', 5, 'x'), value: {} })))
})

test('desktop records only changes, imported entries keep their version and explicit undo revives a task', () => {
  const start = pack(item('p', 1, '计划'), item('q', 9, '修订'))
  const next = sync.record?.(start, 'longTasks', [start.rows[1].value], 'pc', 5)
  assert.deepEqual(next, pack(item('p', 10, null, 'pc'), start.rows[1]))
  assert.deepEqual(sync.record(next, 'longTasks', start.rows.map(r => r.value), 'pc', 6).rows[0], item('p', 11, '计划', 'pc'))
})

test('LAN accepts paired encrypted packets only and binds replies to the request', async t => {
  assert.equal(typeof sync.lan, 'function')
  const key = randomBytes(16)
  let received
  const server = sync.lan(key.toString('hex'), incoming => {
    received = incoming
    return sync.merge(incoming, pack(item('b', 7, '电脑')))
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port + '/sync'
  const post = body => fetch(url, { method: 'POST', body })
  assert.equal((await post('not paired')).status, 403)
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-128-gcm', key, iv)
  cipher.setAAD(Buffer.from('request'))
  const doc = pack(item('a', 1, '手机'))
  const body = Buffer.concat([iv, cipher.update(JSON.stringify(doc)), cipher.final(), cipher.getAuthTag()])
  const bad = Buffer.from(body)
  bad[20] ^= 1
  assert.equal((await post(bad)).status, 403)
  assert.equal(received, undefined)
  const res = await post(body)
  assert.equal(res.status, 200)
  const data = Buffer.from(await res.arrayBuffer())
  assert.deepEqual(received, doc)
  const decipher = createDecipheriv('aes-128-gcm', key, data.subarray(0, 12))
  decipher.setAAD(iv)
  decipher.setAuthTag(data.subarray(-16))
  const out = Buffer.concat([decipher.update(data.subarray(12, -16)), decipher.final()])
  assert.equal(JSON.parse(out).rows[1].value.name, '电脑')
})

test('WebDAV protects initial creation, merges concurrent writes and refuses unsafe or corrupt endpoints', async t => {
  assert.equal(typeof sync.webdav, 'function')
  let writes = 0
  let saved
  let status = 404
  const server = http.createServer(async (req, res) => {
    assert.equal(req.url, '/nas/yingcheng-v1.json')
    assert.equal(req.headers.authorization, 'Basic dTpw')
    if (req.method === 'GET') {
      res.writeHead(status, status === 200 ? { ETag: '"v2"' } : {})
      return res.end(JSON.stringify(saved))
    }
    writes++
    if (writes === 1) {
      assert.equal(req.headers['if-none-match'], '*')
      status = 200
      saved = pack(item('q', 7, '并发写入'))
      return res.writeHead(412).end()
    }
    assert.equal(req.headers['if-match'], '"v2"')
    let body = ''
    req.setEncoding('utf8')
    for await (const chunk of req) body += chunk
    saved = JSON.parse(body)
    res.writeHead(204).end()
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port + '/nas'
  const local = pack(item('a', 3, '本地'))
  const call = () => sync.webdav({ url, user: 'u', password: 'p' }, local)
  await assert.rejects(sync.webdav({ url: 'http://nas.example/', user: 'u', password: 'p' }, local), /HTTPS/)
  assert.equal((await call()).rows.length, 2)
  assert.deepEqual(saved, await call())
  saved = { version: 7 }
  await assert.rejects(call())
  status = 401
  await assert.rejects(call(), /401/)
  assert.equal(writes, 2)
})

test('desktop settings default to LAN and expose pairing, WebDAV and manual sync without exporting secrets', () => {
  assert.equal(sync.mode?.({}), 'lan')
  assert.equal(sync.mode({ url: 'https://example.org' }), 'dav')
  const read = path => readFileSync(path, 'utf8')
  assert.match(read('electron/main/index.ts'), /planner:sync/)
  assert.match(read('electron/preload/index.ts'), /planner:changed/)
  assert.match(read('src/Editors.tsx'), /设备同步/)
  assert.match(read('electron/main/devices.ts'), /safeStorage\.encryptString/)
})

test('desktop normalizes optional defaults without manufacturing edits on each sync', () => {
  const v = { id: 'x', name: '阅读', start: '2026-03-01', end: '2026-05-03', progressMode:'time', progress:0, completed:false }
  const before = pack({kind:'longTasks', id:'x', stamp:5, author:'phone', value:v})
  assert.equal(sync.record(before, 'longTasks', [{...v, delayedAt:null}], 'pc', 100).rows[0].stamp, 5)
})
