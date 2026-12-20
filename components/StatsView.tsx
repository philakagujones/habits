'use client'

import { useState } from 'react'
import { date, monday, shift, toDateKey, streaks, summarize, weekly, type Tally } from '@/lib/streaks'
import type { Completions, Habit } from '@/types'
import DotGrid from './DotGrid'
import GlassSurface from './GlassSurface'

interface Props {
  today: string
  history: (id: string, day?: string) => void
  review: (target: { id: string; day: string }) => void
  habits: Habit[]
  completions: Completions
}

function ratio(t?: Tally) {
  return t ? t.done + '/' + t.due + ' · ' + Math.round((t.done / t.due) * 100) + '%' : 'No days due'
}

export default function StatsView({ today, history, review, habits, completions }: Props) {
  const periods = ['Week', 'Month', 'Year'] as const
  const [period, setPeriod] = useState<(typeof periods)[number]>('Week')
  const [offset, setOffset] = useState(0)
  const now = date(today)
  const boundary = (n: number) =>
    period === 'Week'
      ? shift(monday(today), n * 7)
      : toDateKey(
          period === 'Month'
            ? new Date(now.getFullYear(), now.getMonth() + n, 1, 12)
            : new Date(now.getFullYear() + n, 0, 1, 12),
        )
  const start = boundary(offset)
  const end = offset ? shift(boundary(offset + 1), -1) : today
  const report = summarize(habits, completions, start, end)
  const title =
    period === 'Week'
      ? offset
        ? label(start) + ' – ' + label(end)
        : 'This week through today'
      : date(start).toLocaleDateString(
          undefined,
          period === 'Month' ? { month: 'long', year: 'numeric' } : { year: 'numeric' },
        )
  function label(key: string) {
    return date(key).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }
  return (
    <main className="flex-1 min-h-0 overflow-y-auto !pb-24 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <h2 className="font-serif text-4xl md:text-5xl px-5 lg:px-8 !py-5">Overview</h2>
      {habits.length === 0 ? (
        <p className="text-muted text-sm px-4 md:px-6 lg:px-8">Add a habit to see your stats.</p>
      ) : (
        <div className="px-4 md:px-6 lg:px-8 flex flex-col gap-3 md:gap-4">
          <div className="flex rounded-full bg-bg border border-border p-1 gap-1">
            {periods.map((p) => (
              <button
                key={p}
                aria-pressed={period === p}
                onClick={() => {
                  setPeriod(p)
                  setOffset(0)
                }}
                className={
                  'rounded-full flex-1 py-2 text-sm font-medium ' +
                  (p === period ? 'bg-app-text/[0.08] text-app-text' : 'text-muted')
                }
              >
                {p}
              </button>
            ))}
          </div>
          <GlassSurface className="!p-4 grid gap-3">
            <div className="flex items-center justify-between">
              <button
                className="text-xl w-8 h-10 disabled:opacity-25"
                aria-label={'Previous ' + period.toLowerCase()}
                disabled={!habits.some((h) => h.createdOn < start)}
                onClick={() => setOffset(offset - 1)}
              >
                ‹
              </button>
              <h3 className="text-center text-sm font-medium">{title}</h3>
              <button
                className="text-xl w-8 h-10 disabled:opacity-25"
                aria-label={'Next ' + period.toLowerCase()}
                disabled={!offset}
                onClick={() => setOffset(offset + 1)}
              >
                ›
              </button>
            </div>
            {[...report.byCategory].map(([category, t]) => (
              <div className="flex justify-between gap-2 text-sm" key={category}>
                <span className="wrap-anywhere">{category}</span>
                <span className="shrink-0 tabular-nums">{ratio(t)}</span>
              </div>
            ))}
            {!report.byCategory.size ? (
              <small>No habits due.</small>
            ) : (
              <div className="text-xs text-muted border-t border-border !pt-3">
                {report.partial} partial · {report.missed} missed · {report.unrecorded} unrecorded
                {report.why.length > 0 && (
                  <p className="!mt-1">
                    {report.why
                      .slice(0, 3)
                      .map(([reason, n]) => reason + ' (' + n + ')')
                      .join(' · ')}
                  </p>
                )}
              </div>
            )}
            {period === 'Week' && report.byCategory.size > 0 && (
              <Review
                key={start}
                report={report}
                previousRate={weekly(habits, completions, shift(start, -7), shift(end, -7)).rate}
                review={review}
              />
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
                  {period === 'Week' && !offset ? 'This week' : title} · {ratio(report.byHabit.get(habit.id))}
                </p>

                <div className="grid grid-cols-3 gap-2 !mb-3 !mt-2">
                  <StatTile label="Current streak" value={streak} color={habit.color} />
                  <StatTile label="Best streak" value={best} color={habit.color} />
                  <StatTile label="Lifetime" value={total} color={habit.color} />
                </div>

                {period === 'Year' && (
                  <p className="text-xs text-muted mb-1 lg:hidden">
                    Swipe across the grid to see all months.
                  </p>
                )}
                <DotGrid
                  maxWeeks={54}
                  anchor={end}
                  year={period === 'Year' ? start.slice(0, 4) : undefined}
                  habit={habit}
                  today={today}
                  completions={completions}
                  onClick={(day) => history(habit.id, day || end)}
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

function Review({
  report,
  previousRate,
  review,
}: {
  report: ReturnType<typeof summarize>
  previousRate: number | null
  review: Props['review']
}) {
  const percent = (t: Tally) => (100 * t.done) / t.due
  const ranked = [...report.byCategory].sort((a, b) => percent(b[1]) - percent(a[1]))
  const best = ranked[0],
    low = ranked[ranked.length - 1]
  const most = [...report.misses].sort((a, b) => b[1] - a[1])[0]
  return (
    <details className="border-t border-border pt-3 text-sm min-w-0">
      <summary className="cursor-pointer font-medium">Weekly review</summary>
      <div className="mt-3 grid gap-2 text-sm wrap-anywhere">
        <p>
          <strong>{report.rate}% complete</strong>{' '}
          {previousRate !== null && (
            <span className="text-muted"> · {previousRate}% for the same days last week</span>
          )}
        </p>
        {percent(best[1]) !== percent(low[1]) && (
          <>
            <p>
              Strongest · {best[0]} ({Math.round(percent(best[1]))}%)
            </p>
            <p>
              Needs attention · {low[0]} ({Math.round(percent(low[1]))}%)
            </p>
          </>
        )}
        {most && (
          <p>
            Most missed · {most[0].name} ({most[1]})
          </p>
        )}
        {report.why[0] && (
          <p>
            Top reason · {report.why[0][0]} ({report.why[0][1]})
          </p>
        )}
        {report.blanks.length ? (
          <details className="mt-1">
            <summary className="cursor-pointer text-muted">
              Review unrecorded days ({report.blanks.length})
            </summary>
            {report.blanks.map(({ habit, day }) => (
              <button
                key={habit.id + day}
                className="flex items-center justify-between gap-2 w-full py-3 text-left border-b border-border"
                onClick={() => review({ id: habit.id, day })}
              >
                <span>
                  {habit.emoji} {habit.name}
                </span>
                <span className="text-muted shrink-0">
                  {date(day).toLocaleDateString(undefined, {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  })}{' '}
                  ›
                </span>
              </button>
            ))}
          </details>
        ) : (
          <p className="text-muted">All check-ins recorded.</p>
        )}
      </div>
    </details>
  )
}
