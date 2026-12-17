'use client'

import { useState } from 'react'
import { date, monday, shift, streaks, weekly, type Tally } from '@/lib/streaks'
import type { Completions, Habit } from '@/types'
import DotGrid from './DotGrid'
import GlassSurface from './GlassSurface'

interface Props {
  today: string
  history: (id: string) => void
  habits: Habit[]
  completions: Completions
}

function ratio(t?: Tally) {
  return t ? t.done + '/' + t.due + ' · ' + Math.round((t.done / t.due) * 100) + '%' : 'No days due'
}

export default function StatsView({ today, history, habits, completions }: Props) {
  const [offset, setOffset] = useState(0)
  const start = shift(monday(today), offset * 7)
  const week = weekly(habits, completions, start, today)
  const label = (key: string) =>
    date(key).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  return (
    <main className="flex-1 min-h-0 overflow-y-auto !pb-24 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <h2 className="font-serif text-4xl md:text-5xl px-5 !py-5">Overview</h2>
      {habits.length === 0 ? (
        <p className="text-muted text-sm px-4 md:px-6 lg:px-8">Add a habit to see your stats.</p>
      ) : (
        <div className="px-4 md:px-6 lg:px-8 flex flex-col gap-3 md:gap-4">
          <GlassSurface className="!p-4 grid gap-3">
            <div className="flex items-center justify-between">
              <button
                className="text-xl w-8 h-10"
                aria-label="Previous week"
                disabled={!habits.some((h) => h.createdOn < start)}
                onClick={() => setOffset(offset - 1)}
              >
                ‹
              </button>
              <h3 className="text-center text-sm font-medium">
                {offset === 0 ? 'This week through today' : label(start) + ' – ' + label(shift(start, 6))}
              </h3>
              <button
                className="text-xl w-8 h-10 disabled:opacity-25"
                aria-label="Next week"
                disabled={!offset}
                onClick={() => setOffset(offset + 1)}
              >
                ›
              </button>
            </div>
            {[...week.byCategory].map(([category, t]) => (
              <div className="flex justify-between gap-2 text-sm" key={category}>
                <span className="wrap-anywhere">{category}</span>
                <span className="shrink-0 tabular-nums">{ratio(t)}</span>
              </div>
            ))}
            {!week.byCategory.size ? (
              <small>No habits due.</small>
            ) : (
              <div className="text-xs text-muted border-t border-border !pt-3">
                {week.partial} partial · {week.missed} missed · {week.unrecorded} unrecorded
                {week.why.length > 0 && (
                  <p className="!mt-1">
                    {week.why
                      .slice(0, 3)
                      .map(([reason, n]) => reason + ' (' + n + ')')
                      .join(' · ')}
                  </p>
                )}
              </div>
            )}
          </GlassSurface>
          {habits.map((habit) => {
            const { current: streak, best, total } = streaks(habit, completions, today)
            return (
              <GlassSurface key={habit.id} className="!pt-3 !pb-3 !px-3">
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-bg text-xl shrink-0">
                    {habit.emoji}
                  </div>
                  <p className="text-base font-medium text-app-text wrap-anywhere">{habit.name}</p>
                </div>
                <p className="text-sm text-muted !mt-2">
                  {offset ? 'Selected week' : 'This week'} · {ratio(week.byHabit.get(habit.id))}
                </p>

                <div className="grid grid-cols-3 gap-2 !mb-3 !mt-2">
                  <StatTile label="Streak" value={streak} color={habit.color} />
                  <StatTile label="Best" value={best} color={habit.color} />
                  <StatTile label="Total" value={total} color={habit.color} />
                </div>

                <DotGrid
                  habit={habit}
                  today={today}
                  completions={completions}
                  onClick={() => history(habit.id)}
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
      <p className="text-xl font-medium font-sans" style={{ color }}>
        {value}
      </p>
      <p className="text-xs text-muted mt-1">{label}</p>
    </div>
  )
}
