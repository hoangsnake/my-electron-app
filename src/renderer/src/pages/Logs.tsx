import { useState, useEffect, useRef } from 'react'

interface LogEntry {
  id: number
  timestamp: string
  level: 'info' | 'warn' | 'error' | 'success'
  message: string
}

function Logs(): React.JSX.Element {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [filter, setFilter] = useState<'all' | 'info' | 'warn' | 'error' | 'success'>('all')
  const [autoScroll, setAutoScroll] = useState(true)
  const logsEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Generate sample logs
    const sampleLogs: LogEntry[] = [
      {
        id: 1,
        timestamp: new Date().toLocaleString('vi-VN'),
        level: 'info',
        message: 'Ứng dụng đã khởi động thành công'
      },
      {
        id: 2,
        timestamp: new Date(Date.now() - 5000).toLocaleString('vi-VN'),
        level: 'success',
        message: 'Native module đã được tải thành công'
      },
      {
        id: 3,
        timestamp: new Date(Date.now() - 10000).toLocaleString('vi-VN'),
        level: 'info',
        message: 'Đang kiểm tra cập nhật...'
      },
      {
        id: 4,
        timestamp: new Date(Date.now() - 15000).toLocaleString('vi-VN'),
        level: 'warn',
        message: 'Không tìm thấy cập nhật mới'
      }
    ]
    setLogs(sampleLogs)

    // Simulate new logs
    const interval = setInterval(() => {
      const newLog: LogEntry = {
        id: Date.now(),
        timestamp: new Date().toLocaleString('vi-VN'),
        level: ['info', 'success', 'warn'][Math.floor(Math.random() * 3)] as any,
        message: `Hoạt động hệ thống - ${new Date().toLocaleTimeString('vi-VN')}`
      }
      setLogs((prev) => [...prev, newLog])
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [logs, autoScroll])

  const filteredLogs = filter === 'all' ? logs : logs.filter((log) => log.level === filter)

  const getLogIcon = (level: string) => {
    switch (level) {
      case 'success':
        return '✓'
      case 'warn':
        return '⚠'
      case 'error':
        return '✗'
      default:
        return 'ℹ'
    }
  }

  const handleClearLogs = () => {
    setLogs([])
  }

  const handleExportLogs = () => {
    const logText = logs.map((log) => `[${log.timestamp}] [${log.level.toUpperCase()}] ${log.message}`).join('\n')
    const blob = new Blob([logText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `logs-${new Date().toISOString().split('T')[0]}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Nhật ký hoạt động</h1>
        <p>Xem và quản lý nhật ký hệ thống</p>
      </div>

      <div className="page-sections">
        <div className="section">
          <div className="logs-controls">
            <div className="logs-filters">
              <button
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                Tất cả ({logs.length})
              </button>
              <button
                className={`filter-btn ${filter === 'info' ? 'active' : ''}`}
                onClick={() => setFilter('info')}
              >
                Thông tin
              </button>
              <button
                className={`filter-btn ${filter === 'success' ? 'active' : ''}`}
                onClick={() => setFilter('success')}
              >
                Thành công
              </button>
              <button
                className={`filter-btn ${filter === 'warn' ? 'active' : ''}`}
                onClick={() => setFilter('warn')}
              >
                Cảnh báo
              </button>
              <button
                className={`filter-btn ${filter === 'error' ? 'active' : ''}`}
                onClick={() => setFilter('error')}
              >
                Lỗi
              </button>
            </div>
            <div className="logs-actions">
              <label className="toggle-switch-small">
                <input
                  type="checkbox"
                  checked={autoScroll}
                  onChange={(e) => setAutoScroll(e.target.checked)}
                />
                <span>Tự động cuộn</span>
              </label>
              <button className="btn btn-secondary" onClick={handleClearLogs}>
                Xóa nhật ký
              </button>
              <button className="btn btn-primary" onClick={handleExportLogs}>
                Xuất file
              </button>
            </div>
          </div>

          <div className="logs-container">
            {filteredLogs.length === 0 ? (
              <div className="logs-empty">Không có nhật ký nào</div>
            ) : (
              <div className="logs-list">
                {filteredLogs.map((log) => (
                  <div key={log.id} className={`log-entry log-${log.level}`}>
                    <span className="log-icon">{getLogIcon(log.level)}</span>
                    <span className="log-timestamp">{log.timestamp}</span>
                    <span className="log-message">{log.message}</span>
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Logs

