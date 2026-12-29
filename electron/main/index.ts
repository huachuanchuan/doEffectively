import {
  app,
  BrowserWindow,
  globalShortcut,
  ipcMain,
  Menu,
  nativeImage,
  Notification,
  screen,
  shell,
  Tray,
} from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import os from 'node:os'
import { existsSync, watchFile, unwatchFile } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { promisify } from 'node:util'
import { execFile } from 'node:child_process'
import Store from 'electron-store'
import { DEFAULT_PREFERENCES, sanitizePreferences } from '../../src/preferences'
import { DEFAULT_SIZE, fitWidget, topRight } from './geometry'
import { wallpaperColor } from './wallpaper'
import { devices } from './devices'
import type { Ledger } from './sync'
import * as liquidGlass from '@hicccc77/electron-liquid-glass'
import type { GlassPanel } from '@hicccc77/electron-liquid-glass'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

process.env.APP_ROOT = path.join(__dirname, '../..')

export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')
export const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, 'public')
  : RENDERER_DIST

if (os.release().startsWith('6.1')) app.disableHardwareAcceleration()

if (process.platform === 'win32') app.setAppUserModelId(app.getName())

if (!app.requestSingleInstanceLock()) {
  app.quit()
  process.exit(0)
}

type PlannerStoreShape = {
  get<K extends keyof PlannerData>(key: K): PlannerData[K]
  set<K extends keyof PlannerData>(key: K, value: PlannerData[K]): void
  readonly store: PlannerData
}

const WIDGET_RADIUS = 20
let normalSize = DEFAULT_SIZE
let mini = false
const MAX_SHORT_PLANS = 500
const MAX_SHORT_TASKS = 5000
const MAX_LONG_TASKS = 1000

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function cleanText(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function cleanIso(value: unknown, fallback = new Date().toISOString()) {
  if (typeof value !== 'string') return fallback
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? fallback : date.toISOString()
}

function cleanInputDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return ''
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? '' : value
}

function cleanPlanDate(value: unknown) {
  return typeof value === 'string' && /^\d{8}$/.test(value) ? value : ''
}

function sanitizeShortPlans(value: unknown): ShortPlan[] {
  if (!Array.isArray(value)) return []
  return value.slice(0, MAX_SHORT_PLANS).flatMap((item) => {
    if (!isRecord(item)) return []
    const id = cleanText(item.id, 128)
    const name = cleanText(item.name, 160)
    const planDate = cleanPlanDate(item.planDate)
    if (!id || !name || !planDate) return []
    return [{ id, name, planDate, createdAt: cleanIso(item.createdAt) }]
  })
}

function sanitizeShortTasks(value: unknown): ShortTask[] {
  if (!Array.isArray(value)) return []
  return value.slice(0, MAX_SHORT_TASKS).flatMap((item) => {
    if (!isRecord(item)) return []
    const id = cleanText(item.id, 128)
    const title = cleanText(item.title, 240)
    const planId = cleanText(item.planId, 128)
    const planDate = cleanPlanDate(item.planDate)
    const priority = Number(item.priority)
    if (!id || !title || !planId || !planDate || ![1, 2, 3, 4].includes(priority)) return []
    const longTaskId = item.longTaskId == null ? null : cleanText(item.longTaskId, 128) || null
    return [{
      id,
      title,
      pinned: item.pinned === true,
      planId,
      planDate,
      longTaskId,
      priority: priority as Priority,
      dueAt: cleanIso(item.dueAt),
      completed: item.completed === true,
      createdAt: cleanIso(item.createdAt),
    }]
  })
}

function sanitizeLongTasks(value: unknown): LongTask[] {
  if (!Array.isArray(value)) return []
  return value.slice(0, MAX_LONG_TASKS).flatMap((item) => {
    if (!isRecord(item)) return []
    const id = cleanText(item.id, 128)
    const name = cleanText(item.name, 240)
    const start = cleanInputDate(item.start)
    const end = cleanInputDate(item.end)
    if (!id || !name || !start || !end) return []
    const rawProgress = typeof item.progress === 'number' && Number.isFinite(item.progress) ? item.progress : 0
    const progressMode = item.progressMode === 'manual' || item.progressMode === 'time' ? item.progressMode : 'linked'
    return [{
      id,
      name,
      start,
      end: end < start ? start : end,
      progress: Math.max(0, Math.min(100, rawProgress)),
      progressMode,
      completed: item.completed === true,
      delayedAt: item.delayedAt == null ? null : cleanIso(item.delayedAt, ''),
    }]
  })
}

let sync: ReturnType<typeof devices>
const plannerStoreBase = new Store<PlannerData & { ledger?: Ledger }>({
  name: 'planner-data',
  defaults: {
    shortPlans: [],
    shortTasks: [],
    longTasks: [],
    notifiedTaskIds: [],
    preferences: DEFAULT_PREFERENCES,
  },
})
const plannerStore = plannerStoreBase as unknown as PlannerStoreShape

let win: BrowserWindow | null = null
let tray: Tray | null = null
let celebrateWin: BrowserWindow | null = null
let reminderTimer: NodeJS.Timeout | null = null
let glassPanel: GlassPanel | null = null
let glassPanelDpr = 0
let liveRefraction = sanitizePreferences(plannerStore.get('preferences')).liveRefraction
let isQuitting = false
let snapTimer: NodeJS.Timeout | null = null
let bottomTimer: NodeJS.Timeout | null = null
let programmaticMoveTimer: NodeJS.Timeout | null = null
let widgetGeometryTimer: NodeJS.Timeout | null = null
let widgetDisplayId: number | null = null
let isProgrammaticMove = false

const preload = path.join(__dirname, '../preload/index.mjs')
const indexHtml = path.join(RENDERER_DIST, 'index.html')

function roundedWindowShape(width: number, height: number, radius: number) {
  const safeRadius = Math.max(0, Math.min(radius, Math.floor(Math.min(width, height) / 2)))
  const rows: Electron.Rectangle[] = []
  let spanStart = 0
  let previousInset = -1

  for (let y = 0; y < height; y += 1) {
    const edgeY = y < safeRadius ? safeRadius - y - 0.5 : y >= height - safeRadius ? y - (height - safeRadius) + 0.5 : 0
    const inset = edgeY > 0
      ? Math.ceil(safeRadius - Math.sqrt(Math.max(0, safeRadius * safeRadius - edgeY * edgeY)))
      : 0

    if (previousInset !== -1 && inset !== previousInset) {
      rows.push({ x: previousInset, y: spanStart, width: width - previousInset * 2, height: y - spanStart })
      spanStart = y
    }
    previousInset = inset
  }

  rows.push({ x: previousInset, y: spanStart, width: width - previousInset * 2, height: height - spanStart })
  return rows.filter(row => row.width > 0 && row.height > 0)
}

function applyRoundedWindowShape(target: BrowserWindow) {
  if (process.platform !== 'win32' || target.isDestroyed()) return
  const { width, height } = target.getContentBounds()
  const radius = Math.round(WIDGET_RADIUS * target.webContents.getZoomFactor())
  target.setShape(roundedWindowShape(width, height, radius))
}

function physicalWidgetBounds(target: BrowserWindow) {
  return screen.dipToScreenRect(target, target.getBounds())
}

function destroyGlassPanel() {
  glassPanel?.destroy()
  glassPanel = null
  glassPanelDpr = 0
}

function ensureGlassPanel(target: BrowserWindow) {
  if (process.platform !== 'win32' || glassPanel || target.isDestroyed() || !target.isVisible()) return

  try {
    if (liveRefraction && liquidGlass.isSupported()) {
      const bounds = physicalWidgetBounds(target)
      const dpr = screen.getDisplayMatching(target.getBounds()).scaleFactor
      target.setContentProtection(true)
      glassPanel = liquidGlass.createPanel({
        ...bounds,
        dpr,
        cornerRadius: WIDGET_RADIUS * target.webContents.getZoomFactor() * dpr,
        blurSigma: 0.35 * dpr,
        displacementScale: 72 * dpr,
        aberrationIntensity: 0.35,
        saturation: 1,
        excludeFromCapture: true,
        anchorWindow: target,
      })
      glassPanelDpr = glassPanel ? dpr : 0
    }
  } catch {
    glassPanel = null
  }

  // Keep the native backdrop transparent. Windows acrylic fills the four cutouts.
  if (!glassPanel) target.setContentProtection(false)
}

function syncGlassPanelBounds(target = win) {
  if (!liveRefraction || !target || target.isDestroyed()) return
  if (!glassPanel) {
    ensureGlassPanel(target)
    return
  }

  const dpr = screen.getDisplayMatching(target.getBounds()).scaleFactor
  if (Math.abs(dpr - glassPanelDpr) > 0.01) {
    destroyGlassPanel()
    ensureGlassPanel(target)
    return
  }

  glassPanel.setBounds(physicalWidgetBounds(target))
  glassPanel.anchor(target)
}

function restoreWidgetGeometry(target = win) {
  if (!target || target.isDestroyed()) return

  const display = screen.getDisplayMatching(target.getBounds())
  const { workArea } = display
  if (widgetDisplayId !== display.id) scheduleWallpaper()
  widgetDisplayId = display.id
  const adaptToDisplay = sanitizePreferences(plannerStore.get('preferences')).adaptToDisplay
  const size = fitWidget(normalSize, workArea, adaptToDisplay, mini)
  target.setResizable(!mini)
  target.setMinimumSize(size.minWidth, size.minHeight)
  target.webContents.setZoomFactor(size.zoom)
  target.setContentSize(size.width, size.height, false)
  applyRoundedWindowShape(target)
  snapWidgetToCorner(target)
  destroyGlassPanel()
  if (target.isVisible()) {
    syncGlassPanelBounds(target)
    glassPanel?.show(0)
  }
}

function scheduleWidgetGeometryRestore() {
  if (widgetGeometryTimer) clearTimeout(widgetGeometryTimer)
  widgetGeometryTimer = setTimeout(() => {
    widgetGeometryTimer = null
    restoreWidgetGeometry()
  }, 180)
}

function snapWidgetToCorner(target: BrowserWindow) {
  const bounds = target.getBounds()
  const { workArea } = screen.getDisplayMatching(bounds)
  const { x, y } = topRight(workArea, bounds.width)
  if (bounds.x === x && bounds.y === y) return

  if (programmaticMoveTimer) clearTimeout(programmaticMoveTimer)
  isProgrammaticMove = true
  target.setPosition(x, y, false)
  programmaticMoveTimer = setTimeout(() => {
    isProgrammaticMove = false
    programmaticMoveTimer = null
  }, 160)
}

function scheduleSnap(target: BrowserWindow) {
  if (isProgrammaticMove) return
  if (snapTimer) clearTimeout(snapTimer)
  snapTimer = setTimeout(() => {
    snapTimer = null
    if (!target.isDestroyed()) {
      if (screen.getDisplayMatching(target.getBounds()).id !== widgetDisplayId) {
        restoreWidgetGeometry(target)
      } else {
        snapWidgetToCorner(target)
      }
    }
  }, 520)
}

function nativeWindowHandle(target: BrowserWindow) {
  const handle = target.getNativeWindowHandle()
  return process.arch === 'x64' ? handle.readBigUInt64LE(0).toString() : handle.readUInt32LE(0).toString()
}

function zOrderHelperPath() {
  const helperName = 'zorder-helper.exe'
  if (app.isPackaged) return path.join(process.resourcesPath, helperName)
  return path.join(process.env.APP_ROOT, 'build', helperName)
}

const wallpaperCache = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Themes', 'TranscodedWallpaper')
let wallpaperTimer: NodeJS.Timeout | undefined
let wallpaperRequest = 0

async function readWallpaper(target: BrowserWindow) {
  try {
    const { x, y, width, height } = physicalWidgetBounds(target)
    const args = ['--wallpaper', String(x + Math.floor(width / 2)), String(y + Math.floor(height / 2))]
    const { stdout } = await promisify(execFile)(zOrderHelperPath(), args, { windowsHide: true, timeout: 3500 })
    if (/^#[0-9a-f]{6}$/i.test(stdout)) return stdout
    const image = await nativeImage.createThumbnailFromPath(stdout, { width: 96, height: 96 })
    if (!image.isEmpty()) return wallpaperColor(image.toBitmap())
  } catch {
    // Remote sessions may not expose a monitor-specific wallpaper.
  }
  const cache = nativeImage.createFromBuffer(await readFile(wallpaperCache))
  return cache.isEmpty() ? null : wallpaperColor(cache.resize({ width: 64 }).toBitmap())
}

function scheduleWallpaper() {
  clearTimeout(wallpaperTimer)
  const request = ++wallpaperRequest
  if (process.platform !== 'win32' || !sanitizePreferences(plannerStore.get('preferences')).followWallpaper) return
  wallpaperTimer = setTimeout(async () => {
    const target = win
    if (!target || target.isDestroyed()) return
    const color = await readWallpaper(target).catch(() => null)
    if (request === wallpaperRequest && !target.isDestroyed()) target.webContents.send('planner:wallpaper', color)
  }, 350)
}

function watchWallpaper(enabled: boolean) {
  unwatchFile(wallpaperCache, scheduleWallpaper)
  if (enabled && process.platform === 'win32') {
    watchFile(wallpaperCache, { interval: 4000, persistent: false }, scheduleWallpaper)
  }
  scheduleWallpaper()
}

function sendWidgetBehindOtherApps(target = win) {
  if (!target || target.isDestroyed()) return

  target.setAlwaysOnTop(false)
  target.setSkipTaskbar(true)

  if (process.platform !== 'win32') {
    return
  }

  if (!target.isVisible()) return

  const helper = zOrderHelperPath()
  if (!existsSync(helper)) return

  const hwnd = nativeWindowHandle(target)
  execFile(helper, [hwnd], { windowsHide: true, timeout: 1000 }, () => {
    if (glassPanel && target === win) glassPanel.anchor(target)
  })
}

function scheduleWidgetBehindOtherApps(delay = 80) {
  if (bottomTimer) clearTimeout(bottomTimer)
  bottomTimer = setTimeout(() => {
    bottomTimer = null
    sendWidgetBehindOtherApps()
  }, delay)
}

function showWidget(focus = false) {
  if (!win || win.isDestroyed()) return
  win.setSkipTaskbar(true)
  win.setFocusable(true)
  win.setIgnoreMouseEvents(false)
  snapWidgetToCorner(win)
  win.showInactive()
  syncGlassPanelBounds(win)
  glassPanel?.show(focus ? 120 : 60)
  win.setSkipTaskbar(true)
  scheduleWidgetBehindOtherApps(focus ? 260 : 40)
}

function bringWidgetToFrontTemporarily() {
  if (!win || win.isDestroyed()) return
  showWidget(false)
  scheduleWidgetBehindOtherApps(120)
}

function updateTrayMenu() {
  if (!tray) return

  const visible = Boolean(win && !win.isDestroyed() && win.isVisible())
  const menu = Menu.buildFromTemplate([
    {
      label: visible ? '隐藏窗口' : '显示窗口',
      click: () => {
        if (!win || win.isDestroyed()) return
        if (win.isVisible()) {
          win.hide()
        } else {
          showWidget(true)
        }
        updateTrayMenu()
      },
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        isQuitting = true
        app.quit()
      },
    },
  ])

  tray.setToolTip('映程')
  tray.setContextMenu(menu)
}

function createTray() {
  if (tray) return

  const iconPath = path.join(process.env.VITE_PUBLIC, 'favicon.ico')
  const image = nativeImage.createFromPath(iconPath)
  tray = new Tray(image.isEmpty() ? iconPath : image)
  tray.on('click', () => {
    if (!win || win.isDestroyed()) return
    if (win.isVisible()) {
      win.hide()
    } else {
      showWidget(true)
    }
    updateTrayMenu()
  })
  tray.on('double-click', () => {
    if (!win || win.isDestroyed()) return
    showWidget(true)
    updateTrayMenu()
  })
  updateTrayMenu()
}

function showCelebrateOverlay() {
  if (celebrateWin && !celebrateWin.isDestroyed()) return

  const { bounds } = screen.getDisplayNearestPoint(screen.getCursorScreenPoint())
  celebrateWin = new BrowserWindow({
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    focusable: false,
    alwaysOnTop: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  celebrateWin.setIgnoreMouseEvents(true, { forward: true })

  if (VITE_DEV_SERVER_URL) {
    celebrateWin.loadURL(`${VITE_DEV_SERVER_URL}#celebrate`)
  } else {
    celebrateWin.loadFile(indexHtml, { hash: 'celebrate' })
  }

  setTimeout(() => {
    if (celebrateWin && !celebrateWin.isDestroyed()) {
      celebrateWin.close()
    }
    celebrateWin = null
  }, 2200)
}

function checkAndNotifyDueTasks() {
  if (!Notification.isSupported()) return

  const now = Date.now()
  const remindAheadMs = 5 * 60 * 1000
  const shortTasks = plannerStore.get('shortTasks')
  const notified = new Set(plannerStore.get('notifiedTaskIds'))

  for (const task of shortTasks) {
    if (task.completed) continue

    const dueTs = new Date(task.dueAt).getTime()
    if (Number.isNaN(dueTs)) continue

    const diff = dueTs - now
    if (diff >= 0 && diff <= remindAheadMs && !notified.has(task.id)) {
      new Notification({
        title: '任务提醒',
        body: `${task.title} 将在 5 分钟内到期`,
        silent: false,
      }).show()
      notified.add(task.id)
    }
  }

  plannerStore.set('notifiedTaskIds', [...notified])
}

function startReminderLoop() {
  if (reminderTimer) clearInterval(reminderTimer)
  checkAndNotifyDueTasks()
  reminderTimer = setInterval(checkAndNotifyDueTasks, 60 * 1000)
}

function setupAutoLaunch() {
  if (process.platform !== 'win32') return
  if (!app.isPackaged) return

  app.setLoginItemSettings({
    openAtLogin: true,
    openAsHidden: true,
    path: process.execPath,
    args: ['--hidden'],
  })
}

function readItems() {
  return {
    shortPlans: sanitizeShortPlans(plannerStore.get('shortPlans')),
    shortTasks: sanitizeShortTasks(plannerStore.get('shortTasks')),
    longTasks: sanitizeLongTasks(plannerStore.get('longTasks')),
  }
}

function registerIpc() {
  sync = devices(plannerStoreBase, readItems, items => win?.webContents.send('planner:changed', items))
  ipcMain.handle('planner:sync', (event, action, data) => {
    if (event.sender !== win?.webContents) throw Error('无效窗口')
    return sync.command(action, data)
  })
  ipcMain.handle('planner:get-data', () => ({
    ...readItems(),
    notifiedTaskIds: Array.isArray(plannerStore.get('notifiedTaskIds'))
      ? plannerStore.get('notifiedTaskIds').filter(id => typeof id === 'string').slice(0, MAX_SHORT_TASKS)
      : [],
    preferences: sanitizePreferences(plannerStore.get('preferences')),
  }))

  ipcMain.handle('planner:save-short-plans', (_event, plans: unknown) => {
    const sanitized = sanitizeShortPlans(plans)
    plannerStore.set('shortPlans', sanitized)
    sync.saved()
    return sanitized
  })

  ipcMain.handle('planner:save-short-tasks', (_event, tasks: unknown) => {
    const sanitized = sanitizeShortTasks(tasks)
    const previousDue = new Map(plannerStore.get('shortTasks').map(task => [task.id, task.dueAt]))
    plannerStore.set('shortTasks', sanitized)
    sync.saved()
    const alive = new Set(sanitized.filter(task => !task.completed && previousDue.get(task.id) === task.dueAt).map(task => task.id))
    const notified = plannerStore.get('notifiedTaskIds').filter(id => alive.has(id))
    plannerStore.set('notifiedTaskIds', notified)
    return sanitized
  })

  ipcMain.handle('planner:save-long-tasks', (_event, tasks: unknown) => {
    const sanitized = sanitizeLongTasks(tasks)
    plannerStore.set('longTasks', sanitized)
    sync.saved()
    return sanitized
  })

  ipcMain.handle('planner:save-preferences', (_event, preferences: unknown) => {
    const sanitized = sanitizePreferences(preferences)
    const previous = sanitizePreferences(plannerStore.get('preferences'))
    plannerStore.set('preferences', sanitized)
    if (previous.liveRefraction !== sanitized.liveRefraction && win && !win.isDestroyed()) {
      liveRefraction = sanitized.liveRefraction
      destroyGlassPanel()
      ensureGlassPanel(win)
      glassPanel?.show(0)
    }
    if (previous.adaptToDisplay !== sanitized.adaptToDisplay) restoreWidgetGeometry()
    if (previous.followWallpaper !== sanitized.followWallpaper) watchWallpaper(sanitized.followWallpaper)
    return sanitized
  })

  ipcMain.on('planner:request-wallpaper', event => {
    if (event.sender === win?.webContents) scheduleWallpaper()
  })

  ipcMain.on('planner:set-mini', (event, value: unknown) => {
    if (!win || event.sender !== win.webContents || typeof value !== 'boolean' || mini === value) return
    mini = value
    restoreWidgetGeometry(win)
  })

  ipcMain.on('planner:focus-finished', (event, rest: unknown) => {
    if (event.sender !== win?.webContents || !Notification.isSupported()) return
    new Notification({
      title: rest === true ? '休息结束' : '本轮专注完成',
      body: rest === true ? '准备好后，开始下一轮专注。' : '休息 5 分钟，放松一下。',
    }).show()
  })

  ipcMain.on('planner:celebrate', () => {
    showCelebrateOverlay()
  })

}

async function createWindow() {
  const startHidden = process.argv.includes('--hidden') && !process.argv.includes('--show')

  win = new BrowserWindow({
    title: '映程',
    ...DEFAULT_SIZE,
    useContentSize: true,
    show: false,
    frame: false,
    transparent: true,
    skipTaskbar: true,
    resizable: true,
    maximizable: false,
    fullscreenable: false,
    focusable: true,
    alwaysOnTop: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    backgroundMaterial: 'none',
    icon: path.join(process.env.VITE_PUBLIC, 'favicon.ico'),
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  })
  win.setSkipTaskbar(true)
  applyRoundedWindowShape(win)
  win.webContents.setZoomFactor(1)
  void win.webContents.setVisualZoomLevelLimits(1, 1)

  snapWidgetToCorner(win)

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(indexHtml)
  }

  win.once('ready-to-show', () => {
    if (!startHidden) {
      showWidget(true)
      bringWidgetToFrontTemporarily()
    } else {
      updateTrayMenu()
    }
  })

  setTimeout(() => {
    if (win && !win.isDestroyed() && !startHidden) {
      showWidget(true)
      bringWidgetToFrontTemporarily()
    }
  }, 1200)

  win.webContents.on('did-finish-load', () => {
    mini = false
    restoreWidgetGeometry(win)
    if (!startHidden) {
      showWidget(true)
    }
    updateTrayMenu()
  })

  win.on('show', () => {
    if (win) {
      win.setAlwaysOnTop(false)
      win.setSkipTaskbar(true)
      snapWidgetToCorner(win)
      ensureGlassPanel(win)
      syncGlassPanelBounds(win)
      glassPanel?.show(80)
      scheduleWidgetBehindOtherApps(40)
      updateTrayMenu()
    }
  })

  win.on('hide', () => {
    glassPanel?.hide(80)
    updateTrayMenu()
  })
  win.on('focus', () => scheduleWidgetBehindOtherApps(80))
  win.on('blur', () => scheduleWidgetBehindOtherApps(40))

  win.on('resized', () => {
    if (!win || mini) return
    const [width, height] = win.getContentSize()
    const zoom = win.webContents.getZoomFactor()
    normalSize = { width: Math.round(width / zoom), height: Math.round(height / zoom) }
    restoreWidgetGeometry(win)
  })

  win.on('resize', () => {
    if (win) {
      applyRoundedWindowShape(win)
      syncGlassPanelBounds(win)
      scheduleWidgetBehindOtherApps(120)
    }
  })

  win.on('move', () => {
    if (win && !win.isDestroyed() && !isProgrammaticMove) scheduleSnap(win)
    syncGlassPanelBounds(win)
    scheduleWidgetBehindOtherApps(180)
    updateTrayMenu()
  })

  win.on('close', (event) => {
    if (isQuitting) return
    event.preventDefault()
    win?.hide()
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const target = new URL(url)
      if (target.protocol === 'https:') void shell.openExternal(target.toString())
    } catch {
      // Ignore malformed or untrusted external URLs.
    }
    return { action: 'deny' }
  })

  win.webContents.on('will-navigate', (event) => {
    event.preventDefault()
  })

}

app.whenReady().then(() => {
  setupAutoLaunch()
  registerIpc()
  createTray()
  createWindow()
  startReminderLoop()
  watchWallpaper(sanitizePreferences(plannerStore.get('preferences')).followWallpaper)
  if (process.platform === 'win32') win?.hookWindowMessage(0x001a, scheduleWallpaper) // WM_SETTINGCHANGE
  screen.on('display-metrics-changed', () => scheduleWidgetGeometryRestore())
  screen.on('display-added', () => scheduleWidgetGeometryRestore())
  screen.on('display-removed', () => scheduleWidgetGeometryRestore())

  globalShortcut.register('CommandOrControl+Shift+T', () => {
    if (!win || win.isDestroyed()) return
    if (win.isVisible()) {
      win.hide()
      updateTrayMenu()
    } else {
      showWidget(true)
    }
  })
})

app.on('before-quit', () => {
  isQuitting = true
})

app.on('window-all-closed', () => {
  if (process.platform === 'darwin') return
  if (isQuitting) app.quit()
})

app.on('will-quit', () => {
  sync?.stop()
  if (reminderTimer) clearInterval(reminderTimer)
  unwatchFile(wallpaperCache, scheduleWallpaper)
  clearTimeout(wallpaperTimer)
  if (snapTimer) clearTimeout(snapTimer)
  if (bottomTimer) clearTimeout(bottomTimer)
  if (programmaticMoveTimer) clearTimeout(programmaticMoveTimer)
  if (widgetGeometryTimer) clearTimeout(widgetGeometryTimer)
  globalShortcut.unregisterAll()
  destroyGlassPanel()
  liquidGlass.shutdown()
  tray?.destroy()
  tray = null
})

app.on('second-instance', () => {
  if (win && !win.isDestroyed()) {
    if (win.isMinimized()) win.restore()
    showWidget(true)
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length) {
    showWidget(true)
  } else {
    createWindow()
  }
})
