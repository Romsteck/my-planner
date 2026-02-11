import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { QuickCapture } from './QuickCapture'
import { TaskDetail } from '../tasks/TaskDetail'
import { useUIStore } from '../../stores/uiStore'

export function AppShell() {
  const editingTask = useUIStore((s) => s.editingTask)
  const closeTaskDetail = useUIStore((s) => s.closeTaskDetail)

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto pb-16">
        <Outlet />
      </main>
      <QuickCapture />
      <TaskDetail task={editingTask} open={!!editingTask} onClose={closeTaskDetail} />
    </div>
  )
}
