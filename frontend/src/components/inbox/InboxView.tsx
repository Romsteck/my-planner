import { Inbox } from 'lucide-react'
import { useInboxTasks } from '../../hooks/useTasks'
import { InboxItem } from './InboxItem'

export function InboxView() {
  const { data: tasks = [], isLoading } = useInboxTasks()

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Inbox className="h-6 w-6 text-gray-400" />
        <h1 className="text-2xl font-bold text-gray-900">Inbox</h1>
        {tasks.length > 0 && (
          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-sm font-medium text-gray-500">
            {tasks.length}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-sm text-gray-400">Chargement...</div>
      ) : tasks.length === 0 ? (
        <div className="py-16 text-center">
          <Inbox className="mx-auto h-12 w-12 text-gray-200" />
          <p className="mt-4 text-sm text-gray-400">Inbox vide. Bien joue !</p>
          <p className="mt-1 text-xs text-gray-300">
            Utilise Ctrl+K pour capturer rapidement une nouvelle tache.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {tasks.map((task) => (
            <InboxItem key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  )
}
