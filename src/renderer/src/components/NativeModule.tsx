import { useState } from 'react'

function NativeModule(): React.JSX.Element {
  const [nativeInfo, setNativeInfo] = useState<{
    success: boolean
    info?: string
    error?: string
  } | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleGetNativeInfo = async (): Promise<void> => {
    setIsLoading(true)
    try {
      const info = await window.api.getNativeInfo()
      setNativeInfo(info)
    } catch (error) {
      setNativeInfo({
        success: false,
        error: (error as Error).message
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="native-module">
      <div className="native-header">
        <h2>Native C++ Module</h2>
        <button className="btn btn-primary" onClick={handleGetNativeInfo} disabled={isLoading}>
          {isLoading ? 'Đang tải...' : 'Kiểm tra Native Module'}
        </button>
      </div>

      {nativeInfo && (
        <div className={`native-result ${nativeInfo.success ? 'success' : 'error'}`}>
          {nativeInfo.success ? (
            <div>
              <div className="result-icon">✓</div>
              <div className="result-message">
                <strong>Native Module hoạt động:</strong>
                <pre>{nativeInfo.info || 'Module đã được tải thành công'}</pre>
              </div>
            </div>
          ) : (
            <div>
              <div className="result-icon">✗</div>
              <div className="result-message">
                <strong>Lỗi:</strong>
                <pre>{nativeInfo.error || 'Không thể tải Native Module'}</pre>
                <p className="hint">
                  Gợi ý: Chạy <code>npm run native:build</code> để build Native Module
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default NativeModule
