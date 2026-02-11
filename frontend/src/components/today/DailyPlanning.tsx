import { useState } from 'react'
import { Sparkles, ArrowRight, Check, Calendar, Clock } from 'lucide-react'
import { useInboxTasks, useUpdateTask } from '../../hooks/useTasks'
import { useUpsertDailyPlan } from '../../hooks/useDailyPlan'
import { useUIStore } from '../../stores/uiStore'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'

interface Props {
  onComplete: () => void
}

export function DailyPlanning({ onComplete }: Props) {
  const currentDate = useUIStore((s) => s.currentDate)
  const { data: inboxTasks = [] } = useInboxTasks()
  const updateTask = useUpdateTask()
  const upsertPlan = useUpsertDailyPlan()

  const [step, setStep] = useState(0) // 0=welcome, 1=review inbox, 2=set goal, 3=done
  const [goal, setGoal] = useState('')
  const [hours, setHours] = useState(8)

  const scheduleToday = (taskId: number) => {
    updateTask.mutate({ id: taskId, data: { due_date: currentDate, is_inbox: false } })
  }

  const finishPlanning = () => {
    upsertPlan.mutate({
      date: currentDate,
      data: { focus_goal: goal || undefined, available_hours: hours },
    })
    onComplete()
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="rounded-2xl border border-primary-100 bg-white p-8 shadow-sm">
        {/* Step 0: Welcome */}
        {step === 0 && (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-50">
              <Sparkles className="h-7 w-7 text-primary-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Planifier ta journee</h2>
            <p className="mt-2 text-sm text-gray-500">
              Prends 2 minutes pour definir ton objectif et organiser tes taches.
            </p>
            <Button variant="primary" size="md" className="mt-6" onClick={() => setStep(1)}>
              C'est parti <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Step 1: Review inbox */}
        {step === 1 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-1">Revue de l'inbox</h2>
            <p className="text-sm text-gray-500 mb-4">
              {inboxTasks.length > 0
                ? `Tu as ${inboxTasks.length} tache${inboxTasks.length > 1 ? 's' : ''} en attente. Planifie pour aujourd'hui ou laisse pour plus tard.`
                : "Inbox vide, bien joue ! Passe a l'etape suivante."}
            </p>

            {inboxTasks.length > 0 && (
              <div className="mb-4 max-h-64 overflow-y-auto space-y-2">
                {inboxTasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 rounded-lg border border-gray-100 px-3 py-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{task.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {task.priority !== 'none' && <Badge value={task.priority} />}
                        {task.duration_min && (
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Clock className="h-3 w-3" />{task.duration_min}min
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => scheduleToday(task.id)}
                      className="rounded-lg bg-primary-50 p-1.5 text-primary-500 hover:bg-primary-100 transition-colors"
                      title="Planifier aujourd'hui"
                    >
                      <Calendar className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end">
              <Button variant="primary" size="md" onClick={() => setStep(2)}>
                Suivant <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Set goal */}
        {step === 2 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-1">Objectif du jour</h2>
            <p className="text-sm text-gray-500 mb-4">
              Quel est le truc le plus important a accomplir aujourd'hui ?
            </p>

            <input
              autoFocus
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') setStep(3) }}
              placeholder="Ex: Terminer la maquette du dashboard"
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary-300 focus:ring-2 focus:ring-primary-100"
            />

            <div className="mt-4">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Heures disponibles</label>
              <div className="mt-2 flex items-center gap-2">
                {[4, 6, 8, 10].map((h) => (
                  <button
                    key={h}
                    onClick={() => setHours(h)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors
                      ${hours === h ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-300' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="primary" size="md" onClick={() => setStep(3)}>
                Suivant <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Done */}
        {step === 3 && (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-50">
              <Check className="h-7 w-7 text-green-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Pret !</h2>
            {goal && <p className="mt-2 text-sm text-gray-500">Objectif : <strong>{goal}</strong></p>}
            <p className="mt-1 text-sm text-gray-400">{hours}h disponibles aujourd'hui</p>
            <Button variant="primary" size="md" className="mt-6" onClick={finishPlanning}>
              Commencer la journee
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
