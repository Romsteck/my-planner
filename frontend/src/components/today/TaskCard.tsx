import { Circle, CheckCircle2, Clock, GripVertical } from 'lucide-react'
import { useDraggable } from '@dnd-kit/core'
import { Badge } from '../ui/Badge'
import type { Task } from '../../lib/types'
import { useCompleteTask } from '../../hooks/useTasks'
import { useUIStore } from '../../stores/uiStore'

interface Props {
  task: Task
  draggable?: boolean
}

export function TaskCard({ task, draggable }: Props) {
  const openDetail = useUIStore((s) => s.openTaskDetail)
  const complete = useCompleteTask()
  const isDone = task.status === 'done'

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    disabled: !draggable,
  })

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)`, zIndex: 50 }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-start gap-3 rounded-xl border bg-white px-4 py-3 transition-all
        ${isDone ? 'border-gray-100 opacity-60' : 'border-gray-150 hover:border-primary-200 hover:shadow-sm'}
        ${isDragging ? 'shadow-lg opacity-90' : ''}
        ${draggable ? 'cursor-grab active:cursor-grabbing' : ''}`}
      onClick={() => openDetail(task)}
    >
      {draggable && (
        <div {...listeners} {...attributes} className="mt-0.5 shrink-0">
          <GripVertical className="h-4 w-4 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      )}

      <button
        onClick={(e) => {
          e.stopPropagation()
          if (!isDone) complete.mutate(task.id)
        }}
        className="mt-0.5 shrink-0"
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
        <div className="mt-1 flex flex-wrap items-center gap-2">
          {task.priority && task.priority !== 'none' && <Badge value={task.priority} />}
          {task.duration_min && (
            <span className="inline-flex items-center gap-1 text-xs text-gray-400">
              <Clock className="h-3 w-3" />
              {task.duration_min}min
            </span>
          )}
          {task.due_time && (
            <span className="text-xs text-gray-400">{task.due_time}</span>
          )}
        </div>
      </div>
    </div>
  )
}
