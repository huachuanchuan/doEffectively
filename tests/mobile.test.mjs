import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const read = p => existsSync(p) ? readFileSync(p, 'utf8') : ''
const src = name => read('android/src/dev/yingcheng/' + name + '.kt')
const manifest = () => read('android/AndroidManifest.xml')

test('offline Android client persists edits, runs an automatic retry job and keeps credentials out of exports', () => {
  assert.match(src('Data'), /AndroidKeyStore/)
  assert.match(src('Data'), /Transport.exchange/)
  assert.match(src('Data'), /\.merge\(/)
  assert.match(src('Data'), /setPeriodic/)
  assert.match(src('Data'), /Widgets.refresh/)
  assert.match(manifest(), /android:allowBackup="false"/)
  assert.match(manifest(), /BIND_JOB_SERVICE/)
})

test('the launcher can add 2x2, 4x2 and 4x4 translucent widgets, complete tasks and open quick add', () => {
  for (const [name,w,h] of [['Mini',2,2],['Today',4,2],['Board',4,4]]) {
    assert.ok(manifest().includes('android:name=".' + name + '"'))
    const meta = read('android/res/xml/' + name.toLowerCase() + '.xml')
    assert.ok(meta.includes('targetCellWidth="' + w + '"') && meta.includes('targetCellHeight="' + h + '"'))
    assert.match(meta, /home_screen/)
  }
  assert.match(src('Widgets'), /\.complete\(/)
  assert.match(src('Widgets'), /setOnClickPendingIntent/)
  assert.match(src('Widgets'), /"add"/)
  assert.match(src('Widgets'), /"opacity"/)
  assert.match(src('Widgets'), /"ink"/)
})

test('Android reminders handle near deadlines and reschedule after a reboot', () => {
  assert.match(manifest(), /BOOT_COMPLETED"/)
  assert.match(src('Alerts'), /AlarmManager/)
  assert.match(src('Alerts'), /NotificationChannel/)
  assert.match(src('Alerts'), /!it.done\(\)/)
  assert.match(src('Alerts'), /setAndAllowWhileIdle/)
})

test('native app edits daily and long-term records, defaults to LAN and offers WebDAV and glass controls', () => {
  const app = src('MainActivity')
  for (const text of ['长期规划','今日','已完成','关联长期规划','WebDAV','局域网','配对码','透明度','立即同步','新建任务','删除','Data.change','Data.configure','requestPinAppWidget']) assert.ok(app.includes(text),text)
  assert.match(app, /intent.action == "add"/)
})

test('APK and Windows packages share a version and Android is signed without embedding a password', () => {
  const version = JSON.parse(read('package.json')).version
  assert.ok(manifest().includes('android:versionName="' + version + '"'))
  assert.match(read('android/build.ps1'), /apksigner/)
  assert.match(read('android/build.ps1'), /env:YC_STORE_PASS/)
})

test('large widget lists start below the date instead of stretching one row over the full card', () => {
  const layout = read('android/res/layout/entry.xml')
  assert.match(layout, /android:layout_height="(?:32|36|40)dp"/)
  assert.doesNotMatch(layout.split('>')[0], /android:layout_weight="1"/)
})

test('dark mode uses matching native dialogs and Android 15 back handling', () => {
  assert.match(src('MainActivity'), /Theme_Material_Dialog_Alert/)
  assert.match(src('MainActivity'), /onBackInvokedDispatcher/)
})
