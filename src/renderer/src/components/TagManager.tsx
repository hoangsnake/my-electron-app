import { useState, useEffect } from 'react'
import { taskService, tagService } from '../services/dataService'
import type { Tag } from '../types/task'

interface TagManagerProps {
  onTagSelect?: (tag?: string) => void
  selectedTag?: string
}

function TagManager({ onTagSelect, selectedTag }: TagManagerProps): React.JSX.Element {
  const [tags, setTags] = useState<Tag[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editingTag, setEditingTag] = useState<Tag | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    color: '#667eea'
  })

  useEffect(() => {
    loadTags()
  }, [])

  const loadTags = () => {
    setTags(tagService.getAll())
  }

  const handleCreate = () => {
    setEditingTag(null)
    setFormData({ name: '', color: '#667eea' })
    setShowModal(true)
  }

  const handleDelete = (id: string) => {
    const tag = tags.find(t => t.id === id)
    if (!tag) return

    if (confirm(`Bạn có chắc chắn muốn xóa tag "${tag.name}"? Tag sẽ bị xóa khỏi tất cả task.`)) {
      // Remove tag from all tasks
      const allTasks = taskService.getAll()
      const updatedTasks = allTasks.map(task => ({
        ...task,
        tags: task.tags.filter(t => t !== tag.name)
      }))
      taskService.save(updatedTasks)

      // Delete tag
      const updatedTags = tags.filter(t => t.id !== id)
      tagService.save(updatedTags)
      loadTags()

      if (selectedTag === tag.name && onTagSelect) {
        onTagSelect(undefined)
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingTag) {
      const oldName = editingTag.name
      const newName = formData.name.trim()

      // Update tag name in all tasks if name changed
      if (oldName !== newName) {
        const allTasks = taskService.getAll()
        const updatedTasks = allTasks.map(task => ({
          ...task,
          tags: task.tags.map(t => t === oldName ? newName : t)
        }))
        taskService.save(updatedTasks)
      }

      // Update tag
      const updatedTags = tags.map(t =>
        t.id === editingTag.id ? { ...t, name: newName, color: formData.color } : t
      )
      tagService.save(updatedTags)
    } else {
      tagService.create(formData)
    }
    setShowModal(false)
    setEditingTag(null)
    loadTags()
  }

  const getTagUsageCount = (tagName: string): number => {
    const allTasks = taskService.getAll()
    return allTasks.filter(task => task.tags.includes(tagName)).length
  }

  const colors = [
    '#667eea',
    '#764ba2',
    '#f093fb',
    '#4facfe',
    '#00f2fe',
    '#43e97b',
    '#fa709a',
    '#fee140',
    '#30cfd0',
    '#330867'
  ]

  return (
    <div className="tag-manager">
      <div className="manager-header">
        <h3>Quản lý Tag</h3>
        <button className="btn btn-primary btn-small" onClick={handleCreate}>
          ➕ Tạo tag
        </button>
      </div>

      <div className="tags-list">
        {tags.length === 0 ? (
          <div className="empty-list">Chưa có tag nào</div>
        ) : (
          tags.map((tag) => (
            <div
              key={tag.id}
              className={`tag-item ${selectedTag === tag.name ? 'selected' : ''}`}
              onClick={() => onTagSelect && onTagSelect(tag.name)}
            >
              <span className="tag-badge-display" style={{ backgroundColor: tag.color }}>
                #{tag.name}
              </span>
              <div className="tag-info">
                <div className="tag-meta">
                  <span>{getTagUsageCount(tag.name)} task</span>
                </div>
              </div>
              <div className="tag-actions">
                <button
                  className="btn-icon-small"
                  onClick={(e) => {
                    e.stopPropagation()
                    setEditingTag(tag)
                    setFormData({ name: tag.name, color: tag.color })
                    setShowModal(true)
                  }}
                  title="Chỉnh sửa"
                >
                  ✏️
                </button>
                <button
                  className="btn-icon-small btn-icon-danger"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(tag.id)
                  }}
                  title="Xóa"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content modal-small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTag ? 'Chỉnh sửa tag' : 'Tạo tag mới'}</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label>Tên tag *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value.trim() })}
                  required
                  placeholder="Nhập tên tag (không có #)..."
                />
              </div>
              <div className="form-group">
                <label>Màu sắc</label>
                <div className="color-picker">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`color-option ${formData.color === color ? 'active' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setFormData({ ...formData, color })}
                      title={color}
                    />
                  ))}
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
                  {editingTag ? 'Cập nhật' : 'Tạo mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default TagManager

