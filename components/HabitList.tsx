'use client'

import type { Completions, Habit } from '@/types'
import { scheduled } from '@/lib/streaks'
import HabitCard from './HabitCard'

interface Props {
  today: string
  details: (id: string) => void
  habits: Habit[]
  completions: Completions
  onToggle: (habitId: string) => void
  onCalendarOpen: (habitId: string) => void
}

export default function HabitList({ today, details, habits, completions, onToggle, onCalendarOpen }: Props) {
  const due = habits.filter((h) => scheduled(h, today))
  if (due.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <span className="text-5xl mb-4">🌱</span>
        <p className="text-muted text-sm leading-relaxed">
          {habits.length ? (
            'Nothing scheduled today.'
          ) : (
            <>
              No habits yet.
              <br />
              Tap + Add to create your first one.
            </>
          )}
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 md:gap-4">
      {due.map((habit) => (
        <HabitCard
          key={habit.id}
          today={today}
          details={() => details(habit.id)}
          habit={habit}
          completions={completions}
          onToggle={() => onToggle(habit.id)}
          onCalendarOpen={() => onCalendarOpen(habit.id)}
        />
      ))}
    </div>
  )
}
