import { NavLink } from 'react-router-dom'
import { CalendarDays, Inbox, FolderOpen, Sun, CalendarRange } from 'lucide-react'
import { useInboxTasks } from '../../hooks/useTasks'

const navItems = [
  { to: '/', icon: Sun, label: "Aujourd'hui" },
  { to: '/week', icon: CalendarRange, label: 'Semaine' },
  { to: '/inbox', icon: Inbox, label: 'Inbox' },
  { to: '/projects', icon: FolderOpen, label: 'Projets' },
]

export function Sidebar() {
  const { data: inboxTasks } = useInboxTasks()
  const inboxCount = inboxTasks?.length || 0

  return (
    <aside className="flex h-full w-56 shrink-0 flex-col border-r border-gray-100 bg-white">
      <div className="flex items-center gap-2 px-5 py-5">
        <CalendarDays className="h-6 w-6 text-primary-500" />
        <span className="text-lg font-bold tracking-tight text-gray-900">Dayflow</span>
      </div>

      <nav className="flex flex-col gap-0.5 px-3">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors
              ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`
            }
          >
            <Icon className="h-4 w-4" />
            <span className="flex-1">{label}</span>
            {to === '/inbox' && inboxCount > 0 && (
              <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-semibold text-primary-600">
                {inboxCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
