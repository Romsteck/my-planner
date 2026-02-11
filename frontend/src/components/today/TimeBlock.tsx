import { X, Clock } from 'lucide-react'
import type { TimeBlock as TBlock, Task } from '../../lib/types'
import { useDeleteTimeBlock } from '../../hooks/useTimeBlocks'
import { useUIStore } from '../../stores/uiStore'

interface Props {
  block: TBlock
  task?: Task
  projectColor?: string
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

const PRIORITY_STRIPE: Record<string, string> = {
  urgent: 'border-l-red-400',
  high: 'border-l-orange-400',
  medium: 'border-l-yellow-400',
  low: 'border-l-blue-300',
  none: 'border-l-primary-300',
}

export function TimeBlockCard({ block, task, projectColor }: Props) {
  const deleteBlock = useDeleteTimeBlock()
  const openDetail = useUIStore((s) => s.openTaskDetail)

  const startMin = timeToMinutes(block.start_time)
  const endMin = timeToMinutes(block.end_time)
  const durationMin = endMin - startMin
  const heightPx = Math.max(durationMin, 15)
  const isShort = durationMin <= 30

  const bgColor = projectColor
    ? `${projectColor}18`   // very light version via hex alpha
    : undefined

  const priority = task?.priority || 'none'
  const stripe = PRIORITY_STRIPE[priority] || PRIORITY_STRIPE.none

  return (
    <div
      onClick={() => task && openDetail(task)}
      className={`group absolute left-16 right-2 rounded-lg border-l-[3px] ${stripe}
        bg-primary-50 border border-primary-100 px-3 py-1.5 overflow-hidden cursor-pointer
        transition-all hover:shadow-md hover:border-primary-200`}
      style={{
        top: `${((startMin - 360) / 60) * 64}px`,
        height: `${(heightPx / 60) * 64}px`,
        ...(bgColor ? { backgroundColor: bgColor } : {}),
      }}
    >
      <div className={`flex ${isShort ? 'items-center gap-3' : 'flex-col gap-0.5'}`}>
        <p className="truncate text-xs font-semibold text-gray-800">
          {task?.title || `Tache #${block.task_id}`}
        </p>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] text-gray-500">
            <Clock className="h-2.5 w-2.5" />
            {block.start_time} - {block.end_time}
          </span>
          {!isShort && task?.duration_min && (
            <span className="text-[10px] text-gray-400">{task.duration_min}min</span>
          )}
        </div>
      </div>

      <button
        onClick={(e) => { e.stopPropagation(); deleteBlock.mutate(block.id) }}
        className="absolute right-1.5 top-1.5 shrink-0 rounded p-0.5 text-gray-400 opacity-0 hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 transition-all"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  )
}
