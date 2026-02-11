import { create } from 'zustand'
import { format } from 'date-fns'
import type { Task } from '../lib/types'

interface UIState {
  currentDate: string
  sidebarOpen: boolean
  quickCaptureOpen: boolean
  editingTask: Task | null
  setCurrentDate: (date: string) => void
  toggleSidebar: () => void
  setQuickCaptureOpen: (open: boolean) => void
  openTaskDetail: (task: Task) => void
  closeTaskDetail: () => void
}

export const useUIStore = create<UIState>((set) => ({
  currentDate: format(new Date(), 'yyyy-MM-dd'),
  sidebarOpen: true,
  quickCaptureOpen: false,
  editingTask: null,
  setCurrentDate: (date) => set({ currentDate: date }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setQuickCaptureOpen: (open) => set({ quickCaptureOpen: open }),
  openTaskDetail: (task) => set({ editingTask: task }),
  closeTaskDetail: () => set({ editingTask: null }),
}))
