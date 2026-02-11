import { addDays, nextMonday, nextTuesday, nextWednesday, nextThursday, nextFriday, nextSaturday, nextSunday, format } from 'date-fns'
import type { CreateTask } from './types'

const DAY_MAP: Record<string, (d: Date) => Date> = {
  lundi: nextMonday, mardi: nextTuesday, mercredi: nextWednesday,
  jeudi: nextThursday, vendredi: nextFriday, samedi: nextSaturday,
  dimanche: nextSunday,
  monday: nextMonday, tuesday: nextTuesday, wednesday: nextWednesday,
  thursday: nextThursday, friday: nextFriday, saturday: nextSaturday,
  sunday: nextSunday,
}

export function parseQuickCapture(input: string): CreateTask {
  let text = input.trim()
  const result: CreateTask = { title: '', is_inbox: true }

  // Duration: ~30min, ~1h, ~1.5h, ~90min
  const durationMatch = text.match(/~(\d+(?:\.\d+)?)\s*(h|min)/i)
  if (durationMatch) {
    const val = parseFloat(durationMatch[1])
    result.duration_min = durationMatch[2].toLowerCase() === 'h' ? Math.round(val * 60) : Math.round(val)
    text = text.replace(durationMatch[0], '').trim()
  }

  // Priority: !!! = urgent, !! = high, ! = medium
  if (text.includes('!!!')) {
    result.priority = 'urgent'
    text = text.replace('!!!', '').trim()
  } else if (text.includes('!!')) {
    result.priority = 'high'
    text = text.replace('!!', '').trim()
  } else if (text.match(/(?<!\w)!(?!\w)/)) {
    result.priority = 'medium'
    text = text.replace(/(?<!\w)!(?!\w)/, '').trim()
  }

  // Date: "demain", "aujourd'hui", day names
  const today = new Date()
  const demainMatch = text.match(/\bdemain\b/i)
  const aujourdhuiMatch = text.match(/\baujourd'?hui\b/i)
  const tomorrowMatch = text.match(/\btomorrow\b/i)
  const todayMatch = text.match(/\btoday\b/i)

  if (demainMatch || tomorrowMatch) {
    result.due_date = format(addDays(today, 1), 'yyyy-MM-dd')
    result.is_inbox = false
    text = text.replace(demainMatch?.[0] || tomorrowMatch![0], '').trim()
  } else if (aujourdhuiMatch || todayMatch) {
    result.due_date = format(today, 'yyyy-MM-dd')
    result.is_inbox = false
    text = text.replace(aujourdhuiMatch?.[0] || todayMatch![0], '').trim()
  } else {
    for (const [day, fn] of Object.entries(DAY_MAP)) {
      const re = new RegExp(`\\b${day}\\b`, 'i')
      if (re.test(text)) {
        result.due_date = format(fn(today), 'yyyy-MM-dd')
        result.is_inbox = false
        text = text.replace(re, '').trim()
        break
      }
    }
  }

  // Time: 14h, 14h30, 14:30, 2pm
  const timeMatch = text.match(/\b(\d{1,2})[h:](\d{2})?\b/i)
  if (timeMatch) {
    const h = timeMatch[1].padStart(2, '0')
    const m = (timeMatch[2] || '00').padStart(2, '0')
    result.due_time = `${h}:${m}`
    text = text.replace(timeMatch[0], '').trim()
  }

  // Clean up extra spaces
  result.title = text.replace(/\s+/g, ' ').trim()

  return result
}
