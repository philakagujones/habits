'use client'

import { useState } from 'react'
import type { User } from '@supabase/supabase-js'
import type { Habit } from '@/types'
import { COLORS, EMOJIS } from '@/lib/constants'
import GlassSurface from './GlassSurface'

interface EditState {
  id: string
  name: string
  emoji: string
  color: string
}

interface Props {
  habits: Habit[]
  user: User | null
  onUpdate: (id: string, patch: { name: string; emoji: string; color: string }) => void
  onDelete: (id: string) => void
  onSignIn: () => void
  onSignOut: () => void
}

export default function ManageView({ habits, user, onUpdate, onDelete, onSignIn, onSignOut }: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [editing, setEditing] = useState<EditState | null>(null)

  function openEdit(habit: Habit) {
    setConfirmId(null)
    setEditing({ id: habit.id, name: habit.name, emoji: habit.emoji, color: habit.color })
  }

  function handleSave() {
    if (!editing || !editing.name.trim()) return
    onUpdate(editing.id, { name: editing.name.trim(), emoji: editing.emoji, color: editing.color })
    setEditing(null)
  }

  function handleDelete(id: string) {
    onDelete(id)
    setConfirmId(null)
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto !pb-24 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="px-5 !py-5">
        <p className="text-[11px] font-medium tracking-widest text-muted uppercase mb-1">Manage</p>
        <h2 className="font-serif text-4xl text-app-text">Habits</h2>
      </div>

      {habits.length === 0 ? (
        <p className="text-muted text-sm px-5">No habits yet. Add one to get started.</p>
      ) : (
        <div className="px-5 flex flex-col gap-3">
          {habits.map(habit => (
            <GlassSurface key={habit.id} className="!px-4 !py-3">
              {editing?.id === habit.id ? (
                <div className="flex gap-3">
                  <div
                    className="w-[3px] rounded-full shrink-0 self-stretch"
                    style={{ backgroundColor: editing.color }}
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-3">
                    <input
                      type="text"
                      value={editing.name}
                      onChange={e => setEditing(prev => prev && { ...prev, name: e.target.value })}
                      className="w-full text-base font-medium text-app-text bg-transparent border-b border-border !pb-1 outline-none"
                      autoFocus
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {EMOJIS.map(e => (
                        <button
                          key={e}
                          onClick={() => setEditing(prev => prev && { ...prev, emoji: e })}
                          className="w-8 h-8 flex items-center justify-center text-lg rounded-lg cursor-pointer transition-colors"
                          style={editing.emoji === e ? {
                            backgroundColor: `${editing.color}22`,
                            outline: `1px solid ${editing.color}`,
                          } : {}}
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {COLORS.map(c => (
                        <button
                          key={c}
                          onClick={() => setEditing(prev => prev && { ...prev, color: c })}
                          className="w-5 h-5 rounded-full shrink-0 cursor-pointer transition-transform active:scale-90"
                          style={{
                            backgroundColor: c,
                            outline: editing.color === c ? `2px solid ${c}` : undefined,
                            outlineOffset: editing.color === c ? 2 : undefined,
                          }}
                        />
                      ))}
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setEditing(null)}
                        className="text-xs text-muted !px-3 !py-2 rounded-lg border border-border cursor-pointer hover:text-app-text transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSave}
                        disabled={!editing.name.trim()}
                        className="text-xs text-white !px-3 !py-2 rounded-lg cursor-pointer transition-opacity disabled:opacity-40"
                        style={{ backgroundColor: editing.color }}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="flex items-center gap-3 cursor-pointer"
                  onClick={() => {
                    if (confirmId === habit.id) {
                      setConfirmId(null)
                    } else {
                      openEdit(habit)
                    }
                  }}
                >
                  <div
                    className="w-[3px] h-8 rounded-full shrink-0"
                    style={{ backgroundColor: habit.color }}
                  />
                  <div className="w-9 h-9 flex items-center justify-center text-lg shrink-0">
                    {habit.emoji}
                  </div>
                  <p className="flex-1 text-base font-medium text-app-text">{habit.name}</p>

                  {confirmId === habit.id ? (
                    <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => setConfirmId(null)}
                        className="text-xs text-muted !px-3 !py-2 rounded-lg border border-border cursor-pointer hover:text-app-text transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDelete(habit.id)}
                        className="text-xs text-red-500 !px-3 !py-2 rounded-lg border border-red-500/30 cursor-pointer hover:bg-red-500/10 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={e => { e.stopPropagation(); setConfirmId(habit.id) }}
                      className="flex items-center justify-center text-muted hover:text-red-500 transition-colors cursor-pointer shrink-0"
                      aria-label={`Delete ${habit.name}`}
                    >
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                        <path d="M10 11v6M14 11v6"/>
                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                      </svg>
                    </button>
                  )}
                </div>
              )}
            </GlassSurface>
          ))}
        </div>
      )}

      <div className="!px-5 !mt-6">
        <GlassSurface className="overflow-hidden !p-0">
          <p className="text-[11px] font-medium tracking-widest text-muted uppercase !px-4 !pt-4 !pb-3">Account</p>
          {user ? (
            <>
              <div className="!px-4 !pb-4">
                <p className="text-sm font-medium text-app-text">{user.email}</p>
                <p className="text-xs text-muted mt-0.5">syncing to cloud</p>
              </div>
              <div className="border-t border-border" />
              <button
                onClick={onSignOut}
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
                onClick={onSignIn}
                className="flex items-center justify-center gap-2 w-full h-12 rounded-xl bg-accent text-white text-sm font-medium cursor-pointer transition-opacity hover:opacity-90"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden>
                  <path fill="white" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="rgba(255,255,255,0.8)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="rgba(255,255,255,0.6)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                  <path fill="rgba(255,255,255,0.9)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Sign in with Google
              </button>
            </div>
          )}
        </GlassSurface>
      </div>
    </main>
  )
}
