import { useState, useRef, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { parseQuickCapture } from '../../lib/parse'
import { useCreateTask } from '../../hooks/useTasks'

export function QuickCapture() {
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const createTask = useCreateTask()

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === 'n' && !e.ctrlKey && !e.metaKey && document.activeElement === document.body)) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleSubmit = () => {
    if (!value.trim()) return
    const task = parseQuickCapture(value)
    createTask.mutate(task, { onSuccess: () => setValue('') })
  }

  return (
    <div className={`fixed bottom-0 left-0 right-0 z-50 border-t bg-white/95 backdrop-blur-sm transition-shadow ${focused ? 'shadow-lg' : 'shadow-sm'}`}>
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
        <Plus className="h-5 w-5 text-gray-400 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSubmit()
            if (e.key === 'Escape') inputRef.current?.blur()
          }}
          placeholder='Ajouter une tache... ("demain 14h ~30min !!")'
          className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none"
        />
        <kbd className="hidden sm:inline-flex items-center rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[10px] text-gray-400 font-mono">
          Ctrl+K
        </kbd>
      </div>
    </div>
  )
}
