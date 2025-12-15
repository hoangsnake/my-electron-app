import { useState, useEffect } from 'react'
import type { TimeView, Project } from '../types/task'
import { taskService, projectService } from '../services/dataService'

interface TaskSidebarProps {
  currentView: TimeView
  onViewChange: (view: TimeView) => void
  selectedProject?: string
  onProjectSelect: (projectId?: string) => void
  selectedTag?: string
  onTagSelect: (tag?: string) => void
  onManageProjects?: () => void
  onManageTags?: () => void
}

function TaskSidebar({
  currentView,
  onViewChange,
  selectedProject,
  onProjectSelect,
  selectedTag,
  onTagSelect,
  onManageProjects,
  onManageTags
}: TaskSidebarProps): React.JSX.Element {
  const [projects, setProjects] = useState<Project[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [stats, setStats] = useState({
    today: 0,
    overdue: 0,
    thisWeek: 0,
    completed: 0
  })

  useEffect(() => {
    loadData()
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [])

  const loadData = () => {
    const allProjects = projectService.getAll()
    setProjects(allProjects)

    const allTasks = taskService.getAll()
    const allTags = new Set<string>()
    allTasks.forEach(task => {
      task.tags.forEach(tag => allTags.add(tag))
    })
    setTags(Array.from(allTags))

    // Calculate stats
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekEnd = new Date(today)
    weekEnd.setDate(weekEnd.getDate() + 7)

    setStats({
      today: allTasks.filter(t => {
        if (!t.dueTime) return false
        const due = new Date(t.dueTime)
        return due >= today && due < new Date(today.getTime() + 86400000) && t.status !== 'Done'
      }).length,
      overdue: allTasks.filter(t => {
        if (!t.dueTime || t.status === 'Done') return false
        return new Date(t.dueTime) < now
      }).length,
      thisWeek: allTasks.filter(t => {
        if (!t.dueTime) return false
        const due = new Date(t.dueTime)
        return due >= today && due < weekEnd && t.status !== 'Done'
      }).length,
      completed: allTasks.filter(t => t.status === 'Done').length
    })
  }

  const viewItems: { id: TimeView; label: string; icon: string; count?: number }[] = [
    { id: 'Today', label: 'Hôm nay', icon: '📅', count: stats.today },
    { id: 'Tomorrow', label: 'Ngày mai', icon: '⏰' },
    { id: 'This Week', label: 'Tuần này', icon: '📆', count: stats.thisWeek },
    { id: 'Overdue', label: 'Quá hạn', icon: '⚠️', count: stats.overdue },
    { id: 'Completed', label: 'Hoàn thành', icon: '✅', count: stats.completed },
    { id: 'All', label: 'Tất cả', icon: '📋' }
  ]

  return (
    <div className="task-sidebar">
      <div className="sidebar-section">
        <h3 className="sidebar-title">Xem theo thời gian</h3>
        <ul className="sidebar-menu">
          {viewItems.map(item => (
            <li key={item.id}>
              <button
                className={`sidebar-item ${currentView === item.id ? 'active' : ''}`}
                onClick={() => onViewChange(item.id)}
              >
                <span className="sidebar-icon">{item.icon}</span>
                <span className="sidebar-label">{item.label}</span>
                {item.count !== undefined && item.count > 0 && (
                  <span className="sidebar-badge">{item.count}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-header">
          <h3 className="sidebar-title">Dự án</h3>
          {onManageProjects && (
            <button
              className="btn-icon-small"
              onClick={onManageProjects}
              title="Quản lý projects"
            >
              ⚙️
            </button>
          )}
        </div>
        <ul className="sidebar-menu">
          <li>
            <button
              className={`sidebar-item ${!selectedProject ? 'active' : ''}`}
              onClick={() => onProjectSelect(undefined)}
            >
              <span className="sidebar-icon">📁</span>
              <span className="sidebar-label">Tất cả</span>
            </button>
          </li>
          {projects.map(project => (
            <li key={project.id}>
              <button
                className={`sidebar-item ${selectedProject === project.id ? 'active' : ''}`}
                onClick={() => onProjectSelect(project.id)}
              >
                <span
                  className="sidebar-color"
                  style={{ backgroundColor: project.color }}
                ></span>
                <span className="sidebar-label">{project.name}</span>
                <span className="sidebar-badge">
                  {projectService.getTaskCount(project.id)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-header">
          <h3 className="sidebar-title">Tags</h3>
          {onManageTags && (
            <button
              className="btn-icon-small"
              onClick={onManageTags}
              title="Quản lý tags"
            >
              ⚙️
            </button>
          )}
        </div>
        <ul className="sidebar-menu">
          <li>
            <button
              className={`sidebar-item ${!selectedTag ? 'active' : ''}`}
              onClick={() => onTagSelect(undefined)}
            >
              <span className="sidebar-icon">🏷️</span>
              <span className="sidebar-label">Tất cả</span>
            </button>
          </li>
          {tags.map(tag => (
            <li key={tag}>
              <button
                className={`sidebar-item ${selectedTag === tag ? 'active' : ''}`}
                onClick={() => onTagSelect(tag)}
              >
                <span className="sidebar-icon">#</span>
                <span className="sidebar-label">{tag}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar-section">
        <h3 className="sidebar-title">Thống kê</h3>
        <div className="sidebar-stats">
          <div className="stat-item">
            <span className="stat-label">Hôm nay</span>
            <span className="stat-value">{stats.today}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Quá hạn</span>
            <span className="stat-value stat-overdue">{stats.overdue}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Tuần này</span>
            <span className="stat-value">{stats.thisWeek}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Hoàn thành</span>
            <span className="stat-value stat-completed">{stats.completed}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaskSidebar

