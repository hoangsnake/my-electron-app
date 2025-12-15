import { useEffect, useState } from 'react'
import type { WindowState } from '../../../preload/index.d'

function WindowControls(): React.JSX.Element {
  const [overlayVisible, setOverlayVisible] = useState(false)
  const [skipTaskbar, setSkipTaskbar] = useState(false)
  const [taskbarProgress, setTaskbarProgressValue] = useState<number | null>(null)
  const [state, setState] = useState<WindowState | null>(null)
  const [loading, setLoading] = useState(false)
  const [openingPage, setOpeningPage] = useState<string | null>(null)

  const refreshState = async () => {
    const next = await window.api.getWindowState()
    setState(next)
    setOverlayVisible(next.overlay.visible)
    setSkipTaskbar(next.main.skipTaskbar)
  }

  useEffect(() => {
    refreshState().catch(() => {})
  }, [])

  const handleToggleOverlay = async () => {
    setLoading(true)
    try {
      const res = await window.api.toggleOverlay()
      setOverlayVisible(res.visible)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleTaskbar = async () => {
    setLoading(true)
    try {
      const res = await window.api.toggleTaskbar()
      setSkipTaskbar(res.skip)
    } finally {
      setLoading(false)
    }
  }

  const handleSetProgress = async (val: number | null) => {
    setLoading(true)
    try {
      await window.api.setTaskbarProgress(val)
      setTaskbarProgressValue(val)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenPageWindow = async (page: string) => {
    setOpeningPage(page)
    try {
      await window.api.openPageWindow(page)
    } finally {
      setOpeningPage(null)
    }
  }

  return (
    <div className="window-controls">
      <div className="native-header">
        <h2>Window & Tray Controls</h2>
        <button className="btn btn-secondary" onClick={refreshState} disabled={loading}>
          Làm mới
        </button>
      </div>

      <div className="controls-grid">
        <div className="control-card">
          <div className="control-title">Overlay Window</div>
          <p className="control-desc">Cửa sổ luôn nổi, bỏ qua taskbar.</p>
          <button className="btn btn-primary" onClick={handleToggleOverlay} disabled={loading}>
            {overlayVisible ? 'Ẩn overlay' : 'Hiển thị overlay'}
          </button>
        </div>

        <div className="control-card">
          <div className="control-title">Taskbar</div>
          <p className="control-desc">Ẩn/hiện biểu tượng cửa sổ chính trên taskbar.</p>
          <button className="btn btn-primary" onClick={handleToggleTaskbar} disabled={loading}>
            {skipTaskbar ? 'Hiện trên taskbar' : 'Ẩn khỏi taskbar'}
          </button>
        </div>

        <div className="control-card">
          <div className="control-title">Icon Tray</div>
          <p className="control-desc">Click icon tray để mở cửa sổ chính, menu bật/tắt overlay.</p>
          <div className="status-label">{state?.tray ? 'Tray đang hoạt động' : 'Chưa tạo tray'}</div>
        </div>

        <div className="control-card">
          <div className="control-title">Taskbar Progress</div>
          <p className="control-desc">Thiết lập progress bar trên taskbar (Windows).</p>
          <div className="btn-group">
            <button className="btn btn-primary" onClick={() => handleSetProgress(0.3)} disabled={loading}>
              30%
            </button>
            <button className="btn btn-primary" onClick={() => handleSetProgress(0.7)} disabled={loading}>
              70%
            </button>
            <button className="btn btn-secondary" onClick={() => handleSetProgress(null)} disabled={loading}>
              Xóa
            </button>
          </div>
          <div className="status-label">
            {taskbarProgress === null ? 'Đang tắt' : `Đang đặt: ${Math.round(taskbarProgress * 100)}%`}
          </div>
        </div>

        <div className="control-card">
          <div className="control-title">Cửa sổ phụ</div>
          <p className="control-desc">Mở thêm cửa sổ Settings hoặc Logs tách khỏi main.</p>
          <div className="btn-group">
            <button
              className="btn btn-primary"
              onClick={() => handleOpenPageWindow('settings')}
              disabled={!!openingPage}
            >
              {openingPage === 'settings' ? 'Đang mở...' : 'Mở Settings'}
            </button>
            <button
              className="btn btn-primary"
              onClick={() => handleOpenPageWindow('logs')}
              disabled={!!openingPage}
            >
              {openingPage === 'logs' ? 'Đang mở...' : 'Mở Logs'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WindowControls

