import { useState, useEffect } from 'react'
import type { Project } from '../types/task'
import { projectService } from '../services/dataService'

interface ProjectManagerProps {
  onProjectSelect?: (projectId?: string) => void
  selectedProjectId?: string
}

function ProjectManager({ onProjectSelect, selectedProjectId }: ProjectManagerProps): React.JSX.Element {
  const [projects, setProjects] = useState<Project[]>([])
  const [showModal, setShowModal] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#667eea'
  })

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = () => {
    setProjects(projectService.getAll())
  }

  const handleCreate = () => {
    setEditingProject(null)
    setFormData({ name: '', description: '', color: '#667eea' })
    setShowModal(true)
  }

  const handleEdit = (project: Project) => {
    setEditingProject(project)
    setFormData({
      name: project.name,
      description: project.description,
      color: project.color
    })
    setShowModal(true)
  }

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa project này? Tất cả task trong project sẽ không còn project.')) {
      projectService.delete(id)
      loadProjects()
      if (selectedProjectId === id && onProjectSelect) {
        onProjectSelect(undefined)
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingProject) {
      projectService.update(editingProject.id, formData)
    } else {
      projectService.create(formData)
    }
    setShowModal(false)
    setEditingProject(null)
    loadProjects()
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
    <div className="project-manager">
      <div className="manager-header">
        <h3>Quản lý Project</h3>
        <button className="btn btn-primary btn-small" onClick={handleCreate}>
          ➕ Tạo project
        </button>
      </div>

      <div className="projects-list">
        {projects.length === 0 ? (
          <div className="empty-list">Chưa có project nào</div>
        ) : (
          projects.map((project) => (
            <div
              key={project.id}
              className={`project-item ${selectedProjectId === project.id ? 'selected' : ''}`}
              onClick={() => onProjectSelect && onProjectSelect(project.id)}
            >
              <div className="project-color" style={{ backgroundColor: project.color }}></div>
              <div className="project-info">
                <div className="project-name">{project.name}</div>
                {project.description && (
                  <div className="project-description">{project.description}</div>
                )}
                <div className="project-meta">
                  <span>{projectService.getTaskCount(project.id)} task</span>
                </div>
              </div>
              <div className="project-actions">
                <button
                  className="btn-icon-small"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleEdit(project)
                  }}
                  title="Chỉnh sửa"
                >
                  ✏️
                </button>
                <button
                  className="btn-icon-small btn-icon-danger"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(project.id)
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
              <h2>{editingProject ? 'Chỉnh sửa project' : 'Tạo project mới'}</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label>Tên project *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Nhập tên project..."
                />
              </div>
              <div className="form-group">
                <label>Mô tả</label>
                <textarea
                  className="form-textarea"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="Nhập mô tả project..."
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
                  {editingProject ? 'Cập nhật' : 'Tạo mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProjectManager

