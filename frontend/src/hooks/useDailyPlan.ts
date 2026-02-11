import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { UpsertDailyPlan } from '../lib/types'

export function useDailyPlan(date: string) {
  return useQuery({
    queryKey: ['daily-plan', date],
    queryFn: () => api.getDailyPlan(date),
  })
}

export function useUpsertDailyPlan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ date, data }: { date: string; data: UpsertDailyPlan }) =>
      api.upsertDailyPlan(date, data),
    onSuccess: (_, { date }) => {
      qc.invalidateQueries({ queryKey: ['daily-plan', date] })
    },
  })
}
