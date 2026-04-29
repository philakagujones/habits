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
      className="fixed inset-0 bg-black/40 z-50 flex items-end justify-center"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-card rounded-t-[24px] w-full max-w-107.5 max-h-[90vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="px-6 pt-6 pb-10">
          <h2 className="font-serif text-2xl mb-5">New Habit</h2>

          <label className="text-xs text-muted block mb-1.5">Name</label>
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleSave() }}
            placeholder="e.g. Morning walk"
            maxLength={30}
            autoFocus
            className="w-full px-3.5 py-3 border border-border rounded-xl text-base font-sans bg-bg text-app-text mb-4 outline-none focus:border-accent"
          />

          <label className="text-xs text-muted block mb-1.5">Icon</label>
          <div className="grid grid-cols-8 gap-2 mb-4">
            {EMOJIS.map(emoji => (
              <button
                key={emoji}
                onClick={() => setSelectedEmoji(emoji)}
                className={`text-[22px] w-9 h-9 flex items-center justify-center rounded-[10px] bg-bg border-2 transition-colors cursor-pointer ${
                  emoji === selectedEmoji ? 'border-accent' : 'border-transparent'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>

          <label className="text-xs text-muted block mb-1.5">Color</label>
          <div className="flex gap-2.5 flex-wrap mb-5">
            {COLORS.map(color => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className="w-7 h-7 rounded-full cursor-pointer transition-all"
                style={{
                  backgroundColor: color,
                  outline: color === selectedColor ? `3px solid ${color}` : 'none',
                  outlineOffset: color === selectedColor ? 2 : 0,
                }}
                aria-label={color}
              />
            ))}
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={onClose}
              className="flex-1 py-3.5 rounded-[14px] border border-border bg-transparent text-sm font-sans text-muted cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex-[2] py-3.5 rounded-[14px] text-white text-sm font-medium font-sans cursor-pointer"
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
