import { useState } from 'react'
import { displayPlanDate, formatPlanDate, PRIORITY_OPTIONS, todayInputDate, toInputTime } from './planner'
import { DEFAULT_PREFERENCES } from './preferences'
import { IconButton } from './Icons'

export type TaskDraft = {
  title: string
  date: string
  time: string
  priority: Priority
  planId: string
  longTaskId: string
}

export function taskDraft(date: Date, title = '', task?: ShortTask, planId = ''): TaskDraft {
  return {
    title: task?.title ?? title,
    date: todayInputDate(task ? new Date(task.dueAt) : date),
    time: task ? toInputTime(task.dueAt) : date.getHours() >= 21 ? '23:59' : '21:00',
    priority: task?.priority ?? 1,
    planId: task?.planId ?? planId,
    longTaskId: task?.longTaskId ?? '',
  }
}

export function TaskEditor({ initial, plans, goals, save }: {
  initial: TaskDraft, plans: ShortPlan[], goals: LongTask[], save: (draft: TaskDraft) => void
}) {
  const [draft, set] = useState(initial)
  return <form className="editor" onSubmit={event => { event.preventDefault(); save(draft) }}>
    <label>任务名称<input autoFocus required maxLength={240} placeholder="要做什么？" value={draft.title}
      onChange={e => set({ ...draft, title: e.target.value })} /></label>
    <div className="fields">
      <label>截止日期<input type="date" required value={draft.date} onChange={e => set({ ...draft, date: e.target.value })} /></label>
      <label>时间<input type="time" required value={draft.time} onChange={e => set({ ...draft, time: e.target.value })} /></label>
    </div>
    <label>优先级<select value={draft.priority} onChange={e => set({ ...draft, priority: Number(e.target.value) as Priority })}>
      {PRIORITY_OPTIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
    </select></label>
    <label>短期计划<select value={draft.planId} onChange={e => set({ ...draft, planId: e.target.value })}>
      <option value="">按截止日期自动归组</option>
      {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
    </select></label>
    <label>关联长期规划<select value={draft.longTaskId} onChange={e => set({ ...draft, longTaskId: e.target.value })}>
      <option value="">不关联</option>
      {goals.filter(g => !g.completed || g.id === draft.longTaskId).map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
    </select></label>
    <button className="primary" disabled={!draft.title.trim()}>保存任务</button>
  </form>
}

export function GoalEditor({ goal, save }: { goal?: LongTask, save: (goal: LongTask) => void }) {
  const [name, setName] = useState(goal?.name ?? '')
  const [start, setStart] = useState(goal?.start ?? todayInputDate())
  const [end, setEnd] = useState(goal?.end ?? start)
  return <form className="editor" onSubmit={event => {
    event.preventDefault()
    save({ id: crypto.randomUUID(), progress: 0, ...goal, name: name.trim(), start, end, progressMode: 'time' })
  }}>
    <label>规划名称<input required autoFocus maxLength={240} value={name} placeholder="例如，学完数值分析" onChange={e => setName(e.target.value)} /></label>
    <label>开始日期<input type="date" required value={start} onChange={e => {
      setStart(e.target.value)
      if (end < e.target.value) setEnd(e.target.value)
    }} /></label>
    <label>结束日期<input type="date" required min={start} value={end} onChange={e => setEnd(e.target.value)} /></label>
    <small>进度按起止日期计算，完成后手动勾选。</small>
    <button className="primary" disabled={!name.trim()}>保存规划</button>
  </form>
}

export function PlanList({ plans, tasks, save, add, remove, view }: {
  plans: ShortPlan[], tasks: ShortTask[], save: (plan: ShortPlan) => void, add: (plan: ShortPlan) => void,
  remove: (plan: ShortPlan) => void, view: (plan: ShortPlan) => void
}) {
  const [editing, setEditing] = useState<ShortPlan>()
  const [name, setName] = useState('')
  const [deleting, setDeleting] = useState('')
  const counts = new Map<string, number>()
  for (const task of tasks) counts.set(task.planId, 1 + (counts.get(task.planId) ?? 0))
  return <>
    <form className="plan-form" onSubmit={event => {
      event.preventDefault()
      if (!name.trim()) return
      save({ ...editing ?? { id: crypto.randomUUID(), planDate: formatPlanDate(new Date()), createdAt: new Date().toISOString() }, name: name.trim() })
      setName('')
      setEditing(undefined)
    }}>
      <input aria-label="计划名称" maxLength={160} value={name} placeholder="新建短期计划" onChange={e => setName(e.target.value)} />
      <button className="primary" disabled={!name.trim()}>{editing ? '保存' : '新建'}</button>
      {editing && <IconButton name="close" label="取消编辑" onClick={() => { setEditing(undefined); setName('') }} />}
    </form>
    {plans.map(p => <div className="plan-row" key={p.id}>
      {deleting === p.id ? <>
        <span>删除计划和其中 {counts.get(p.id) ?? 0} 项任务？</span>
        <button onClick={() => setDeleting('')}>取消</button>
        <button className="danger" onClick={() => {
          if (editing?.id === p.id) { setEditing(undefined); setName('') }
          remove(p)
          setDeleting('')
        }}>删除</button>
      </> : <>
        <button className="row-main" onClick={() => view(p)}>
          <strong>{p.name}</strong><small>{displayPlanDate(p.planDate)} · {counts.get(p.id) ?? 0} 项</small>
        </button>
        <IconButton name="plus" label="在此计划添加任务" onClick={() => add(p)} />
        <IconButton name="edit" label="修改计划名称" onClick={() => {
          setEditing(p)
          setName(p.name)
          document.querySelector<HTMLInputElement>('.plan-form input')?.focus()
        }} />
        <IconButton name="trash" label="删除计划" onClick={() => setDeleting(p.id)} />
      </>}
    </div>)}
  </>
}

export function Settings({ prefs, update, wallpaper }: {
  prefs: AppearancePreferences, update: (value: Partial<AppearancePreferences>) => void, wallpaper: string | null
}) {
  const [motto, setMotto] = useState(prefs.motto)
  return <div className="editor settings">
    <div className="setting-line">外观
      <div className="segmented">
        <button aria-pressed={prefs.theme === 'light'} onClick={() => update({ theme: 'light' })}>浅色</button>
        <button aria-pressed={prefs.theme === 'dark'} onClick={() => update({ theme: 'dark' })}>深色</button>
      </div>
    </div>
    <label className="setting-line">跟随桌面壁纸
      {prefs.followWallpaper && wallpaper && <span className="wallpaper-swatch" title={'壁纸主色 ' + wallpaper} />}
      <input id="follow-wallpaper" type="checkbox" role="switch" checked={prefs.followWallpaper}
        onChange={e => update({ followWallpaper: e.target.checked })} />
    </label>
    <label className="setting-line">适应当前分辨率
      <input id="adapt-to-display" type="checkbox" role="switch" checked={prefs.adaptToDisplay}
        onChange={e => update({ adaptToDisplay: e.target.checked })} />
    </label>
    <label className="setting-line">实时玻璃折射
      <input id="live-refraction" type="checkbox" role="switch" checked={prefs.liveRefraction}
        onChange={e => update({ liveRefraction: e.target.checked })} />
    </label>
    {prefs.liveRefraction && <small>若出现重影，或远程桌面看不到窗口，请关闭此项。</small>}
    <label className="setting-line">背景不透明度
      <input type="range" min="45" max="100" value={prefs.opacity} onChange={e => update({ opacity: +e.target.value })} />
      <output>{prefs.opacity}%</output>
    </label>
    <label className="setting-line">字号
      <input id="font-size" type="range" min="12" max="18" value={prefs.fontSize} onChange={e => update({ fontSize: +e.target.value })} />
      <output>{prefs.fontSize}px</output>
    </label>
    <label className="setting-line">字体
      <select id="font-family" value={prefs.fontFamily} onChange={e => update({ fontFamily: e.target.value as FontFamilyPreference })}>
        <option value="system">系统字体</option><option value="rounded">柔和圆体</option>
        <option value="serif">中文衬线</option><option value="mono">等宽字体</option>
      </select>
    </label>
    {!prefs.followWallpaper && <div className="swatches">
      <label>强调色<input id="accent-color" type="color" value={prefs.accentColor} onChange={e => update({ accentColor: e.target.value })} /></label>
      <label>文字色<input id="text-color" type="color" value={prefs.textColor} onChange={e => update({ textColor: e.target.value })} /></label>
      <label>玻璃色<input id="glass-tint" type="color" value={prefs.glassTint} onChange={e => update({ glassTint: e.target.value })} /></label>
    </div>}
    <label>座右铭<input value={motto} maxLength={120} onChange={e => setMotto(e.target.value)}
      onBlur={() => { const value = motto.trim() || DEFAULT_PREFERENCES.motto; setMotto(value); update({ motto: value }) }}
      onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur() }} /></label>
    <button className="secondary" onClick={() => update({ ...DEFAULT_PREFERENCES, adaptToDisplay: prefs.adaptToDisplay, motto: prefs.motto })}>恢复默认外观</button>
    <small>Ctrl + N 新建任务　Ctrl + F 搜索<br />Ctrl + M 迷你模式　Ctrl + Z 撤销删除<br />Ctrl + Shift + T 显示或隐藏窗口</small>
  </div>
}
