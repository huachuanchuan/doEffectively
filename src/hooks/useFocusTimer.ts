import { useEffect, useState } from 'react'

const FOCUS = 25 * 60
const REST = 5 * 60

export function useFocusTimer(notify: PlannerApi['notifyFocus']) {
  const [taskId, setTaskId] = useState('')
  const [rest, setRest] = useState(false)
  const [deadline, setDeadline] = useState(0)
  const [seconds, setSeconds] = useState(FOCUS)
  const [finished, setFinished] = useState(false)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (!deadline) return
    const tick = () => {
      const remaining = Math.ceil((deadline - Date.now()) / 1000)
      if (remaining > 0) {
        setSeconds(remaining)
        return
      }
      window.clearInterval(interval)
      setDeadline(0)
      setSeconds(rest ? FOCUS : REST)
      setRest(!rest)
      setFinished(true)
      notify(rest)
    }
    const interval = window.setInterval(tick, 250)
    return () => window.clearInterval(interval)
  }, [deadline, rest, notify])

  function start(id: string) {
    setTaskId(id)
    setPaused(false)
    setSeconds(FOCUS)
    setRest(false)
    setFinished(false)
    setDeadline(Date.now() + FOCUS * 1000)
  }
  function toggle() {
    setFinished(false)
    setPaused(!!deadline)
    if (deadline) {
      setSeconds(Math.max(1, Math.ceil((deadline - Date.now()) / 1000)))
      setDeadline(0)
    } else {
      setDeadline(Date.now() + seconds * 1000)
    }
  }
  function stop() {
    setPaused(false)
    setDeadline(0)
    setSeconds(FOCUS)
    setRest(false)
    setFinished(false)
    setTaskId('')
  }
  const label = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
  const duration = rest ? REST : FOCUS
  return {
    taskId, setTaskId, label, rest, finished, running: !!deadline,
    active: !!deadline || finished || paused,
    progress: 1 - seconds / duration, start, toggle, stop,
  }
}
