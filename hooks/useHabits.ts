'use client'

import { useCallback, useEffect, useState } from 'react'
import { loadCompletions, loadHabits, saveCompletions, saveHabits } from '@/lib/storage'
import type { Completions, DateKey, Habit } from '@/types'

function todayKey(): DateKey {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [completions, setCompletions] = useState<Completions>({})

  useEffect(() => {
    setHabits(loadHabits())
    setCompletions(loadCompletions())
  }, [])

  const addHabit = useCallback((habit: Omit<Habit, 'id' | 'createdAt'>) => {
    const next: Habit = {
      ...habit,
      id: `h_${Date.now()}`,
      createdAt: new Date().toISOString(),
    }
    setHabits(prev => {
      const updated = [...prev, next]
      saveHabits(updated)
      return updated
    })
  }, [])

  const deleteHabit = useCallback((id: string) => {
    setHabits(prev => {
      const updated = prev.filter(h => h.id !== id)
      saveHabits(updated)
      return updated
    })
    setCompletions(prev => {
      const updated = { ...prev }
      delete updated[id]
      saveCompletions(updated)
      return updated
    })
  }, [])

  const toggleCompletion = useCallback((habitId: string) => {
    const key = todayKey()
    setCompletions(prev => {
      const updated = { ...prev }
      const habitDays = { ...(updated[habitId] ?? {}) }
      if (habitDays[key]) {
        delete habitDays[key]
      } else {
        habitDays[key] = true
      }
      updated[habitId] = habitDays
      saveCompletions(updated)
      return updated
    })
  }, [])

  const togglePastCompletion = useCallback((habitId: string, dateKey: DateKey) => {
    setCompletions(prev => {
      const updated = { ...prev }
      const habitDays = { ...(updated[habitId] ?? {}) }
      if (habitDays[dateKey]) {
        delete habitDays[dateKey]
      } else {
        habitDays[dateKey] = true
      }
      updated[habitId] = habitDays
      saveCompletions(updated)
      return updated
    })
  }, [])

  return { habits, completions, addHabit, deleteHabit, toggleCompletion, togglePastCompletion }
}
