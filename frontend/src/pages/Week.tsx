import { useMemo } from 'react'
import { startOfWeek, endOfWeek, eachDayOfInterval, format, isToday, addWeeks, subWeeks } from 'date-fns'
import { fr } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import { useUIStore } from '../stores/uiStore'
import { useAllTasks } from '../hooks/useTasks'
import { useTimeBlocks } from '../hooks/useTimeBlocks'
import { TaskCard } from '../components/today/TaskCard'
import { Button } from '../components/ui/Button'
import type { Task } from '../lib/types'

export default function WeekPage() {
  const currentDate = useUIStore((s) => s.currentDate)
  const setCurrentDate = useUIStore((s) => s.setCurrentDate)

  const weekStart = useMemo(() => startOfWeek(new Date(currentDate), { weekStartsOn: 1 }), [currentDate])
  const weekEnd = useMemo(() => endOfWeek(new Date(currentDate), { weekStartsOn: 1 }), [currentDate])
  const days = useMemo(() => eachDayOfInterval({ start: weekStart, end: weekEnd }), [weekStart, weekEnd])

  const dateFrom = format(weekStart, 'yyyy-MM-dd')
  const dateTo = format(weekEnd, 'yyyy-MM-dd')

  const { data: tasks = [] } = useAllTasks({ date_from: dateFrom, date_to: dateTo })
  const { data: blocks = [] } = useTimeBlocks()

  const tasksByDay = useMemo(() => {
    const map: Record<string, Task[]> = {}
    for (const d of days) {
      const key = format(d, 'yyyy-MM-dd')
      map[key] = []
    }
    // Tasks with due_date
    for (const t of tasks) {
      if (t.due_date && map[t.due_date]) {
        map[t.due_date].push(t)
      }
    }
    // Tasks with time blocks but no due_date match
    for (const b of blocks) {
      if (map[b.date]) {
        const task = tasks.find((t) => t.id === b.task_id)
        if (task && !map[b.date].some((t) => t.id === task.id)) {
          map[b.date].push(task)
        }
      }
    }
    return map
  }, [tasks, blocks, days])

  const goPrev = () => setCurrentDate(format(subWeeks(new Date(currentDate), 1), 'yyyy-MM-dd'))
  const goNext = () => setCurrentDate(format(addWeeks(new Date(currentDate), 1), 'yyyy-MM-dd'))
  const goToday = () => setCurrentDate(format(new Date(), 'yyyy-MM-dd'))

  const weekLabel = `${format(weekStart, 'd MMM', { locale: fr })} - ${format(weekEnd, 'd MMM yyyy', { locale: fr })}`

  return (
    <div className="px-6 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CalendarDays className="h-6 w-6 text-gray-400" />
          <h1 className="text-2xl font-bold text-gray-900">Semaine</h1>
          <span className="text-sm text-gray-400">{weekLabel}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={goPrev}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="secondary" size="sm" onClick={goToday}>Aujourd'hui</Button>
          <Button variant="ghost" size="sm" onClick={goNext}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>

      {/* Week grid */}
      <div className="grid grid-cols-7 gap-3">
        {days.map((day) => {
          const key = format(day, 'yyyy-MM-dd')
          const dayTasks = tasksByDay[key] || []
          const today = isToday(day)

          return (
            <div
              key={key}
              className={`rounded-xl border p-3 min-h-[200px] transition-colors
                ${today ? 'border-primary-200 bg-primary-50/30' : 'border-gray-100 bg-white'}`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className={`text-xs font-medium uppercase ${today ? 'text-primary-600' : 'text-gray-400'}`}>
                  {format(day, 'EEE', { locale: fr })}
                </span>
                <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold
                  ${today ? 'bg-primary-500 text-white' : 'text-gray-700'}`}>
                  {format(day, 'd')}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                {dayTasks
                  .filter((t) => t.status !== 'done' && t.status !== 'cancelled')
                  .map((t) => (
                    <TaskCard key={t.id} task={t} />
                  ))}
                {dayTasks.filter((t) => t.status !== 'done' && t.status !== 'cancelled').length === 0 && (
                  <p className="py-4 text-center text-[11px] text-gray-300">-</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
