'use client'

import { toDateKey } from '@/lib/streaks'
import { getStreak } from '@/lib/streaks'
import type { Completions, Habit } from '@/types'
import DotGrid from './DotGrid'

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

  return (
    <div
      className="bg-card rounded-[18px] p-[18px] mb-3 border border-border"
      style={{ '--habit-color': habit.color } as React.CSSProperties}
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-3.5">
        {/* Left: emoji + name + streak */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 flex items-center justify-center rounded-[10px] bg-bg text-xl flex-shrink-0">
            {habit.emoji}
          </div>
          <div>
            <p className="text-base font-medium text-app-text">{habit.name}</p>
            <p className="text-xs font-light text-muted mt-px">
              {streak > 0 ? `${streak} day streak` : 'Start your streak'}
            </p>
          </div>
        </div>

        {/* Check button */}
        <button
          onClick={onToggle}
          className="w-9 h-9 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 cursor-pointer"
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

      {/* Dot grid, tappable to open calendar */}
      <DotGrid
        habitId={habit.id}
        color={habit.color}
        completions={completions}
        onClick={onCalendarOpen}
      />
    </div>
  )
}
