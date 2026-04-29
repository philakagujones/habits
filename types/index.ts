/** "YYYY-MM-DD" string used as a calendar key */
export type DateKey = string

export interface Habit {
  id: string
  name: string
  emoji: string
  color: string
  createdAt: string // ISO date string
}

/**
 * completions[habitId][dateKey] = true when the habit was completed on that day
 * missing keys mean not completed
 */
export type Completions = Record<string, Record<DateKey, true>>
