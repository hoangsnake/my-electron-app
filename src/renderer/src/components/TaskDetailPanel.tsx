import { useState, useEffect } from 'react'
import type { Task, TaskStatus } from '../types/task'
import { taskService, projectService, tagService } from '../services/dataService'
import { getReminderOptions } from '../services/reminderService'

interface TaskDetailPanelProps {
  task: Task | null
  onClose: () => void
  onUpdate: () => void
}

function TaskDetailPanel({ task, onClose, onUpdate }: TaskDetailPanelProps): React.JSX.Element | null {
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
      beforeMinutes: 15
    }
  })
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

  useEffect(() => {
    if (task) {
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
          beforeMinutes: 15
        }
      })
      setLastSaved(null)
    }
  }, [task])

  // Auto-save with debounce
  useEffect(() => {
    if (!task) return

    const timeoutId = setTimeout(() => {
      saveTask()
    }, 1000) // Auto-save after 1 second of no changes

    return () => clearTimeout(timeoutId)
  }, [formData, task])

  const saveTask = async () => {
    if (!task) return

    setIsSaving(true)
    try {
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

      taskService.update(task.id, taskData)
      setLastSaved(new Date())
      onUpdate()
    } catch (error) {
      console.error('Error saving task:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = () => {
    if (!task) return
    if (confirm('Bạn có chắc chắn muốn xóa task này?')) {
      taskService.delete(task.id)
      onUpdate()
      onClose()
    }
  }

  if (!task) return null

  return (
    <div className="task-detail-panel">
      <div className="task-detail-header">
        <h2>Chi tiết task</h2>
        <div className="task-detail-actions">
          {isSaving && <span className="saving-indicator">Đang lưu...</span>}
          {lastSaved && (
            <span className="saved-indicator">
              Đã lưu {lastSaved.toLocaleTimeString('vi-VN')}
            </span>
          )}
          <button className="btn-icon" onClick={handleDelete} title="Xóa task">
            🗑️
          </button>
          <button className="btn-icon" onClick={onClose} title="Đóng">
            ✕
          </button>
        </div>
      </div>

      <div className="task-detail-body">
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
          </div>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaskDetailPanel

