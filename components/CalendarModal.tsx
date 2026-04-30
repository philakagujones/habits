'use client'

import { useState } from 'react'
import { toDateKey } from '@/lib/streaks'
import type { Completions, DateKey, Habit } from '@/types'
import GlassSurface from './GlassSurface'

interface Props {
  habit: Habit
  completions: Completions
  onToggle: (dateKey: DateKey) => void
  onClose: () => void
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export default function CalendarModal({ habit, completions, onToggle, onClose }: Props) {
  const today = new Date()
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1))

  const todayStr = toDateKey(today)
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstDayOfWeek = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const canGoNext = viewDate < new Date(today.getFullYear(), today.getMonth(), 1)

  const cells: (number | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-0 md:p-6"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <GlassSurface
        variant="panel"
        className="w-full max-w-sm md:max-w-md rounded-t-3xl md:rounded-3xl"
      >
        <div
          className="p-2 md:p-8 !mt-2 !px-1 flex flex-col gap-6"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)' }}
        >

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-bg text-lg shrink-0">
                {habit.emoji}
              </div>
              <p className="font-medium text-app-text">{habit.name}</p>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-muted hover:text-app-text transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2 [stroke-linecap:round]">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {/* Month navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-muted hover:text-app-text transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
            </button>
            <p className="text-sm font-medium text-app-text">{MONTH_NAMES[month]} {year}</p>
            <button
              onClick={() => canGoNext && setViewDate(new Date(year, month + 1, 1))}
              disabled={!canGoNext}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-muted hover:text-app-text transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>
          </div>

          {/* Day grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {DAY_LABELS.map(d => (
              <div key={d} className="text-center text-[11px] uppercase tracking-wide text-muted py-1">{d}</div>
            ))}
            {cells.map((day, i) => {
              if (day === null) return <div key={`pad-${i}`} />

              const date = new Date(year, month, day)
              const dateKey = toDateKey(date)
              const isFuture = date > today
              const isToday = dateKey === todayStr
              const isDone = !!completions[habit.id]?.[dateKey]

              return (
                <button
                  key={day}
                  onClick={() => !isFuture && onToggle(dateKey)}
                  disabled={isFuture}
                  className="aspect-square w-full max-w-9 mx-auto flex items-center justify-center rounded-full text-[13px] font-sans transition-all cursor-pointer disabled:opacity-25 disabled:cursor-default"
                  style={{
                    backgroundColor: isDone ? habit.color : 'transparent',
                    color: isDone ? 'white' : isToday ? habit.color : 'var(--text)',
                    outline: isToday && !isDone ? `1.5px solid ${habit.color}` : undefined,
                    outlineOffset: isToday && !isDone ? '-1.5px' : undefined,
                    fontWeight: isToday ? 600 : 400,
                  }}
                >
                  {day}
                </button>
              )
            })}
          </div>

        </div>
      </GlassSurface>
    </div>
  )
}
