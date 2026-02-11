import { useMemo, useEffect, useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import type { TimeBlock as TBlock, Task } from '../../lib/types'
import { useProjects } from '../../hooks/useProjects'
import { TimeBlockCard } from './TimeBlock'

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6) // 6h to 22h
const START_OFFSET = 360 // 6*60

interface Props {
  blocks: TBlock[]
  tasks: Task[]
}

function HourSlot({ hour }: { hour: number }) {
  const { setNodeRef, isOver } = useDroppable({ id: `hour-${hour}` })
  const label = `${hour.toString().padStart(2, '0')}:00`

  return (
    <div
      ref={setNodeRef}
      className={`relative flex h-16 border-t transition-colors ${isOver ? 'border-primary-300 bg-primary-50/50' : 'border-gray-100'}`}
    >
      <span className="w-14 shrink-0 pr-2 pt-0.5 text-right text-[11px] text-gray-400 tabular-nums">
        {label}
      </span>
      <div className="flex-1" />
    </div>
  )
}

function NowIndicator() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(interval)
  }, [])

  const minutes = now.getHours() * 60 + now.getMinutes()
  if (minutes < START_OFFSET || minutes > 22 * 60) return null

  const top = ((minutes - START_OFFSET) / 60) * 64

  return (
    <div className="absolute left-14 right-0 z-30 pointer-events-none" style={{ top: `${top}px` }}>
      <div className="flex items-center">
        <div className="h-2.5 w-2.5 rounded-full bg-red-400 -ml-1" />
        <div className="flex-1 h-px bg-red-400" />
      </div>
    </div>
  )
}

export function Timeline({ blocks, tasks }: Props) {
  const { data: projects = [] } = useProjects()

  const taskMap = useMemo(() => {
    const map = new Map<number, Task>()
    tasks.forEach((t) => map.set(t.id, t))
    return map
  }, [tasks])

  const projectColorMap = useMemo(() => {
    const map = new Map<number, string>()
    projects.forEach((p) => map.set(p.id, p.color))
    return map
  }, [projects])

  return (
    <div className="relative">
      {HOURS.map((h) => (
        <HourSlot key={h} hour={h} />
      ))}
      <NowIndicator />
      {blocks.map((block) => {
        const task = taskMap.get(block.task_id)
        const projectColor = task?.project_id ? projectColorMap.get(task.project_id) : undefined
        return (
          <TimeBlockCard
            key={block.id}
            block={block}
            task={task}
            projectColor={projectColor}
          />
        )
      })}
    </div>
  )
}
