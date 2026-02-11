import { useState, useEffect } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X, Trash2, Clock, Calendar, Flag, FolderOpen, AlignLeft, Repeat } from 'lucide-react'
import { format } from 'date-fns'
import type { Task } from '../../lib/types'
import { useUpdateTask, useDeleteTask, useCompleteTask } from '../../hooks/useTasks'
import { useProjects } from '../../hooks/useProjects'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'

const PRIORITIES = ['none', 'low', 'medium', 'high', 'urgent'] as const
const STATUSES = ['todo', 'in_progress', 'done', 'cancelled'] as const
const STATUS_LABELS: Record<string, string> = {
  todo: 'A faire', in_progress: 'En cours', done: 'Termine', cancelled: 'Annule',
}
const RECURRENCE_OPTIONS = [
  { value: '', label: 'Jamais' },
  { value: '{"type":"daily","interval":1}', label: 'Chaque jour' },
  { value: '{"type":"weekly","interval":1}', label: 'Chaque semaine' },
  { value: '{"type":"weekly","interval":2}', label: 'Toutes les 2 sem.' },
  { value: '{"type":"monthly","interval":1}', label: 'Chaque mois' },
]

interface Props {
  task: Task | null
  open: boolean
  onClose: () => void
}

export function TaskDetail({ task, open, onClose }: Props) {
  const update = useUpdateTask()
  const remove = useDeleteTask()
  const complete = useCompleteTask()
  const { data: projects = [] } = useProjects()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<string>('none')
  const [status, setStatus] = useState<string>('todo')
  const [dueDate, setDueDate] = useState('')
  const [dueTime, setDueTime] = useState('')
  const [durationMin, setDurationMin] = useState(30)
  const [projectId, setProjectId] = useState<number | null>(null)
  const [recurrence, setRecurrence] = useState('')

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description || '')
      setPriority(task.priority || 'none')
      setStatus(task.status || 'todo')
      setDueDate(task.due_date || '')
      setDueTime(task.due_time || '')
      setDurationMin(task.duration_min || 30)
      setProjectId(task.project_id)
      setRecurrence(task.recurrence || '')
    }
  }, [task])

  if (!task) return null

  const handleSave = () => {
    update.mutate({
      id: task.id,
      data: {
        title, description, priority, status,
        due_date: dueDate || undefined,
        due_time: dueTime || undefined,
        duration_min: durationMin,
        project_id: projectId || undefined,
        is_inbox: !dueDate,
        recurrence: recurrence || undefined,
      },
    }, { onSuccess: onClose })
  }

  const handleDelete = () => {
    if (confirm('Supprimer cette tache ?')) {
      remove.mutate(task.id, { onSuccess: onClose })
    }
  }

  const handleQuickComplete = () => {
    complete.mutate(task.id, { onSuccess: onClose })
  }

  const scheduleToday = () => {
    setDueDate(format(new Date(), 'yyyy-MM-dd'))
  }

  return (
    <Dialog.Root open={open} onOpenChange={(o) => { if (!o) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm animate-in fade-in" />
        <Dialog.Content className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-gray-200 bg-white shadow-xl animate-in slide-in-from-right">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <Badge value={status}>{STATUS_LABELS[status]}</Badge>
              {priority !== 'none' && <Badge value={priority} />}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={handleDelete} className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                <Trash2 className="h-4 w-4" />
              </button>
              <Dialog.Close asChild>
                <button className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 transition-colors">
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
            {/* Title */}
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-lg font-semibold text-gray-900 outline-none placeholder-gray-300"
              placeholder="Titre de la tache"
            />

            {/* Description */}
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
                <AlignLeft className="h-3.5 w-3.5" /> Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none focus:border-primary-300 focus:ring-2 focus:ring-primary-100 placeholder-gray-300"
                placeholder="Ajouter une description..."
              />
            </div>

            {/* Status */}
            <div>
              <label className="mb-1.5 text-xs font-medium text-gray-400 uppercase tracking-wide">Statut</label>
              <div className="flex flex-wrap gap-1.5">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors
                      ${status === s ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-300' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority */}
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
                <Flag className="h-3.5 w-3.5" /> Priorite
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPriority(p)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors
                      ${priority === p ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-300' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                  >
                    {p === 'none' ? 'Aucune' : p}
                  </button>
                ))}
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
                  <Calendar className="h-3.5 w-3.5" /> Date
                </label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="flex-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-700 outline-none focus:border-primary-300"
                  />
                </div>
                {!dueDate && (
                  <button onClick={scheduleToday} className="mt-1 text-xs text-primary-500 hover:text-primary-600">
                    Aujourd'hui
                  </button>
                )}
              </div>
              <div>
                <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
                  <Clock className="h-3.5 w-3.5" /> Heure
                </label>
                <input
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-700 outline-none focus:border-primary-300"
                />
              </div>
            </div>

            {/* Duration */}
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
                <Clock className="h-3.5 w-3.5" /> Duree estimee
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[15, 30, 45, 60, 90, 120].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDurationMin(d)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors
                      ${durationMin === d ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-300' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                  >
                    {d >= 60 ? `${d / 60}h` : `${d}min`}
                  </button>
                ))}
              </div>
            </div>

            {/* Project */}
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
                <FolderOpen className="h-3.5 w-3.5" /> Projet
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setProjectId(null)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors
                    ${projectId === null ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-300' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                >
                  Aucun
                </button>
                {projects.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setProjectId(p.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors
                      ${projectId === p.id ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-300' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Recurrence */}
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-xs font-medium text-gray-400 uppercase tracking-wide">
                <Repeat className="h-3.5 w-3.5" /> Recurrence
              </label>
              <div className="flex flex-wrap gap-1.5">
                {RECURRENCE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setRecurrence(opt.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors
                      ${recurrence === opt.value ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-300' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3">
            {status !== 'done' && (
              <Button variant="ghost" size="sm" onClick={handleQuickComplete}>
                Terminer
              </Button>
            )}
            <div className="flex-1" />
            <Button variant="primary" size="md" onClick={handleSave}>
              Sauvegarder
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
