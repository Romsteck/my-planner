import type { Task, CreateTask, Project, TimeBlock, DailyPlan } from './types'

// Use env var or fallback to local network prod server
const BASE = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.0.120:3000/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Request failed')
  }
  return res.json()
}

export const api = {
  getTodayTasks: () => request<Task[]>('/tasks/today'),
  getInboxTasks: () => request<Task[]>('/tasks/inbox'),
  getTasks: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return request<Task[]>(`/tasks${qs}`)
  },
  createTask: (data: CreateTask) =>
    request<Task>('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id: number, data: Partial<Task>) =>
    request<Task>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  completeTask: (id: number) =>
    request<Task>(`/tasks/${id}/complete`, { method: 'PUT' }),
  deleteTask: (id: number) =>
    request<{ deleted: boolean }>(`/tasks/${id}`, { method: 'DELETE' }),

  getProjects: () => request<Project[]>('/projects'),

  getTimeBlocks: (date?: string) => {
    const qs = date ? `?date=${date}` : ''
    return request<TimeBlock[]>(`/time-blocks${qs}`)
  },

  getDailyPlan: (date: string) =>
    request<DailyPlan | null>(`/daily-plans/${date}`),
  upsertDailyPlan: (date: string, data: Partial<DailyPlan>) =>
    request<DailyPlan>(`/daily-plans/${date}`, { method: 'PUT', body: JSON.stringify(data) }),
}
