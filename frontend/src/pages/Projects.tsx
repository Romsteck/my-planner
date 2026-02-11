import { useState } from 'react'
import { FolderOpen, Plus, Pencil, Trash2, X, Check } from 'lucide-react'
import { useProjects, useCreateProject, useUpdateProject, useDeleteProject } from '../hooks/useProjects'
import { useAllTasks } from '../hooks/useTasks'
import { Button } from '../components/ui/Button'
import type { Project } from '../lib/types'

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316',
  '#eab308', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6',
]

function ProjectForm({ project, onClose }: { project?: Project; onClose: () => void }) {
  const [name, setName] = useState(project?.name || '')
  const [color, setColor] = useState(project?.color || COLORS[0])
  const create = useCreateProject()
  const update = useUpdateProject()

  const handleSubmit = () => {
    if (!name.trim()) return
    if (project) {
      update.mutate({ id: project.id, data: { name, color } }, { onSuccess: onClose })
    } else {
      create.mutate({ name, color }, { onSuccess: onClose })
    }
  }

  return (
    <div className="rounded-xl border border-primary-200 bg-white p-4 shadow-sm">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(); if (e.key === 'Escape') onClose() }}
        placeholder="Nom du projet"
        className="w-full text-sm font-medium text-gray-800 outline-none placeholder-gray-400"
      />
      <div className="mt-3 flex items-center gap-1.5">
        {COLORS.map((c) => (
          <button
            key={c}
            onClick={() => setColor(c)}
            className={`h-6 w-6 rounded-full transition-all ${color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-110'}`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
      <div className="mt-3 flex items-center justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onClose}><X className="h-3.5 w-3.5" /> Annuler</Button>
        <Button variant="primary" size="sm" onClick={handleSubmit}><Check className="h-3.5 w-3.5" /> {project ? 'Modifier' : 'Creer'}</Button>
      </div>
    </div>
  )
}

export default function ProjectsPage() {
  const { data: projects = [], isLoading } = useProjects()
  const { data: allTasks = [] } = useAllTasks()
  const remove = useDeleteProject()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)

  const taskCountByProject = allTasks.reduce<Record<number, number>>((acc, t) => {
    if (t.project_id && t.status !== 'done' && t.status !== 'cancelled') {
      acc[t.project_id] = (acc[t.project_id] || 0) + 1
    }
    return acc
  }, {})

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FolderOpen className="h-6 w-6 text-gray-400" />
          <h1 className="text-2xl font-bold text-gray-900">Projets</h1>
          {projects.length > 0 && (
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-sm font-medium text-gray-500">
              {projects.length}
            </span>
          )}
        </div>
        {!showForm && (
          <Button variant="primary" size="sm" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" /> Nouveau
          </Button>
        )}
      </div>

      {showForm && <div className="mb-4"><ProjectForm onClose={() => setShowForm(false)} /></div>}

      {isLoading ? (
        <div className="py-12 text-center text-sm text-gray-400">Chargement...</div>
      ) : projects.length === 0 && !showForm ? (
        <div className="py-16 text-center">
          <FolderOpen className="mx-auto h-12 w-12 text-gray-200" />
          <p className="mt-4 text-sm text-gray-400">Aucun projet. Cree-en un pour organiser tes taches.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {projects.map((p) =>
            editing?.id === p.id ? (
              <ProjectForm key={p.id} project={p} onClose={() => setEditing(null)} />
            ) : (
              <div
                key={p.id}
                className="group flex items-center gap-4 rounded-xl border border-gray-100 bg-white px-4 py-3.5 hover:border-gray-200 hover:shadow-sm transition-all"
              >
                <div className="h-4 w-4 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">{p.name}</p>
                  <p className="text-xs text-gray-400">
                    {taskCountByProject[p.id] || 0} tache{(taskCountByProject[p.id] || 0) > 1 ? 's' : ''} active{(taskCountByProject[p.id] || 0) > 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setEditing(p)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => { if (confirm(`Supprimer "${p.name}" ?`)) remove.mutate(p.id) }}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  )
}
