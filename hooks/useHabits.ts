'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { apply, changesToImport, empty, legacy, load, save, storageKey } from '@/lib/storage'
import { download, upload } from '@/lib/cloud'
import type { Change, Entry, Habit, Snapshot } from '@/types'

type Status = 'loading' | 'local' | 'pending' | 'synced' | 'offline' | 'conflict' | 'storage' | 'setup'
type Session = { owner: string; data: Snapshot; user: User | null; status: Status }

export function useHabits() {
  const [db] = useState(createClient)
  const [view, setView] = useState<Session>({ owner: '', data: empty(), user: null, status: 'loading' })
  const current = useRef(view)
  const running = useRef(false)
  const publish = useCallback((next: Session) => {
    current.current = next
    setView(next)
  }, [])

  const sync = useCallback(
    async function sync() {
      const initial = current.current
      if (!db || !initial.user || running.current || initial.status === 'storage' || !navigator.onLine) {
        if (initial.user && !navigator.onLine && initial.status !== 'storage')
          publish({ ...initial, status: 'offline' })
        return
      }
      const owner = initial.owner
      running.current = true
      let again = false
      try {
        const sent = initial.data.pending
        if (sent.length) {
          await upload(db, owner, sent)
          const latest = current.current
          if (latest.owner !== owner || latest.status === 'storage') return
          // Acknowledge only the prefix actually sent. Later edits stay queued.
          if (!sent.every((change, i) => latest.data.pending[i] === change)) {
            again = true
            return
          }
          const data = { ...latest.data, pending: latest.data.pending.slice(sent.length) }
          try {
            save(owner, data)
          } catch {
            publish({ ...latest, status: 'storage' })
            return
          }
          publish({ ...latest, data })
          if (data.pending.length) {
            again = true
            return
          }
        }
        const requested = current.current.data
        const cloud = await download(db, owner)
        const latest = current.current
        if (latest.owner !== owner || latest.status === 'storage') return
        // An edit during the request must survive the older response.
        if (latest.data !== requested) {
          again = true
          return
        }
        try {
          save(owner, cloud)
          publish({ ...latest, data: cloud, status: 'synced' })
        } catch {
          publish({ ...latest, status: 'storage' })
        }
      } catch (error) {
        const latest = current.current
        if (latest.owner !== owner || latest.status === 'storage') return
        const code = (error as { code?: string }).code
        const status =
          code === 'P0001'
            ? 'conflict'
            : ['42703', 'PGRST202', 'PGRST204', 'PGRST205', '42P01'].includes(code ?? '')
              ? 'setup'
              : 'offline'
        publish({ ...latest, status })
      } finally {
        running.current = false
        if (again || current.current.owner !== owner) void sync()
      }
    },
    [db, publish],
  )

  useEffect(() => {
    function start(user: User | null) {
      const owner = user?.id ?? (db ? 'local' : 'guest')
      if (owner !== current.current.owner) {
        try {
          const data = load(owner)
          publish({ owner, user, data, status: user ? 'pending' : 'local' })
        } catch {
          publish({ owner, user, data: empty(), status: 'storage' })
        }
      }
      if (user) void sync()
    }
    // A saved session lets an offline PWA use its own cache. RLS checks all remote access.
    const auth = db?.auth.onAuthStateChange((_event, session) => start(session?.user ?? null))
    if (process.env.NODE_ENV === 'development' && !db && new URLSearchParams(location.search).has('demo')) {
      const owner = 'demo'
      void import('../tests/sample').then(({ demo }) => {
        try {
          const data = demo(localStorage.getItem(storageKey(owner)) ? load(owner) : undefined)
          publish({ owner, user: null, data, status: 'local' })
        } catch {
          publish({ owner, user: null, data: empty(), status: 'storage' })
        }
      })
    } else if (!db) start(null)
    function refresh() {
      if (document.visibilityState === 'visible') void sync()
    }
    function updated(event: StorageEvent) {
      const state = current.current
      if (event.key !== storageKey(state.owner)) return
      try {
        publish({ ...state, data: load(state.owner) })
      } catch {
        publish({ ...state, status: 'storage' })
      }
    }
    window.addEventListener('storage', updated)
    window.addEventListener('online', refresh)
    document.addEventListener('visibilitychange', refresh)
    const timer = setInterval(refresh, 60000)
    return () => {
      auth?.data.subscription.unsubscribe()
      window.removeEventListener('storage', updated)
      window.removeEventListener('online', refresh)
      document.removeEventListener('visibilitychange', refresh)
      clearInterval(timer)
    }
  }, [db, publish, sync])

  function commit(changes: Change[]) {
    const state = current.current
    if (!changes.length || view.owner !== state.owner || !state.owner || state.status === 'storage') return
    try {
      const data = changes.reduce(apply, state.data)
      if (state.user) data.pending = [...data.pending, ...changes]
      save(state.owner, data)
      publish({ ...state, data, status: state.user ? 'pending' : 'local' })
      void sync()
    } catch {
      publish({ ...state, status: 'storage' })
    }
  }
  function edit(after: Habit): Change {
    return {
      kind: 'habit',
      id: after.id,
      before: view.data.habits.find((h) => h.id === after.id) ?? null,
      after,
    }
  }
  function check(id: string, day: string, after: Entry | null) {
    commit([{ kind: 'entry', id, day, before: view.data.completions[id]?.[day] ?? null, after }])
  }
  function recoverLocal() {
    try {
      const changes = changesToImport(legacy(localStorage), view.data)
      if (!changes.length) return alert('No additional habits on this device.')
      if (confirm('Restore older habits to this device? Only continue if the previous data is yours.'))
        commit(changes)
    } catch {
      alert('Unable to read the previous data. No changes were made.')
    }
  }
  function importLocal() {
    try {
      const source = load('local')
      const old = legacy(localStorage)
      const first = changesToImport(source, view.data)
      const changes = [...first, ...changesToImport(old, first.reduce(apply, view.data))]
      if (!changes.length) return alert('No additional habits on this device.')
      const count = changes.filter((c) => c.kind === 'habit').length
      if (
        confirm(
          `Import ${count} habits and their history from this device? Only continue if the older data belongs to you. Existing habits are skipped.`,
        )
      )
        commit(changes)
    } catch {
      alert('Could not read the local data. The original is unchanged.')
    }
  }
  function useCloud() {
    if (!confirm('Use the cloud copy instead? A copy of your unsynced changes will stay on this device.'))
      return
    const state = current.current
    try {
      save(state.owner + ':conflict:' + Date.now(), state.data)
      const data = { ...state.data, pending: [] }
      save(state.owner, data)
      publish({ ...state, data, status: 'pending' })
      void sync()
    } catch {
      publish({ ...state, status: 'storage' })
    }
  }
  return {
    ...view,
    cloud: !!db,
    check,
    importLocal,
    recoverLocal,
    useCloud,
    sync,
    update: (h: Habit, original?: Habit) => {
      const before = view.data.habits.find((item) => item.id === h.id)
      if (original && JSON.stringify(original) !== JSON.stringify(before)) {
        alert('This habit changed while the form was open. Please reopen it to edit the latest version.')
        return
      }
      commit([edit(h)])
    },
    reorder: (habits: Habit[]) =>
      commit(habits.flatMap((h, rank) => (h.rank === rank ? [] : [edit({ ...h, rank })]))),
    remove: (h: Habit) => commit([{ kind: 'habit', id: h.id, before: h, after: null }]),
    signIn: () =>
      db?.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + '/auth/callback' },
      }),
    signOut: () => db?.auth.signOut({ scope: 'local' }),
  }
}
