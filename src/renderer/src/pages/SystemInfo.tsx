import { useState, useEffect } from 'react'

interface SystemInfo {
  platform: string
  arch: string
  version: string
  hostname: string
  username: string
  totalMemory: number
  freeMemory: number
  cpuCount: number
  homeDir: string
  tempDir: string
}

function SystemInfo(): React.JSX.Element {
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null)
  const [nativeInfo, setNativeInfo] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)

useEffect(() => {
  const loadSystemInfo = async (): Promise<void> => {
      try {
        // Get basic system info from Electron
        const platform = window.electron.process.platform
        const arch = ((window.electron.process as NodeJS.Process).arch ?? process.arch) as string
        const versions = window.electron.process.versions

        // Try to get detailed info from native module
        let nativeData = ''
        try {
          const nativeResult = await window.api.getNativeInfo()
          if (nativeResult.success && nativeResult.info) {
            nativeData = nativeResult.info
          }
        } catch {
          // Native module not available
        }

        setSystemInfo({
          platform,
          arch,
          version: versions.electron ?? 'N/A',
          hostname: 'N/A',
          username: 'N/A',
          totalMemory:
            ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 0) *
            1024 *
            1024 *
            1024,
          freeMemory: 0,
          cpuCount: navigator.hardwareConcurrency || 0,
          homeDir: 'N/A',
          tempDir: 'N/A'
        })

        if (nativeData) {
          setNativeInfo(nativeData)
        }
      } catch (error) {
        console.error('Error loading system info:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadSystemInfo()
  }, [])

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return 'N/A'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  if (isLoading) {
    return (
      <div className="page-content">
        <div className="loading">Đang tải thông tin hệ thống...</div>
      </div>
    )
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Thông tin hệ thống</h1>
        <p>Chi tiết về hệ điều hành và phần cứng</p>
      </div>

      <div className="page-sections">
        <div className="section">
          <h2>Hệ điều hành</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Nền tảng:</span>
              <span className="info-value">{systemInfo?.platform || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Kiến trúc:</span>
              <span className="info-value">{systemInfo?.arch || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Electron:</span>
              <span className="info-value">v{systemInfo?.version || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Số CPU:</span>
              <span className="info-value">{systemInfo?.cpuCount || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="section">
          <h2>Bộ nhớ</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Tổng bộ nhớ:</span>
              <span className="info-value">
                {systemInfo?.totalMemory ? formatBytes(systemInfo.totalMemory) : 'N/A'}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Bộ nhớ trống:</span>
              <span className="info-value">
                {systemInfo?.freeMemory ? formatBytes(systemInfo.freeMemory) : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {nativeInfo && (
          <div className="section">
            <h2>Thông tin từ Native Module</h2>
            <div className="native-info-display">
              <pre>{nativeInfo}</pre>
            </div>
          </div>
        )}

        <div className="section">
          <h2>Thông tin trình duyệt</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">User Agent:</span>
              <span className="info-value" style={{ fontSize: '0.85rem' }}>
                {navigator.userAgent}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Ngôn ngữ:</span>
              <span className="info-value">{navigator.language}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Online:</span>
              <span className="info-value">{navigator.onLine ? 'Có' : 'Không'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SystemInfo

