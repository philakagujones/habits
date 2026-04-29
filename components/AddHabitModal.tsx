'use client'

import { useRef, useState } from 'react'
import { COLORS, EMOJIS } from '@/lib/constants'
import type { Habit } from '@/types'

interface Props {
  onSave: (habit: Omit<Habit, 'id' | 'createdAt'>) => void
  onClose: () => void
}

export default function AddHabitModal({ onSave, onClose }: Props) {
  const [name, setName] = useState('')
  const [selectedEmoji, setSelectedEmoji] = useState(EMOJIS[0])
  const [selectedColor, setSelectedColor] = useState(COLORS[0])
  const inputRef = useRef<HTMLInputElement>(null)

  function handleSave() {
    const trimmed = name.trim()
    if (!trimmed) {
      inputRef.current?.focus()
      return
    }
    onSave({ name: trimmed, emoji: selectedEmoji, color: selectedColor })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-end lg:items-center justify-center"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="glass-panel border border-(--glass-border) rounded-t-[24px] lg:rounded-2xl w-full max-w-107.5 max-h-[90vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="px-6 pt-6 pb-8 flex flex-col gap-5">

          <h2 className="font-serif text-2xl">New Habit</h2>

          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted font-medium uppercase tracking-wide">Name</label>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSave() }}
              placeholder="e.g. Morning walk"
              maxLength={30}
              autoFocus
              className="w-full px-4 py-3 border border-border rounded-xl text-base font-sans bg-bg text-app-text outline-none focus:border-accent transition-colors"
            />
          </div>

          {/* Icon */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted font-medium uppercase tracking-wide">Icon</label>
            <div className="grid grid-cols-8 gap-2">
              {EMOJIS.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => setSelectedEmoji(emoji)}
                  className={`text-xl w-8 h-8 flex items-center justify-center rounded-[10px] bg-bg border-2 transition-colors cursor-pointer ${
                    emoji === selectedEmoji ? 'border-accent' : 'border-transparent'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Color — grid-cols-10 gives exactly 3 clean rows for 30 colors */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted font-medium uppercase tracking-wide">Color</label>
            <div className="grid grid-cols-10 gap-2">
              {COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className="w-6 h-6 rounded-full cursor-pointer transition-all"
                  style={{
                    backgroundColor: color,
                    outline: color === selectedColor ? `3px solid ${color}` : 'none',
                    outlineOffset: color === selectedColor ? 2 : 0,
                  }}
                  aria-label={color}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={onClose}
              className="flex-1 py-3.5 rounded-xl border border-border bg-transparent text-sm font-sans text-muted cursor-pointer hover:text-app-text transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex-[2] py-3.5 rounded-xl text-white text-sm font-medium font-sans cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: selectedColor }}
            >
              Save Habit
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
