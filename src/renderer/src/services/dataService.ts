import type { Task, Project, Tag } from '../types/task'

const STORAGE_KEYS = {
  tasks: 'app-tasks-v2',
  projects: 'app-projects',
  tags: 'app-tags',
  settings: 'app-settings-v2'
}

// Task Service
export const taskService = {
  getAll(): Task[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.tasks)
      if (!data) return []
      return JSON.parse(data)
    } catch (error) {
      console.error('Error loading tasks:', error)
      return []
    }
  },

  save(tasks: Task[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks))
    } catch (error) {
      console.error('Error saving tasks:', error)
      // Try to clear old data if storage is full
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        alert('Bộ nhớ đầy! Vui lòng xóa một số task cũ hoặc xuất dữ liệu.')
      }
    }
  },

  create(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const tasks = this.getAll()
    const newTask: Task = {
      ...task,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    tasks.push(newTask)
    this.save(tasks)
    return newTask
  },

  update(id: string, updates: Partial<Task>): Task | null {
    const tasks = this.getAll()
    const index = tasks.findIndex(t => t.id === id)
    if (index === -1) return null

    tasks[index] = {
      ...tasks[index],
      ...updates,
      updatedAt: new Date().toISOString()
    }
    this.save(tasks)
    return tasks[index]
  },

  delete(id: string): boolean {
    const tasks = this.getAll()
    const filtered = tasks.filter(t => t.id !== id)
    if (filtered.length === tasks.length) return false
    this.save(filtered)
    return true
  },

  markComplete(id: string): Task | null {
    return this.update(id, {
      status: 'Done',
      completedAt: new Date().toISOString()
    })
  },

  revertToTodo(id: string): Task | null {
    return this.update(id, {
      status: 'Todo',
      completedAt: undefined
    })
  }
}

// Project Service
export const projectService = {
  getAll(): Project[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.projects)
      if (!data) return []
      return JSON.parse(data)
    } catch (error) {
      console.error('Error loading projects:', error)
      return []
    }
  },

  save(projects: Project[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects))
    } catch (error) {
      console.error('Error saving projects:', error)
    }
  },

  create(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Project {
    const projects = this.getAll()
    const newProject: Project = {
      ...project,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    projects.push(newProject)
    this.save(projects)
    return newProject
  },

  update(id: string, updates: Partial<Project>): Project | null {
    const projects = this.getAll()
    const index = projects.findIndex(p => p.id === id)
    if (index === -1) return null

    projects[index] = {
      ...projects[index],
      ...updates,
      updatedAt: new Date().toISOString()
    }
    this.save(projects)
    return projects[index]
  },

  delete(id: string): boolean {
    const projects = this.getAll()
    const filtered = projects.filter(p => p.id !== id)
    if (filtered.length === projects.length) return false
    this.save(filtered)
    return true
  },

  getTaskCount(projectId: string): number {
    const tasks = taskService.getAll()
    return tasks.filter(t => t.projectId === projectId).length
  }
}

// Tag Service
export const tagService = {
  getAll(): Tag[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.tags)
      if (!data) return []
      return JSON.parse(data)
    } catch (error) {
      console.error('Error loading tags:', error)
      return []
    }
  },

  save(tags: Tag[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.tags, JSON.stringify(tags))
    } catch (error) {
      console.error('Error saving tags:', error)
    }
  },

  create(tag: Omit<Tag, 'id' | 'createdAt'>): Tag {
    const tags = this.getAll()
    const newTag: Tag = {
      ...tag,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString()
    }
    tags.push(newTag)
    this.save(tags)
    return newTag
  },

  getOrCreate(name: string, color?: string): Tag {
    const tags = this.getAll()
    let tag = tags.find(t => t.name.toLowerCase() === name.toLowerCase())
    
    if (!tag) {
      tag = this.create({
        name,
        color: color || getRandomColor()
      })
    }
    
    return tag
  }
}

function getRandomColor(): string {
  const colors = [
    '#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe',
    '#43e97b', '#fa709a', '#fee140', '#30cfd0', '#330867'
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

// Export/Import Service
export const exportService = {
  exportJSON(): string {
    return JSON.stringify({
      tasks: taskService.getAll(),
      projects: projectService.getAll(),
      tags: tagService.getAll(),
      exportedAt: new Date().toISOString()
    }, null, 2)
  },

  exportCSV(): string {
    const tasks = taskService.getAll()
    const headers = ['ID', 'Title', 'Description', 'Status', 'Priority', 'Due Time', 'Tags', 'Project', 'Created At']
    const rows = tasks.map(task => [
      task.id,
      `"${task.title.replace(/"/g, '""')}"`,
      `"${task.description.replace(/"/g, '""')}"`,
      task.status,
      task.priority,
      task.dueTime || '',
      task.tags.join(';'),
      task.projectId || '',
      task.createdAt
    ])
    
    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  },

  importJSON(json: string): { success: boolean; error?: string } {
    try {
      const data = JSON.parse(json)
      if (data.tasks) taskService.save(data.tasks)
      if (data.projects) projectService.save(data.projects)
      if (data.tags) tagService.save(data.tags)
      return { success: true }
    } catch (error) {
      return { success: false, error: (error as Error).message }
    }
  },

  downloadJSON(): void {
    const json = this.exportJSON()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tasks-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  },

  downloadCSV(): void {
    const csv = this.exportCSV()
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tasks-export-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  },

  getStorageInfo(): { size: number; tasks: number; projects: number; tags: number } {
    const tasks = taskService.getAll()
    const projects = projectService.getAll()
    const tags = tagService.getAll()
    
    let size = 0
    try {
      const tasksStr = localStorage.getItem(STORAGE_KEYS.tasks) || ''
      const projectsStr = localStorage.getItem(STORAGE_KEYS.projects) || ''
      const tagsStr = localStorage.getItem(STORAGE_KEYS.tags) || ''
      size = new Blob([tasksStr + projectsStr + tagsStr]).size
    } catch {
      size = 0
    }

    return {
      size,
      tasks: tasks.length,
      projects: projects.length,
      tags: tags.length
    }
  }
}

