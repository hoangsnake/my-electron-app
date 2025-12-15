import { useEffect, useState } from 'react'
import type { Task } from '../types/task'
import { taskService } from '../services/dataService'

function Statistics(): React.JSX.Element {
  const [stats, setStats] = useState({
    total: 0,
    completedToday: 0,
    overdue: 0,
    completedByDay: [] as { date: string; count: number }[],
    weeklyPerformance: [] as { day: string; completed: number; total: number }[]
  })

  useEffect(() => {
    loadTasks()
    const interval = setInterval(loadTasks, 5000)
    return () => clearInterval(interval)
  }, [])

  const loadTasks = () => {
    const allTasks = taskService.getAll()
    calculateStats(allTasks)
  }

  const calculateStats = (allTasks: Task[]) => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    // Total tasks
    const total = allTasks.length

    // Completed today
    const completedToday = allTasks.filter((task) => {
      if (task.status !== 'Done' || !task.completedAt) return false
      const completedDate = new Date(task.completedAt)
      return (
        completedDate.getDate() === today.getDate() &&
        completedDate.getMonth() === today.getMonth() &&
        completedDate.getFullYear() === today.getFullYear()
      )
    }).length

    // Overdue tasks
    const overdue = allTasks.filter((task) => {
      if (!task.dueTime || task.status === 'Done') return false
      return new Date(task.dueTime) < now
    }).length

    // Completed by day (last 7 days)
    const completedByDay: { date: string; count: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const count = allTasks.filter((task) => {
        if (task.status !== 'Done' || !task.completedAt) return false
        const completedDate = new Date(task.completedAt).toISOString().split('T')[0]
        return completedDate === dateStr
      }).length
      completedByDay.push({
        date: date.toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'short' }),
        count
      })
    }

    // Weekly performance (last 7 days)
    const weeklyPerformance: { day: string; completed: number; total: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const dayName = date.toLocaleDateString('vi-VN', { weekday: 'short' })
      
      const completed = allTasks.filter((task) => {
        if (task.status !== 'Done' || !task.completedAt) return false
        const completedDate = new Date(task.completedAt).toISOString().split('T')[0]
        return completedDate === dateStr
      }).length

      const total = allTasks.filter((task) => {
        if (!task.dueTime && !task.startTime) return false
        const taskDate = task.dueTime
          ? new Date(task.dueTime).toISOString().split('T')[0]
          : new Date(task.startTime!).toISOString().split('T')[0]
        return taskDate === dateStr
      }).length

      weeklyPerformance.push({
        day: dayName,
        completed,
        total
      })
    }

    setStats({
      total,
      completedToday,
      overdue,
      completedByDay,
      weeklyPerformance
    })
  }

  return (
    <div className="statistics-container">
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-primary">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Tổng số task</div>
          </div>
        </div>

        <div className="stat-card stat-success">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <div className="stat-value">{stats.completedToday}</div>
            <div className="stat-label">Hoàn thành hôm nay</div>
          </div>
        </div>

        <div className="stat-card stat-danger">
          <div className="stat-icon">⚠️</div>
          <div className="stat-info">
            <div className="stat-value">{stats.overdue}</div>
            <div className="stat-label">Quá hạn</div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Completed by Day Chart */}
        <div className="chart-card">
          <h3 className="chart-title">Task hoàn thành theo ngày</h3>
          <div className="chart-container">
            <BarChart data={stats.completedByDay} />
          </div>
        </div>

        {/* Weekly Performance Chart */}
        <div className="chart-card">
          <h3 className="chart-title">Hiệu suất theo tuần</h3>
          <div className="chart-container">
            <PerformanceChart data={stats.weeklyPerformance} />
          </div>
        </div>
      </div>
    </div>
  )
}

// Bar Chart Component
function BarChart({ data }: { data: { date: string; count: number }[] }): React.JSX.Element {
  const maxValue = Math.max(...data.map((d) => d.count), 1)
  const chartHeight = 200
  const barWidth = 40
  const spacing = 20

  return (
    <div className="bar-chart">
      <svg width="100%" height={chartHeight + 40} viewBox={`0 0 ${data.length * (barWidth + spacing) + spacing} ${chartHeight + 40}`}>
        {/* Bars */}
        {data.map((item, index) => {
          const barHeight = maxValue > 0 ? (item.count / maxValue) * chartHeight : 0
          const x = spacing + index * (barWidth + spacing)
          const y = chartHeight - barHeight

          return (
            <g key={index}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill="url(#barGradient)"
                rx="4"
                className="chart-bar"
              />
              <text
                x={x + barWidth / 2}
                y={y - 5}
                textAnchor="middle"
                className="chart-value"
                fontSize="12"
                fontWeight="600"
                fill="#333"
              >
                {item.count}
              </text>
              <text
                x={x + barWidth / 2}
                y={chartHeight + 25}
                textAnchor="middle"
                className="chart-label"
                fontSize="11"
                fill="#666"
              >
                {item.date}
              </text>
            </g>
          )
        })}
        <defs>
          <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#667eea" />
            <stop offset="100%" stopColor="#764ba2" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}

// Performance Chart Component (Stacked Bar Chart)
function PerformanceChart({
  data
}: {
  data: { day: string; completed: number; total: number }[]
}): React.JSX.Element {
  const maxValue = Math.max(...data.map((d) => d.total), 1)
  const chartHeight = 200
  const barWidth = 50
  const spacing = 15

  return (
    <div className="performance-chart">
      <svg width="100%" height={chartHeight + 40} viewBox={`0 0 ${data.length * (barWidth + spacing) + spacing} ${chartHeight + 40}`}>
        {/* Legend */}
        <g>
          <rect x={spacing} y={0} width={12} height={12} fill="#28a745" rx="2" />
          <text x={spacing + 18} y={10} fontSize="11" fill="#666">
            Hoàn thành
          </text>
          <rect x={spacing + 100} y={0} width={12} height={12} fill="#ffc107" rx="2" />
          <text x={spacing + 118} y={10} fontSize="11" fill="#666">
            Tổng task
          </text>
        </g>

        {/* Bars */}
        {data.map((item, index) => {
          const totalHeight = maxValue > 0 ? (item.total / maxValue) * chartHeight : 0
          const completedHeight = maxValue > 0 ? (item.completed / maxValue) * chartHeight : 0
          const x = spacing + index * (barWidth + spacing)
          const yTotal = chartHeight - totalHeight
          const yCompleted = chartHeight - completedHeight

          return (
            <g key={index}>
              {/* Total bar (background) */}
              <rect
                x={x}
                y={yTotal}
                width={barWidth}
                height={totalHeight}
                fill="#ffc107"
                opacity="0.3"
                rx="4"
              />
              {/* Completed bar */}
              <rect
                x={x}
                y={yCompleted}
                width={barWidth}
                height={completedHeight}
                fill="#28a745"
                rx="4"
                className="chart-bar"
              />
              {/* Value labels */}
              {item.completed > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={yCompleted - 5}
                  textAnchor="middle"
                  className="chart-value"
                  fontSize="11"
                  fontWeight="600"
                  fill="#28a745"
                >
                  {item.completed}
                </text>
              )}
              {item.total > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={yTotal - 5}
                  textAnchor="middle"
                  className="chart-value"
                  fontSize="11"
                  fontWeight="600"
                  fill="#666"
                >
                  {item.total}
                </text>
              )}
              {/* Day label */}
              <text
                x={x + barWidth / 2}
                y={chartHeight + 25}
                textAnchor="middle"
                className="chart-label"
                fontSize="11"
                fill="#666"
              >
                {item.day}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default Statistics

