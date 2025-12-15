import { useState, useEffect } from 'react'
import type { UpdateStatus, UpdateProgress } from '../../../preload/index.d'

function AutoUpdate(): React.JSX.Element {
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>({ status: 'not-available' })
  const [progress, setProgress] = useState<UpdateProgress | null>(null)
  const [isChecking, setIsChecking] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)

  useEffect(() => {
    // Set up listeners
    window.api.onUpdateStatus((status) => {
      setUpdateStatus(status)
      if (status.status === 'available') {
        setIsChecking(false)
      } else if (status.status === 'not-available') {
        setIsChecking(false)
      } else if (status.status === 'downloaded') {
        setIsDownloading(false)
        setProgress(null)
      }
    })

    window.api.onUpdateProgress((prog) => {
      setProgress(prog)
      setIsDownloading(true)
    })

    // Cleanup
    return () => {
      window.api.removeUpdateListeners()
    }
  }, [])

  const handleCheckForUpdates = async () => {
    setIsChecking(true)
    setProgress(null)
    try {
      const result = await window.api.checkForUpdates()

      // In dev mode or immediate error, we don't get updater events,
      // so update state and stop loading here.
      if (result?.status === 'dev-mode' || result?.status === 'error' || result?.status === 'checking') {
        setUpdateStatus({
          status: result.status as UpdateStatus['status'],
          message: result.message
        })
        setIsChecking(false)
      }
    } catch (error) {
      setUpdateStatus({
        status: 'error',
        message: (error as Error).message
      })
      setIsChecking(false)
    }
  }

  const handleDownloadUpdate = async () => {
    setIsDownloading(true)
    await window.api.downloadUpdate()
  }

  const handleInstallUpdate = async () => {
    await window.api.installUpdate()
  }

  const getStatusMessage = () => {
    switch (updateStatus.status) {
      case 'checking':
        return 'Đang kiểm tra cập nhật...'
      case 'available':
        return `Có phiên bản mới: ${updateStatus.version || ''}`
      case 'not-available':
        return 'Bạn đang sử dụng phiên bản mới nhất'
      case 'downloaded':
        return 'Đã tải xong. Sẵn sàng cài đặt!'
      case 'error':
        return `Lỗi: ${updateStatus.message || 'Không xác định'}`
      case 'dev-mode':
        return 'Chế độ phát triển - Auto Update không khả dụng'
      default:
        return 'Chưa kiểm tra cập nhật'
    }
  }

  const getStatusClass = () => {
    switch (updateStatus.status) {
      case 'available':
      case 'downloaded':
        return 'status-success'
      case 'error':
        return 'status-error'
      case 'checking':
      case 'dev-mode':
        return 'status-info'
      default:
        return 'status-default'
    }
  }

  return (
    <div className="auto-update">
      <div className="update-header">
        <h2>Auto Update</h2>
        <button
          className="btn btn-primary"
          onClick={handleCheckForUpdates}
          disabled={isChecking || isDownloading}
        >
          {isChecking ? 'Đang kiểm tra...' : 'Kiểm tra cập nhật'}
        </button>
      </div>

      <div className={`update-status ${getStatusClass()}`}>
        <div className="status-icon">
          {updateStatus.status === 'available' || updateStatus.status === 'downloaded' ? (
            <span>✓</span>
          ) : updateStatus.status === 'error' ? (
            <span>✗</span>
          ) : (
            <span>ℹ</span>
          )}
        </div>
        <div className="status-message">{getStatusMessage()}</div>
        {updateStatus.releaseDate && (
          <div className="release-date">
            Ngày phát hành: {new Date(updateStatus.releaseDate).toLocaleDateString('vi-VN')}
          </div>
        )}
      </div>

      {progress && (
        <div className="update-progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress.percent}%` }}
            ></div>
          </div>
          <div className="progress-info">
            <span>{Math.round(progress.percent)}%</span>
            <span>
              {(progress.transferred / 1024 / 1024).toFixed(2)} MB /{' '}
              {(progress.total / 1024 / 1024).toFixed(2)} MB
            </span>
          </div>
        </div>
      )}

      <div className="update-actions">
        {updateStatus.status === 'available' && (
          <button
            className="btn btn-success"
            onClick={handleDownloadUpdate}
            disabled={isDownloading}
          >
            {isDownloading ? 'Đang tải...' : 'Tải cập nhật'}
          </button>
        )}
        {updateStatus.status === 'downloaded' && (
          <button className="btn btn-success" onClick={handleInstallUpdate}>
            Cài đặt và khởi động lại
          </button>
        )}
      </div>
    </div>
  )
}

export default AutoUpdate

