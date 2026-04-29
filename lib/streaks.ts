import type { Completions, DateKey } from '@/types'

export function toDateKey(d: Date): DateKey {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function getStreak(habitId: string, completions: Completions): number {
  let streak = 0
  const d = new Date()
  while (completions[habitId]?.[toDateKey(d)]) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}

export function getTotalDone(habitId: string, completions: Completions): number {
  return Object.keys(completions[habitId] ?? {}).length
}

export function getBestStreak(habitId: string, completions: Completions): number {
  let best = 0
  let cur = 0
  const end = new Date()
  const start = new Date(end)
  start.setMonth(start.getMonth() - 12)

  const d = new Date(start)
  while (d <= end) {
    if (completions[habitId]?.[toDateKey(d)]) {
      cur++
      if (cur > best) best = cur
    } else {
      cur = 0
    }
    d.setDate(d.getDate() + 1)
  }
  return best
}
