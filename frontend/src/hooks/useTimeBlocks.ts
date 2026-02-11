import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { CreateTimeBlock } from '../lib/types'

export function useTimeBlocks(date?: string) {
  return useQuery({
    queryKey: ['time-blocks', date],
    queryFn: () => api.getTimeBlocks(date),
  })
}

export function useCreateTimeBlock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateTimeBlock) => api.createTimeBlock(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['time-blocks'] })
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useUpdateTimeBlock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<import('../lib/types').TimeBlock> }) =>
      api.updateTimeBlock(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['time-blocks'] })
    },
  })
}

export function useDeleteTimeBlock() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.deleteTimeBlock(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['time-blocks'] })
    },
  })
}
