import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { DndContext, type DragEndEvent } from '@dnd-kit/core'
import { Sparkles } from 'lucide-react'
import { useTodayTasks } from '../../hooks/useTasks'
import { useTimeBlocks, useCreateTimeBlock } from '../../hooks/useTimeBlocks'
import { useDailyPlan, useUpsertDailyPlan } from '../../hooks/useDailyPlan'
import { useUIStore } from '../../stores/uiStore'
import { Timeline } from './Timeline'
import { TaskCard } from './TaskCard'
import { OverloadBar } from './OverloadBar'
import { DailyPlanning } from './DailyPlanning'

export function TodayView() {
  const currentDate = useUIStore((s) => s.currentDate)
  const { data: tasks = [] } = useTodayTasks()
  const { data: blocks = [] } = useTimeBlocks(currentDate)
  const { data: plan, isLoading: planLoading } = useDailyPlan(currentDate)
  const createTimeBlock = useCreateTimeBlock()
  const upsertPlan = useUpsertDailyPlan()

  const [editingGoal, setEditingGoal] = useState(false)
  const [goalValue, setGoalValue] = useState('')
  const [planningDismissed, setPlanningDismissed] = useState(false)

  // Show planning ritual if no plan exists for today
  const showPlanning = !planLoading && !plan && !planningDismissed

  const dateLabel = useMemo(() => {
    try {
      return format(parseISO(currentDate), "EEEE d MMMM", { locale: fr })
    } catch {
      return currentDate
    }
  }, [currentDate])

  const plannedMinutes = useMemo(() => {
    return blocks.reduce((acc, b) => {
      const [sh, sm] = b.start_time.split(':').map(Number)
      const [eh, em] = b.end_time.split(':').map(Number)
      return acc + (eh * 60 + em) - (sh * 60 + sm)
    }, 0)
  }, [blocks])

  const unscheduledTasks = useMemo(() => {
    const blockedTaskIds = new Set(blocks.map((b) => b.task_id))
    return tasks.filter((t) => !blockedTaskIds.has(t.id))
  }, [tasks, blocks])

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return

    const hourMatch = String(over.id).match(/^hour-(\d+)$/)
    if (!hourMatch) return

    const hour = parseInt(hourMatch[1])
    const taskId = Number(active.id)
    const task = tasks.find((t) => t.id === taskId)
    const durationMin = task?.duration_min || 30

    const endHour = hour + Math.floor(durationMin / 60)
    const endMin = durationMin % 60

    createTimeBlock.mutate({
      task_id: taskId,
      date: currentDate,
      start_time: `${hour.toString().padStart(2, '0')}:00`,
      end_time: `${endHour.toString().padStart(2, '0')}:${endMin.toString().padStart(2, '0')}`,
    })
  }

  const handleSaveGoal = () => {
    upsertPlan.mutate({ date: currentDate, data: { focus_goal: goalValue } })
    setEditingGoal(false)
  }

  if (showPlanning) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold capitalize text-gray-900">{dateLabel}</h1>
          <button
            onClick={() => setPlanningDismissed(true)}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            Passer
          </button>
        </div>
        <DailyPlanning onComplete={() => setPlanningDismissed(true)} />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold capitalize text-gray-900">{dateLabel}</h1>
          {plan && (
            <button
              onClick={() => { setPlanningDismissed(false) }}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-primary-50 hover:text-primary-500 transition-colors"
              title="Relancer la planification"
            >
              <Sparkles className="h-4 w-4" />
            </button>
          )}
        </div>
        {editingGoal ? (
          <div className="mt-2 flex items-center gap-2">
            <input
              autoFocus
              value={goalValue}
              onChange={(e) => setGoalValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSaveGoal(); if (e.key === 'Escape') setEditingGoal(false) }}
              placeholder="Quel est ton objectif du jour ?"
              className="flex-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-primary-300 focus:ring-2 focus:ring-primary-100"
            />
          </div>
        ) : (
          <button
            onClick={() => { setGoalValue(plan?.focus_goal || ''); setEditingGoal(true) }}
            className="mt-1 text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            {plan?.focus_goal || '+ Definir un objectif pour la journee'}
          </button>
        )}
      </div>

      {/* Overload bar */}
      <div className="mb-6">
        <OverloadBar
          plannedMinutes={plannedMinutes}
          availableHours={plan?.available_hours || 8}
        />
      </div>

      <DndContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_280px]">
          {/* Timeline */}
          <div className="rounded-xl border border-gray-100 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-gray-500 uppercase tracking-wide">Timeline</h2>
            <Timeline blocks={blocks} tasks={tasks} />
          </div>

          {/* Unscheduled tasks */}
          <div>
            <h2 className="mb-3 text-sm font-semibold text-gray-500 uppercase tracking-wide">
              Taches du jour
              {unscheduledTasks.length > 0 && (
                <span className="ml-2 text-gray-400">({unscheduledTasks.length})</span>
              )}
            </h2>
            <div className="flex flex-col gap-2">
              {unscheduledTasks.map((task) => (
                <TaskCard key={task.id} task={task} draggable />
              ))}
              {unscheduledTasks.length === 0 && tasks.length === 0 && (
                <p className="py-8 text-center text-sm text-gray-400">
                  Aucune tache pour aujourd'hui.<br />
                  Utilise la barre ci-dessous pour en ajouter.
                </p>
              )}
            </div>
          </div>
        </div>
      </DndContext>
    </div>
  )
}
