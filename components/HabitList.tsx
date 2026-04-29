'use client'

import type { Completions, Habit } from '@/types'
import HabitCard from './HabitCard'

interface Props {
  habits: Habit[]
  completions: Completions
  onToggle: (habitId: string) => void
  onCalendarOpen: (habitId: string) => void
}

export default function HabitList({ habits, completions, onToggle, onCalendarOpen }: Props) {
  if (habits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <span className="text-5xl mb-4">🌱</span>
        <p className="text-muted text-sm leading-relaxed">
          No habits yet.<br />Tap + Add to create your first one.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 md:gap-4">
      {habits.map(habit => (
        <HabitCard
          key={habit.id}
          habit={habit}
          completions={completions}
          onToggle={() => onToggle(habit.id)}
          onCalendarOpen={() => onCalendarOpen(habit.id)}
        />
      ))}
    </div>
  )
}
