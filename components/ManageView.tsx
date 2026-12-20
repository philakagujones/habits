import { useState } from 'react'
import type { useHabits } from '@/hooks/useHabits'
import type { Habit } from '@/types'
import { planAt, revise } from '@/lib/streaks'
import GlassSurface from './GlassSurface'

interface Props {
  model: ReturnType<typeof useHabits>
  today: string
  edit: (habit: Habit) => void
  history: (id: string) => void
}

export default function ManageView({ model, today, edit, history }: Props) {
  const [open, setOpen] = useState('')
  const {
    data: { habits },
    user,
  } = model
  const active = habits.filter((h) => !planAt(h, today).archived)
  const archived = habits.filter((h) => planAt(h, today).archived)
  function move(i: number, delta: number) {
    const list = [...active]
    list.splice(i + delta, 0, ...list.splice(i, 1))
    model.reorder([...list, ...archived])
  }
  function card(h: Habit, i: number) {
    const p = planAt(h, today)
    const pause = p.pauses
      ?.filter((item) => item.end >= today)
      .sort((a, b) => a.start.localeCompare(b.start))[0]
    return (
      <GlassSurface key={h.id} className="!px-4 !py-3">
        <div className="flex items-center gap-2">
          <span className="w-[3px] h-8 rounded-full shrink-0" style={{ backgroundColor: h.color }} />
          <button className="flex flex-1 items-center gap-3 text-left min-w-0" onClick={() => edit(h)}>
            <span className="text-lg">{h.emoji}</span>
            <span className="wrap-anywhere font-medium">
              {h.name}
              <span className="block text-xs font-normal text-muted">
                {p.category} ·{' '}
                {p.days.length === 7
                  ? 'Daily'
                  : [1, 2, 3, 4, 5, 6, 0]
                      .filter((d) => p.days.includes(d))
                      .map((d) => ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][d])
                      .join(' ')}
                {pause && (
                  <span className="block mt-1 text-app-text">
                    {pause.start <= today
                      ? 'Paused through ' + pause.end
                      : 'Pause · ' + pause.start + ' – ' + pause.end}
                  </span>
                )}
              </span>
            </span>
          </button>
          <button
            className="w-10 h-10 text-muted"
            aria-label={'Manage ' + h.name}
            aria-expanded={open === h.id}
            onClick={() => setOpen(open === h.id ? '' : h.id)}
          >
            ···
          </button>
        </div>
        {open === h.id && (
          <div className="flex flex-wrap items-center justify-between gap-2 !pt-2 text-xs">
            {!p.archived && (
              <>
                <button className="chip" aria-label="Move up" disabled={!i} onClick={() => move(i, -1)}>
                  ↑
                </button>
                <button
                  className="chip"
                  aria-label="Move down"
                  disabled={i === active.length - 1}
                  onClick={() => move(i, 1)}
                >
                  ↓
                </button>
              </>
            )}
            <button className="py-3" onClick={() => history(h.id)}>
              History
            </button>
            <button
              className="py-3"
              onClick={() => {
                model.update(
                  revise(h, { ...p, archived: !p.archived }, today, model.data.completions[h.id]?.[today]),
                )
                setOpen('')
              }}
            >
              {p.archived ? 'Restore' : 'Archive'}
            </button>
            <button
              className="text-red-500 py-3"
              onClick={() => {
                if (confirm('Delete ' + h.name + ' and its entire history? This cannot be undone.'))
                  model.remove(h)
              }}
            >
              Delete
            </button>
          </div>
        )}
      </GlassSurface>
    )
  }
  return (
    <main className="flex-1 min-h-0 overflow-y-auto !pb-24 [scrollbar-width:none]">
      <div className="px-5 !py-5">
        <p className="text-[11px] font-medium tracking-widest text-muted uppercase mb-1">Manage</p>
        <h2 className="font-serif text-4xl">Habits</h2>
      </div>
      <div className="px-5 flex flex-col gap-3">
        {!habits.length && <p className="text-muted text-sm">No habits yet. Tap Add to get started.</p>}
        {active.map(card)}
        {!!archived.length && (
          <details>
            <summary className="text-muted text-sm cursor-pointer !py-2">
              Archived ({archived.length})
            </summary>
            <div className="grid gap-3">{archived.map(card)}</div>
          </details>
        )}
      </div>
      <div className="!px-5 !mt-6">
        <GlassSurface className="overflow-hidden !p-0">
          <p className="text-[11px] font-medium tracking-widest text-muted uppercase !px-4 !pt-4 !pb-3">
            Account
          </p>
          {!model.cloud ? (
            <p className="!px-4 !pb-4 text-sm text-muted">Saved on this device</p>
          ) : user ? (
            <>
              <div className="!px-4 !pb-4">
                <p className="text-sm font-medium text-app-text">{user.email}</p>
                <p className="text-xs text-muted mt-0.5">
                  {model.status === 'synced' ? 'Synced to cloud' : 'Waiting to sync'}
                </p>
              </div>
              {model.status === 'synced' && (
                <button className="w-full !py-3 text-sm" onClick={model.importLocal}>
                  Import local habits
                </button>
              )}
              <div className="border-t border-border" />
              <button
                onClick={model.signOut}
                className="w-full !py-3 text-sm text-red-500 cursor-pointer hover:bg-red-500/5 transition-colors"
              >
                SIGN OUT
              </button>
            </>
          ) : (
            <div className="!px-4 !pb-4 flex flex-col gap-3">
              <div>
                <p className="text-sm font-medium text-app-text">Sync across devices</p>
                <p className="text-xs text-muted mt-1">Sign in to back up your habits to the cloud.</p>
              </div>
              <button
                onClick={model.signIn}
                className="flex items-center justify-center gap-2 w-full h-12 rounded-xl bg-accent text-white text-sm font-medium cursor-pointer transition-opacity hover:opacity-90"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden>
                  <path
                    fill="white"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="rgba(255,255,255,0.8)"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="rgba(255,255,255,0.6)"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="rgba(255,255,255,0.9)"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Sign in with Google
              </button>
              <button className="text-sm py-2" onClick={model.recoverLocal}>
                Restore older local habits
              </button>
            </div>
          )}
        </GlassSurface>
      </div>
    </main>
  )
}
