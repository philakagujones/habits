'use client'

import { useRef, useState } from 'react'
import { COLORS, EMOJIS } from '@/lib/constants'
import type { Habit } from '@/types'
import GlassSurface from './GlassSurface'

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
      className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-0 md:p-6"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <GlassSurface
        variant="panel"
        className="w-full max-w-sm md:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl md:rounded-3xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div
          className="!px-5 !pt-5 flex flex-col gap-6"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl md:text-3xl">New Habit</h2>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-muted hover:text-app-text transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-2 [stroke-linecap:round]">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {/* Name */}
          <div className="flex flex-col gap-2">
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
              className="w-full h-12 !px-4 border border-border rounded-xl text-base font-sans bg-bg text-app-text outline-none focus:border-accent transition-colors placeholder:text-muted/50"
            />
          </div>

          {/* Icon */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-muted font-medium uppercase tracking-wide">Icon</label>
            <div className="grid grid-cols-6 md:grid-cols-8 gap-2.5">
              {EMOJIS.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => setSelectedEmoji(emoji)}
                  className={`text-xl aspect-square flex items-center justify-center rounded-xl bg-bg border-2 transition-colors cursor-pointer ${
                    emoji === selectedEmoji ? 'border-accent' : 'border-transparent'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-muted font-medium uppercase tracking-wide">Colour</label>
            <div className="grid grid-cols-10 gap-2.5 justify-items-center">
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
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="basis-1/3 h-12 rounded-xl border border-border bg-transparent text-sm font-sans text-muted cursor-pointer hover:text-app-text transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="basis-2/3 h-12 rounded-xl text-white text-sm font-medium font-sans cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: selectedColor }}
            >
              Save Habit
            </button>
          </div>
        </div>
      </GlassSurface>
    </div>
  )
}
