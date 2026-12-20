import type { Change, Data, Habit, Snapshot } from '@/types'
import { date, toDateKey } from './streaks'

export const storageKey = (owner: string) => 'habits_v3:' + owner
export const empty = (): Snapshot => ({ habits: [], completions: {}, pending: [] })

// The original calendar allowed backdating. Extend the tracking window on
// freshly loaded data, keeping the creation timestamp and saved plans intact.
export function includeBackfills(data: Snapshot) {
  for (const habit of data.habits) {
    for (const [day, entry] of Object.entries(data.completions[habit.id] ?? {})) {
      if (entry && day < habit.createdOn && toDateKey(date(day)) === day) habit.createdOn = day
    }
  }
  return data
}

export function legacy(storage: Storage): Snapshot {
  const habits: Habit[] = JSON.parse(storage.getItem('habits_v2') ?? '[]')
  const completions = JSON.parse(storage.getItem('completions_v2') ?? '{}')
  if (!Array.isArray(habits) || !completions || typeof completions !== 'object')
    throw Error('Invalid legacy data')
  return includeBackfills({
    habits: habits.map((h) => {
      if (!h.id || !Number.isFinite(Date.parse(h.createdAt))) throw Error('Invalid legacy habit')
      return { ...h, createdOn: toDateKey(new Date(h.createdAt)), plans: [], rank: null }
    }),
    completions,
    pending: [],
  })
}

export function load(owner: string) {
  const raw = localStorage.getItem(storageKey(owner))
  if (!raw) return owner === 'guest' ? legacy(localStorage) : empty()
  const data: Snapshot = JSON.parse(raw)
  if (!Array.isArray(data.habits) || !data.completions || !Array.isArray(data.pending))
    throw Error('Invalid data')
  return includeBackfills(data)
}

export function save(owner: string, data: Snapshot) {
  localStorage.setItem(storageKey(owner), JSON.stringify(data))
}

export function sorted(habits: Habit[]) {
  return [...habits].sort(
    (a, b) =>
      (a.rank ?? Infinity) - (b.rank ?? Infinity) ||
      a.createdAt.localeCompare(b.createdAt) ||
      a.id.localeCompare(b.id),
  )
}

export function apply(data: Snapshot, change: Change): Snapshot {
  const { id } = change
  const completions = { ...data.completions }
  if (change.kind === 'entry') {
    const entries = { ...completions[id] }
    if (change.after) entries[change.day] = change.after
    else delete entries[change.day]
    completions[id] = entries
    return { ...data, completions }
  }
  const habits = data.habits.filter((h) => h.id !== id)
  if (change.after) habits.push(change.after)
  else delete completions[id]
  return { ...data, habits: sorted(habits), completions }
}

export function changesToImport(local: Data, cloud: Data): Change[] {
  const changes: Change[] = []
  for (const h of local.habits) {
    if (cloud.habits.some((other) => other.id === h.id)) continue
    changes.push({ kind: 'habit', id: h.id, before: null, after: h })
    for (const [day, value] of Object.entries(local.completions[h.id] ?? {})) {
      if (value) changes.push({ kind: 'entry', id: h.id, day, before: null, after: value })
    }
  }
  return changes
}
