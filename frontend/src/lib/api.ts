const BASE = '/api'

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
  // Tasks
  getTasks: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return request<import('./types').Task[]>(`/tasks${qs}`)
  },
  getTodayTasks: () => request<import('./types').Task[]>('/tasks/today'),
  getInboxTasks: () => request<import('./types').Task[]>('/tasks/inbox'),
  createTask: (data: import('./types').CreateTask) =>
    request<import('./types').Task>('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id: number, data: import('./types').UpdateTask) =>
    request<import('./types').Task>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTask: (id: number) =>
    request<{ deleted: boolean }>(`/tasks/${id}`, { method: 'DELETE' }),
  completeTask: (id: number) =>
    request<import('./types').Task>(`/tasks/${id}/complete`, { method: 'PUT' }),
  reorderTasks: (tasks: { id: number; position: number }[]) =>
    request<{ reordered: boolean }>('/tasks/reorder', { method: 'PUT', body: JSON.stringify({ tasks }) }),

  // Projects
  getProjects: () => request<import('./types').Project[]>('/projects'),
  createProject: (data: { name: string; color?: string; icon?: string }) =>
    request<import('./types').Project>('/projects', { method: 'POST', body: JSON.stringify(data) }),
  updateProject: (id: number, data: Partial<import('./types').Project>) =>
    request<import('./types').Project>(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProject: (id: number) =>
    request<{ deleted: boolean }>(`/projects/${id}`, { method: 'DELETE' }),

  // Time Blocks
  getTimeBlocks: (date?: string) => {
    const qs = date ? `?date=${date}` : ''
    return request<import('./types').TimeBlock[]>(`/time-blocks${qs}`)
  },
  createTimeBlock: (data: import('./types').CreateTimeBlock) =>
    request<import('./types').TimeBlock>('/time-blocks', { method: 'POST', body: JSON.stringify(data) }),
  updateTimeBlock: (id: number, data: Partial<import('./types').TimeBlock>) =>
    request<import('./types').TimeBlock>(`/time-blocks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTimeBlock: (id: number) =>
    request<{ deleted: boolean }>(`/time-blocks/${id}`, { method: 'DELETE' }),

  // Daily Plans
  getDailyPlan: (date: string) =>
    request<import('./types').DailyPlan | null>(`/daily-plans/${date}`),
  upsertDailyPlan: (date: string, data: import('./types').UpsertDailyPlan) =>
    request<import('./types').DailyPlan>(`/daily-plans/${date}`, { method: 'PUT', body: JSON.stringify(data) }),
}
