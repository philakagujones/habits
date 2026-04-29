'use client'

import { useEffect, useRef, useState } from 'react'
import { toDateKey } from '@/lib/streaks'
import type { Completions } from '@/types'

const DOT = 10
const GAP = 3
const COL = DOT + GAP
const MIN_COLS = 4
const MAX_COLS = 30

const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

interface Props {
  habitId: string
  color: string
  completions: Completions
  onClick?: () => void
}

export default function DotGrid({ habitId, color, completions, onClick }: Props) {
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

  const today = new Date()
  const todayStr = toDateKey(today)

  // Align start to the most recent Sunday, then go back (numCols - 1) more weeks
  const start = new Date(today)
  while (start.getDay() !== 0) start.setDate(start.getDate() - 1)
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
    week.forEach(day => {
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
      className={`w-full min-w-0 overflow-hidden${onClick ? ' cursor-pointer select-none' : ''}`}
    >
      <div style={{ width: totalWidth, maxWidth: '100%', marginInline: 'auto' }}>
        {/* Month label row */}
        <div style={{ position: 'relative', height: 14, marginTop: 7, marginBottom: 5, width: totalWidth }}>
          {labels.map(({ colIdx, name }) => (
            <span
              key={colIdx}
              style={{
                position: 'absolute',
                left: colIdx * COL,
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
                const isDone = !isFuture && !!completions[habitId]?.[k]
                const isToday = k === todayStr

                return (
                  <div
                    key={di}
                    style={{
                      width: DOT,
                      height: DOT,
                      borderRadius: '50%',
                      flexShrink: 0,
                      backgroundColor: isDone ? color : 'var(--dot-empty)',
                      outline: isToday ? `2px solid ${color}` : undefined,
                      outlineOffset: isToday ? 1 : undefined,
                      opacity: isFuture ? 0.3 : 1,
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