'use client'

import { toDateKey } from '@/lib/streaks'
import { getStreak } from '@/lib/streaks'
import type { Completions, Habit } from '@/types'
import DotGrid from './DotGrid'
import GlassSurface from './GlassSurface'

interface Props {
  habit: Habit
  completions: Completions
  onToggle: () => void
  onCalendarOpen: () => void
}

export default function HabitCard({ habit, completions, onToggle, onCalendarOpen }: Props) {
  const today = new Date()
  const todayStr = toDateKey(today)
  const isDone = !!completions[habit.id]?.[todayStr]
  const streak = getStreak(habit.id, completions)

  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const hasOngoingStreak = !isDone && !!completions[habit.id]?.[toDateKey(yesterday)]

  return (
    <GlassSurface
      className="min-h-[170px] !pt-1.5 !px-3"
      style={{ '--habit-color': habit.color } as React.CSSProperties}
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-bg text-xl shrink-0">
            {habit.emoji}
          </div>
          <div>
            <p className="text-base font-medium text-app-text">{habit.name}</p>
            <p className="text-xs font-light text-muted mt-0.5">
              {isDone
                ? `${streak} day streak`
                : hasOngoingStreak
                  ? "Don't lose your streak!"
                  : 'Start your streak'}
            </p>
          </div>
        </div>

        <button
          onClick={onToggle}
          className="w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer active:scale-95"
          style={{
            borderColor: isDone ? habit.color : 'var(--border)',
            backgroundColor: isDone ? habit.color : 'transparent',
          }}
          aria-label={isDone ? 'Mark incomplete' : 'Mark complete'}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 fill-none stroke-[2.5] [stroke-linecap:round] [stroke-linejoin:round] transition-colors duration-200"
            style={{ stroke: isDone ? 'white' : 'var(--muted)' }}
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </button>
      </div>

      <DotGrid
        habitId={habit.id}
        color={habit.color}
        completions={completions}
        onClick={onCalendarOpen}
      />
    </GlassSurface>
  )
}
