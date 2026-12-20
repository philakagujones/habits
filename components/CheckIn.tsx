import { useState } from 'react'
import type { Entry, Habit } from '@/types'
import { date, dueCategory, planAt, reasons } from '@/lib/streaks'
import GlassSurface from './GlassSurface'

interface Props {
  habit: Habit
  day: string
  entry?: Entry
  close: () => void
  save: (value: Entry | null) => void
}

export default function CheckIn({ habit, day, entry, close, save }: Props) {
  const plan = planAt(habit, day)
  const [status, setStatus] = useState(entry === true ? 'done' : (entry?.status ?? 'partial'))
  const [reason, setReason] = useState(entry && entry !== true ? (entry.reason ?? '') : '')
  return (
    <div
      className="fixed inset-0 z-[80] bg-black/40 flex items-end md:items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <GlassSurface
        role="dialog"
        aria-label="Check-in"
        aria-modal="true"
        variant="panel"
        className="sheet w-full max-w-sm rounded-t-3xl md:rounded-3xl grid gap-4 max-h-[92dvh] overflow-y-auto"
      >
        <div className="min-w-0 wrap-anywhere">
          <small className="text-muted">
            {dueCategory(habit, day, entry) ?? plan.category} · {date(day).toLocaleDateString(undefined, { dateStyle: 'medium' })}
          </small>
          <h2 className="font-serif text-3xl">{habit.name}</h2>
          <p className="text-sm">{plan.criteria}</p>
        </div>
        <div className="flex gap-1">
          {['done', 'partial', 'missed'].map((s) => (
            <button key={s} className="chip" aria-pressed={s === status} onClick={() => setStatus(s)}>
              {s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        {status !== 'done' && (
          <select
            className="field"
            aria-label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            <option value="">Reason (optional)</option>
            {reasons.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        )}
        <div className="flex gap-2">
          <button className="chip" onClick={close}>
            Cancel
          </button>
          <button
            className="chip"
            aria-pressed="true"
            onClick={() =>
              save(
                status === 'done'
                  ? true
                  : {
                      status: status === 'partial' ? 'partial' : 'missed',
                      ...(reason ? { reason } : {}),
                    },
              )
            }
          >
            Save check-in
          </button>
        </div>
        {entry && (
          <button className="text-sm text-muted py-2" onClick={() => save(null)}>
            Clear check-in
          </button>
        )}
      </GlassSurface>
    </div>
  )
}
