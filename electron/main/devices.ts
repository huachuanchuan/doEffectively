import { safeStorage } from 'electron'
import { networkInterfaces } from 'node:os'
import { randomBytes, randomUUID } from 'node:crypto'
import Store from 'electron-store'
import { empty, endpoint, kinds, lan, merge, mode, record, webdav, type Dav, type Ledger } from './sync'

type Items = Pick<PlannerData, 'shortTasks' | 'longTasks' | 'shortPlans'>
type Config = Dav & { code: string }
type Storage<T> = {
  get<K extends keyof T>(key: K): T[K]
  set<K extends keyof T>(key: K, value: T[K]): void
  set(patch: Partial<T>): void
}
const blank: Config = { url: '', user: '', password: '', code: '' }
const port = 38421

export function devices(base: Store<PlannerData & { ledger?: Ledger }>, read: () => Items, changed: (items: Items) => void) {
  const store = base as unknown as Storage<PlannerData & { ledger?: Ledger }>
  const settings = new Store({ name: 'devices', defaults: { secret: '', id: randomUUID() } }) as unknown as Storage<{ secret: string, id: string }>
  const author = settings.get('id')
  let config = blank
  let server: ReturnType<typeof lan> | undefined
  let message = '未配对'
  let busy = false
  let pending: NodeJS.Timeout | undefined

  function local() {
    const items = read()
    return kinds.reduce((doc, kind) => record(doc, kind, items[kind], author), store.get('ledger') ?? empty())
  }

  function receive(remote: Ledger) {
    const current = local()
    const doc = merge(current, remote)
    const active = doc.rows.filter(r => r.value)
    const items = Object.fromEntries(kinds.map(k => [k, active.filter(r => r.kind === k).map(r => r.value)])) as Items
    const byId = new Map(current.rows.map(r => [r.kind + '/' + r.id, r]))
    if (doc.rows.some(r => r !== byId.get(r.kind + '/' + r.id))) {
      const old = new Map(read().shortTasks.map(t => [t.id, t.dueAt]))
      const keep = new Set(items.shortTasks.filter(t => !t.completed && old.get(t.id) === t.dueAt).map(t => t.id))
      store.set({ ...items, ledger: doc, notifiedTaskIds: store.get('notifiedTaskIds').filter(id => keep.has(id)) })
      changed(read())
    }
    message = '上次同步 ' + new Date().toLocaleTimeString('zh-CN')
    return doc
  }

  async function run() {
    if (!config.url || busy) return
    const target = config
    busy = true
    try {
      const doc = await webdav(target, local())
      if (target === config) receive(doc)
    } catch (err) {
      if (target === config) {
        const reason = err instanceof Error ? err.message : ''
        message = /^(WebDAV \d+|服务器不支持|多端同时|同步记录|同步格式|文件过大|超出同步)/.test(reason) ? reason : '无法同步，请检查网络、目录和证书'
      }
    } finally { busy = false }
  }

  function start() {
    server?.close()
    server?.closeAllConnections()
    server = undefined
    message = '未配对'
    if (config.url) { void run(); return }
    if (!config.code) return
    const instance = lan(config.code, doc => {
      if (server !== instance) throw Error()
      return receive(doc)
    })
    server = instance
    instance.on('error', () => { if (server === instance) message = '监听失败，请检查端口 38421' })
    instance.listen(port, '0.0.0.0')
    message = '等待手机连接'
  }

  function status(): SyncInfo {
    const addresses = Object.values(networkInterfaces()).flat().filter(ip => ip && ip.family === 'IPv4' &&
      !ip.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip.address)).map(ip => ip!.address)
    return { mode: mode(config), url: config.url, user: config.user, code: config.code, addresses,
      message: busy ? '正在同步…' : message }
  }

  async function command(action: string, data?: Dav) {
    if (action === 'run') await run()
    if (action === 'pair' || action === 'off' || action === 'dav') {
      if (busy) throw Error('请稍候')
      let next = blank
      if (action === 'pair') next = { ...blank, code: randomBytes(16).toString('hex') }
      if (action === 'dav') {
        if (!data?.user || !data.password || !data.url) throw Error('检查账户和目录')
        endpoint(data.url)
        next = { url: data.url, user: data.user, password: data.password, code: '' }
      }
      settings.set('secret', action === 'off' ? '' : safeStorage.encryptString(JSON.stringify(next)).toString('base64'))
      config = next
      start()
    }
    return status()
  }

  try {
    const secret = settings.get('secret')
    if (secret) config = JSON.parse(safeStorage.decryptString(Buffer.from(secret, 'base64')))
    store.set('ledger', local())
    start()
  } catch { message = '请重新配置同步' }
  const timer = setInterval(run, 60000)
  return { command, saved() {
    store.set('ledger', local())
    if (config.url) {
      clearTimeout(pending)
      pending = setTimeout(run, 1200)
    }
  }, stop() {
    clearTimeout(pending)
    clearInterval(timer)
    server?.close()
    server?.closeAllConnections()
  } }
}
