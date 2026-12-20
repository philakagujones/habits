'use client'

import { useState } from 'react'
import { toDateKey, date as localDate, scheduled } from '@/lib/streaks'
import type { Completions, DateKey, Habit } from '@/types'
import GlassSurface from './GlassSurface'

interface Props {
  initialDay: string
  today: string
  habit: Habit
  completions: Completions
  onToggle: (dateKey: DateKey) => void
  onClose: () => void
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]
const DAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

export default function CalendarModal({
  initialDay,
  today: todayStr,
  habit,
  completions,
  onToggle,
  onClose,
}: Props) {
  const today = localDate(todayStr)
  const [viewDate, setViewDate] = useState(localDate(initialDay.slice(0, 7) + '-01'))

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const canGoNext = toDateKey(viewDate).slice(0, 7) < todayStr.slice(0, 7)

  const cells: (number | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-0 md:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <GlassSurface
        variant="panel"
        className="w-full max-w-sm max-h-[92dvh] overflow-y-auto md:max-w-md rounded-t-3xl md:rounded-3xl"
      >
        <div
          className="p-2 md:p-8 !mt-2 !px-2 flex flex-col gap-6"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 flex items-center justify-center rounded-xl text-lg shrink-0">
                {habit.emoji}
              </div>
              <p className="font-medium text-app-text wrap-anywhere">{habit.name}</p>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 shrink-0 flex items-center justify-center rounded-lg text-muted hover:text-app-text transition-colors cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 fill-none stroke-current stroke-2 [stroke-linecap:round]"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Month navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-muted hover:text-app-text transition-colors cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <p className="text-sm font-medium text-app-text">
              {MONTH_NAMES[month]} {year}
            </p>
            <button
              onClick={() => canGoNext && setViewDate(new Date(year, month + 1, 1))}
              disabled={!canGoNext}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-muted hover:text-app-text transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          {/* Day grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {DAY_LABELS.map((d) => (
              <div key={d} className="text-center text-[11px] uppercase tracking-wide text-muted py-1">
                {d}
              </div>
            ))}
            {cells.map((day, i) => {
              if (day === null) return <div key={`pad-${i}`} />

              const date = new Date(year, month, day)
              const dateKey = toDateKey(date)
              const isFuture = date > today
              const isToday = dateKey === todayStr
              const entry = completions[habit.id]?.[dateKey]
              const isDone = entry === true
              const rest = !scheduled(habit, dateKey) && !entry
              const state = isFuture
                ? 'future'
                : rest
                  ? 'rest'
                  : isDone
                    ? 'completed'
                    : (entry?.status ?? 'unrecorded')

              return (
                <button
                  key={day}
                  onClick={() => !isFuture && onToggle(dateKey)}
                  disabled={isFuture || rest}
                  aria-label={dateKey + ' ' + state}
                  className="aspect-square w-full max-w-9 mx-auto flex items-center justify-center rounded-full text-[13px] font-sans transition-all cursor-pointer disabled:opacity-25 disabled:cursor-default"
                  style={{
                    background: isDone
                      ? habit.color
                      : state === 'partial'
                        ? 'linear-gradient(90deg,' + habit.color + '66 50%, transparent 50%)'
                        : 'transparent',
                    border: state === 'missed' ? '1.5px solid ' + habit.color : undefined,
                    textDecoration: rest && !isFuture ? 'line-through' : undefined,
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

          <small className="text-center text-muted">
            ● Done · ◐ Partial · ○ Missed · <s>Rest</s>
          </small>
        </div>
      </GlassSurface>
    </div>
  )
}
