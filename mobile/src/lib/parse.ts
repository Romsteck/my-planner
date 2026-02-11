import { addDays, format } from 'date-fns'
import type { CreateTask } from './types'

export function parseQuickCapture(input: string): CreateTask {
  let text = input.trim()
  const result: CreateTask = { title: '', is_inbox: true }

  // Duration: ~30min, ~1h
  const dur = text.match(/~(\d+(?:\.\d+)?)\s*(h|min)/i)
  if (dur) {
    const val = parseFloat(dur[1])
    result.duration_min = dur[2].toLowerCase() === 'h' ? Math.round(val * 60) : Math.round(val)
    text = text.replace(dur[0], '').trim()
  }

  // Priority
  if (text.includes('!!!')) { result.priority = 'urgent'; text = text.replace('!!!', '').trim() }
  else if (text.includes('!!')) { result.priority = 'high'; text = text.replace('!!', '').trim() }

  // Date
  const today = new Date()
  if (/\bdemain\b/i.test(text) || /\btomorrow\b/i.test(text)) {
    result.due_date = format(addDays(today, 1), 'yyyy-MM-dd')
    result.is_inbox = false
    text = text.replace(/\b(demain|tomorrow)\b/i, '').trim()
  } else if (/\baujourd/i.test(text) || /\btoday\b/i.test(text)) {
    result.due_date = format(today, 'yyyy-MM-dd')
    result.is_inbox = false
    text = text.replace(/\b(aujourd'?hui|today)\b/i, '').trim()
  }

  // Time: 14h, 14h30, 14:30
  const time = text.match(/\b(\d{1,2})[h:](\d{2})?\b/)
  if (time) {
    result.due_time = `${time[1].padStart(2, '0')}:${(time[2] || '00').padStart(2, '0')}`
    text = text.replace(time[0], '').trim()
  }

  result.title = text.replace(/\s+/g, ' ').trim()
  return result
}
