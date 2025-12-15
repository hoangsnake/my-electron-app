interface ParsedTask {
  title: string
  tags: string[]
  priority: 'Low' | 'Medium' | 'High'
  dueTime?: string
}

export function parseQuickAdd(input: string): ParsedTask {
  const result: ParsedTask = {
    title: '',
    tags: [],
    priority: 'Medium',
    dueTime: undefined
  }

  // Extract tags (#tag)
  const tagRegex = /#(\w+)/g
  const tags: string[] = []
  let match
  while ((match = tagRegex.exec(input)) !== null) {
    tags.push(match[1])
  }
  result.tags = tags
  input = input.replace(tagRegex, '').trim()

  // Extract priority (!high, !medium, !low)
  const priorityRegex = /!(\w+)/i
  const priorityMatch = input.match(priorityRegex)
  if (priorityMatch) {
    const priority = priorityMatch[1].toLowerCase()
    if (priority === 'high' || priority === 'h') {
      result.priority = 'High'
    } else if (priority === 'low' || priority === 'l') {
      result.priority = 'Low'
    } else {
      result.priority = 'Medium'
    }
    input = input.replace(priorityRegex, '').trim()
  }

  // Extract time (tomorrow, today, 9am, 2pm, etc.)
  const timePatterns = [
    { pattern: /tomorrow/i, handler: () => getTomorrow() },
    { pattern: /today/i, handler: () => getToday() },
    { pattern: /(\d{1,2})\s*(am|pm)/i, handler: (match: RegExpMatchArray) => getTimeToday(match[1], match[2]) },
    { pattern: /(\d{1,2}):(\d{2})\s*(am|pm)?/i, handler: (match: RegExpMatchArray) => {
      if (match[3]) {
        return getTimeToday(match[1], match[3], match[2])
      }
      return getTimeToday(match[1], 'am', match[2])
    }},
    { pattern: /(\d+)\s*(days?|hours?|minutes?)\s*(from now|later)/i, handler: (match: RegExpMatchArray) => {
      const value = parseInt(match[1])
      const unit = match[2].toLowerCase()
      return getFutureTime(value, unit)
    }}
  ]

  for (const { pattern, handler } of timePatterns) {
    const timeMatch = input.match(pattern)
    if (timeMatch) {
      result.dueTime = handler(timeMatch as RegExpMatchArray)
      input = input.replace(pattern, '').trim()
      break
    }
  }

  // Remaining text is the title
  result.title = input.trim()

  return result
}

function getTomorrow(): string {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(9, 0, 0, 0)
  return tomorrow.toISOString()
}

function getToday(): string {
  const today = new Date()
  today.setHours(23, 59, 59, 999)
  return today.toISOString()
}

function getTimeToday(hour: string, ampm: string, minute?: string): string {
  const date = new Date()
  let h = parseInt(hour)
  const m = minute ? parseInt(minute) : 0

  if (ampm.toLowerCase() === 'pm' && h !== 12) {
    h += 12
  } else if (ampm.toLowerCase() === 'am' && h === 12) {
    h = 0
  }

  date.setHours(h, m, 0, 0)
  
  // If time has passed today, set for tomorrow
  if (date < new Date()) {
    date.setDate(date.getDate() + 1)
  }

  return date.toISOString()
}

function getFutureTime(value: number, unit: string): string {
  const date = new Date()
  
  if (unit.includes('day')) {
    date.setDate(date.getDate() + value)
  } else if (unit.includes('hour')) {
    date.setHours(date.getHours() + value)
  } else if (unit.includes('minute')) {
    date.setMinutes(date.getMinutes() + value)
  }

  return date.toISOString()
}

