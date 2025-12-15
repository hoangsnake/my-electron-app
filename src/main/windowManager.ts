import { BrowserWindow, Menu, Tray, app } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'

let mainWindow: BrowserWindow | null = null
let overlayWindow: BrowserWindow | null = null
let tray: Tray | null = null
let mainSkipTaskbar = false
const pageWindows = new Map<string, BrowserWindow>()

const getTrayIconPath = () => {
  if (app.isPackaged) {
    return join(process.resourcesPath, 'icon.png')
  }
  // Dev: use repository resource
  return join(process.cwd(), 'resources', 'icon.png')
}

export const setMainWindow = (win: BrowserWindow) => {
  mainWindow = win
  mainSkipTaskbar = false
  mainWindow.on('closed', () => {
    mainWindow = null
    mainSkipTaskbar = false
  })
}

export const getMainWindow = () => mainWindow

export const focusOrCreateMainWindow = () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.show()
    mainWindow.focus()
    return mainWindow
  }
  return null
}

export const toggleMainSkipTaskbar = (skip?: boolean) => {
  if (!mainWindow) return false
  const next = typeof skip === 'boolean' ? skip : !mainSkipTaskbar
  mainWindow.setSkipTaskbar(next)
  mainSkipTaskbar = next
  return mainSkipTaskbar
}

export const setTaskbarProgress = (progress?: number | null) => {
  if (!mainWindow) return
  if (progress === null || progress === undefined) {
    mainWindow.setProgressBar(-1)
    return
  }
  const clamped = Math.max(0, Math.min(progress, 1))
  mainWindow.setProgressBar(clamped)
}

// Create or focus a secondary window for a specific page (e.g., Settings, Logs)
export const openPageWindow = (page: string) => {
  const existing = pageWindows.get(page)
  if (existing && !existing.isDestroyed()) {
    if (existing.isMinimized()) existing.restore()
    existing.show()
    existing.focus()
    return existing
  }

  const win = new BrowserWindow({
    width: 900,
    height: 700,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon: getTrayIconPath() } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  const loadUrl = () => {
    const pageQuery = `?page=${encodeURIComponent(page)}`
    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
      return `${process.env['ELECTRON_RENDERER_URL']}${pageQuery}`
    }
    return `file://${join(__dirname, '../renderer/index.html')}${pageQuery}`
  }

  win.loadURL(loadUrl()).catch(() => {})

  win.on('ready-to-show', () => {
    win.show()
  })

  win.on('closed', () => {
    pageWindows.delete(page)
  })

  pageWindows.set(page, win)
  return win
}

export const closePageWindow = (page: string) => {
  const win = pageWindows.get(page)
  if (win && !win.isDestroyed()) {
    win.close()
    pageWindows.delete(page)
    return true
  }
  return false
}

const buildOverlayHtml = () => {
  const bodyStyle =
    'margin:0;padding:12px;font-family:Inter,Segoe UI,Arial;backdrop-filter:blur(6px);color:#fff;' +
    'background:rgba(0,0,0,0.55);'
  return `data:text/html,
    <html>
      <body style="${bodyStyle}">
        <div style="font-size:14px;font-weight:600;">Overlay đang chạy</div>
        <div style="margin-top:6px;font-size:12px;">Always on top, skip taskbar</div>
      </body>
    </html>`
}

export const toggleOverlayWindow = (show?: boolean) => {
  if (show === false && overlayWindow) {
    overlayWindow.hide()
    return false
  }

  if (!overlayWindow) {
    overlayWindow = new BrowserWindow({
      width: 320,
      height: 120,
      show: false,
      frame: false,
      transparent: true,
      resizable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      focusable: true,
      webPreferences: {
        sandbox: false
      }
    })

    overlayWindow.loadURL(buildOverlayHtml()).catch(() => {})

    overlayWindow.on('closed', () => {
      overlayWindow = null
    })
  }

  if (overlayWindow.isVisible()) {
    overlayWindow.hide()
    return false
  }

  overlayWindow.showInactive()
  overlayWindow.focus()
  return true
}

export const createOrGetTray = () => {
  if (tray) return tray
  tray = new Tray(getTrayIconPath())

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Mở app',
      click: () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore()
          mainWindow.show()
          mainWindow.focus()
        }
      }
    },
    {
      label: 'Thêm task nhanh',
      click: () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore()
          mainWindow.show()
          mainWindow.focus()
          // Send message to renderer to open quick add
          mainWindow.webContents.send('tray:quick-add-task')
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Thoát app',
      click: () => {
        app.quit()
      }
    }
  ])

  tray.setToolTip('APP Quản Lý Công Việc')
  tray.setContextMenu(contextMenu)
  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
    }
  })

  return tray
}

export const disposeTray = () => {
  tray?.destroy()
  tray = null
}

export const getOverlayState = () => {
  return overlayWindow?.isVisible() ?? false
}

// Helper for dev logging overlay window status
export const describeWindows = () => {
  return {
    main: {
      exists: !!mainWindow,
      skipTaskbar: mainSkipTaskbar,
      visible: mainWindow?.isVisible() ?? false
    },
    overlay: {
      exists: !!overlayWindow,
      visible: overlayWindow?.isVisible() ?? false,
      alwaysOnTop: overlayWindow?.isAlwaysOnTop() ?? false
    },
    tray: !!tray,
    env: is.dev ? 'dev' : 'prod'
  }
}

