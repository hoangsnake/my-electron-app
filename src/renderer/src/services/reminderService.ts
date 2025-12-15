import type { Task } from '../types/task'

export const checkTaskReminders = (tasks: Task[]): Task[] => {
  const now = new Date()
  const tasksToNotify: Task[] = []

  tasks.forEach((task) => {
    // Only check tasks with reminder enabled and dueTime
    if (!task.reminder?.enabled || !task.dueTime || task.status === 'Done') {
      return
    }

    const dueDate = new Date(task.dueTime)
    const timeUntilDue = dueDate.getTime() - now.getTime()
    const minutesUntilDue = Math.floor(timeUntilDue / (1000 * 60))
    const beforeMinutes = task.reminder.beforeMinutes

    // Calculate when the reminder should fire
    const reminderTime = beforeMinutes
    // Check if we're within 1 minute window of the reminder time
    // Allow some tolerance (±1 minute) for the 30-second check interval
    if (minutesUntilDue >= reminderTime - 1 && minutesUntilDue <= reminderTime + 1) {
      tasksToNotify.push(task)
    }
  })

  return tasksToNotify
}

export const getReminderOptions = () => [
  { value: 5, label: '5 phút' },
  { value: 15, label: '15 phút' },
  { value: 30, label: '30 phút' },
  { value: 60, label: '1 giờ' }
]

