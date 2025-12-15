import { useState } from 'react'
import VersionInfo from '../components/VersionInfo'
import AutoUpdate from '../components/AutoUpdate'
import WindowControls from '../components/WindowControls'
import NativeModule from '../components/NativeModule'
import Statistics from '../components/Statistics'

function Dashboard(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<'overview' | 'statistics'>('overview')

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Trang chủ</h1>
        <p>Tổng quan về ứng dụng và hệ thống</p>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📋 Tổng quan
        </button>
        <button
          className={`tab-btn ${activeTab === 'statistics' ? 'active' : ''}`}
          onClick={() => setActiveTab('statistics')}
        >
          📊 Thống kê
        </button>
      </div>

      {activeTab === 'overview' ? (
        <div className="page-sections">
          <div className="section">
            <VersionInfo />
          </div>

          <div className="section">
            <AutoUpdate />
          </div>

          <div className="section">
            <WindowControls />
          </div>

          <div className="section">
            <NativeModule />
          </div>
        </div>
      ) : (
        <div className="page-sections">
          <div className="section">
            <Statistics />
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard

