export type TaskStatus = 'Todo' | 'In Progress' | 'Done'
export type TaskPriority = 'Low' | 'Medium' | 'High'

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  startTime?: string // ISO string
  dueTime?: string // ISO string
  tags: string[]
  projectId?: string
  createdAt: string
  updatedAt: string
  completedAt?: string
  reminder?: {
    enabled: boolean
    beforeMinutes: number // 5, 15, 60
    repeat?: 'daily' | 'weekly' | null
  }
}

export interface Project {
  id: string
  name: string
  description: string
  color: string
  createdAt: string
  updatedAt: string
}

export interface Tag {
  id: string
  name: string
  color: string
  createdAt: string
}

export type TimeView = 'Today' | 'Tomorrow' | 'This Week' | 'Overdue' | 'Completed' | 'All'

