import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { CreateTask, UpdateTask } from '../lib/types'

export function useTodayTasks() {
  return useQuery({ queryKey: ['tasks', 'today'], queryFn: api.getTodayTasks })
}

export function useInboxTasks() {
  return useQuery({ queryKey: ['tasks', 'inbox'], queryFn: api.getInboxTasks })
}

export function useAllTasks(params?: Record<string, string>) {
  return useQuery({ queryKey: ['tasks', params], queryFn: () => api.getTasks(params) })
}

export function useCreateTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateTask) => api.createTask(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useUpdateTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateTask }) => api.updateTask(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useCompleteTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.completeTask(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useDeleteTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.deleteTask(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}
