import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  // Version management
  getAppVersion: () => ipcRenderer.invoke('app-version'),

  // Auto Update
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  downloadUpdate: () => ipcRenderer.invoke('download-update'),
  installUpdate: () => ipcRenderer.invoke('install-update'),
  onUpdateStatus: (callback: (status: any) => void) => {
    ipcRenderer.on('update-status', (_event, status) => callback(status))
  },
  onUpdateProgress: (callback: (progress: any) => void) => {
    ipcRenderer.on('update-progress', (_event, progress) => callback(progress))
  },
  removeUpdateListeners: () => {
    ipcRenderer.removeAllListeners('update-status')
    ipcRenderer.removeAllListeners('update-progress')
  },

  // Native Module
  getNativeInfo: () => ipcRenderer.invoke('get-native-info'),

  // Window / Tray controls
  toggleOverlay: (force?: boolean) => ipcRenderer.invoke('window:toggle-overlay', force),
  toggleTaskbar: (skip?: boolean) => ipcRenderer.invoke('window:toggle-taskbar', skip),
  setTaskbarProgress: (progress?: number | null) =>
    ipcRenderer.invoke('window:set-progress', progress),
  showMainWindow: () => ipcRenderer.invoke('window:show-main'),
  hideMainWindow: () => ipcRenderer.invoke('window:hide-main'),
  getWindowState: () => ipcRenderer.invoke('window:state'),
  openPageWindow: (page: string) => ipcRenderer.invoke('window:open-page', page),
  closePageWindow: (page: string) => ipcRenderer.invoke('window:close-page', page),

  // Reminder Service
  onCheckReminders: (callback: () => void) => {
    ipcRenderer.on('reminder:check-reminders', callback)
  },
  sendReminderTask: (task: any) => {
    ipcRenderer.send('reminder:show-notification', task)
  },
  onOpenTask: (callback: (taskId: string) => void) => {
    ipcRenderer.on('reminder:open-task', (_event, taskId) => callback(taskId))
  },
  removeReminderListeners: () => {
    ipcRenderer.removeAllListeners('reminder:check-reminders')
    ipcRenderer.removeAllListeners('reminder:open-task')
  },

  // Auto Start
  getAutoStart: () => ipcRenderer.invoke('auto-start:get'),
  setAutoStart: (enabled: boolean) => ipcRenderer.invoke('auto-start:set', enabled),

  // Tray Quick Add
  onQuickAddTask: (callback: () => void) => {
    ipcRenderer.on('tray:quick-add-task', callback)
  },
  removeQuickAddListener: () => {
    ipcRenderer.removeAllListeners('tray:quick-add-task')
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
