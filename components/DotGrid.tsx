'use client'

import { useEffect, useRef, useState } from 'react'
import { toDateKey, date, scheduled, monday } from '@/lib/streaks'
import type { Completions, Habit } from '@/types'

const DOT = 10
const GAP = 3
const COL = DOT + GAP
const MIN_COLS = 4
const MAX_COLS = 30

const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

interface Props {
  habit: Habit
  today: string
  completions: Completions
  onClick?: () => void
}

export default function DotGrid({ habit, today: todayStr, completions, onClick }: Props) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [numCols, setNumCols] = useState(26)

  useEffect(() => {
    if (!wrapperRef.current) return

    const el = wrapperRef.current

    const measure = () => {
      const w = el.clientWidth

      if (w > 0) {
        const colsThatFit = Math.floor((w + GAP) / COL)
        setNumCols(Math.max(MIN_COLS, Math.min(MAX_COLS, colsThatFit)))
      }
    }

    measure()

    const ro = new ResizeObserver(measure)
    ro.observe(el)

    return () => ro.disconnect()
  }, [])

  const { color } = habit
  const today = date(todayStr)
  const start = date(monday(todayStr))
  start.setDate(start.getDate() - (numCols - 1) * 7)

  // Build a flat list of days, padded so the last partial week is complete
  const days: Date[] = []
  const cursor = new Date(start)

  while (cursor <= today || days.length % 7 !== 0) {
    days.push(new Date(cursor))
    cursor.setDate(cursor.getDate() + 1)

    if (cursor > today && days.length % 7 === 0) break
  }

  // Group into week columns
  const weeks: Date[][] = []
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7))
  }

  // Place a month label at the first column where the 1st of a month falls
  const labels: { colIdx: number; name: string }[] = []
  const seenCols = new Set<number>()

  weeks.forEach((week, wi) => {
    week.forEach((day) => {
      if (day.getDate() === 1 && day <= today && !seenCols.has(wi)) {
        labels.push({ colIdx: wi, name: MONTH_NAMES[day.getMonth()] })
        seenCols.add(wi)
      }
    })
  })

  const totalWidth = weeks.length * COL - GAP

  return (
    <div
      ref={wrapperRef}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={'History for ' + habit.name}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick?.()
        }
      }}
      className={`w-full min-w-0${onClick ? ' cursor-pointer select-none' : ''}`}
    >
      <div style={{ width: totalWidth, maxWidth: '100%', marginInline: 'auto' }}>
        {/* Month label row */}
        <div style={{ position: 'relative', height: 14, marginTop: 7, marginBottom: 5, width: totalWidth }}>
          {labels.map(({ colIdx, name }) => (
            <span
              key={colIdx}
              style={{
                position: 'absolute',
                left: Math.min(colIdx * COL, totalWidth - 20),
                fontSize: 9,
                color: 'var(--muted)',
                fontWeight: 400,
                whiteSpace: 'nowrap',
                lineHeight: '14px',
              }}
            >
              {name}
            </span>
          ))}
        </div>

        {/* Week columns */}
        <div style={{ display: 'flex', gap: GAP, width: totalWidth }}>
          {weeks.map((week, wi) => (
            <div
              key={wi}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: GAP,
                flexShrink: 0,
              }}
            >
              {week.map((day, di) => {
                const k = toDateKey(day)
                const isFuture = day > today
                const entry = completions[habit.id]?.[k]
                const due = scheduled(habit, k)
                const status = isFuture
                  ? 'future'
                  : entry === true
                    ? 'completed'
                    : (entry?.status ?? (due ? 'unrecorded' : 'rest'))
                const isToday = k === todayStr

                return (
                  <div
                    key={di}
                    title={k + ' · ' + status}
                    style={{
                      width: DOT,
                      height: DOT,
                      borderRadius: '50%',
                      flexShrink: 0,
                      background:
                        status === 'completed'
                          ? color
                          : status === 'partial'
                            ? 'linear-gradient(90deg,' + color + ' 50%,var(--dot-empty) 50%)'
                            : status === 'rest' || status === 'missed'
                              ? 'transparent'
                              : 'var(--dot-empty)',
                      border:
                        status === 'missed'
                          ? '1.5px solid ' + color
                          : status === 'rest'
                            ? '1px solid var(--border)'
                            : undefined,
                      outline: isToday ? `2px solid ${color}` : undefined,
                      outlineOffset: isToday ? 1 : undefined,
                      opacity: isFuture ? 0.3 : status === 'rest' ? 0.55 : 1,
                      transition: 'background-color 0.3s',
                    }}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
