import { type CSSProperties, type MouseEvent, useEffect, useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { EmptyList, Icon, IconButton } from './Icons'
import { GoalEditor, PlanList, Settings, TaskEditor, taskDraft, type TaskDraft } from './Editors'
import { useFocusTimer } from './hooks/useFocusTimer'
import { useDynamicUrgency } from './hooks/useDynamicUrgency'
import { DEFAULT_PREFERENCES, sanitizePreferences } from './preferences'
import {
  compareTasks, createBrowserPlannerApi, dayOffset, FONT_STACKS, formatPlanDate, matchesPeriod,
  normalizeLongTasks, planTitle, priorityMeta, reconcileShortPlanData, taskTime, timeProgress,
  todayInputDate, toDueIso, type Period,
} from './planner'
import './App.css'

function fireCelebration() {
  const endAt = Date.now() + 1400
  const launch = () => {
    confetti({
      particleCount: 6,
      spread: 70,
      startVelocity: 45,
      origin: { x: Math.random(), y: Math.random() * 0.35 + 0.2 },
      zIndex: 9999,
    })
    if (Date.now() < endAt) {
      requestAnimationFrame(launch)
    }
  }
  launch()
}


type Tab = '任务' | '长期规划' | '已完成'
type Page = { kind: '列表' | '设置' | '番茄钟' | '短期计划' }
  | { kind: '新建任务' | '编辑任务', draft: TaskDraft, task?: ShortTask }
  | { kind: '新建规划' | '编辑规划', goal?: LongTask }
type Entry = ShortTask | LongTask
type Items = Pick<PlannerData, 'shortTasks' | 'shortPlans' | 'longTasks'>
type Undo = { message: string, restore: (current: Items) => Partial<Items> }
const periods: Period[] = ['今天', '明天', '未来七天', '全部']
const tabs: Tab[] = ['任务', '长期规划', '已完成']

function Ring({ value }: { value: number }) {
  return <div className="ring" aria-label={'今日进度 ' + value + '%'}>
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="21" />
      {value > 0 && <circle cx="24" cy="24" r="21" pathLength="100" strokeDasharray={value + ' 100'} />}
    </svg>
    <b>{value}<sup>%</sup></b>
  </div>
}

function App() {
  const api = useMemo(() => window.plannerApi ?? createBrowserPlannerApi(), [])
  const [items, setItems] = useState<Items>({ shortPlans: [], shortTasks: [], longTasks: [] })
  const { shortPlans: plans, shortTasks: tasks, longTasks: goals } = items
  const [prefs, setPrefs] = useState(DEFAULT_PREFERENCES)
  const [wallpaper, setWallpaper] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => new Date())
  const [page, setPage] = useState<Page>({ kind: window.location.hash === '#settings' ? '设置' : '列表' })
  const [mini, setMini] = useState(false)
  const [tab, setTab] = useState<Tab>('任务')
  const [period, setPeriod] = useState<Period>('今天')
  const [group, setGroup] = useState('')
  const [priority, setPriority] = useState(false)
  const [query, setQuery] = useState<string | null>(null)
  const [quick, setQuick] = useState('')
  const [menu, setMenu] = useState<{ entry: Entry, x: number, y: number } | null>(null)
  const [undo, setUndo] = useState<Undo | null>(null)
  const [editMotto, setEditMotto] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const quickInput = useRef<HTMLInputElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const timer = useFocusTimer(api.notifyFocus)
  const focusTask = tasks.find(t => t.id === timer.taskId)
  const urgent = useDynamicUrgency(tasks)
  const today = todayInputDate(now)
  const todayTasks = tasks.filter(t => todayInputDate(new Date(t.dueAt)) === today)
  const remaining = todayTasks.filter(t => !t.completed).length
  const percent = todayTasks.length ? Math.round(100 * (1 - remaining / todayTasks.length)) : 0
  const pending = tasks.filter(t => !t.completed)
  const overdue = pending.filter(t => new Date(t.dueAt) < now).length
  const next = mini ? pending.sort((a, b) => compareTasks(a, b, priority))[0] : undefined
  const title = remaining ? '今天还有 ' + remaining + ' 项任务' : todayTasks.length ? '今日任务已完成' : '今天暂无安排'
  const groupNames = new Map(plans.map(p => [p.id, p.name]))
  const goalNames = new Map(goals.map(t => [t.id, t.name]))
  const activePlan = plans.find(p => p.id === group)
  const needle = query?.trim().toLowerCase()
  const searchAll = !!needle
  const visibleTasks = urgent.filter(t => {
    if (needle) return [t.title, groupNames.get(t.planId), goalNames.get(t.longTaskId ?? '')]
      .some(text => text?.toLowerCase().includes(needle))
    if (tab === '已完成') return t.completed
    return tab === '任务' && !t.completed && (!group || t.planId === group) && matchesPeriod(t.dueAt, period, now)
  }).sort((a, b) => Number(a.completed) - Number(b.completed)
    || (a.completed ? b.dueAt.localeCompare(a.dueAt) : compareTasks(a, b, priority)))
  const visibleGoals = goals.filter(g => needle ? g.name.toLowerCase().includes(needle)
    : (tab === '长期规划' && !g.completed) || (tab === '已完成' && g.completed))
    .sort((a, b) => Number(!!a.completed) - Number(!!b.completed) || a.end.localeCompare(b.end))
  const linked = new Map<string, { total: number, done: number }>()
  for (const t of tasks) {
    if (!t.longTaskId) continue
    const stats = linked.get(t.longTaskId) ?? { total: 0, done: 0 }
    stats.total++
    if (t.completed) stats.done++
    linked.set(t.longTaskId, stats)
  }

  useEffect(() => {
    if (window.location.hash === '#celebrate') {
      fireCelebration()
      return
    }
    let cancelled = false
    const unsubscribe = api.onChanged?.(data => setItems(data))
    api.getData().then(data => {
      if (cancelled) return
      const normalized = reconcileShortPlanData(data.shortPlans ?? [], data.shortTasks ?? [])
      setItems({ shortPlans: normalized.plans, shortTasks: normalized.tasks, longTasks: normalizeLongTasks(data.longTasks ?? []) })
      setPrefs(sanitizePreferences(data.preferences))
      setReady(true)
    }).catch(() => setError('读取失败，请重新打开小组件'))
    const tick = window.setInterval(() => setNow(new Date()), 30_000)
    return () => { cancelled = true; unsubscribe?.(); window.clearInterval(tick) }
  }, [api])

  useEffect(() => {
    if (!ready || !prefs.followWallpaper) {
      setWallpaper(null)
      return
    }
    return api.onWallpaper?.(setWallpaper)
  }, [api, ready, prefs.followWallpaper])

  useEffect(() => {
    if (!undo) return
    const timeout = window.setTimeout(() => setUndo(null), 8000)
    return () => window.clearTimeout(timeout)
  }, [undo])

  useEffect(() => {
    if (menu) {
      const el = dialog.current!
      el.showModal()
      el.style.left = Math.max(8, Math.min(menu.x, window.innerWidth - el.offsetWidth - 8)) + 'px'
      el.style.top = Math.max(8, Math.min(menu.y, window.innerHeight - el.offsetHeight - 8)) + 'px'
    } else dialog.current?.close()
  }, [menu])

  useEffect(() => {
    list.current?.scrollTo(0, 0)
  }, [tab, period, group, query, page.kind])

  function save(patch: Partial<Items>) {
    setItems(current => ({ ...current, ...patch }))
    const writes = []
    if (patch.shortPlans) writes.push(api.saveShortPlans(patch.shortPlans))
    if (patch.shortTasks) writes.push(api.saveShortTasks(patch.shortTasks))
    if (patch.longTasks) writes.push(api.saveLongTasks(patch.longTasks))
    void Promise.all(writes).catch(() => setError('保存失败，请检查磁盘空间'))
  }

  function update(patch: Partial<AppearancePreferences>) {
    const value = sanitizePreferences({ ...prefs, ...patch })
    setPrefs(value)
    void api.savePreferences(value).catch(() => setError('外观设置保存失败'))
  }

  function showList(view = tab) {
    setPage({ kind: '列表' })
    setTab(view)
    setQuery(null)
    setMenu(null)
  }

  function toggleMini() {
    setMenu(null)
    setMini(!mini)
    api.setMini(!mini)
  }

  const addDate = period === '明天' || period === '未来七天' ? dayOffset(now, 1) : now

  function newTask(planId = group) {
    setPage({ kind: '新建任务', draft: taskDraft(addDate, quick, undefined, planId) })
  }

  function saveTask(draft: TaskDraft, existing?: ShortTask) {
    const text = draft.title.trim()
    if (!text) return
    const date = draft.date.replaceAll('-', '')
    const createdAt = new Date().toISOString()
    let plan = plans.find(p => draft.planId ? p.id === draft.planId : p.planDate === date && p.name === planTitle(date))
    const patch: Partial<Items> = {}
    if (!plan) {
      plan = { id: crypto.randomUUID(), name: planTitle(date), planDate: date, createdAt }
      patch.shortPlans = [plan, ...plans]
    }
    const task: ShortTask = {
      id: existing?.id ?? crypto.randomUUID(), createdAt: existing?.createdAt ?? createdAt,
      completed: existing?.completed ?? false, pinned: existing?.pinned ?? false,
      title: text, priority: draft.priority, planId: plan.id, planDate: date,
      dueAt: toDueIso(date, draft.time), longTaskId: draft.longTaskId || null,
    }
    patch.shortTasks = existing ? tasks.map(t => t.id === task.id ? task : t) : [task, ...tasks]
    save(patch)
    if (!existing) setQuick('')
    if (group !== plan.id) setGroup('')
    if (!matchesPeriod(task.dueAt, period, now)) {
      setPeriod(periods.find(p => matchesPeriod(task.dueAt, p, now)) ?? '全部')
    }
    showList(task.completed ? '已完成' : '任务')
  }

  function toggleShortTask(task: ShortTask) {
    save({ shortTasks: tasks.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t) })
    if (!task.completed && remaining === 1 && todayTasks.some(t => t.id === task.id) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fireCelebration()
      api.celebrate()
    }
    if (timer.taskId === task.id && !task.completed) timer.stop()
  }

  function saveGoal(goal: LongTask) {
    const found = goals.some(g => g.id === goal.id)
    save({ longTasks: found ? goals.map(g => g.id === goal.id ? goal : g) : [...goals, goal] })
  }

  function remove(entry: Entry | ShortPlan) {
    if ('start' in entry) {
      const ids = new Set(tasks.filter(t => t.longTaskId === entry.id).map(t => t.id))
      save({
        longTasks: goals.filter(g => g.id !== entry.id),
        shortTasks: tasks.map(t => ids.has(t.id) ? { ...t, longTaskId: null } : t),
      })
      setUndo({ message: '已删除长期规划', restore: current => ({
        longTasks: [...current.longTasks, entry],
        shortTasks: current.shortTasks.map(t => ids.has(t.id) && !t.longTaskId ? { ...t, longTaskId: entry.id } : t),
      }) })
    } else {
      const plan = 'title' in entry ? null : entry
      const deleted = tasks.filter(t => plan ? t.planId === plan.id : t.id === entry.id)
      const ids = new Set(deleted.map(t => t.id))
      if (ids.has(timer.taskId)) timer.stop()
      if (group === plan?.id) setGroup('')
      save({ shortTasks: tasks.filter(t => !ids.has(t.id)), ...(plan && { shortPlans: plans.filter(p => p.id !== plan.id) }) })
      setUndo({ message: plan ? '已删除计划及任务' : '已删除任务', restore: current => ({
        shortTasks: [...deleted, ...current.shortTasks],
        ...(plan && { shortPlans: [plan, ...current.shortPlans] }),
      }) })
    }
    setMenu(null)
  }

  function restore() {
    if (!undo) return
    save(undo.restore(items))
    setUndo(null)
  }

  function openMenu(event: MouseEvent, entry: Entry) {
    event.preventDefault()
    const rect = event.currentTarget.getBoundingClientRect()
    setMenu({ entry, x: event.clientX || rect.left, y: event.clientY || rect.bottom })
  }

  function edit(entry: Entry) {
    setMenu(null)
    setPage('title' in entry ? { kind: '编辑任务', task: entry, draft: taskDraft(now, '', entry) }
      : { kind: '编辑规划', goal: entry })
  }

  function openSearch() {
    setPage({ kind: '列表' })
    setQuery('')
    requestAnimationFrame(() => search.current?.focus())
  }

  useEffect(() => {
    function keyDown(e: KeyboardEvent) {
      if (e.isComposing || !ready || menu) return
      const key = e.key.toLowerCase()
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
        if (key === 'm') toggleMini()
        else if (mini) return
        else if (key === 'f') openSearch()
        else if (key === 'n') { showList('任务'); requestAnimationFrame(() => quickInput.current?.focus()) }
        else if (key === 'z' && undo && !(e.target instanceof HTMLInputElement)) restore()
        else return
        e.preventDefault()
      } else if (key === 'escape') {
        if (mini) toggleMini()
        else if (page.kind !== '列表') showList()
        else if (query !== null) setQuery(null)
        else if (group) setGroup('')
        else quickInput.current?.blur()
      }
    }
    window.addEventListener('keydown', keyDown)
    return () => window.removeEventListener('keydown', keyDown)
  })

  if (window.location.hash === '#celebrate') return <div className="celebration-canvas" />
  const autoColor = prefs.followWallpaper && wallpaper
  const style = {
    '--tint': prefs.glassTint, '--ink': prefs.textColor, '--brand': prefs.accentColor,
    ...(autoColor && { '--wallpaper': autoColor }),
    '--opacity': prefs.opacity + '%', '--font': FONT_STACKS[prefs.fontFamily], '--size': prefs.fontSize + 'px',
  } as CSSProperties

  const miniBar = mini && <main className="shell mini" data-theme={prefs.theme} data-wallpaper={!!autoColor} style={style}>
    <Ring value={percent} />
    <div className="mini-info">
      <small>{timer.active ? (timer.rest ? '休息 ' : '专注 ') + timer.label
        : next ? (new Date(next.dueAt) < now ? '已逾期　' : '下一项　') + taskTime(next, now) : '今日进度'}</small>
      <strong>{timer.active ? focusTask?.title || (timer.rest ? '放松一下' : '自由专注') : next?.title || title}</strong>
    </div>
    {timer.active && <IconButton name={timer.running ? 'pause' : 'play'} label={timer.running ? '暂停' : '继续'} onClick={timer.toggle} />}
    <IconButton name="expand" label="展开窗口" onClick={toggleMini} />
  </main>
  function taskRow(task: typeof urgent[number]) {
    const late = !task.completed && new Date(task.dueAt) < now
    const planName = groupNames.get(task.planId)
    const meta = [planName !== planTitle(task.planDate) && planName, goalNames.get(task.longTaskId ?? '')].filter(Boolean).join(' / ')
    return <article className="item" key={task.id} data-done={task.completed}
      onContextMenu={e => openMenu(e, task)}>
      <label className="task-check" title={task.completed ? '取消完成' : '标记完成'}>
        <input type="checkbox" aria-label={task.title} checked={task.completed} onChange={() => toggleShortTask(task)} />
        <span><Icon name="check" size={14} /></span>
      </label>
      <button className="row-main" title={task.title} onClick={() => edit(task)}>
        <strong>{task.pinned && <Icon name="pin" size={14} />}{task.title}</strong>
        <small>
          {task.priority > 1 && <span className="priority" data-level={task.priority} style={{ '--urgency': task.urgencyColor } as CSSProperties}>{priorityMeta(task.priority).label}</span>}
          {meta || (task.priority === 1 && '常规安排')}
        </small>
      </button>
      <time className={late ? 'late' : ''} dateTime={task.dueAt}>
        {late && <span>已逾期</span>}{taskTime(task, now)}
      </time>
      <IconButton name="more" label={task.title + ' 的操作'} onClick={e => openMenu(e, task)} />
    </article>
  }

  function goalRow(goal: LongTask) {
    const progress = timeProgress(goal, now)
    const stats = linked.get(goal.id)
    return <article className="item goal" key={goal.id} onContextMenu={e => openMenu(e, goal)}>
      <label className="task-check">
        <input type="checkbox" checked={!!goal.completed} aria-label={goal.name}
          onChange={() => saveGoal({ ...goal, completed: !goal.completed })} />
        <span><Icon name="check" size={14} /></span>
      </label>
      <button className="row-main" onClick={() => edit(goal)} title={goal.name}>
        <strong>{goal.name}</strong>
        <small>{goal.end < today && !goal.completed && <span className="late">已逾期　</span>}{goal.end} 截止{stats && ' · 关联 ' + stats.done + '/' + stats.total}</small>
        <progress max="100" value={progress} aria-label="规划时间进度" />
      </button>
      <b>{progress}%</b>
      <IconButton name="more" label={goal.name + ' 的操作'} onClick={e => openMenu(e, goal)} />
    </article>
  }

  const entry = menu?.entry
  const isTasks = tab === '任务'
  const inList = page.kind === '列表'
  const displayDate = now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })
  return <>{miniBar}<main hidden={mini} className="shell" data-theme={prefs.theme} data-wallpaper={!!autoColor} style={style}>
    {!ready ? <div className="empty">{error || '正在读取计划…'}</div> : <>
      <header>
        {inList ? <>
          <div className="date"><strong>{displayDate}</strong><small>{now.toLocaleDateString('zh-CN', { weekday: 'long' })}</small></div>
          <IconButton name="search" label="搜索全部任务和规划 (Ctrl+F)" onClick={() => query === null ? openSearch() : setQuery(null)} />
          <IconButton name="focus" label="番茄钟" onClick={() => setPage({ kind: '番茄钟' })} />
          <IconButton name="mini" label="迷你模式 (Ctrl+M)" onClick={toggleMini} />
          <IconButton name="settings" label="设置" onClick={() => setPage({ kind: '设置' })} />
        </> : <>
          <IconButton name="back" label="返回列表" onClick={() => showList()} />
          <h1>{page.kind === '设置' ? <><span className="brand-mark" aria-hidden="true" />映程设置</> : page.kind}</h1>
          <IconButton name="mini" label="迷你模式 (Ctrl+M)" onClick={toggleMini} />
        </>}
      </header>
      {inList ? <>
        {query !== null ? <div className="search-bar">
          <Icon name="search" />
          <input ref={search} type="search" placeholder="搜索任务、计划或长期规划" aria-label="搜索全部" value={query} onChange={e => setQuery(e.target.value)} />
          <IconButton name="close" label="退出搜索" onClick={() => setQuery(null)} />
        </div> : timer.active ? <div className="summary timer-bar">
          <button className="row-main" onClick={() => setPage({ kind: '番茄钟' })}>
            <strong>{timer.finished ? (timer.rest ? '本轮完成，开始休息' : '休息结束，继续专注') : focusTask?.title || (timer.rest ? '短暂休息' : '自由专注')}</strong>
            <small>{timer.rest ? '休息' : '专注'}　{timer.label}</small>
          </button>
          <IconButton name={timer.running ? 'pause' : 'play'} label={timer.running ? '暂停' : '继续'} onClick={timer.toggle} />
          <IconButton name="stop" label="结束计时" onClick={timer.stop} />
        </div> : <section className="summary">
          <div className="summary-copy">
            <h1>{title}</h1>
            {editMotto ? <input autoFocus maxLength={120} aria-label="编辑座右铭" defaultValue={prefs.motto}
              onBlur={e => { update({ motto: e.target.value }); setEditMotto(false) }}
              onKeyDown={e => {
                if (e.nativeEvent.isComposing) return
                if (e.key === 'Escape') e.currentTarget.value = prefs.motto
                if (['Enter', 'Escape'].includes(e.key)) e.currentTarget.blur()
              }} /> : <button className="motto" title="点击编辑座右铭" onClick={() => setEditMotto(true)}>{prefs.motto}</button>}
          </div>
          <Ring value={percent} />
        </section>}
        {!searchAll && <nav aria-label="计划视图">
          {tabs.map(t => <button key={t} aria-pressed={tab === t} onClick={() => showList(t)}>{t}</button>)}
        </nav>}
        {searchAll ? <div className="toolbar">共找到 {visibleTasks.length + visibleGoals.length} 项</div>
          : isTasks ? <div className="toolbar">
            <select aria-label="时间范围" value={period} onChange={e => setPeriod(e.target.value as Period)}>
              {periods.map(p => <option key={p}>{p}</option>)}
            </select>
            {activePlan ? <button className="group-filter" title="清除计划筛选" onClick={() => setGroup('')}>{activePlan.name} ×</button>
              : overdue > 0 && period === '今天' ? <small className="late">{overdue} 项逾期</small> : <small>{visibleTasks.length} 项待办</small>}
            <button className="order" title="切换截止时间或优先级排序" onClick={() => setPriority(!priority)}>
              <Icon name="sort" size={16} />{priority ? '优先级' : '时间'}
            </button>
            <IconButton name="folder" label="管理短期计划" onClick={() => setPage({ kind: '短期计划' })} />
          </div> : null}
        <div ref={list} className="scroll entries">
          {!visibleTasks.length && !visibleGoals.length && <div className="empty">
            <EmptyList />
            <strong>{searchAll ? '没有匹配的结果' : tab === '已完成' ? '还没有完成记录' : isTasks ? '暂无待办任务' : '还没有长期规划'}</strong>
            <small>{searchAll ? '换个关键词试试' : tab === '已完成' ? '勾选完成后，记录会出现在这里' : isTasks ? '在下方输入任务，按回车添加' : '设定起止日期，跟踪目标进度'}</small>
          </div>}
          {visibleTasks.map(taskRow)}
          {visibleGoals.length > 0 && (searchAll || tab === '已完成')
            ? <details open><summary>{searchAll ? '长期规划' : '已完成的长期规划'}　{visibleGoals.length}</summary>{visibleGoals.map(goalRow)}</details>
            : visibleGoals.map(goalRow)}
        </div>
        {!searchAll && isTasks && <form className="quick" onSubmit={e => {
          e.preventDefault()
          if (!quick.trim()) { quickInput.current?.focus(); return }
          saveTask(taskDraft(addDate, quick, undefined, group))
        }}>
          <Icon name="plus" />
          <input ref={quickInput} maxLength={240} value={quick} onChange={e => setQuick(e.target.value)}
            placeholder={period === '明天' || period === '未来七天' ? '添加明天的任务' : '快速添加任务'} aria-label="快速添加任务" />
          <IconButton name="sliders" label="设置日期、优先级和关联计划" onClick={() => newTask()} />
          <IconButton type="submit" name="arrow" label="添加任务" />
        </form>}
        {!searchAll && tab === '长期规划' && <button className="primary add-goal" onClick={() => setPage({ kind: '新建规划' })}><Icon name="plus" />新建长期规划</button>}
      </> : <div ref={list} className="scroll subpage" key={page.kind}>
        {(page.kind === '新建任务' || page.kind === '编辑任务') &&
          <TaskEditor initial={page.draft} plans={plans} goals={goals} save={draft => saveTask(draft, page.task)} />}
        {(page.kind === '新建规划' || page.kind === '编辑规划') &&
          <GoalEditor goal={page.goal} save={g => { saveGoal(g); showList(g.completed ? '已完成' : '长期规划') }} />}
        {page.kind === '短期计划' && <PlanList plans={plans} tasks={tasks}
          save={p => save({ shortPlans: plans.some(item => item.id === p.id) ? plans.map(item => item.id === p.id ? p : item) : [p, ...plans] })}
          add={p => newTask(p.id)} remove={remove}
          view={p => { setGroup(p.id); setPeriod('全部'); showList('任务') }} />}
        {page.kind === '设置' && <Settings prefs={prefs} update={update} wallpaper={wallpaper} />}
        {page.kind === '番茄钟' && <div className="focus-page">
          <div className="dial" style={{ '--progress': timer.progress * 100 + '%' } as CSSProperties}>
            <small>{timer.rest ? '休息' : '专注'}</small><strong>{timer.label}</strong>
          </div>
          <select value={timer.taskId} aria-label="关联专注任务" onChange={e => timer.setTaskId(e.target.value)}>
            <option value="">自由专注</option>
            {pending.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
          <div className="focus-actions">
            <button className="primary" onClick={timer.toggle}>
              <Icon name={timer.running ? 'pause' : 'play'} />{timer.running ? '暂停' : timer.finished ? (timer.rest ? '开始休息' : '再来一轮') : timer.active ? '继续' : '开始专注'}
            </button>
            {timer.active && <button className="secondary" onClick={timer.stop}>结束</button>}
          </div>
          <small>每轮专注 25 分钟，休息 5 分钟</small>
        </div>}
      </div>}
      {(error || undo) && <aside role="status">{error || undo?.message}
        {error ? <IconButton name="close" label="关闭提示" onClick={() => setError('')} /> : <button onClick={restore}>撤销</button>}
      </aside>}
      <dialog ref={dialog} aria-label="操作菜单" onCancel={() => setMenu(null)}
        onClick={e => { if (e.target === dialog.current) setMenu(null) }}>
        {entry && <div className="menu">
          <button onClick={() => edit(entry)}><Icon name="edit" />编辑</button>
          {'title' in entry && !entry.completed && <>
            <button onClick={() => {
              save({ shortTasks: tasks.map(t => t.id === entry.id ? { ...t, pinned: !t.pinned } : t) })
              setMenu(null)
            }}><Icon name="pin" />{entry.pinned ? '取消置顶' : '置顶'}</button>
            <button onClick={() => {
              if (timer.active) timer.setTaskId(entry.id)
              else timer.start(entry.id)
              setMenu(null)
              showList('任务')
            }}><Icon name="focus" />{timer.active ? '关联当前计时' : '开始专注'}</button>
          </>}
          {'start' in entry && <label className="delay"><Icon name="calendar" />延期
            <input type="date" aria-label="重新选择结束日期" min={entry.start} value={entry.end}
              onChange={e => {
                if (!e.target.value || !e.target.validity.valid) return
                saveGoal({ ...entry, end: e.target.value, completed: false, delayedAt: new Date().toISOString() })
                showList('长期规划')
              }} />
          </label>}
          <button className="danger" onClick={() => remove(entry)}><Icon name="trash" />删除</button>
        </div>}
      </dialog>
    </>}
  </main></>
}

export default App
