import { DEFAULT_PREFERENCES, sanitizePreferences } from './preferences'

export const PRIORITY_OPTIONS: Array<{ value: Priority, label: string, short: string }> = [
  { value: 4, label: '立即处理', short: '急' },
  { value: 3, label: '很紧急', short: '紧' },
  { value: 2, label: '重要推进', short: '重' },
  { value: 1, label: '常规安排', short: '常' },
]

const STORAGE_KEY = 'glass-planner-data'

export const FONT_STACKS: Record<FontFamilyPreference, string> = {
  system: "Inter, 'Microsoft YaHei', 'PingFang SC', 'Segoe UI', system-ui, sans-serif",
  rounded: "'Arial Rounded MT Bold', 'Microsoft YaHei UI', 'PingFang SC', system-ui, sans-serif",
  serif: "'Noto Serif SC', 'Songti SC', SimSun, serif",
  mono: "'Cascadia Code', 'SFMono-Regular', Consolas, monospace",
}

export function todayInputDate(now = new Date()) {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function formatPlanDate(date: Date) {
  const year = date.getFullYear().toString()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}${month}${day}`
}

export function toDueIso(planDate: string, timeHHMM: string) {
  const year = Number(planDate.slice(0, 4))
  const month = Number(planDate.slice(4, 6)) - 1
  const day = Number(planDate.slice(6, 8))
  const [hourRaw, minuteRaw] = timeHHMM.split(':')
  const hour = Number(hourRaw)
  const minute = Number(minuteRaw)
  const safeHour = Number.isFinite(hour) ? hour : 23
  const safeMinute = Number.isFinite(minute) ? minute : 59
  return new Date(year, month, day, safeHour, safeMinute, 0).toISOString()
}

export function displayPlanDate(planDate: string) {
  if (planDate.length === 8) {
    return `${planDate.slice(0, 4)}-${planDate.slice(4, 6)}-${planDate.slice(6, 8)}`
  }
  return planDate
}

export function toInputTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '21:00'
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${hour}:${minute}`
}

export function priorityMeta(priority: Priority) {
  return PRIORITY_OPTIONS.find(item => item.value === priority) ?? PRIORITY_OPTIONS[3]
}

export function planTitle(planDate: string) {
  return `${displayPlanDate(planDate)} 计划`
}

function normalizeShortTasks(tasks: ShortTask[]) {
  return tasks.map((task) => {
    const dueDate = new Date(task.dueAt)
    const fallbackPlanDate = Number.isNaN(dueDate.getTime()) ? formatPlanDate(new Date()) : formatPlanDate(dueDate)
    const normalizedPlanDate = task.planDate || fallbackPlanDate
    const normalizedPlanId = task.planId || `legacy-${normalizedPlanDate}`
    return {
      ...task,
      planId: normalizedPlanId,
      planDate: normalizedPlanDate,
      dueAt: task.dueAt || toDueIso(normalizedPlanDate, '23:59'),
      createdAt: task.createdAt || new Date().toISOString(),
      longTaskId: task.longTaskId ?? null,
    }
  })
}

function normalizeShortPlans(plans: ShortPlan[]) {
  return plans.map((plan) => {
    const createdAt = plan.createdAt || new Date().toISOString()
    const derivedDate = formatPlanDate(new Date(createdAt))
    return {
      ...plan,
      name: plan.name?.trim() || '未命名计划',
      planDate: plan.planDate || derivedDate,
      createdAt,
    }
  })
}

export function reconcileShortPlanData(shortPlans: ShortPlan[], shortTasks: ShortTask[]) {
  const normalizedPlans = normalizeShortPlans(shortPlans)
  const normalizedTasks = normalizeShortTasks(shortTasks)
  const planMap = new Map(normalizedPlans.map(plan => [plan.id, plan]))

  for (const task of normalizedTasks) {
    if (!planMap.has(task.planId)) {
      planMap.set(task.planId, {
        id: task.planId,
        name: planTitle(task.planDate),
        planDate: task.planDate,
        createdAt: task.createdAt,
      })
    }
  }

  return {
    plans: [...planMap.values()].sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    tasks: normalizedTasks,
  }
}

export function normalizeLongTasks(tasks: LongTask[]) {
  return tasks.map(task => ({
    ...task,
    progress: typeof task.progress === 'number' ? Math.max(0, Math.min(100, task.progress)) : 0,
    progressMode: task.progressMode ?? 'linked',
    completed: task.completed ?? false,
    delayedAt: task.delayedAt ?? null,
  }))
}

function parseInputDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return null
  const [, year, month, day] = match
  return new Date(Number(year), Number(month) - 1, Number(day), 0, 0, 0, 0)
}

export function timeProgress(task: LongTask, now = new Date()) {
  if (task.completed) return 100

  const start = parseInputDate(task.start)
  const end = parseInputDate(task.end)
  if (!start || !end) return task.progress

  const endExclusive = new Date(end)
  endExclusive.setDate(endExclusive.getDate() + 1)

  const total = Math.max(1, endExclusive.getTime() - start.getTime())
  const elapsed = now.getTime() - start.getTime()
  return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)))
}

export function createBrowserPlannerApi(): PlannerApi {
  const read = (): PlannerData => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) throw new Error('No local data')
      return JSON.parse(raw) as PlannerData
    } catch {
      return {
        shortPlans: [],
        shortTasks: [],
        longTasks: [],
        notifiedTaskIds: [],
        preferences: DEFAULT_PREFERENCES,
      }
    }
  }

  const write = (data: PlannerData) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }

  return {
    getData: async () => read(),
    saveShortPlans: async (plans) => {
      const data = read()
      write({ ...data, shortPlans: plans })
      return plans
    },
    saveShortTasks: async (tasks) => {
      const data = read()
      write({ ...data, shortTasks: tasks })
      return tasks
    },
    saveLongTasks: async (tasks) => {
      const data = read()
      write({ ...data, longTasks: tasks })
      return tasks
    },
    savePreferences: async (preferences) => {
      const data = read()
      const normalized = sanitizePreferences(preferences)
      write({ ...data, preferences: normalized })
      return normalized
    },
    setMini: () => undefined,
    notifyFocus: () => undefined,
    celebrate: () => undefined,
  }
}


export type Period = '今天' | '明天' | '未来七天' | '全部'

export function dayOffset(now: Date, days: number) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days)
}

export function matchesPeriod(dueAt: string, period: Period, now: Date) {
  const due = new Date(dueAt)
  if (period === '全部') return true
  if (period === '今天') return due < dayOffset(now, 1)
  const tomorrow = dayOffset(now, 1)
  return due >= tomorrow && due < dayOffset(now, period === '明天' ? 2 : 8)
}

export function compareTasks(a: ShortTask, b: ShortTask, priority: boolean) {
  return Number(!!b.pinned) - Number(!!a.pinned)
    || (priority ? b.priority - a.priority : 0)
    || a.dueAt.localeCompare(b.dueAt)
    || b.priority - a.priority
}

export function taskTime(task: ShortTask, now: Date) {
  const date = new Date(task.dueAt)
  const day = formatPlanDate(date) === formatPlanDate(now) ? '' : (date.getMonth() + 1) + '/' + date.getDate() + ' '
  return day + toInputTime(task.dueAt)
}
