'use client'

import { useState } from 'react'
import type { User } from '@supabase/supabase-js'
import type { Habit } from '@/types'
import GlassSurface from './GlassSurface'

interface Props {
  habits: Habit[]
  user: User | null
  onDelete: (id: string) => void
  onSignIn: () => void
  onSignOut: () => void
}

export default function ManageView({ habits, user, onDelete, onSignIn, onSignOut }: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null)

  function handleDelete(id: string) {
    onDelete(id)
    setConfirmId(null)
  }

  return (
    <main className="flex-1 min-h-0 overflow-y-auto pb-32 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <h2 className="font-serif text-4xl md:text-5xl px-4 md:px-6 lg:px-8 pt-12 md:pt-14 lg:pt-16 pb-6">Habits</h2>
      {habits.length === 0 ? (
        <p className="text-muted text-sm px-4 md:px-6 lg:px-8">No habits yet. Add one to get started.</p>
      ) : (
        <div className="px-4 md:px-6 lg:px-8 flex flex-col gap-2">
          {habits.map(habit => (
            <GlassSurface
              key={habit.id}
              className="px-4 py-3 flex items-center gap-3"
            >
              <div
                className="w-2 h-9 rounded-full shrink-0"
                style={{ backgroundColor: habit.color }}
              />
              <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-bg text-lg shrink-0">
                {habit.emoji}
              </div>
              <p className="flex-1 text-base text-app-text">{habit.name}</p>

              {confirmId === habit.id ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setConfirmId(null)}
                    className="text-xs text-muted px-3 py-2 rounded-lg border border-border cursor-pointer hover:text-app-text transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDelete(habit.id)}
                    className="text-xs text-red-500 px-3 py-2 rounded-lg border border-red-500/30 cursor-pointer hover:bg-red-500/10 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmId(habit.id)}
                  className="w-9 h-9 flex items-center justify-center rounded-lg text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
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
            </GlassSurface>
          ))}
        </div>
      )}

      {/* Sync section */}
      <div className="px-4 md:px-6 lg:px-8 mt-6">
        <GlassSurface className="px-4 py-4">
          {user ? (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-app-text">Syncing to cloud</p>
                <p className="text-xs text-muted mt-1 truncate max-w-48">{user.email}</p>
              </div>
              <button
                onClick={onSignOut}
                className="text-xs text-muted px-3 py-2 rounded-lg border border-border cursor-pointer hover:text-app-text transition-colors shrink-0"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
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
