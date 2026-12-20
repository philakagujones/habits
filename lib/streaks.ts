import type { Completions, DateKey, Entry, Habit, Plan } from '@/types'

export const categories = [
  'Faith',
  'Health',
  'Professional Development',
  'Business',
  'Personal Development',
  'Other',
]
export const reasons = [
  'Poor planning',
  'Woke up late',
  'Distraction',
  "Didn't feel like it",
  'Unexpected obligation',
  'Illness or recovery',
  'Other',
]
export const weekdays = [1, 2, 3, 4, 5, 6, 0]

export function toDateKey(d: Date): DateKey {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}

// Local noon keeps calendar arithmetic stable across clock changes.
export function date(key: DateKey) {
  return new Date(key + 'T12:00:00')
}

export function shift(key: DateKey, days: number) {
  const d = date(key)
  d.setDate(d.getDate() + days)
  return toDateKey(d)
}

export function monday(day: DateKey) {
  return shift(day, -((date(day).getDay() + 6) % 7))
}

export function defaultPlan(from: DateKey): Plan {
  return { from, days: weekdays, start: '', end: '', category: 'Other', criteria: '', archived: false }
}

// Before the first saved plan, legacy habits were daily from their tracking start.
export function planAt(h: Habit, day: DateKey) {
  return h.plans.find((p) => p.from <= day) ?? defaultPlan(h.createdOn)
}

export function revise(h: Habit, next: Plan, today: DateKey, recorded?: Entry): Habit {
  // Retain the original attribution if an edit or archive follows a check-in.
  const plan = { ...next, from: today }
  delete plan.recordedCategory
  const original = recorded && dueCategory(h, today, recorded)
  if (original) plan.recordedCategory = original
  return { ...h, plans: [plan, ...h.plans.filter((p) => p.from < today)] }
}

export function dueCategory(h: Habit, day: DateKey, entry?: Entry) {
  const plan = planAt(h, day)
  if (entry && plan.from === day && plan.recordedCategory) return plan.recordedCategory
  return scheduled(h, day) ? plan.category : null
}

export function scheduled(h: Habit, day: DateKey) {
  const p = planAt(h, day)
  return (
    day >= h.createdOn &&
    !p.archived &&
    !p.pauses?.some((pause) => pause.start <= day && day <= pause.end) &&
    (!p.start || day >= p.start) &&
    (!p.end || day <= p.end) &&
    p.days.includes(date(day).getDay())
  )
}

export function streaks(h: Habit, all: Completions, today: DateKey) {
  const entries = all[h.id] ?? {}
  let current = 0,
    best = 0
  for (let day = h.createdOn; day <= today; day = shift(day, 1)) {
    if (!dueCategory(h, day, entries[day])) continue
    if (entries[day] === true) {
      current++
      best = Math.max(best, current)
    } else if (day !== today || entries[day]) {
      current = 0
    }
  }
  // Keep the lifetime count even for legacy backfills outside the schedule.
  const total = Object.entries(entries).filter(([d, e]) => d <= today && e === true).length
  return { current, best, total }
}

export interface Tally {
  done: number
  due: number
}

function count(map: Map<string, Tally>, key: string, entry?: Entry) {
  const value = map.get(key) ?? { done: 0, due: 0 }
  value.due++
  if (entry === true) value.done++
  map.set(key, value)
}

export function weekly(habits: Habit[], all: Completions, start: DateKey, today: DateKey) {
  const sunday = shift(start, 6)
  return summarize(habits, all, start, sunday < today ? sunday : today)
}

export function summarize(habits: Habit[], all: Completions, start: DateKey, end: DateKey) {
  const byCategory = new Map<string, Tally>()
  const byHabit = new Map<string, Tally>()
  const why = new Map<string, number>()
  let done = 0,
    partial = 0,
    missed = 0
  const misses = new Map<Habit, number>()
  const blanks: { habit: Habit; day: string }[] = []
  for (let day = start; day <= end; day = shift(day, 1)) {
    for (const h of habits) {
      const entry = all[h.id]?.[day]
      const category = dueCategory(h, day, entry)
      if (!category) continue
      count(byCategory, category, entry)
      count(byHabit, h.id, entry)
      if (entry === true) done++
      else if (!entry) {
        blanks.push({ habit: h, day })
      } else {
        if (entry.status === 'partial') partial++
        else {
          missed++
          misses.set(h, (misses.get(h) ?? 0) + 1)
        }
        if (entry.reason) why.set(entry.reason, (why.get(entry.reason) ?? 0) + 1)
      }
    }
  }
  const due = done + partial + missed + blanks.length
  return {
    rate: due ? Math.round((done / due) * 100) : null,
    misses,
    blanks,
    byCategory,
    byHabit,
    partial,
    missed,
    unrecorded: blanks.length,
    why: [...why].sort((a, b) => b[1] - a[1]),
  }
}
