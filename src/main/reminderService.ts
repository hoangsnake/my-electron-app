import { Notification, BrowserWindow } from 'electron'
import type { Task } from '../renderer/src/types/task'

let reminderCheckInterval: NodeJS.Timeout | null = null
let notifiedTasks = new Set<string>() // Track tasks that have been notified
let mainWindow: BrowserWindow | null = null

export const setMainWindowForReminders = (window: BrowserWindow | null) => {
  mainWindow = window
}

export const startReminderService = () => {
  if (reminderCheckInterval) {
    clearInterval(reminderCheckInterval)
  }

  // Check reminders every 30 seconds
  reminderCheckInterval = setInterval(() => {
    checkReminders()
  }, 30000) // 30 seconds

  // Also check immediately
  checkReminders()
}

export const stopReminderService = () => {
  if (reminderCheckInterval) {
    clearInterval(reminderCheckInterval)
    reminderCheckInterval = null
  }
}

const checkReminders = () => {
  // Request tasks from renderer
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('reminder:check-reminders')
  }
}

export const showReminderNotification = (task: Task) => {
  // Check if notification is supported
  if (!Notification.isSupported()) {
    console.warn('Notifications are not supported on this system')
    return
  }

  // Check if we've already notified for this task at this reminder time
  const reminderTime = task.reminder?.beforeMinutes || 15
  const notificationKey = `${task.id}-${reminderTime}`
  if (notifiedTasks.has(notificationKey)) {
    return
  }

  const dueDate = task.dueTime ? new Date(task.dueTime) : null
  if (!dueDate) return

  const now = new Date()
  const timeUntilDue = dueDate.getTime() - now.getTime()
  const minutesUntilDue = Math.floor(timeUntilDue / (1000 * 60))

  let reminderText = ''
  if (minutesUntilDue <= 0) {
    reminderText = 'Đã đến deadline!'
  } else if (minutesUntilDue < 60) {
    reminderText = `Còn ${minutesUntilDue} phút nữa`
  } else {
    const hours = Math.floor(minutesUntilDue / 60)
    reminderText = `Còn ${hours} giờ nữa`
  }

  const notification = new Notification({
    title: `📅 ${task.title}`,
    body: reminderText,
    icon: undefined, // Use default app icon
    urgency: 'normal',
    timeoutType: 'default'
  })

  notification.on('click', () => {
    // Focus main window and navigate to task
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show()
      mainWindow.focus()
      mainWindow.webContents.send('reminder:open-task', task.id)
    }
    notification.close()
  })

  notification.show()

  // Mark as notified
  notifiedTasks.add(notificationKey)

  // Clean up old notification keys (older than 1 hour)
  setTimeout(() => {
    notifiedTasks.delete(notificationKey)
  }, 3600000) // 1 hour
}

export const clearNotifiedTasks = () => {
  notifiedTasks.clear()
}

