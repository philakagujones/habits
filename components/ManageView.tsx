'use client'

import { useState } from 'react'
import type { Habit } from '@/types'

interface Props {
  habits: Habit[]
  onDelete: (id: string) => void
}

export default function ManageView({ habits, onDelete }: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null)

  function handleDelete(id: string) {
    onDelete(id)
    setConfirmId(null)
  }

  return (
    <main className="flex-1 overflow-y-auto pb-30 lg:pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <h2 className="font-serif text-4xl px-6 pt-13 pb-4">Habits</h2>
      {habits.length === 0 ? (
        <p className="text-muted text-sm px-6">No habits yet. Add one to get started.</p>
      ) : (
        <div className="px-4 flex flex-col gap-2">
          {habits.map(habit => (
            <div
              key={habit.id}
              className="bg-card rounded-2xl px-4 py-3.5 border border-border flex items-center gap-3"
            >
              <div
                className="w-2 h-9 rounded-full shrink-0"
                style={{ backgroundColor: habit.color }}
              />
              <div className="w-8 h-8 flex items-center justify-center rounded-[10px] bg-bg text-lg shrink-0">
                {habit.emoji}
              </div>
              <p className="flex-1 text-base text-app-text">{habit.name}</p>

              {confirmId === habit.id ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setConfirmId(null)}
                    className="text-xs text-muted px-3 py-1.5 rounded-lg border border-border cursor-pointer hover:text-app-text transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDelete(habit.id)}
                    className="text-xs text-red-500 px-3 py-1.5 rounded-lg border border-red-500/30 cursor-pointer hover:bg-red-500/10 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmId(habit.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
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
          ))}
        </div>
      )}
    </main>
  )
}
