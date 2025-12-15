import { useState, useEffect } from 'react'
import { exportService } from '../services/dataService'

interface Settings {
  autoCheckUpdates: boolean
  minimizeToTray: boolean
  startMinimized: boolean
  theme: 'light' | 'dark' | 'auto'
  language: string
  autoBackup: boolean
  autoStart: boolean
  defaultReminderTime: number // minutes: 5, 15, 30, 60
  shortcuts: {
    openApp: string
    quickAddTask: string
  }
}

function Settings(): React.JSX.Element {
  const [settings, setSettings] = useState<Settings>({
    autoCheckUpdates: true,
    minimizeToTray: true,
    startMinimized: false,
    theme: 'auto',
    language: 'vi',
    autoBackup: true,
    autoStart: true,
    defaultReminderTime: 15,
    shortcuts: {
      openApp: 'CommandOrControl+Shift+O',
      quickAddTask: 'CommandOrControl+Shift+T'
    }
  })
  const [saved, setSaved] = useState(false)
  const [storageInfo, setStorageInfo] = useState({ size: 0, tasks: 0, projects: 0, tags: 0 })
  const [importStatus, setImportStatus] = useState<{ success: boolean; message?: string } | null>(null)

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('app-settings-v2')
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings)
        setSettings((prev) => ({ ...prev, ...parsed }))
      } catch {
        // Use defaults
      }
    }

    // Load auto start setting
    window.api
      .getAutoStart()
      .then((result) => {
        setSettings((prev) => ({ ...prev, autoStart: result.enabled }))
      })
      .catch(() => {
        // ignore if API unavailable
      })
    
    // Load storage info
    updateStorageInfo()
  }, [])

  // Apply theme
  useEffect(() => {
    applyTheme(settings.theme)
  }, [settings.theme])

  const applyTheme = (theme: 'light' | 'dark' | 'auto') => {
    const root = document.documentElement
    if (theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.classList.toggle('dark-mode', prefersDark)
    } else {
      root.classList.toggle('dark-mode', theme === 'dark')
    }
  }

  useEffect(() => {
    // Auto backup if enabled
    if (settings.autoBackup) {
      const lastBackup = localStorage.getItem('last-auto-backup')
      const now = new Date().toISOString().split('T')[0]
      if (lastBackup !== now) {
        // Silent backup - don't trigger download, just save to localStorage as backup
        const backupData = exportService.exportJSON()
        localStorage.setItem(`backup-${now}`, backupData)
        localStorage.setItem('last-auto-backup', now)
        // Keep only last 7 days of backups
        for (let i = 1; i <= 7; i++) {
          const date = new Date()
          date.setDate(date.getDate() - i)
          const backupKey = `backup-${date.toISOString().split('T')[0]}`
          if (localStorage.getItem(backupKey)) {
            // Keep it
          }
        }
      }
    }
  }, [settings.autoBackup])

  const updateStorageInfo = () => {
    const info = exportService.getStorageInfo()
    setStorageInfo(info)
  }

  const handleChange = async (key: keyof Settings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
    setSaved(false)

    // Apply theme immediately
    if (key === 'theme') {
      applyTheme(value)
    }

    // Handle auto start change immediately
    if (key === 'autoStart') {
      await window.api.setAutoStart(value)
    }
  }

  const handleSave = () => {
    localStorage.setItem('app-settings-v2', JSON.stringify(settings))
    // Also save default reminder time separately for quick access
    localStorage.setItem('default-reminder-time', settings.defaultReminderTime.toString())
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = async () => {
    const defaults: Settings = {
      autoCheckUpdates: true,
      minimizeToTray: true,
      startMinimized: false,
      theme: 'auto',
      language: 'vi',
      autoBackup: true,
      autoStart: true,
      defaultReminderTime: 15,
      shortcuts: {
        openApp: 'CommandOrControl+Shift+O',
        quickAddTask: 'CommandOrControl+Shift+T'
      }
    }
    setSettings(defaults)
    localStorage.setItem('app-settings-v2', JSON.stringify(defaults))
    localStorage.setItem('default-reminder-time', '15')
    applyTheme(defaults.theme)
    await window.api.setAutoStart(defaults.autoStart)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleExportJSON = () => {
    exportService.downloadJSON()
    setImportStatus({ success: true, message: 'Đã xuất file JSON thành công!' })
    setTimeout(() => setImportStatus(null), 3000)
    updateStorageInfo()
  }

  const handleExportCSV = () => {
    exportService.downloadCSV()
    setImportStatus({ success: true, message: 'Đã xuất file CSV thành công!' })
    setTimeout(() => setImportStatus(null), 3000)
  }

  const handleImportJSON = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const json = e.target?.result as string
        const result = exportService.importJSON(json)
        if (result.success) {
          setImportStatus({ success: true, message: 'Đã nhập dữ liệu thành công!' })
          updateStorageInfo()
          // Reload page to show new data
          setTimeout(() => {
            window.location.reload()
          }, 1500)
        } else {
          setImportStatus({ success: false, message: result.error || 'Lỗi khi nhập dữ liệu' })
        }
      } catch (error) {
        setImportStatus({ success: false, message: 'Lỗi khi đọc file' })
      }
      setTimeout(() => setImportStatus(null), 3000)
    }
    reader.readAsText(file)
    // Reset input
    event.target.value = ''
  }

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const formatShortcut = (shortcut: string): string => {
    const isMac = window.electron?.process?.platform === 'darwin'
    return shortcut
      .replace('CommandOrControl', isMac ? '⌘' : 'Ctrl')
      .replace('Shift', 'Shift')
      .replace('Alt', 'Alt')
      .split('+')
      .map((s) => s.trim())
      .join(' + ')
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Cài đặt</h1>
        <p>Tùy chỉnh hành vi và giao diện ứng dụng</p>
      </div>

      <div className="page-sections">
        <div className="section">
          <h2>Cập nhật tự động</h2>
          <div className="setting-item">
            <div className="setting-info">
              <label className="setting-label">Tự động kiểm tra cập nhật</label>
              <p className="setting-description">Kiểm tra cập nhật khi khởi động ứng dụng</p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.autoCheckUpdates}
                onChange={(e) => handleChange('autoCheckUpdates', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>

        <div className="section">
          <h2>Hành vi cửa sổ</h2>
          <div className="setting-item">
            <div className="setting-info">
              <label className="setting-label">Thu nhỏ vào khay hệ thống</label>
              <p className="setting-description">Khi đóng cửa sổ, ứng dụng sẽ thu nhỏ vào tray</p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.minimizeToTray}
                onChange={(e) => handleChange('minimizeToTray', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label className="setting-label">Khởi động ở chế độ thu nhỏ</label>
              <p className="setting-description">Ứng dụng sẽ khởi động ở chế độ thu nhỏ</p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.startMinimized}
                onChange={(e) => handleChange('startMinimized', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>

        <div className="section">
          <h2>Giao diện</h2>
          <div className="setting-item">
            <div className="setting-info">
              <label className="setting-label">Chế độ giao diện</label>
              <p className="setting-description">Chọn chế độ sáng, tối hoặc tự động theo hệ thống</p>
            </div>
            <div className="theme-selector">
              <button
                className={`theme-option ${settings.theme === 'light' ? 'active' : ''}`}
                onClick={() => handleChange('theme', 'light')}
              >
                ☀️ Sáng
              </button>
              <button
                className={`theme-option ${settings.theme === 'dark' ? 'active' : ''}`}
                onClick={() => handleChange('theme', 'dark')}
              >
                🌙 Tối
              </button>
              <button
                className={`theme-option ${settings.theme === 'auto' ? 'active' : ''}`}
                onClick={() => handleChange('theme', 'auto')}
              >
                🔄 Tự động
              </button>
            </div>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label className="setting-label">Ngôn ngữ</label>
              <p className="setting-description">Chọn ngôn ngữ hiển thị</p>
            </div>
            <select
              className="setting-select"
              value={settings.language}
              onChange={(e) => handleChange('language', e.target.value)}
            >
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div className="section">
          <h2>Nhắc nhở</h2>
          <div className="setting-item">
            <div className="setting-info">
              <label className="setting-label">Thời gian nhắc mặc định</label>
              <p className="setting-description">Thời gian nhắc trước deadline khi tạo task mới</p>
            </div>
            <select
              className="setting-select"
              value={settings.defaultReminderTime}
              onChange={(e) => handleChange('defaultReminderTime', parseInt(e.target.value))}
            >
              <option value={5}>5 phút</option>
              <option value={15}>15 phút</option>
              <option value={30}>30 phút</option>
              <option value={60}>1 giờ</option>
            </select>
          </div>
        </div>

        <div className="section">
          <h2>Phím tắt</h2>
          <div className="shortcuts-manager">
            <div className="shortcut-item-editable">
              <div className="shortcut-info">
                <label className="shortcut-label">Mở app</label>
                <p className="shortcut-description">Phím tắt để mở/đưa app lên trước</p>
              </div>
              <div className="shortcut-input-wrapper">
                <kbd className="shortcut-display">{formatShortcut(settings.shortcuts.openApp)}</kbd>
                <button
                  className="btn btn-secondary btn-small"
                  onClick={() => {
                    alert('Phím tắt hiện tại: Ctrl+Shift+O (Windows/Linux) hoặc ⌘+Shift+O (macOS)\nTùy chỉnh phím tắt sẽ được thêm trong phiên bản sau.')
                  }}
                >
                  Tùy chỉnh
                </button>
              </div>
            </div>

            <div className="shortcut-item-editable">
              <div className="shortcut-info">
                <label className="shortcut-label">Thêm task nhanh</label>
                <p className="shortcut-description">Phím tắt để mở form thêm task nhanh</p>
              </div>
              <div className="shortcut-input-wrapper">
                <kbd className="shortcut-display">{formatShortcut(settings.shortcuts.quickAddTask)}</kbd>
                <button
                  className="btn btn-secondary btn-small"
                  onClick={() => {
                    alert('Phím tắt hiện tại: Ctrl+Shift+T (Windows/Linux) hoặc ⌘+Shift+T (macOS)\nTùy chỉnh phím tắt sẽ được thêm trong phiên bản sau.')
                  }}
                >
                  Tùy chỉnh
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="section">
          <h2>Lưu trữ dữ liệu</h2>
          <div className="storage-info">
            <div className="storage-item">
              <span className="storage-label">Dung lượng:</span>
              <span className="storage-value">{formatBytes(storageInfo.size)}</span>
            </div>
            <div className="storage-item">
              <span className="storage-label">Số task:</span>
              <span className="storage-value">{storageInfo.tasks}</span>
            </div>
            <div className="storage-item">
              <span className="storage-label">Số dự án:</span>
              <span className="storage-value">{storageInfo.projects}</span>
            </div>
            <div className="storage-item">
              <span className="storage-label">Số tag:</span>
              <span className="storage-value">{storageInfo.tags}</span>
            </div>
          </div>
          <div className="storage-note">
            <p>💾 Dữ liệu được lưu trữ local trên máy tính, không cần internet. Dữ liệu tự động tải khi mở app.</p>
          </div>
        </div>

        <div className="section">
          <h2>Sao lưu & Khôi phục</h2>
          <div className="setting-item">
            <div className="setting-info">
              <label className="setting-label">Tự động sao lưu hàng ngày</label>
              <p className="setting-description">Tự động xuất file JSON mỗi ngày để sao lưu dữ liệu</p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.autoBackup}
                onChange={(e) => handleChange('autoBackup', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="backup-actions">
            <div className="backup-group">
              <h3>Xuất dữ liệu</h3>
              <p className="backup-description">Tải file backup để lưu trữ hoặc chuyển sang máy khác</p>
              <div className="backup-buttons">
                <button className="btn btn-primary" onClick={handleExportJSON}>
                  📥 Xuất JSON
                </button>
                <button className="btn btn-secondary" onClick={handleExportCSV}>
                  📊 Xuất CSV
                </button>
              </div>
            </div>

            <div className="backup-group">
              <h3>Nhập dữ liệu</h3>
              <p className="backup-description">Khôi phục dữ liệu từ file JSON đã xuất trước đó</p>
              <div className="backup-buttons">
                <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                  📤 Nhập JSON
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportJSON}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>
          </div>

          {importStatus && (
            <div className={`import-status ${importStatus.success ? 'success' : 'error'}`}>
              {importStatus.success ? '✓' : '✗'} {importStatus.message}
            </div>
          )}
        </div>

        <div className="section">
          <div className="settings-actions">
            <button className="btn btn-primary" onClick={handleSave}>
              {saved ? '✓ Đã lưu' : 'Lưu cài đặt'}
            </button>
            <button className="btn btn-secondary" onClick={handleReset}>
              Đặt lại mặc định
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings

