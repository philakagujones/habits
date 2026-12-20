import type { SupabaseClient } from '@supabase/supabase-js'
import type { Change, Entry, Habit, Snapshot } from '@/types'
import { empty, includeBackfills, sorted } from './storage'
import { toDateKey } from './streaks'

type HabitRow = Pick<Habit, 'id' | 'name' | 'emoji' | 'color' | 'plans'> & {
  created_at: string
  created_on: string | null
  sort_order: number | null
}
type Row = { habit_id: string; date_key: string }
type Exception = Row & Exclude<Entry, true>

export async function download(db: SupabaseClient, owner: string): Promise<Snapshot> {
  // Never replace the cache with a failed, capped or incomplete response.
  async function read<T>(table: string, fields: string) {
    const rows: T[] = []
    let expected: number | undefined
    do {
      const { data, count, error } = await db
        .from(table)
        .select(fields, { count: 'exact' })
        .eq('user_id', owner)
        .order('id')
        .range(rows.length, rows.length + 499)
      if (error) throw error
      if (
        count == null ||
        !data ||
        (expected !== undefined && count !== expected) ||
        (!data.length && count > rows.length)
      )
        throw Error('Incomplete read')
      expected = count
      rows.push(...(data as unknown as T[]))
    } while (rows.length < expected)
    return rows
  }
  const [habits, full, exceptions] = await Promise.all([
    read<HabitRow>('habits', 'id,name,emoji,color,created_at,created_on,plans,sort_order'),
    read<Row>('completions', 'habit_id,date_key'),
    read<Exception>('habit_exceptions', 'habit_id,date_key,status,reason'),
  ])
  const data = empty()
  data.habits = sorted(
    habits.map((h) => ({
      id: h.id,
      name: h.name,
      emoji: h.emoji,
      color: h.color,
      plans: h.plans,
      rank: h.sort_order,
      createdAt: h.created_at,
      createdOn: h.created_on ?? toDateKey(new Date(h.created_at)),
    })),
  )
  const ids = new Set(data.habits.map((h) => h.id))
  function add(r: Row, e: Entry) {
    if (!ids.has(r.habit_id)) throw Error('Incomplete habit list')
    const days = (data.completions[r.habit_id] ??= {})
    if (days[r.date_key]) throw Error('Inconsistent history')
    days[r.date_key] = e
  }
  for (const r of full) add(r, true)
  for (const r of exceptions) add(r, r.reason ? { status: r.status, reason: r.reason } : { status: r.status })
  return includeBackfills(data)
}

// Consolidate offline edits to the same row. Replaying a batch after a lost
// response can then compare the final state without replaying intermediate values.
export function batch(changes: Change[]) {
  const merged = new Map<string, Change>()
  const removed = new Set<string>()
  for (const change of changes) {
    const key = JSON.stringify([change.id, change.kind === 'entry' ? change.day : null])
    const first = merged.get(key)
    if (change.kind === 'habit') {
      if (change.after === null) removed.add(change.id)
      merged.set(key, first?.kind === 'habit' ? { ...change, before: first.before } : change)
    } else {
      merged.set(key, first?.kind === 'entry' ? { ...change, before: first.before } : change)
    }
  }
  return [...merged.values()].filter((c) => c.kind !== 'entry' || !removed.has(c.id))
}

export async function upload(db: SupabaseClient, owner: string, changes: Change[]) {
  const { error } = await db.rpc('apply_habit_changes', { owner_id: owner, changes: batch(changes) })
  if (error) throw error
}
