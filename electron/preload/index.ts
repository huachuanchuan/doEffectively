import { ipcRenderer, contextBridge } from 'electron'

contextBridge.exposeInMainWorld('plannerApi', {
  sync: (action: string, data?: unknown) => ipcRenderer.invoke('planner:sync', action, data),
  onChanged: (listener: (items: unknown) => void) => {
    const receive = (_event: Electron.IpcRendererEvent, items: unknown) => listener(items)
    ipcRenderer.on('planner:changed', receive)
    return () => ipcRenderer.removeListener('planner:changed', receive)
  },
  onWallpaper: (listener: (color: string | null) => void) => {
    const receive = (_event: Electron.IpcRendererEvent, color: string | null) => listener(color)
    ipcRenderer.on('planner:wallpaper', receive)
    ipcRenderer.send('planner:request-wallpaper')
    return () => ipcRenderer.removeListener('planner:wallpaper', receive)
  },
  setMini: (mini: boolean) => ipcRenderer.send('planner:set-mini', mini),
  notifyFocus: (rest: boolean) => ipcRenderer.send('planner:focus-finished', rest),
  getData: () => ipcRenderer.invoke('planner:get-data'),
  saveShortPlans: (plans: unknown[]) => ipcRenderer.invoke('planner:save-short-plans', plans),
  saveShortTasks: (tasks: unknown[]) => ipcRenderer.invoke('planner:save-short-tasks', tasks),
  saveLongTasks: (tasks: unknown[]) => ipcRenderer.invoke('planner:save-long-tasks', tasks),
  savePreferences: (preferences: unknown) => ipcRenderer.invoke('planner:save-preferences', preferences),
  celebrate: () => ipcRenderer.send('planner:celebrate'),
})
