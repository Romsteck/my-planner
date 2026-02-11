interface Props {
  plannedMinutes: number
  availableHours: number
}

export function OverloadBar({ plannedMinutes, availableHours }: Props) {
  const availableMin = availableHours * 60
  const pct = availableMin > 0 ? Math.min((plannedMinutes / availableMin) * 100, 100) : 0
  const overloaded = plannedMinutes > availableMin

  const h = Math.floor(plannedMinutes / 60)
  const m = plannedMinutes % 60
  const label = h > 0 ? `${h}h${m > 0 ? `${m.toString().padStart(2, '0')}` : ''}` : `${m}min`

  return (
    <div className="flex items-center gap-3">
      <div className="h-2 flex-1 rounded-full bg-gray-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            overloaded ? 'bg-red-400' : pct > 75 ? 'bg-yellow-400' : 'bg-primary-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-medium tabular-nums ${overloaded ? 'text-red-500' : 'text-gray-500'}`}>
        {label} / {availableHours}h
      </span>
    </div>
  )
}
