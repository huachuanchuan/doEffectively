import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { isDeepStrictEqual } from 'node:util'

const limits = { shortPlans: 500, shortTasks: 5000, longTasks: 1000 }
type Kind = keyof typeof limits
type Value = ShortTask | ShortPlan | LongTask
type Row = { kind: Kind, id: string, stamp: number, author: string, value: Value | null }
export type Ledger = { version: 1, rows: Row[] }
export const kinds = Object.keys(limits) as Kind[]
export const empty = (): Ledger => ({ version: 1, rows: [] })

function valid(row: Row) {
  const text = (s: unknown, n = 128) => typeof s === 'string' && !!s.trim() && s.length <= n
  if (!row || !kinds.includes(row.kind) || !text(row.id) || !text(row.author) ||
    !Number.isSafeInteger(row.stamp) || row.stamp < 0 || row.stamp > Date.now() + 86400000) return false
  const v = row.value
  if (v === null) return true
  if (!v || v.id !== row.id) return false
  if (row.kind === 'longTasks') return 'start' in v && text(v.name, 240) &&
    [v.start, v.end].every(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d))) && v.start <= v.end
  if (!('planDate' in v) || !/^\d{8}$/.test(v.planDate) || !Number.isFinite(Date.parse(v.createdAt))) return false
  return row.kind === 'shortPlans' ? 'name' in v && text(v.name, 160) :
    'title' in v && text(v.title, 240) && text(v.planId) && [1, 2, 3, 4].includes(v.priority) && Number.isFinite(Date.parse(v.dueAt))
}

export function merge(a: Ledger, b: Ledger): Ledger {
  const rows = new Map<string, Row>()
  for (const doc of [a, b]) {
    if (doc?.version !== 1 || !Array.isArray(doc.rows)) throw Error('同步格式不支持')
    for (const row of doc.rows) {
      if (!valid(row)) throw Error('同步记录无效')
      const key = row.kind + '/' + row.id
      const prev = rows.get(key)
      if (!prev || row.stamp > prev.stamp || (row.stamp === prev.stamp && row.author > prev.author)) rows.set(key, row)
    }
  }
  const values = [...rows.keys()].sort().map(k => rows.get(k)!)
  if (kinds.some(kind => values.filter(r => r.kind === kind && r.value).length > limits[kind])) throw Error('超出同步容量')
  return { version: 1, rows: values }
}

function comparable(v: Value | null) {
  if (!v) return null
  if ('start' in v) return { ...v, delayedAt: v.delayedAt ?? null, completed: !!v.completed }
  const createdAt = Date.parse(v.createdAt)
  if ('title' in v) return { ...v, pinned: !!v.pinned, longTaskId: v.longTaskId ?? null, createdAt, dueAt: Date.parse(v.dueAt) }
  return { ...v, createdAt }
}

export function record(doc: Ledger, kind: Kind, values: Value[], author: string, now = Date.now()): Ledger {
  const stamp = doc.rows.reduce((n, r) => Math.max(n, r.stamp + 1), now)
  const incoming = new Map(values.map(v => [v.id, v]))
  const rows = doc.rows.map(r => {
    if (r.kind !== kind) return r
    const value = incoming.get(r.id) ?? null
    incoming.delete(r.id)
    return isDeepStrictEqual(comparable(r.value), comparable(value)) ? r : { kind, id: r.id, author, stamp, value }
  })
  for (const value of incoming.values()) rows.push({ kind, id: value.id, author, stamp, value })
  return { version: 1, rows }
}

const cap = 12 * 1024 * 1024

export function lan(code: string, accept: (doc: Ledger) => Ledger) {
  const key = Buffer.from(code, 'hex')
  return createServer({ requestTimeout: 15000 }, async (req, res) => {
    const address = req.socket.remoteAddress ?? ''
    if (req.method !== 'POST' || req.url !== '/sync' ||
        !/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address)) {
      res.writeHead(403).end()
      return
    }
    try {
      const chunks: Buffer[] = []
      let size = 0
      for await (const part of req) {
        size += part.length
        if (size > cap) throw Error('size')
        chunks.push(part)
      }
      const data = Buffer.concat(chunks)
      const iv = data.subarray(0, 12)
      const dec = createDecipheriv('aes-128-gcm', key, iv)
      dec.setAAD(Buffer.from('request'))
      dec.setAuthTag(data.subarray(-16))
      const doc = JSON.parse(Buffer.concat([dec.update(data.subarray(12, -16)), dec.final()]).toString())
      const reply = accept(merge(empty(), doc))
      const nonce = randomBytes(12)
      const enc = createCipheriv('aes-128-gcm', key, nonce)
      enc.setAAD(iv)
      res.end(Buffer.concat([nonce, enc.update(JSON.stringify(reply)), enc.final(), enc.getAuthTag()]))
    } catch {
      res.writeHead(403).end()
    }
  })
}

export type Dav = { url: string, user: string, password: string }

export function endpoint(url: string) {
  const target = new URL(url)
  if ((target.protocol !== 'https:' && !(target.protocol === 'http:' && target.hostname === '127.0.0.1')) ||
      target.username || target.password || target.search || target.hash) throw Error('请使用 HTTPS 目录地址')
  target.pathname = target.pathname.replace(/\/*$/, '/') + 'yingcheng-v1.json'
  return target
}

export async function webdav(config: Dav, local: Ledger) {
  const url = endpoint(config.url)
  const Authorization = 'Basic ' + Buffer.from(config.user + ':' + config.password).toString('base64')
  for (let attempt = 0; attempt < 3; attempt++) {
    const get = await fetch(url, { headers: { Authorization }, redirect: 'error', signal: AbortSignal.timeout(15000) })
    const initial = get.status === 404
    if (!initial && get.status !== 200) throw Error('WebDAV ' + get.status)
    const parts: Uint8Array[] = []
    let length = 0
    if (!initial && get.body) {
      const reader = get.body.getReader()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        length += value.length
        if (length > cap) { await reader.cancel(); throw Error('文件过大') }
        parts.push(value)
      }
    } else await get.body?.cancel()
    const remote = initial ? empty() : JSON.parse(Buffer.concat(parts).toString())
    const merged = merge(local, remote)
    if (!initial && isDeepStrictEqual(merged, remote)) return merged
    const etag = get.headers.get('etag')
    if (!initial && (!etag || etag.startsWith('W/'))) throw Error('服务器不支持强 ETag，已停止覆盖')
    const body = JSON.stringify(merged)
    if (Buffer.byteLength(body) > cap) throw Error('文件过大')
    const put = await fetch(url, { method: 'PUT', body, redirect: 'error', signal: AbortSignal.timeout(15000),
      headers: { Authorization, 'Content-Type': 'application/json', [initial ? 'If-None-Match' : 'If-Match']: initial ? '*' : etag! } })
    await put.body?.cancel()
    if (put.ok) return merged
    if (put.status !== 412) throw Error('WebDAV ' + put.status)
  }
  throw Error('多端同时写入，稍后重试')
}

export function mode(config: Partial<Dav>) {
  return config.url ? 'dav' : 'lan'
}
