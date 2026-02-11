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
  recurrence?: string
  position?: number
}

export interface UpdateTask {
  title?: string
  description?: string
  status?: string
  priority?: string
  due_date?: string
  due_time?: string
  duration_min?: number
  is_inbox?: boolean
  project_id?: number
  recurrence?: string
  position?: number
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

export interface CreateTimeBlock {
  task_id: number
  date: string
  start_time: string
  end_time: string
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

export interface UpsertDailyPlan {
  focus_goal?: string
  available_hours?: number
  completed?: boolean
}
