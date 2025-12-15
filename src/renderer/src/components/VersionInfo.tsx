import { useState, useEffect } from 'react'

function VersionInfo(): React.JSX.Element {
  const [appVersion, setAppVersion] = useState<string>('')
  const versions = window.electron.process.versions

  useEffect(() => {
    window.api.getAppVersion().then((version) => {
      setAppVersion(version)
    })
  }, [])

  return (
    <div className="version-info">
      <div className="version-card">
        <h3>Application Version</h3>
        <p className="version-number">{appVersion || 'Loading...'}</p>
      </div>
      <div className="version-card">
        <h3>Runtime Versions</h3>
        <ul className="runtime-versions">
          <li>
            <span className="label">Electron:</span>
            <span className="value">v{versions.electron}</span>
          </li>
          <li>
            <span className="label">Chromium:</span>
            <span className="value">v{versions.chrome}</span>
          </li>
          <li>
            <span className="label">Node.js:</span>
            <span className="value">v{versions.node}</span>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default VersionInfo

