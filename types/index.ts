export type DateKey = string

export interface Plan {
  from: DateKey
  days: number[]
  start: DateKey
  end: DateKey
  category: string
  criteria: string
  archived: boolean
  pauses?: { start: DateKey; end: DateKey }[]
  recordedCategory?: string
}

export interface Habit {
  id: string
  name: string
  emoji: string
  color: string
  createdAt: string
  createdOn: DateKey
  plans: Plan[]
  rank: number | null
}

export type Entry = true | { status: 'partial' | 'missed'; reason?: string }
export type Completions = Record<string, Partial<Record<DateKey, Entry>>>
export interface Data {
  habits: Habit[]
  completions: Completions
}

export type Change =
  | { kind: 'habit'; id: string; before: Habit | null; after: Habit | null }
  | { kind: 'entry'; id: string; day: DateKey; before: Entry | null; after: Entry | null }

export interface Snapshot extends Data {
  pending: Change[]
}
