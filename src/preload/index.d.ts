import { ElectronAPI } from '@electron-toolkit/preload'

export interface UpdateStatus {
  status: 'checking' | 'available' | 'not-available' | 'downloaded' | 'error' | 'dev-mode'
  version?: string
  releaseDate?: string
  message?: string
}

export interface UpdateProgress {
  percent: number
  transferred: number
  total: number
}

export interface WindowState {
  main: {
    exists: boolean
    skipTaskbar: boolean
    visible: boolean
  }
  overlay: {
    exists: boolean
    visible: boolean
    alwaysOnTop: boolean
  }
  tray: boolean
  env: 'dev' | 'prod'
}

export interface AppAPI {
  getAppVersion: () => Promise<string>
  checkForUpdates: () => Promise<{ status: string; message?: string }>
  downloadUpdate: () => Promise<{ status: string; message?: string }>
  installUpdate: () => Promise<{ status: string }>
  onUpdateStatus: (callback: (status: UpdateStatus) => void) => void
  onUpdateProgress: (callback: (progress: UpdateProgress) => void) => void
  removeUpdateListeners: () => void
  getNativeInfo: () => Promise<{ success: boolean; info?: string; error?: string }>
  toggleOverlay: (force?: boolean) => Promise<{ visible: boolean }>
  toggleTaskbar: (skip?: boolean) => Promise<{ skip: boolean }>
  setTaskbarProgress: (progress?: number | null) => Promise<{ success: boolean }>
  showMainWindow: () => Promise<{ success: boolean }>
  hideMainWindow: () => Promise<{ success: boolean }>
  getWindowState: () => Promise<WindowState>
  openPageWindow: (page: string) => Promise<{ success: boolean }>
  closePageWindow: (page: string) => Promise<{ success: boolean }>
  getAutoStart: () => Promise<{ enabled: boolean }>
  setAutoStart: (enabled: boolean) => Promise<{ success: boolean }>
  onCheckReminders: (callback: () => void) => void
  sendReminderTask: (task: any) => void
  onOpenTask: (callback: (taskId: string) => void) => void
  removeReminderListeners: () => void
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: AppAPI
  }
}
