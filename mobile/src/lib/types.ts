export interface Task {
  id: number
  title: string
  description: string | null
  status: 'todo' | 'in_progress' | 'done' | 'cancelled'
  priority: 'none' | 'low' | 'medium' | 'high' | 'urgent'
  due_date: string | null
  due_time: string | null
  duration_min: number | null
  is_inbox: boolean | null
  project_id: number | null
  recurrence: string | null
  position: number | null
  created_at: string
  updated_at: string
}

export interface CreateTask {
  title: string
  description?: string
  status?: string
  priority?: string
  due_date?: string
  due_time?: string
  duration_min?: number
  is_inbox?: boolean
  project_id?: number
}

export interface Project {
  id: number
  name: string
  color: string
  icon: string | null
  archived: boolean | null
  created_at: string
  updated_at: string
}

export interface TimeBlock {
  id: number
  task_id: number
  date: string
  start_time: string
  end_time: string
  created_at: string
  updated_at: string
}

export interface DailyPlan {
  id: number
  date: string
  focus_goal: string | null
  available_hours: number | null
  completed: boolean | null
  created_at: string
  updated_at: string
}

export const PRIORITY_COLORS: Record<string, string> = {
  none: '#9ca3af',
  low: '#3b82f6',
  medium: '#eab308',
  high: '#f97316',
  urgent: '#ef4444',
}
