export type Page = 'dashboard' | 'tasks' | 'system' | 'settings' | 'tools' | 'logs' | 'about'

interface NavigationProps {
  currentPage: Page
  onPageChange: (page: Page) => void
}

function Navigation({ currentPage, onPageChange }: NavigationProps): React.JSX.Element {
  const menuItems: { id: Page; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Trang chủ', icon: '🏠' },
    { id: 'tasks', label: 'Quản lý công việc', icon: '✅' },
    { id: 'system', label: 'Thông tin hệ thống', icon: '💻' },
    { id: 'settings', label: 'Cài đặt', icon: '⚙️' },
    { id: 'tools', label: 'Công cụ', icon: '🔧' },
    { id: 'logs', label: 'Nhật ký', icon: '📋' },
    { id: 'about', label: 'Giới thiệu', icon: 'ℹ️' }
  ]

  return (
    <nav className="navigation">
      <div className="nav-header">
        <h2>Menu</h2>
      </div>
      <ul className="nav-menu">
        {menuItems.map((item) => (
          <li key={item.id}>
            <button
              className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => onPageChange(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default Navigation

