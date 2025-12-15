import { app, shell, BrowserWindow, ipcMain, globalShortcut } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { autoUpdater } from 'electron-updater'
import icon from '../../resources/icon.png?asset'
import {
  createOrGetTray,
  describeWindows,
  focusOrCreateMainWindow,
  openPageWindow,
  setMainWindow,
  setTaskbarProgress,
  toggleMainSkipTaskbar,
  toggleOverlayWindow,
  closePageWindow
} from './windowManager'
import {
  startReminderService,
  setMainWindowForReminders,
  showReminderNotification
} from './reminderService'

let mainWindow: BrowserWindow | null = null
let appQuiting = false

function createWindow(): void {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Minimize to tray instead of closing
  mainWindow.on('close', (event) => {
    // Check if we should minimize to tray
    const shouldMinimizeToTray = true // Can be controlled by settings
    if (shouldMinimizeToTray && !appQuiting) {
      event.preventDefault()
      mainWindow?.hide()
    }
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  setMainWindow(mainWindow)
  setMainWindowForReminders(mainWindow)
}

// Auto Updater Configuration
autoUpdater.autoDownload = false
autoUpdater.autoInstallOnAppQuit = true
// Allow overriding feed URL via env (useful for staging/prod separation)
if (process.env.APP_UPDATE_URL) {
  try {
    // `electron-updater` expects a provider for custom feeds.
    autoUpdater.setFeedURL({ provider: 'custom', url: process.env.APP_UPDATE_URL as string })
  } catch (error) {
    console.error('Failed to set auto-update feed URL:', error)
  }
}

// Auto Updater Events
autoUpdater.on('checking-for-update', () => {
  console.log('Checking for update...')
  mainWindow?.webContents.send('update-status', { status: 'checking' })
})

autoUpdater.on('update-available', (info) => {
  console.log('Update available:', info.version)
  mainWindow?.webContents.send('update-status', {
    status: 'available',
    version: info.version,
    releaseDate: info.releaseDate
  })
})

autoUpdater.on('update-not-available', () => {
  console.log('Update not available')
  mainWindow?.webContents.send('update-status', { status: 'not-available' })
})

autoUpdater.on('error', (error) => {
  console.error('Update error:', error)
  mainWindow?.webContents.send('update-status', {
    status: 'error',
    message: error.message
  })
})

autoUpdater.on('download-progress', (progress) => {
  mainWindow?.webContents.send('update-progress', {
    percent: progress.percent,
    transferred: progress.transferred,
    total: progress.total
  })
})

autoUpdater.on('update-downloaded', (info) => {
  console.log('Update downloaded:', info.version)
  mainWindow?.webContents.send('update-status', {
    status: 'downloaded',
    version: info.version
  })
})

// IPC Handlers
ipcMain.handle('app-version', () => {
  return app.getVersion()
})

ipcMain.handle('check-for-updates', async () => {
  if (is.dev) {
    return { status: 'dev-mode' }
  }
  try {
    await autoUpdater.checkForUpdates()
    return { status: 'checking' }
  } catch (error) {
    return { status: 'error', message: (error as Error).message }
  }
})

ipcMain.handle('download-update', async () => {
  if (is.dev) {
    return { status: 'dev-mode' }
  }
  try {
    await autoUpdater.downloadUpdate()
    return { status: 'downloading' }
  } catch (error) {
    return { status: 'error', message: (error as Error).message }
  }
})

ipcMain.handle('install-update', () => {
  if (is.dev) {
    return { status: 'dev-mode' }
  }
  autoUpdater.quitAndInstall(false, true)
  return { status: 'installing' }
})

ipcMain.handle('get-native-info', async () => {
  try {
    // Try to load native module from different possible locations
    let nativeModule
    const appPath = app.getAppPath()
    const possiblePaths = [
      // Dev paths (ts source & transpiled output)
      join(appPath, 'src/native/build/Release/native_module.node'),
      join(process.cwd(), 'src/native/build/Release/native_module.node'),
      join(__dirname, '../../src/native/build/Release/native_module.node'),
      // Legacy paths (if copied to root)
      join(__dirname, '../../native/build/Release/native_module.node'),
      join(__dirname, '../native/build/Release/native_module.node'),
      // Packaged app resources
      join(process.resourcesPath, 'native/build/Release/native_module.node'),
      // Fallback to node_modules/require resolution
      'native_module'
    ]

    let loaded = false
    for (const path of possiblePaths) {
      try {
        nativeModule = require(path)
        loaded = true
        break
      } catch {
        // Continue to next path
      }
    }

    if (!loaded) {
      throw new Error('Native module not found. Run "npm run native:build" to build it.')
    }

    return {
      success: true,
      info: nativeModule.getSystemInfo ? nativeModule.getSystemInfo() : 'Native module loaded'
    }
  } catch (error) {
    return {
      success: false,
      error: (error as Error).message
    }
  }
})

// Window management IPC
ipcMain.handle('window:toggle-overlay', (_event, force?: boolean) => {
  return { visible: toggleOverlayWindow(force) }
})

ipcMain.handle('window:toggle-taskbar', (_event, skip?: boolean) => {
  return { skip: toggleMainSkipTaskbar(skip) }
})

ipcMain.handle('window:set-progress', (_event, progress?: number | null) => {
  // Expect 0..1; null/undefined clears
  setTaskbarProgress(progress)
  return { success: true }
})

// Reminder notifications from renderer
ipcMain.on('reminder:show-notification', (_event, task) => {
  // Defensive: only attempt if task object exists
  if (task) {
    showReminderNotification(task)
  }
})

// Open/close secondary page windows (e.g., Settings, Logs)
ipcMain.handle('window:open-page', (_event, page: string) => {
  openPageWindow(page)
  return { success: true }
})

ipcMain.handle('window:close-page', (_event, page: string) => {
  const closed = closePageWindow(page)
  return { success: closed }
})

ipcMain.handle('window:show-main', () => {
  const win = focusOrCreateMainWindow()
  return { success: !!win }
})

ipcMain.handle('window:hide-main', () => {
  if (mainWindow) {
    mainWindow.hide()
    return { success: true }
  }
  return { success: false }
})

ipcMain.handle('window:state', () => {
  return describeWindows()
})

// Global Shortcuts
const setupGlobalShortcuts = () => {
  // Ctrl+Shift+O: Open app
  globalShortcut.register('CommandOrControl+Shift+O', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
    } else {
      createWindow()
    }
  })

  // Ctrl+Shift+T: Quick add task
  globalShortcut.register('CommandOrControl+Shift+T', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
      mainWindow.webContents.send('tray:quick-add-task')
    } else {
      createWindow()
      // mainWindow should be initialized by createWindow(); assert non-null for the one-time handler
      mainWindow!.webContents.once('did-finish-load', () => {
        mainWindow!.webContents.send('tray:quick-add-task')
      })
    }
  })
}

// Auto Start
const setupAutoStart = () => {
  // Enable auto start by default
  app.setLoginItemSettings({
    openAtLogin: true,
    openAsHidden: false,
    name: 'APP Quản Lý Công Việc',
    path: app.getPath('exe')
  })
}

// IPC handlers for auto start
ipcMain.handle('auto-start:get', () => {
  const settings = app.getLoginItemSettings()
  return {
    enabled: settings.openAtLogin
  }
})

ipcMain.handle('auto-start:set', (_event, enabled: boolean) => {
  app.setLoginItemSettings({
    openAtLogin: enabled,
    openAsHidden: false,
    name: 'APP Quản Lý Công Việc',
    path: app.getPath('exe')
  })
  return { success: true }
})

// IPC handler for quick add task from tray
ipcMain.on('tray:quick-add-task', () => {
  if (mainWindow) {
    mainWindow.webContents.send('tray:quick-add-task')
  }
})

// Cleanup shortcuts on app quit
app.on('will-quit', () => {
  appQuiting = true
  globalShortcut.unregisterAll()
})

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron.app')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  createWindow()
  createOrGetTray()
  startReminderService()
  setupGlobalShortcuts()
  setupAutoStart()

  // Check for updates on startup (only in production)
  if (!is.dev) {
    // Wait a bit before checking for updates
    setTimeout(() => {
      autoUpdater.checkForUpdates().catch((error) => {
        console.error('Failed to check for updates:', error)
      })
    }, 3000)
  }

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
// On Windows/Linux, keep app running in tray for reminders
app.on('window-all-closed', () => {
  // Don't quit - keep running in tray for reminders
  // User can quit from tray menu
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
