'use client'

import { useRef, useState } from 'react'
import { COLORS, EMOJIS } from '@/lib/constants'
import type { Entry, Habit } from '@/types'
import { categories, date, defaultPlan, planAt, revise, shift, weekdays } from '@/lib/streaks'
import GlassSurface from './GlassSurface'

interface Props {
  today: string
  habit?: Habit
  recorded?: Entry
  custom: string[]
  onSave: (habit: Habit) => void
  onClose: () => void
}

export default function AddHabitModal({ onSave, onClose, today, habit, recorded, custom }: Props) {
  const [name, setName] = useState(habit?.name ?? '')
  const [selectedEmoji, setSelectedEmoji] = useState(habit?.emoji ?? EMOJIS[0])
  const [selectedColor, setSelectedColor] = useState(habit?.color ?? COLORS[0])
  const original = habit && planAt(habit, today)
  const [plan, setPlan] = useState(() => original ?? defaultPlan(today))
  const [customOpen, setCustomOpen] = useState(false)
  const pauses = plan.pauses?.filter((p) => p.end >= today) ?? []
  const [pauseStart, setPauseStart] = useState('')
  const [pauseEnd, setPauseEnd] = useState('')
  const earliest = recorded ? shift(today, 1) : today
  let pauseError = ''
  if (pauseStart || pauseEnd) {
    if (!pauseStart || !pauseEnd) pauseError = 'Choose both dates for the pause.'
    else if (pauseStart < earliest) pauseError = 'Choose a date on or after ' + earliest + '.'
    else if (pauseEnd < pauseStart) pauseError = 'The last day must be on or after the first day.'
    else if (pauses.some((p) => pauseStart <= p.end && pauseEnd >= p.start))
      pauseError = 'These dates overlap an existing pause.'
  }
  const first = plan.start > today ? plan.start : today
  const scheduleChanged =
    !original || plan.start !== original.start || plan.end !== original.end || plan.days !== original.days
  let dateError = ''
  if (plan.start && plan.start < today && plan.start !== original?.start)
    dateError = 'Choose today or a later start date.'
  else if (plan.end && scheduleChanged) {
    const weekday = date(first).getDay()
    if (plan.end < first) dateError = 'End date must be on or after ' + first + '.'
    else if (plan.days.length && !plan.days.some((day) => shift(first, (day - weekday + 7) % 7) <= plan.end))
      dateError = 'Select a weekday that falls within these dates.'
  }
  const valid = plan.days.length && !dateError && !pauseError && plan.category.trim()
  const inputRef = useRef<HTMLInputElement>(null)

  function handleSave() {
    const trimmed = name.trim()
    if (!trimmed) {
      inputRef.current?.focus()
      return
    }
    if (!valid) return
    const base = habit ?? {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      createdOn: today,
      plans: [],
      rank: null,
    }
    onSave(
      revise(
        { ...base, name: trimmed, emoji: selectedEmoji, color: selectedColor },
        {
          ...plan,
          pauses: pauseStart ? [...pauses, { start: pauseStart, end: pauseEnd }] : pauses,
          category: plan.category.trim(),
          criteria: plan.criteria.trim(),
        },
        today,
        recorded,
      ),
    )
    onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-0 md:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <GlassSurface
        role="dialog"
        aria-modal="true"
        aria-label={habit ? 'Edit habit' : 'New habit'}
        variant="panel"
        className="w-full max-w-sm md:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl md:rounded-3xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div
          className="!px-5 !pt-5 flex flex-col gap-5"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 1.5rem)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl md:text-3xl">{habit ? 'Edit Habit' : 'New Habit'}</h2>
            <button
              aria-label="Close"
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-muted hover:text-app-text transition-colors cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 fill-none stroke-current stroke-2 [stroke-linecap:round]"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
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
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave()
              }}
              placeholder="e.g. Morning walk"
              maxLength={80}
              aria-label="Name"
              className="w-full h-12 !px-4 border border-border rounded-xl text-base font-sans bg-bg text-app-text outline-none focus:border-accent transition-colors placeholder:text-muted/50"
            />
          </div>

          <div className="grid gap-3 min-w-0">
            <label className="field-label">
              Category
              <select
                aria-label="Category"
                className="field"
                value={customOpen ? '' : plan.category}
                onChange={(e) => {
                  setCustomOpen(!e.target.value)
                  setPlan({ ...plan, category: e.target.value })
                }}
              >
                {[...new Set([...categories, ...custom])].map((c) => (
                  <option key={c}>{c}</option>
                ))}
                <option value="">+ Custom category</option>
              </select>
            </label>
            {customOpen && (
              <input
                className="field"
                aria-label="Custom category"
                maxLength={50}
                placeholder="Category name"
                value={plan.category}
                onChange={(e) => setPlan({ ...plan, category: e.target.value })}
              />
            )}
            <label className="field-label">
              Completion criteria
              <input
                className="field"
                maxLength={100}
                placeholder="What counts as done?"
                value={plan.criteria}
                onChange={(e) => setPlan({ ...plan, criteria: e.target.value })}
              />
            </label>
            <div className="flex justify-between items-center">
              <span className="field-label">Schedule</span>
              <button className="text-xs text-accent" onClick={() => setPlan({ ...plan, days: weekdays })}>
                Every day
              </button>
            </div>
            <div className="flex gap-1">
              {weekdays.map((day) => {
                const active = plan.days.includes(day)
                return (
                  <button
                    key={day}
                    className="chip"
                    aria-label={
                      ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day]
                    }
                    aria-pressed={active}
                    onClick={() =>
                      setPlan({
                        ...plan,
                        days: active ? plan.days.filter((d) => d !== day) : [...plan.days, day],
                      })
                    }
                  >
                    {'SMTWTFS'[day]}
                  </button>
                )
              })}
            </div>
            {!plan.days.length && <small>Select at least one day.</small>}
            <details open={!!(plan.start || plan.end)}>
              <summary className="text-sm text-muted cursor-pointer">Start and end dates</summary>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {(['start', 'end'] as const).map((field) => (
                  <label className="field-label min-w-0" key={field}>
                    {field}
                    <input
                      type="date"
                      min={field === 'start' ? today : first}
                      className="field"
                      value={plan[field]}
                      onChange={(e) => setPlan({ ...plan, [field]: e.target.value })}
                    />
                  </label>
                ))}
              </div>
            </details>
            {dateError && <small>{dateError}</small>}
            <details open={!!pauses.length || !!pauseStart || !!pauseEnd}>
              <summary className="text-sm font-medium cursor-pointer">Planned pauses</summary>
              <p className="text-xs text-muted mt-2">
                Paused days don’t count towards your streak or completion rate. Tracking resumes the day after
                the pause.
              </p>
              {pauses.map((pause) => (
                <div className="flex gap-2 text-xs items-center justify-between my-2" key={pause.start}>
                  <span>
                    {pause.start} – {pause.end}
                  </span>
                  <button
                    className="text-sm underline py-2"
                    onClick={() => setPlan({ ...plan, pauses: pauses.filter((p) => p !== pause) })}
                  >
                    {pause.start <= today ? 'Resume today' : 'Remove'}
                  </button>
                </div>
              ))}
              <div className="grid grid-cols-2 gap-2 mt-2">
                <label className="field-label">
                  Pause from
                  <input
                    type="date"
                    className="field"
                    value={pauseStart}
                    min={earliest}
                    onChange={(e) => setPauseStart(e.target.value)}
                  />
                </label>
                <label className="field-label">
                  Pause through
                  <input
                    type="date"
                    className="field"
                    value={pauseEnd}
                    min={pauseStart || earliest}
                    onChange={(e) => setPauseEnd(e.target.value)}
                  />
                </label>
              </div>
              {recorded && (
                <small className="text-muted">Today is recorded. You can pause from tomorrow.</small>
              )}
              {pauseError && <small className="block mt-1">{pauseError}</small>}
              {(pauseStart || pauseEnd) && (
                <button
                  className="text-xs underline py-2"
                  onClick={() => {
                    setPauseStart('')
                    setPauseEnd('')
                  }}
                >
                  Clear dates
                </button>
              )}
            </details>
            {habit && (
              <small className="text-muted">Changes apply from today. Earlier days stay the same.</small>
            )}
          </div>

          {/* Icon */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-muted font-medium uppercase tracking-wide">Icon</label>
            <div className="grid grid-cols-6 md:grid-cols-8 gap-2.5">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  aria-pressed={selectedEmoji === emoji}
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
            <div className="grid grid-cols-8 sm:grid-cols-10 gap-2.5 justify-items-center">
              {COLORS.map((color) => (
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
              aria-label="Close"
              onClick={onClose}
              className="basis-1/3 h-12 rounded-xl border border-border bg-transparent text-sm font-sans text-muted cursor-pointer hover:text-app-text transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="basis-2/3 h-12 rounded-xl text-white text-sm font-medium font-sans cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: selectedColor }}
              disabled={!valid || !name.trim()}
            >
              {habit ? 'Save Changes' : 'Save Habit'}
            </button>
          </div>
        </div>
      </GlassSurface>
    </div>
  )
}
