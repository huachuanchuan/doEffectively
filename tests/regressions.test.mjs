import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { build } from 'vite'

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8')
const tests = []
const test = (name, run) => tests.push({ name, run })

// Compile the same TypeScript used by Electron and React without touching the production build.
async function loadModule(entry) {
  const result = await build({
    configFile: false, logLevel: 'silent', publicDir: false,
    build: { write: false, minify: false, lib: { entry, formats: ['es'], fileName: 'test' } },
  })
  const code = result[0].output[0].code
  return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))
}
const { fitWidget, DEFAULT_SIZE, topRight } = await loadModule('electron/main/geometry.ts')
const { wallpaperColor } = await loadModule('electron/main/wallpaper.ts')
const { sanitizePreferences } = await loadModule('src/preferences.ts')
const { matchesPeriod, compareTasks, timeProgress, reconcileShortPlanData, toDueIso } = await loadModule('src/planner.ts')

test('compact and mini modes fit without replacing the previous user size', () => {
  const desktop = { width: 1920, height: 1040 }
  const custom = { width: 503, height: 690 }
  const size = (normal, mini, area = desktop) => {
    const { width, height } = fitWidget(normal, area, true, mini)
    return [width, height]
  }
  assert.deepEqual(size(DEFAULT_SIZE, false), [360, 440])
  assert.deepEqual(size(custom, true), [320, 72])
  assert.deepEqual(size(custom, false, { width: 420, height: 422 }), [420, 422])
  assert.deepEqual(size(custom, false), [503, 690])
})

test('tiny remote displays preserve usable layout width and fit the work area', () => {
  const area = { width: 300, height: 312 }
  const { width, height, zoom } = fitWidget(DEFAULT_SIZE, area, true, false)
  assert.ok(width <= area.width && height <= area.height)
  assert.ok(width / zoom >= 320 && height / zoom >= 340)
  assert.equal(fitWidget(DEFAULT_SIZE, area, false, false).zoom, 1)
})

test('normal, resized and mini windows align flush with each work area', () => {
  for (const area of [{ x: -1920, y: 40, width: 1920, height: 1040 }, { x: 1600, y: -60, width: 1420, height: 900 }]) {
    for (const width of [320, 360, 705]) {
      const pos = topRight(area, width)
      assert.equal(pos.x + width, area.x + area.width)
      assert.equal(pos.y, area.y)
    }
  }
})

test('wallpaper palette reads Windows BGRA and ignores transparent pixels', () => {
  assert.equal(wallpaperColor(new Uint8Array([255, 0, 0, 255, 0, 0, 255, 0])), '#0000ff')
  assert.equal(wallpaperColor(new Uint8Array([0, 0, 255, 255, 0, 0, 255, 255, 255, 0, 0, 255])), '#ff0000')
  assert.equal(wallpaperColor(new Uint8Array([200, 200, 200, 255])), '#c8c8c8')
  assert.equal(wallpaperColor(new Uint8Array()), null)
})

test('following wallpaper preserves manual colors and can be disabled', () => {
  const legacy = { accentColor: '#2e93ff', textColor: '#70099f', glassTint: '#f4bdff' }
  const automatic = sanitizePreferences(legacy)
  assert.equal(automatic.followWallpaper, true)
  const manual = sanitizePreferences({ ...automatic, followWallpaper: false })
  assert.equal(manual.followWallpaper, false)
  for (const [key, value] of Object.entries(legacy)) assert.equal(manual[key], value)
})

test('display events reapply geometry and refresh native glass', async () => {
  const main = await read('electron/main/index.ts')
  for (const event of ['display-metrics-changed', 'display-added', 'display-removed']) {
    assert.ok(main.includes("screen.on('" + event + "', () => scheduleWidgetGeometryRestore())"))
  }
  assert.match(main, /fitWidget\(normalSize, workArea[\s\S]*setZoomFactor\(size.zoom\)[\s\S]*destroyGlassPanel\(\)/)
})

test('legacy preferences keep custom values and default to fitting the display', () => {
  const prefs = sanitizePreferences({ fontSize: 17, accentColor: '#aabbcc', motto: '旧版座右铭' })
  assert.equal(prefs.adaptToDisplay, true)
  assert.equal(prefs.fontSize, 17)
  assert.equal(prefs.motto, '旧版座右铭')
  assert.equal(prefs.accentColor, '#aabbcc')
  assert.equal(prefs.theme, 'light')
  assert.deepEqual(sanitizePreferences({ ...prefs, theme: 'dark', opacity: 78, adaptToDisplay: false }),
    { ...prefs, theme: 'dark', opacity: 78, adaptToDisplay: false })
  assert.equal(sanitizePreferences({ opacity: 0 }).opacity, 45)
})

test('date filters include overdue work and use calendar boundaries over New Year', () => {
  const now = new Date(2026, 11, 31, 12)
  const match = (date, period) => matchesPeriod(toDueIso(date, '00:00'), period, now)
  assert.ok(match('20261220', '今天'))
  assert.ok(match('20261231', '今天'))
  assert.ok(!match('20270101', '今天'))
  assert.ok(match('20270101', '明天'))
  assert.ok(!match('20270102', '明天'))
  assert.ok(match('20270107', '未来七天'))
  assert.ok(!match('20270108', '未来七天'))
  assert.ok(match('20270712', '全部'))
})

test('pinned tasks come first with both time and priority ordering', () => {
  const tasks = [
    { id: 1, priority: 1, dueAt: '08:00' },
    { id: 2, priority: 4, dueAt: '13:00' },
    { id: 3, priority: 1, dueAt: '20:00', pinned: true },
  ]
  for (const priority of [true, false]) {
    const order = tasks.slice().sort((a, b) => compareTasks(a, b, priority)).map(t => t.id)
    assert.deepEqual(order, priority ? [3, 2, 1] : [3, 1, 2])
  }
})

test('old tasks retain history and associations when their parent plan is missing', () => {
  const old = { id: 'old', completed: true, planId: 'p', planDate: '20261210', longTaskId: 'goal', dueAt: '2026-12-10T10:00:00Z' }
  const result = reconcileShortPlanData([], [old])
  assert.equal(result.plans[0].id, old.planId)
  assert.equal(result.tasks[0].completed, true)
  assert.equal(result.tasks[0].longTaskId, 'goal')
})

test('long plans count the full end date and can be completed ahead of schedule', () => {
  const goal = { start: '2026-12-01', end: '2026-12-02' }
  const mid = new Date(2026, 11, 2)
  assert.equal(timeProgress(goal, mid), 50)
  assert.equal(timeProgress({ ...goal, completed: true }, mid), 100)
  assert.equal(timeProgress({ ...goal, end: '2026-12-04' }, mid), 25)
})

test('the preload exposes only the scoped planner API', async () => {
  const preload = await read('electron/preload/index.ts')

  assert.doesNotMatch(preload, /exposeInMainWorld\('ipcRenderer'/)
  assert.match(preload, /exposeInMainWorld\('plannerApi'/)
})

test('planner IPC validates persisted collections before writing', async () => {
  const main = await read('electron/main/index.ts')

  assert.match(main, /sanitizeShortPlans\(plans\)/)
  assert.match(main, /sanitizeShortTasks\(tasks\)/)
  assert.match(main, /sanitizeLongTasks\(tasks\)/)
})

test('the default single-window background does not create a capture panel', async () => {
  const main = await read('electron/main/index.ts')
  assert.equal(sanitizePreferences({}).liveRefraction, false)
  assert.equal(sanitizePreferences({ liveRefraction: true }).liveRefraction, true)
  assert.equal(sanitizePreferences({ liveRefraction: 'true' }).liveRefraction, false)
  assert.match(main, /if \(liveRefraction && liquidGlass\.isSupported\(\)\)/)
  assert.match(main, /previous\.liveRefraction !== sanitized\.liveRefraction/)
})

test('empty state uses a single drawing and zero progress has no line cap', async () => {
  const app = await read('src/App.tsx')
  const empty = (await read('src/Icons.tsx')).split('function EmptyList()')[1]
  assert.equal((empty.match(/<rect /g) || []).length, 1)
  assert.match(app, /value > 0 && <circle/)
})

test('native glass keeps a clear center with refraction concentrated at the rim', async () => {
  const main = await read('electron/main/index.ts')
  const app = (await read('src/App.tsx')) + (await read('src/preferences.ts'))
  const css = await read('src/App.css')
  const blur = Number(main.match(/blurSigma:\s*([\d.]+)\s*\*\s*dpr/)?.[1])
  const displacement = Number(main.match(/displacementScale:\s*([\d.]+)\s*\*\s*dpr/)?.[1])
  const aberration = Number(main.match(/aberrationIntensity:\s*([\d.]+)/)?.[1])
  const saturation = Number(main.match(/saturation:\s*([\d.]+)/)?.[1])

  assert.ok(blur <= 0.6, `expected almost-clear glass blur, got ${blur}`)
  assert.ok(displacement >= 68, `expected a pronounced refractive rim, got ${displacement}`)
  assert.ok(aberration <= 0.6, `expected restrained color fringing, got ${aberration}`)
  assert.equal(saturation, 1)
  assert.match(app, /glassTint:\s*'#ffffff'/)
  assert.doesNotMatch(app, /liquid-filter-defs|liquid-glass-edge|glass-atmosphere/)
  assert.doesNotMatch(css, /url\(#liquid-glass-edge\)|mix-blend-mode:\s*screen|@keyframes\s+glass-drift/)
})

test('the Electron content layer is excluded from desktop capture to prevent ghost trails', async () => {
  const main = await read('electron/main/index.ts')

  assert.match(main, /target\.setContentProtection\(true\)/)
  assert.match(main, /if \(!glassPanel\)\s*\{?\s*target\.setContentProtection\(false\)/)
  assert.match(main, /excludeFromCapture:\s*true/)
})

test('scrolling and completed rows use stable paint layers without softening all text', async () => {
  const css = await read('src/App.css')
  const scrollRule = css.match(/\.scroll\s*\{([^}]*)\}/s)?.[1] ?? ''
  const completedRule = css.match(/\.item\[data-done=true\] strong\s*\{([^}]*)\}/s)?.[1] ?? ''

  assert.match(scrollRule, /contain:\s*layout\s+paint/)
  assert.doesNotMatch(completedRule, /opacity\s*:/)
  const titleRule = css.match(/\.summary h1, \.timer-bar strong\s*\{([^}]*)\}/)?.[1]
  assert.ok(titleRule)
  assert.doesNotMatch(titleRule, /letter-spacing:\s*-/)
  assert.doesNotMatch(css, /text-shadow:|text-rendering:\s*geometricPrecision/)
  assert.doesNotMatch(css, /will-change:\s*transform/)
})

test('appearance settings expose the saved preferences', async () => {
  const editor = await read('src/Editors.tsx')
  for (const id of ['font-family', 'font-size', 'accent-color', 'text-color', 'glass-tint', 'adapt-to-display', 'follow-wallpaper', 'live-refraction']) {
    assert.ok(editor.includes('id="' + id + '"'), id)
  }
  assert.ok(editor.includes('prefs.opacity') && editor.includes('prefs.theme'))
})

test('the native window is rounded instead of exposing a rectangular acrylic backdrop', async () => {
  const main = await read('electron/main/index.ts')
  const css = await read('src/App.css')

  assert.match(main, /backgroundMaterial:\s*'none'/)
  assert.doesNotMatch(main, /setBackgroundMaterial\(['"](?:acrylic|mica|tabbed)['"]\)/, 'Windows paints a rectangular backing outside the rounded region')
  assert.match(css, /\.shell\s*\{[^}]*border-radius:\s*20px/)
  assert.match(main, /function applyRoundedWindowShape/)
  assert.match(main, /target\.setShape\(roundedWindowShape/)
})

test('desktop wallpaper refraction is provided by a dedicated native glass panel', async () => {
  const main = await read('electron/main/index.ts')
  const builder = await read('electron-builder.json')

  assert.match(main, /@hicccc77\/electron-liquid-glass/)
  assert.match(main, /createPanel\(\{/)
  assert.match(main, /syncGlassPanelBounds/)
  assert.match(builder, /asarUnpack/)
})

test('completed checkboxes keep a neutral translucent glass treatment', async () => {
  const css = await read('src/App.css')
  const checkedRule = css.match(/\.task-check input:checked \+ span\s*\{([^}]*)\}/s)?.[1] ?? ''

  assert.doesNotMatch(checkedRule, /#5ed4b4|#15947b|rgba\(26,\s*153,\s*125/)
  assert.match(checkedRule, /rgba\(255,\s*255,\s*255/)
})

test('the desktop and tray share the same icon at standard Windows scales', async () => {
  const icon = await readFile(new URL('../build/icon.ico', import.meta.url))
  assert.deepEqual(icon, await readFile(new URL('../public/favicon.ico', import.meta.url)))
  const sizes = new Set()
  for (let i = 0; i < icon.readUInt16LE(4); i++) {
    const offset = 6 + i * 16
    const size = icon[offset] || 256
    const png = icon.readUInt32LE(offset + 12)
    assert.equal(icon.readUInt32BE(png + 16), size)
    assert.equal(icon.readUInt32BE(png + 20), size)
    sizes.add(size)
  }
  for (const size of [16, 20, 24, 32, 40, 48, 64, 128, 256]) assert.ok(sizes.has(size))
})

test('rebranding keeps the installed application and saved plans in place', async () => {
  const config = JSON.parse(await read('electron-builder.json'))
  assert.equal(config.productName, '映程')
  assert.equal(config.appId, 'local.glass.planner')
  assert.equal(config.executableName, 'GlassPlanner')
  assert.equal(JSON.parse(await read('package.json')).name, 'doeffectively')
  assert.match(await read('index.html'), /<title>映程/)
})

let failed = 0
for (const { name, run } of tests) {
  try {
    await run()
    console.log(`PASS ${name}`)
  } catch (error) {
    failed += 1
    console.error(`FAIL ${name}`)
    console.error(error instanceof Error ? error.message : error)
  }
}

if (failed > 0) {
  process.exitCode = 1
  console.error(`\n${failed}/${tests.length} regression checks failed`)
} else {
  console.log(`\n${tests.length}/${tests.length} regression checks passed`)
}
