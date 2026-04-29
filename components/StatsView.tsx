'use client'

import { getBestStreak, getStreak, getTotalDone } from '@/lib/streaks'
import type { Completions, Habit } from '@/types'
import DotGrid from './DotGrid'
import GlassSurface from './GlassSurface'

interface Props {
  habits: Habit[]
  completions: Completions
}

export default function StatsView({ habits, completions }: Props) {
  return (
    <main className="flex-1 min-h-0 overflow-y-auto pb-32 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <h2 className="font-serif text-4xl md:text-5xl px-4 md:px-6 lg:px-8 pt-12 md:pt-14 lg:pt-16 pb-6">Overview</h2>
      {habits.length === 0 ? (
        <p className="text-muted text-sm px-4 md:px-6 lg:px-8">Add a habit to see your stats.</p>
      ) : (
        <div className="px-4 md:px-6 lg:px-8 flex flex-col gap-3 md:gap-4">
          {habits.map(habit => {
            const streak = getStreak(habit.id, completions)
            const best = getBestStreak(habit.id, completions)
            const total = getTotalDone(habit.id, completions)
            return (
              <GlassSurface key={habit.id} className="p-4 md:p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-bg text-xl shrink-0">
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
              </GlassSurface>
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
      <p className="text-xs text-muted mt-1">{label}</p>
    </div>
  )
}
