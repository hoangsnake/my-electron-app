import { useState } from 'react'
import { parseQuickAdd } from '../utils/quickAddParser'
import type { Task } from '../types/task'

interface QuickAddTaskProps {
  onAdd: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void
}

function QuickAddTask({ onAdd }: QuickAddTaskProps): React.JSX.Element {
  const [input, setInput] = useState('')
  const [preview, setPreview] = useState<ReturnType<typeof parseQuickAdd> | null>(null)

  const handleInputChange = (value: string) => {
    setInput(value)
    if (value.trim()) {
      try {
        const parsed = parseQuickAdd(value)
        setPreview(parsed)
      } catch {
        setPreview(null)
      }
    } else {
      setPreview(null)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    try {
      const parsed = parseQuickAdd(input)
      onAdd({
        title: parsed.title || input,
        description: '',
        status: 'Todo',
        priority: parsed.priority,
        tags: parsed.tags,
        dueTime: parsed.dueTime,
        projectId: undefined,
        reminder: undefined
      })
      setInput('')
      setPreview(null)
    } catch (error) {
      // Fallback: create simple task
      onAdd({
        title: input,
        description: '',
        status: 'Todo',
        priority: 'Medium',
        tags: [],
        dueTime: undefined,
        projectId: undefined,
        reminder: undefined
      })
      setInput('')
      setPreview(null)
    }
  }

  return (
    <div className="quick-add-container">
      <form onSubmit={handleSubmit} className="quick-add-form">
        <div className="quick-add-input-wrapper">
          <input
            type="text"
            className="quick-add-input"
            placeholder="Nhập nhanh: Học Electron #work !high tomorrow 9am"
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn-quick-add" disabled={!input.trim()}>
            ➕
          </button>
        </div>
        {preview && (
          <div className="quick-add-preview">
            <div className="preview-item">
              <strong>Tiêu đề:</strong> {preview.title || input}
            </div>
            {preview.tags.length > 0 && (
              <div className="preview-item">
                <strong>Tags:</strong>{' '}
                {preview.tags.map(tag => (
                  <span key={tag} className="preview-tag">#{tag}</span>
                ))}
              </div>
            )}
            {preview.priority && (
              <div className="preview-item">
                <strong>Độ ưu tiên:</strong>{' '}
                <span className={`preview-priority priority-${preview.priority.toLowerCase()}`}>
                  {preview.priority}
                </span>
              </div>
            )}
            {preview.dueTime && (
              <div className="preview-item">
                <strong>Hạn chót:</strong>{' '}
                {new Date(preview.dueTime).toLocaleString('vi-VN')}
              </div>
            )}
          </div>
        )}
      </form>
      <div className="quick-add-hint">
        <small>
          💡 Gợi ý: Sử dụng <code>#tag</code>, <code>!high</code>, <code>tomorrow 9am</code>
        </small>
      </div>
    </div>
  )
}

export default QuickAddTask

