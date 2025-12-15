import { useState, useEffect } from 'react'
import type { Task } from '../types/task'

interface CalendarViewProps {
  tasks: Task[]
  currentDate: Date
  viewMode: 'day' | 'week'
  onTaskClick: (task: Task) => void
  onDateChange: (date: Date) => void
  onViewModeChange: (mode: 'day' | 'week') => void
}

function CalendarView({
  tasks,
  currentDate,
  viewMode,
  onTaskClick,
  onDateChange,
  onViewModeChange
}: CalendarViewProps): React.JSX.Element {
  const [selectedDate, setSelectedDate] = useState(currentDate)

  useEffect(() => {
    setSelectedDate(currentDate)
  }, [currentDate])

  const getDaysInView = () => {
    if (viewMode === 'day') {
      return [new Date(selectedDate)]
    } else {
      // Week view: get all days in the week
      const startOfWeek = new Date(selectedDate)
      const day = startOfWeek.getDay()
      const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1) // Monday as first day
      startOfWeek.setDate(diff)

      const days: Date[] = []
      for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek)
        date.setDate(startOfWeek.getDate() + i)
        days.push(date)
      }
      return days
    }
  }

  const getTasksForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0]
    return tasks.filter((task) => {
      if (!task.dueTime && !task.startTime) return false
      const taskDate = task.dueTime
        ? new Date(task.dueTime).toISOString().split('T')[0]
        : new Date(task.startTime!).toISOString().split('T')[0]
      return taskDate === dateStr
    })
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('vi-VN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    })
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate)
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1))
    } else {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7))
    }
    setSelectedDate(newDate)
    onDateChange(newDate)
  }

  const goToToday = () => {
    const today = new Date()
    setSelectedDate(today)
    onDateChange(today)
  }

  const days = getDaysInView()
  const isToday = (date: Date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  return (
    <div className="calendar-view">
      <div className="calendar-header">
        <div className="calendar-nav">
          <button className="btn-icon" onClick={() => navigateDate('prev')}>
            ←
          </button>
          <button className="btn-today" onClick={goToToday}>
            Hôm nay
          </button>
          <button className="btn-icon" onClick={() => navigateDate('next')}>
            →
          </button>
        </div>
        <div className="calendar-title">
          {viewMode === 'day'
            ? formatDate(selectedDate)
            : `${formatDate(days[0])} - ${formatDate(days[6])}`}
        </div>
        <div className="calendar-view-toggle">
          <button
            className={`view-toggle-btn ${viewMode === 'day' ? 'active' : ''}`}
            onClick={() => onViewModeChange('day')}
          >
            Ngày
          </button>
          <button
            className={`view-toggle-btn ${viewMode === 'week' ? 'active' : ''}`}
            onClick={() => onViewModeChange('week')}
          >
            Tuần
          </button>
        </div>
      </div>

      <div className={`calendar-grid ${viewMode === 'day' ? 'day-view' : 'week-view'}`}>
        {days.map((day, index) => {
          const dayTasks = getTasksForDate(day)
          const isCurrentDay = isToday(day)

          return (
            <div
              key={index}
              className={`calendar-day ${isCurrentDay ? 'today' : ''} ${
                day.getDay() === 0 || day.getDay() === 6 ? 'weekend' : ''
              }`}
            >
              <div className="calendar-day-header">
                <div className="day-name">{formatDate(day)}</div>
                <div className="day-task-count">{dayTasks.length} task</div>
              </div>
              <div className="calendar-day-tasks">
                {dayTasks.length === 0 ? (
                  <div className="calendar-empty">Không có task</div>
                ) : (
                  dayTasks
                    .sort((a, b) => {
                      const timeA = a.dueTime
                        ? new Date(a.dueTime).getTime()
                        : a.startTime
                          ? new Date(a.startTime).getTime()
                          : 0
                      const timeB = b.dueTime
                        ? new Date(b.dueTime).getTime()
                        : b.startTime
                          ? new Date(b.startTime).getTime()
                          : 0
                      return timeA - timeB
                    })
                    .map((task) => (
                      <div
                        key={task.id}
                        className={`calendar-task-item ${task.status === 'Done' ? 'completed' : ''} ${
                          task.priority === 'High' ? 'priority-high' : ''
                        }`}
                        onClick={() => onTaskClick(task)}
                      >
                        <div className="task-time">
                          {task.dueTime
                            ? formatTime(new Date(task.dueTime))
                            : task.startTime
                              ? formatTime(new Date(task.startTime))
                              : ''}
                        </div>
                        <div className="task-title">{task.title}</div>
                        {task.priority === 'High' && <span className="priority-badge">!</span>}
                      </div>
                    ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default CalendarView

