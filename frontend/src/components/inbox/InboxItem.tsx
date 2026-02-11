import { Circle, CheckCircle2, Calendar, Clock, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import type { Task } from '../../lib/types'
import { useCompleteTask, useUpdateTask, useDeleteTask } from '../../hooks/useTasks'
import { useUIStore } from '../../stores/uiStore'
import { Badge } from '../ui/Badge'

interface Props {
  task: Task
}

export function InboxItem({ task }: Props) {
  const complete = useCompleteTask()
  const update = useUpdateTask()
  const remove = useDeleteTask()
  const openDetail = useUIStore((s) => s.openTaskDetail)
  const isDone = task.status === 'done'

  const scheduleToday = () => {
    const today = format(new Date(), 'yyyy-MM-dd')
    update.mutate({ id: task.id, data: { due_date: today, is_inbox: false } })
  }

  return (
    <div
      onClick={() => openDetail(task)}
      className={`group flex items-center gap-3 rounded-xl border bg-white px-4 py-3 transition-all cursor-pointer
      ${isDone ? 'border-gray-100 opacity-50' : 'border-gray-150 hover:border-primary-200 hover:shadow-sm'}`}>

      <button
        onClick={(e) => { e.stopPropagation(); if (!isDone) complete.mutate(task.id) }}
        className="shrink-0"
      >
        {isDone
          ? <CheckCircle2 className="h-5 w-5 text-green-400" />
          : <Circle className="h-5 w-5 text-gray-300 hover:text-primary-400 transition-colors" />
        }
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${isDone ? 'line-through text-gray-400' : 'text-gray-800'}`}>
          {task.title}
        </p>
        <div className="mt-1 flex items-center gap-2">
          {task.priority && task.priority !== 'none' && <Badge value={task.priority} />}
          {task.duration_min && (
            <span className="inline-flex items-center gap-1 text-xs text-gray-400">
              <Clock className="h-3 w-3" />{task.duration_min}min
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.stopPropagation(); scheduleToday() }}
          title="Planifier aujourd'hui"
          className="rounded-lg p-1.5 text-gray-400 hover:bg-primary-50 hover:text-primary-500 transition-colors"
        >
          <Calendar className="h-4 w-4" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); remove.mutate(task.id) }}
          title="Supprimer"
          className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
