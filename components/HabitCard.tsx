import { planAt, streaks } from '@/lib/streaks'
import type { Completions, Habit } from '@/types'
import DotGrid from './DotGrid'
import GlassSurface from './GlassSurface'

interface Props {
  habit: Habit
  today: string
  completions: Completions
  onToggle: () => void
  details: () => void
  onCalendarOpen: () => void
}

export default function HabitCard({ habit, today, completions, onToggle, details, onCalendarOpen }: Props) {
  const { current } = streaks(habit, completions, today)
  const entry = completions[habit.id]?.[today]
  const done = entry === true
  const plan = planAt(habit, today)
  return (
    <GlassSurface className="min-h-[170px] !pt-1.5 !px-3 !pb-3">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-bg text-xl shrink-0">
            {habit.emoji}
          </div>
          <button className="text-left min-w-0 wrap-anywhere" onClick={details}>
            <p className="text-base font-medium">{habit.name}</p>
            <p className="text-xs font-light text-muted mt-0.5">
              {plan.criteria && <span className="block">{plan.criteria}</span>}
              {done ? (
                `${current} day streak`
              ) : entry ? (
                <span className="first-letter:uppercase block">
                  {[entry.status, entry.reason].filter(Boolean).join(' · ')}
                </span>
              ) : current ? (
                plan.days.length === 7
                  ? `Don't lose your ${current} day streak!`
                  : `Don't lose your streak! ${current} in a row.`
              ) : (
                'Start your streak'
              )}
            </p>
          </button>
        </div>
        <button
          className="text-muted !px-2 h-11 ml-auto"
          onClick={details}
          aria-label={'Check-in options for ' + habit.name}
        >
          ···
        </button>
        <button
          onClick={onToggle}
          className="w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200 active:scale-95"
          style={{
            borderColor: entry ? habit.color : 'var(--border)',
            backgroundColor: done ? habit.color : 'transparent',
            color: habit.color,
          }}
          aria-label={done ? 'Mark incomplete' : 'Mark complete'}
        >
          {entry && !done ? (
            entry.status === 'partial' ? (
              '◐'
            ) : (
              '×'
            )
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 fill-none stroke-[2.5] [stroke-linecap:round] [stroke-linejoin:round] transition-colors duration-200"
              style={{ stroke: done ? 'white' : 'var(--muted)' }}
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </button>
      </div>
      <DotGrid habit={habit} completions={completions} today={today} onClick={onCalendarOpen} />
    </GlassSurface>
  )
}
