'use client'

import { useCallback, useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { loadCompletions, loadHabits, saveCompletions, saveHabits } from '@/lib/storage'
import type { Completions, DateKey, Habit } from '@/types'

function todayKey(): DateKey {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [completions, setCompletions] = useState<Completions>({})
  const [user, setUser] = useState<User | null>(null)
  const [supabase] = useState(() => createClient())

  useEffect(() => {
    let mounted = true

    async function loadFromCloud(userId: string) {
      const [{ data: habitRows }, { data: completionRows }] = await Promise.all([
        supabase.from('habits').select('*').eq('user_id', userId).order('created_at'),
        supabase.from('completions').select('habit_id, date_key').eq('user_id', userId),
      ])
      if (!mounted) return

      // First sign-in: Supabase is empty but localStorage has data — migrate up
      if (habitRows && habitRows.length === 0) {
        const localHabits = loadHabits()
        const localCompletions = loadCompletions()
        if (localHabits.length > 0) {
          await supabase.from('habits').insert(
            localHabits.map(h => ({
              id: h.id, user_id: userId, name: h.name,
              emoji: h.emoji, color: h.color, created_at: h.createdAt,
            }))
          )
          const completionInserts = Object.entries(localCompletions).flatMap(
            ([habitId, days]) => Object.keys(days).map(dateKey => ({
              habit_id: habitId, user_id: userId, date_key: dateKey,
            }))
          )
          if (completionInserts.length > 0) {
            await supabase.from('completions').insert(completionInserts)
          }
          // Re-fetch to confirm what's in Supabase
          const [{ data: migratedHabits }, { data: migratedCompletions }] = await Promise.all([
            supabase.from('habits').select('*').eq('user_id', userId).order('created_at'),
            supabase.from('completions').select('habit_id, date_key').eq('user_id', userId),
          ])
          if (!mounted) return
          if (migratedHabits) {
            setHabits(migratedHabits.map(h => ({
              id: h.id, name: h.name, emoji: h.emoji, color: h.color, createdAt: h.created_at,
            })))
          }
          if (migratedCompletions) {
            const comps: Completions = {}
            for (const row of migratedCompletions) {
              if (!comps[row.habit_id]) comps[row.habit_id] = {}
              comps[row.habit_id][row.date_key] = true
            }
            setCompletions(comps)
          }
          return
        }
      }

      if (habitRows) {
        const mapped: Habit[] = habitRows.map(h => ({
          id: h.id, name: h.name, emoji: h.emoji, color: h.color, createdAt: h.created_at,
        }))
        setHabits(mapped)
        saveHabits(mapped)
      }

      if (completionRows) {
        const comps: Completions = {}
        for (const row of completionRows) {
          if (!comps[row.habit_id]) comps[row.habit_id] = {}
          comps[row.habit_id][row.date_key] = true
        }
        setCompletions(comps)
        saveCompletions(comps)
      }
    }

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!mounted) return
      setUser(user)
      if (user) {
        loadFromCloud(user.id)
      } else {
        setHabits(loadHabits())
        setCompletions(loadCompletions())
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return
      const u = session?.user ?? null
      setUser(u)
      if (u) {
        loadFromCloud(u.id)
      } else {
        setHabits(loadHabits())
        setCompletions(loadCompletions())
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [supabase])

  const addHabit = useCallback((habit: Omit<Habit, 'id' | 'createdAt'>) => {
    const id = `h_${Date.now()}`
    const createdAt = new Date().toISOString()
    const next: Habit = { ...habit, id, createdAt }
    setHabits(prev => {
      const updated = [...prev, next]
      saveHabits(updated)
      return updated
    })
    if (user) {
      supabase.from('habits').insert({
        id, user_id: user.id, name: habit.name, emoji: habit.emoji,
        color: habit.color, created_at: createdAt,
      }).then()
    }
  }, [user, supabase])

  const updateHabit = useCallback((id: string, patch: { name: string; emoji: string; color: string }) => {
    setHabits(prev => {
      const updated = prev.map(h => h.id === id ? { ...h, ...patch } : h)
      saveHabits(updated)
      return updated
    })
    if (user) {
      supabase.from('habits').update({ name: patch.name, emoji: patch.emoji, color: patch.color })
        .eq('id', id).eq('user_id', user.id).then()
    }
  }, [user, supabase])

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
    if (user) {
      supabase.from('habits').delete().eq('id', id).eq('user_id', user.id).then()
    }
  }, [user, supabase])

  const toggleCompletion = useCallback((habitId: string) => {
    const key = todayKey()
    const wasDone = !!completions[habitId]?.[key]
    setCompletions(prev => {
      const habitDays = { ...(prev[habitId] ?? {}) }
      if (habitDays[key]) { delete habitDays[key] } else { habitDays[key] = true }
      const updated = { ...prev, [habitId]: habitDays }
      saveCompletions(updated)
      return updated
    })
    if (user) {
      if (wasDone) {
        supabase.from('completions').delete()
          .eq('habit_id', habitId).eq('user_id', user.id).eq('date_key', key).then()
      } else {
        supabase.from('completions').insert({ habit_id: habitId, user_id: user.id, date_key: key }).then()
      }
    }
  }, [user, supabase, completions])

  const togglePastCompletion = useCallback((habitId: string, dateKey: DateKey) => {
    const wasDone = !!completions[habitId]?.[dateKey]
    setCompletions(prev => {
      const habitDays = { ...(prev[habitId] ?? {}) }
      if (habitDays[dateKey]) { delete habitDays[dateKey] } else { habitDays[dateKey] = true }
      const updated = { ...prev, [habitId]: habitDays }
      saveCompletions(updated)
      return updated
    })
    if (user) {
      if (wasDone) {
        supabase.from('completions').delete()
          .eq('habit_id', habitId).eq('user_id', user.id).eq('date_key', dateKey).then()
      } else {
        supabase.from('completions').insert({ habit_id: habitId, user_id: user.id, date_key: dateKey }).then()
      }
    }
  }, [user, supabase, completions])

  const signIn = useCallback(() => {
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }, [supabase])

  const signOut = useCallback(() => {
    supabase.auth.signOut()
  }, [supabase])

  return {
    habits, completions, user,
    addHabit, updateHabit, deleteHabit, toggleCompletion, togglePastCompletion,
    signIn, signOut,
  }
}
