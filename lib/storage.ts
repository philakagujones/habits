import type { Completions, Habit } from '@/types'

const HABITS_KEY = 'habits_v2'
const COMPLETIONS_KEY = 'completions_v2'

export function loadHabits(): Habit[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(HABITS_KEY) ?? '[]')
  } catch {
    return []
  }
}

export function saveHabits(habits: Habit[]): void {
  localStorage.setItem(HABITS_KEY, JSON.stringify(habits))
}

export function loadCompletions(): Completions {
  if (typeof window === 'undefined') return {}
  try {
    return JSON.parse(localStorage.getItem(COMPLETIONS_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function saveCompletions(completions: Completions): void {
  localStorage.setItem(COMPLETIONS_KEY, JSON.stringify(completions))
}
