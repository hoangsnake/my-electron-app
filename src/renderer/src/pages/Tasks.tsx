import { useState, useEffect } from 'react'
import type { Task, TaskStatus, TimeView } from '../types/task'
import { taskService, projectService, tagService } from '../services/dataService'
import { getReminderOptions } from '../services/reminderService'
import QuickAddTask from '../components/QuickAddTask'
import TaskSidebar from '../components/TaskSidebar'
import ProjectManager from '../components/ProjectManager'
import TagManager from '../components/TagManager'
import CalendarView from '../components/CalendarView'
import TaskDetailPanel from '../components/TaskDetailPanel'

function Tasks(): React.JSX.Element {
  const [tasks, setTasks] = useState<Task[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchIn, setSearchIn] = useState<'title' | 'description' | 'both'>('both')
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'All'>('All')
  const [filterPriority, setFilterPriority] = useState<'All' | 'Low' | 'Medium' | 'High'>('All')
  const [filterDeadline, setFilterDeadline] = useState<
    'All' | 'Today' | 'Tomorrow' | 'This Week' | 'This Month' | 'Overdue' | 'No Deadline'
  >('All')
  const [currentView, setCurrentView] = useState<TimeView>('Today')
  const [selectedProject, setSelectedProject] = useState<string | undefined>(undefined)
  const [selectedTag, setSelectedTag] = useState<string | undefined>(undefined)
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'Todo' as TaskStatus,
    priority: 'Medium' as 'Low' | 'Medium' | 'High',
    startTime: '',
    dueTime: '',
    tags: [] as string[],
    projectId: undefined as string | undefined,
    reminder: {
      enabled: false,
      beforeMinutes: (() => {
        const saved = localStorage.getItem('default-reminder-time')
        return saved ? parseInt(saved) : 15
      })()
    }
  })
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')
  const [calendarViewMode, setCalendarViewMode] = useState<'day' | 'week'>('week')
  const [calendarDate, setCalendarDate] = useState(new Date())
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [showDetailPanel, setShowDetailPanel] = useState(false)
  const [showProjectManager, setShowProjectManager] = useState(false)
  const [showTagManager, setShowTagManager] = useState(false)

  useEffect(() => {
    // Tự động load dữ liệu khi mở app
    loadTasks()
    
    // Auto-refresh mỗi 5 giây để đảm bảo dữ liệu luôn mới nhất
    const interval = setInterval(() => {
      loadTasks()
    }, 5000)
    
    return () => clearInterval(interval)
  }, [])

  const loadTasks = () => {
    const allTasks = taskService.getAll()
    setTasks(allTasks)
  }

  const handleQuickAdd = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    taskService.create(taskData)
    loadTasks()
  }

  const handleCreate = () => {
    setEditingTask(null)
    setFormData({
      title: '',
      description: '',
      status: 'Todo',
      priority: 'Medium',
      startTime: '',
      dueTime: '',
      tags: [],
      projectId: undefined,
      reminder: {
        enabled: false,
        beforeMinutes: (() => {
          const saved = localStorage.getItem('default-reminder-time')
          return saved ? parseInt(saved) : 15
        })()
      }
    })
    setShowModal(true)
  }

  const handleEdit = (task: Task) => {
    setEditingTask(task)
    setFormData({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      startTime: task.startTime ? new Date(task.startTime).toISOString().slice(0, 16) : '',
      dueTime: task.dueTime ? new Date(task.dueTime).toISOString().slice(0, 16) : '',
      tags: task.tags,
      projectId: task.projectId,
      reminder: task.reminder || {
        enabled: false,
        beforeMinutes: (() => {
          const saved = localStorage.getItem('default-reminder-time')
          return saved ? parseInt(saved) : 15
        })()
      }
    })
    setShowModal(true)
  }

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa task này?')) {
      taskService.delete(id)
      loadTasks()
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const taskData = {
      title: formData.title,
      description: formData.description,
      status: formData.status,
      priority: formData.priority,
      startTime: formData.startTime ? new Date(formData.startTime).toISOString() : undefined,
      dueTime: formData.dueTime ? new Date(formData.dueTime).toISOString() : undefined,
      tags: formData.tags,
      projectId: formData.projectId,
      reminder: formData.reminder.enabled ? formData.reminder : undefined
    }

    if (editingTask) {
      taskService.update(editingTask.id, taskData)
    } else {
      taskService.create(taskData)
    }

    setShowModal(false)
    setEditingTask(null)
    loadTasks()
  }

  const handleStatusChange = (id: string, status: TaskStatus) => {
    taskService.update(id, { status })
    loadTasks()
  }

  const handleToggleComplete = (task: Task) => {
    if (task.status === 'Done') {
      // Chuyển từ Done về Todo
      taskService.revertToTodo(task.id)
    } else {
      // Đánh dấu hoàn thành
      taskService.markComplete(task.id)
    }
    loadTasks()
  }

  const filterByView = (task: Task, view: TimeView): boolean => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const weekEnd = new Date(today)
    weekEnd.setDate(weekEnd.getDate() + 7)

    switch (view) {
      case 'Today':
        if (task.status === 'Done') return false
        if (!task.dueTime && !task.startTime) return false
        const taskDate = task.dueTime ? new Date(task.dueTime) : (task.startTime ? new Date(task.startTime) : null)
        if (!taskDate) return false
        return (
          taskDate >= today &&
          taskDate < new Date(today.getTime() + 86400000)
        )
      
      case 'Tomorrow':
        if (task.status === 'Done') return false
        if (!task.dueTime && !task.startTime) return false
        const taskDate2 = task.dueTime ? new Date(task.dueTime) : (task.startTime ? new Date(task.startTime) : null)
        if (!taskDate2) return false
        return (
          taskDate2 >= tomorrow &&
          taskDate2 < new Date(tomorrow.getTime() + 86400000)
        )
      
      case 'This Week':
        if (task.status === 'Done') return false
        if (!task.dueTime && !task.startTime) return false
        const taskDate3 = task.dueTime ? new Date(task.dueTime) : (task.startTime ? new Date(task.startTime) : null)
        if (!taskDate3) return false
        return taskDate3 >= today && taskDate3 < weekEnd
      
      case 'Overdue':
        if (task.status === 'Done') return false
        if (!task.dueTime) return false
        return new Date(task.dueTime) < now
      
      case 'Completed':
        return task.status === 'Done'
      
      case 'All':
      default:
        return true
    }
  }

  const filteredTasks = tasks.filter((task) => {
    // Search logic: Tìm theo tên task và/hoặc mô tả
    let matchesSearch = false
    if (!searchQuery.trim()) {
      matchesSearch = true // Nếu không có search query, hiển thị tất cả
    } else {
      const query = searchQuery.toLowerCase()
      switch (searchIn) {
        case 'title':
          matchesSearch = task.title.toLowerCase().includes(query)
          break
        case 'description':
          matchesSearch = task.description.toLowerCase().includes(query)
          break
        case 'both':
        default:
          matchesSearch =
            task.title.toLowerCase().includes(query) ||
            task.description.toLowerCase().includes(query)
          break
      }
    }
    
    const matchesFilter = filterStatus === 'All' || task.status === filterStatus
    
    const matchesPriority = filterPriority === 'All' || task.priority === filterPriority
    
    const matchesDeadline = (() => {
      if (filterDeadline === 'All') return true
      if (!task.dueTime) return filterDeadline === 'No Deadline'
      
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      const weekEnd = new Date(today)
      weekEnd.setDate(weekEnd.getDate() + 7)
      const monthEnd = new Date(today)
      monthEnd.setMonth(monthEnd.getMonth() + 1)
      
      const dueDate = new Date(task.dueTime)
      
      switch (filterDeadline) {
        case 'Today':
          return dueDate >= today && dueDate < new Date(today.getTime() + 86400000)
        case 'Tomorrow':
          return dueDate >= tomorrow && dueDate < new Date(tomorrow.getTime() + 86400000)
        case 'This Week':
          return dueDate >= today && dueDate < weekEnd
        case 'This Month':
          return dueDate >= today && dueDate < monthEnd
        case 'Overdue':
          return dueDate < now && task.status !== 'Done'
        case 'No Deadline':
          return false
        default:
          return true
      }
    })()
    
    const matchesView = filterByView(task, currentView)
    
    const matchesProject = !selectedProject || task.projectId === selectedProject
    
    const matchesTag = !selectedTag || task.tags.includes(selectedTag)
    
    return matchesSearch && matchesFilter && matchesPriority && matchesDeadline && matchesView && matchesProject && matchesTag
  }).sort((a, b) => {
    // Sort by priority first, then by due time
    const priorityOrder = { High: 3, Medium: 2, Low: 1 }
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[b.priority] - priorityOrder[a.priority]
    }
    if (a.dueTime && b.dueTime) {
      return new Date(a.dueTime).getTime() - new Date(b.dueTime).getTime()
    }
    if (a.dueTime) return -1
    if (b.dueTime) return 1
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  })

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'Done':
        return '#28a745'
      case 'In Progress':
        return '#17a2b8'
      case 'Todo':
        return '#ffc107'
      default:
        return '#6c757d'
    }
  }

  const getStatusLabel = (status: TaskStatus) => {
    switch (status) {
      case 'Done':
        return 'Hoàn thành'
      case 'In Progress':
        return 'Đang làm'
      case 'Todo':
        return 'Cần làm'
      default:
        return status
    }
  }

  const getPriorityColor = (priority: 'Low' | 'Medium' | 'High') => {
    switch (priority) {
      case 'High':
        return '#dc3545'
      case 'Medium':
        return '#ffc107'
      case 'Low':
        return '#28a745'
      default:
        return '#6c757d'
    }
  }

  const getPriorityLabel = (priority: 'Low' | 'Medium' | 'High') => {
    switch (priority) {
      case 'High':
        return 'Cao'
      case 'Medium':
        return 'Trung bình'
      case 'Low':
        return 'Thấp'
      default:
        return priority
    }
  }

  const isOverdue = (task: Task): boolean => {
    if (!task.dueTime || task.status === 'Done') return false
    return new Date(task.dueTime) < new Date()
  }

  const isDueSoon = (task: Task): boolean => {
    if (!task.dueTime || task.status === 'Done') return false
    const due = new Date(task.dueTime)
    const now = new Date()
    const hoursUntilDue = (due.getTime() - now.getTime()) / (1000 * 60 * 60)
    return hoursUntilDue > 0 && hoursUntilDue <= 24
  }

  const stats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === 'Todo').length,
    inProgress: tasks.filter((t) => t.status === 'In Progress').length,
    done: tasks.filter((t) => t.status === 'Done').length,
    overdue: tasks.filter(isOverdue).length
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Quản lý công việc</h1>
        <p>Tạo, chỉnh sửa và theo dõi các task của bạn</p>
      </div>

      <div className="tasks-layout">
        <div className="tasks-sidebar-wrapper">
          <TaskSidebar
            currentView={currentView}
            onViewChange={setCurrentView}
            selectedProject={selectedProject}
            onProjectSelect={setSelectedProject}
            selectedTag={selectedTag}
            onTagSelect={setSelectedTag}
            onManageProjects={() => setShowProjectManager(true)}
            onManageTags={() => setShowTagManager(true)}
          />
        </div>
        <div className="tasks-main-content">
          <div className="view-toggle-bar">
            <button
              className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              📋 Danh sách
            </button>
            <button
              className={`view-toggle-btn ${viewMode === 'calendar' ? 'active' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              📅 Lịch
            </button>
          </div>

          {viewMode === 'calendar' ? (
            <div className="calendar-container">
              <CalendarView
                tasks={tasks}
                currentDate={calendarDate}
                viewMode={calendarViewMode}
                onTaskClick={(task) => {
                  setSelectedTask(task)
                  setShowDetailPanel(true)
                }}
                onDateChange={setCalendarDate}
                onViewModeChange={setCalendarViewMode}
              />
            </div>
          ) : (
            <div className="page-sections">
        {/* Quick Add */}
        <div className="section">
          <QuickAddTask onAdd={handleQuickAdd} />
        </div>

        {/* Statistics */}
        <div className="section">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-info">
                <div className="stat-value">{stats.total}</div>
                <div className="stat-label">Tổng số</div>
              </div>
            </div>
            <div className="stat-card stat-todo">
              <div className="stat-icon">📝</div>
              <div className="stat-info">
                <div className="stat-value">{stats.todo}</div>
                <div className="stat-label">Cần làm</div>
              </div>
            </div>
            <div className="stat-card stat-progress">
              <div className="stat-icon">🔄</div>
              <div className="stat-info">
                <div className="stat-value">{stats.inProgress}</div>
                <div className="stat-label">Đang làm</div>
              </div>
            </div>
            <div className="stat-card stat-completed">
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <div className="stat-value">{stats.done}</div>
                <div className="stat-label">Hoàn thành</div>
              </div>
            </div>
            {stats.overdue > 0 && (
              <div className="stat-card stat-overdue">
                <div className="stat-icon">⚠️</div>
                <div className="stat-info">
                  <div className="stat-value">{stats.overdue}</div>
                  <div className="stat-label">Quá hạn</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="section">
          <div className="tasks-controls">
            <div className="search-container">
              <div className="search-group">
                <input
                  type="text"
                  className="search-input"
                  placeholder={
                    searchIn === 'title'
                      ? '🔍 Tìm kiếm theo tên task...'
                      : searchIn === 'description'
                        ? '🔍 Tìm kiếm theo mô tả...'
                        : '🔍 Tìm kiếm theo tên task hoặc mô tả...'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    className="search-clear"
                    onClick={() => setSearchQuery('')}
                    title="Xóa tìm kiếm"
                  >
                    ✕
                  </button>
                )}
              </div>
              <div className="search-options">
                <label className="search-option-label">Tìm trong:</label>
                <select
                  className="search-select"
                  value={searchIn}
                  onChange={(e) => setSearchIn(e.target.value as 'title' | 'description' | 'both')}
                >
                  <option value="both">Tên & Mô tả</option>
                  <option value="title">Chỉ tên task</option>
                  <option value="description">Chỉ mô tả</option>
                </select>
              </div>
            </div>
            <div className="filter-group">
              <select
                className="filter-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as TaskStatus | 'All')}
                title="Lọc theo trạng thái"
              >
                <option value="All">Tất cả trạng thái</option>
                <option value="Todo">Cần làm</option>
                <option value="In Progress">Đang làm</option>
                <option value="Done">Hoàn thành</option>
              </select>
              <select
                className="filter-select"
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value as 'All' | 'Low' | 'Medium' | 'High')}
                title="Lọc theo mức độ ưu tiên"
              >
                <option value="All">Tất cả mức độ</option>
                <option value="High">Cao</option>
                <option value="Medium">Trung bình</option>
                <option value="Low">Thấp</option>
              </select>
              <select
                className="filter-select"
                value={filterDeadline}
                onChange={(e) =>
                  setFilterDeadline(
                    e.target.value as
                      | 'All'
                      | 'Today'
                      | 'Tomorrow'
                      | 'This Week'
                      | 'This Month'
                      | 'Overdue'
                      | 'No Deadline'
                  )
                }
                title="Lọc theo deadline"
              >
                <option value="All">Tất cả deadline</option>
                <option value="Today">Hôm nay</option>
                <option value="Tomorrow">Ngày mai</option>
                <option value="This Week">Tuần này</option>
                <option value="This Month">Tháng này</option>
                <option value="Overdue">Quá hạn</option>
                <option value="No Deadline">Chưa có deadline</option>
              </select>
            </div>
            <button className="btn btn-primary" onClick={handleCreate}>
              ➕ Tạo task mới
            </button>
          </div>
          {(searchQuery || filterStatus !== 'All' || filterPriority !== 'All' || filterDeadline !== 'All') && (
            <div className="search-results-info">
              <span>
                Tìm thấy <strong>{filteredTasks.length}</strong> task
                {searchQuery && (
                  <span>
                    {' '}
                    {searchIn === 'title'
                      ? 'theo tên'
                      : searchIn === 'description'
                        ? 'theo mô tả'
                        : 'theo tên hoặc mô tả'}
                  </span>
                )}
                {filterStatus !== 'All' && <span> • Trạng thái: {getStatusLabel(filterStatus as TaskStatus)}</span>}
                {filterPriority !== 'All' && (
                  <span> • Ưu tiên: {getPriorityLabel(filterPriority as 'Low' | 'Medium' | 'High')}</span>
                )}
                {filterDeadline !== 'All' && (
                  <span>
                    {' '}
                    • Deadline:{' '}
                    {filterDeadline === 'Today'
                      ? 'Hôm nay'
                      : filterDeadline === 'Tomorrow'
                        ? 'Ngày mai'
                        : filterDeadline === 'This Week'
                          ? 'Tuần này'
                          : filterDeadline === 'This Month'
                            ? 'Tháng này'
                            : filterDeadline === 'Overdue'
                              ? 'Quá hạn'
                              : 'Chưa có deadline'}
                  </span>
                )}
              </span>
              <button
                className="btn-clear-filters"
                onClick={() => {
                  setSearchQuery('')
                  setFilterStatus('All')
                  setFilterPriority('All')
                  setFilterDeadline('All')
                }}
                title="Xóa tất cả bộ lọc"
              >
                ✕ Xóa bộ lọc
              </button>
            </div>
          )}
        </div>

        {/* Tasks List */}
        <div className="section">
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <h3>Chưa có task nào</h3>
              <p>Bắt đầu bằng cách tạo task mới của bạn</p>
              <button className="btn btn-primary" onClick={handleCreate}>
                Tạo task đầu tiên
              </button>
            </div>
          ) : (
            <div className="tasks-list">
              {filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className={`task-card ${task.status === 'Done' ? 'task-completed' : ''} ${
                    isOverdue(task) ? 'task-overdue' : ''
                  } ${isDueSoon(task) ? 'task-due-soon' : ''}`}
                  onClick={() => {
                    setSelectedTask(task)
                    setShowDetailPanel(true)
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="task-checkbox-wrapper">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={task.status === 'Done'}
                      onChange={() => handleToggleComplete(task)}
                      title={task.status === 'Done' ? 'Đánh dấu chưa hoàn thành' : 'Đánh dấu hoàn thành'}
                    />
                  </div>
                  <div className="task-content">
                    <div className="task-header">
                      <h3 className="task-title">{task.title}</h3>
                      <div className="task-actions">
                        <button
                          className="btn-icon"
                          onClick={() => handleEdit(task)}
                          title="Chỉnh sửa"
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-icon btn-icon-danger"
                          onClick={() => handleDelete(task.id)}
                          title="Xóa"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    {task.description && (
                      <p className="task-description">{task.description}</p>
                    )}
                    <div className="task-time-info">
                      {task.startTime && (
                        <div className="task-start-time">
                          🕐 Bắt đầu: {new Date(task.startTime).toLocaleString('vi-VN')}
                        </div>
                      )}
                      {task.dueTime && (
                        <div
                          className={`task-due-time ${
                            isOverdue(task) ? 'due-overdue' : isDueSoon(task) ? 'due-soon' : ''
                          }`}
                        >
                          📅 Deadline: {new Date(task.dueTime).toLocaleString('vi-VN')}
                        </div>
                      )}
                    </div>
                    <div className="task-meta">
                      <div className="task-badges">
                        <span
                          className="badge badge-status"
                          style={{ backgroundColor: getStatusColor(task.status) }}
                        >
                          {getStatusLabel(task.status)}
                        </span>
                        <span
                          className="badge badge-priority"
                          style={{ backgroundColor: getPriorityColor(task.priority) }}
                        >
                          {getPriorityLabel(task.priority)}
                        </span>
                        {task.tags.map((tag) => (
                          <span key={tag} className="badge badge-tag">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="task-footer">
                      <select
                        className="status-select"
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                      >
                        <option value="Todo">Cần làm</option>
                        <option value="In Progress">Đang làm</option>
                        <option value="Done">Hoàn thành</option>
                      </select>
                      <small className="task-date">
                        Cập nhật: {new Date(task.updatedAt).toLocaleString('vi-VN')}
                      </small>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTask ? 'Chỉnh sửa task' : 'Tạo task mới'}</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label>Tiêu đề *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Nhập tiêu đề task..."
                />
              </div>
              <div className="form-group">
                <label>Mô tả</label>
                <textarea
                  className="form-textarea"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  placeholder="Nhập mô tả chi tiết..."
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Trạng thái</label>
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as TaskStatus })
                    }
                  >
                    <option value="Todo">Cần làm</option>
                    <option value="In Progress">Đang làm</option>
                    <option value="Done">Hoàn thành</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Độ ưu tiên</label>
                  <select
                    className="form-select"
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        priority: e.target.value as 'Low' | 'Medium' | 'High'
                      })
                    }
                  >
                    <option value="Low">Thấp</option>
                    <option value="Medium">Trung bình</option>
                    <option value="High">Cao</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Ngày & giờ bắt đầu</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Deadline (ngày & giờ kết thúc)</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={formData.dueTime}
                    onChange={(e) => setFormData({ ...formData, dueTime: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="reminder-label">
                  <input
                    type="checkbox"
                    checked={formData.reminder.enabled}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        reminder: { ...formData.reminder, enabled: e.target.checked }
                      })
                    }
                  />
                  <span>🔔 Nhắc nhở trước deadline</span>
                </label>
                {formData.reminder.enabled && (
                  <div className="reminder-options">
                    <select
                      className="form-select"
                      value={formData.reminder.beforeMinutes}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          reminder: {
                            ...formData.reminder,
                            beforeMinutes: parseInt(e.target.value)
                          }
                        })
                      }
                    >
                      {getReminderOptions().map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <p className="reminder-hint">
                      Bạn sẽ nhận thông báo {formData.reminder.beforeMinutes} phút trước deadline
                    </p>
                  </div>
                )}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Project</label>
                  <select
                    className="form-select"
                    value={formData.projectId || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, projectId: e.target.value || undefined })
                    }
                  >
                    <option value="">Không có project</option>
                    {projectService.getAll().map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={(e) => {
                      e.preventDefault()
                      setShowProjectManager(true)
                    }}
                  >
                    Quản lý projects
                  </button>
                </div>
                <div className="form-group">
                  <label>Tags</label>
                  <div className="tags-selector">
                    <div className="tags-input-wrapper">
                      {formData.tags.map((tag) => (
                        <span key={tag} className="tag-badge-selected">
                          #{tag}
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                tags: formData.tags.filter((t) => t !== tag)
                              })
                            }
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                      <input
                        type="text"
                        className="tags-input"
                        placeholder="Nhập tag và nhấn Enter..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            const value = (e.target as HTMLInputElement).value.trim()
                            if (value && !formData.tags.includes(value)) {
                              setFormData({
                                ...formData,
                                tags: [...formData.tags, value]
                              })
                              ;(e.target as HTMLInputElement).value = ''
                            }
                          }
                        }}
                      />
                    </div>
                    <div className="tags-suggestions">
                      {tagService
                        .getAll()
                        .filter((tag) => !formData.tags.includes(tag.name))
                        .map((tag) => (
                          <button
                            key={tag.id}
                            type="button"
                            className="tag-suggestion"
                            style={{ borderColor: tag.color }}
                            onClick={() => {
                              if (!formData.tags.includes(tag.name)) {
                                setFormData({
                                  ...formData,
                                  tags: [...formData.tags, tag.name]
                                })
                              }
                            }}
                          >
                            #{tag.name}
                          </button>
                        ))}
                      <button
                        type="button"
                        className="btn-link"
                        onClick={(e) => {
                          e.preventDefault()
                          setShowTagManager(true)
                        }}
                      >
                        Quản lý tags
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTask ? 'Cập nhật' : 'Tạo mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Project Manager Modal */}
      {showProjectManager && (
        <div className="modal-overlay" onClick={() => setShowProjectManager(false)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Quản lý Projects</h2>
              <button className="btn-icon" onClick={() => setShowProjectManager(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <ProjectManager
                onProjectSelect={(id) => {
                  setSelectedProject(id)
                  setShowProjectManager(false)
                }}
                selectedProjectId={selectedProject}
              />
            </div>
          </div>
        </div>
      )}

      {/* Tag Manager Modal */}
      {showTagManager && (
        <div className="modal-overlay" onClick={() => setShowTagManager(false)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Quản lý Tags</h2>
              <button className="btn-icon" onClick={() => setShowTagManager(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <TagManager
                onTagSelect={(tag) => {
                  setSelectedTag(tag)
                  setShowTagManager(false)
                }}
                selectedTag={selectedTag}
              />
            </div>
          </div>
        </div>
      )}

      {/* Task Detail Panel */}
      {showDetailPanel && selectedTask && (
        <div className="task-detail-overlay" onClick={() => setShowDetailPanel(false)}>
          <div className="task-detail-panel-wrapper" onClick={(e) => e.stopPropagation()}>
            <TaskDetailPanel
              task={selectedTask}
              onClose={() => {
                setShowDetailPanel(false)
                setSelectedTask(null)
              }}
              onUpdate={() => {
                loadTasks()
                // Update selected task if it still exists
                const updatedTask = taskService.getAll().find((t) => t.id === selectedTask.id)
                if (updatedTask) {
                  setSelectedTask(updatedTask)
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default Tasks
