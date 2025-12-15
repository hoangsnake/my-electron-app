import { useEffect, useMemo, useState } from 'react'
import Navigation, { type Page } from './components/Navigation'
import Dashboard from './pages/Dashboard'
import Tasks from './pages/Tasks'
import SystemInfo from './pages/SystemInfo'
import Settings from './pages/Settings'
import Tools from './pages/Tools'
import Logs from './pages/Logs'
import About from './pages/About'

function App(): React.JSX.Element {
  const initialPage = useMemo(() => {
    const params = new URLSearchParams(window.location.search)
    const pageParam = params.get('page') as Page | null
    return (pageParam ?? 'dashboard') as Page
  }, [])

  const [currentPage, setCurrentPage] = useState<Page>(initialPage)

  useEffect(() => {
    // Sync title for multi-window context
    document.title = `APP Quản Lý Công Việc - ${currentPage}`
  }, [currentPage])

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />
      case 'tasks':
        return <Tasks />
      case 'system':
        return <SystemInfo />
      case 'settings':
        return <Settings />
      case 'tools':
        return <Tools />
      case 'logs':
        return <Logs />
      case 'about':
        return <About />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="app-container">
      <div className="app-header">
        <div className="logo-container">
          <div className="logo-icon">
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="45" fill="url(#gradient1)" />
              <path
                d="M30 50 L45 65 L70 35"
                stroke="white"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#764ba2" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
        <div className="header-content">
          <h1>
            <span className="app-name">APP</span>
            <span className="app-title">Quản Lý Công Việc</span>
          </h1>
          <p className="subtitle">Hệ thống quản lý công việc chuyên nghiệp và hiện đại</p>
        </div>
      </div>

      <div className="app-layout">
        <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
        <div className="app-main-content">{renderPage()}</div>
      </div>
    </div>
  )
}

export default App
