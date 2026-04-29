'use client'

import { getBestStreak, getStreak, getTotalDone } from '@/lib/streaks'
import type { Completions, Habit } from '@/types'
import DotGrid from './DotGrid'

interface Props {
  habits: Habit[]
  completions: Completions
}

export default function StatsView({ habits, completions }: Props) {
  return (
    <main className="flex-1 overflow-y-auto pb-30 lg:pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <h2 className="font-serif text-4xl px-6 pt-13 pb-4">Overview</h2>
      {habits.length === 0 ? (
        <p className="text-muted text-sm px-6">Add a habit to see your stats.</p>
      ) : (
        <div className="px-4 flex flex-col gap-3">
          {habits.map(habit => {
            const streak = getStreak(habit.id, completions)
            const best = getBestStreak(habit.id, completions)
            const total = getTotalDone(habit.id, completions)
            return (
              <div key={habit.id} className="bg-card rounded-[18px] p-[18px] border border-border">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-9 h-9 flex items-center justify-center rounded-[10px] bg-bg text-xl shrink-0">
                    {habit.emoji}
                  </div>
                  <p className="text-base font-medium text-app-text">{habit.name}</p>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <StatTile label="Streak" value={streak} color={habit.color} />
                  <StatTile label="Best" value={best} color={habit.color} />
                  <StatTile label="Total" value={total} color={habit.color} />
                </div>

                <DotGrid
                  habitId={habit.id}
                  color={habit.color}
                  completions={completions}
                  onClick={() => {}}
                />
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}

function StatTile({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-3 px-2 rounded-xl bg-bg">
      <p className="text-xl font-medium font-sans" style={{ color }}>{value}</p>
      <p className="text-xs text-muted mt-0.5">{label}</p>
    </div>
  )
}
