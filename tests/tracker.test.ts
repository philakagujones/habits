import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  date,
  defaultPlan,
  monday,
  planAt,
  revise,
  scheduled,
  shift,
  streaks,
  toDateKey,
  weekly,
} from '../lib/streaks'
import { apply, empty, legacy, storageKey } from '../lib/storage'
import { batch, download } from '../lib/cloud'
import { demo, sample } from './sample'
import type { Completions, Habit } from '../types'
import type { SupabaseClient } from '@supabase/supabase-js'

const today = '2027-01-04'
const base: Habit = { ...sample(today).habits[0], id: 'h', createdOn: '2026-12-31', plans: [] }
const daily = defaultPlan(base.createdOn)

test('demo covers the entire 54-week grid with scheduled check-ins only', () => {
  const sunday = '2025-01-05'
  const start = shift(sunday, -377)
  const data = demo(undefined, sunday)
  for (const h of data.habits) {
    assert.equal(h.createdOn, start)
    const days = Object.keys(data.completions[h.id])
    assert(days.some((day) => day < shift(start, 14)))
    assert(days.every((day) => day <= sunday && scheduled(h, day)))
  }
  assert.equal(data.completions.test0[sunday], true)
  assert.equal(data.completions.test2[sunday], undefined)
})

test('extending an older demo preserves edits, cleared days and deleted habits', () => {
  const saved = sample(today, 180)
  const habit = saved.habits[0]
  habit.name = 'Edited'
  saved.habits.pop()
  const yesterday = shift(today, -1)
  saved.completions[habit.id] = { [yesterday]: { status: 'missed' } }
  const data = demo(saved, today)
  assert.equal(data.habits[0].name, 'Edited')
  assert.equal(data.habits.length, 20)
  assert.equal(data.completions.test20, undefined)
  assert.equal(data.completions.test0[today], undefined)
  assert.deepEqual(data.completions.test0[yesterday], { status: 'missed' })
  assert(Object.keys(data.completions.test0).some((day) => day < shift(today, -365)))
  assert.deepEqual(demo(structuredClone(data), today), data)
})

test('local dates, DST transitions, leap days, Monday weeks and year boundaries', () => {
  assert.equal(monday('2027-01-03'), '2026-12-28')
  assert.equal(monday(today), today)
  assert.equal(shift('2027-03-14', 1), '2027-03-15')
  assert.equal(shift('2027-11-07', 1), '2027-11-08')
  assert.equal(shift('2028-03-01', -1), '2028-02-29')
  assert.equal(toDateKey(date(today)), today)
})

test('legacy daily defaults, inclusive dates and revision history', () => {
  assert(!scheduled(base, '2026-12-30'))
  assert(scheduled(base, '2027-01-03'))
  const next = revise(
    base,
    { ...daily, days: [2, 4], start: '2027-01-05', end: '2027-01-07', category: 'Health' },
    today,
  )
  assert(!scheduled(next, today))
  assert(scheduled(next, '2027-01-05'))
  assert(scheduled(next, '2027-01-07'))
  assert(!scheduled(next, '2027-01-12'))
  assert.equal(planAt(next, '2027-01-03').category, 'Other')
  assert.equal(weekly([next], {}, '2026-12-28', today).byCategory.get('Other')?.due, 4)
  assert.equal(weekly([next], {}, today, '2027-01-10').byHabit.get('h')?.due, 2)
})

test('pauses bridge streaks and resuming early preserves earlier paused days', () => {
  const pause = { start: today, end: shift(today, 3) }
  const paused = revise(base, { ...daily, pauses: [pause] }, today)
  const history: Completions = { h: { '2027-01-03': true, '2027-01-06': true } }
  assert(!scheduled(paused, pause.end))
  assert(scheduled(paused, shift(pause.end, 1)))
  const resumed = revise(paused, daily, '2027-01-06')
  assert(!scheduled(resumed, '2027-01-05'))
  assert.equal(streaks(resumed, history, '2027-01-06').current, 2)
  assert.deepEqual(weekly([resumed], history, today, '2027-01-06').byHabit.get('h'), { done: 1, due: 1 })
})

test('rest days bridge streaks, unrecorded today remains open, partial breaks streak', () => {
  const h = revise(base, { ...daily, days: [1, 5] }, base.createdOn)
  const c: Completions = { h: { '2027-01-01': true } }
  assert.equal(streaks(h, c, today).current, 1)
  c.h[today] = true
  assert.deepEqual(streaks(h, c, today), { best: 2, current: 2, total: 2 })
  c.h[today] = { status: 'partial' }
  assert.deepEqual(streaks(h, c, today), { best: 1, current: 0, total: 1 })
  c.h[today] = { status: 'missed' }
  assert.equal(streaks(h, c, today).current, 0)
  assert.equal(streaks(h, c, '2029-01-01').best, 1)
})

test('category denominators, future days, archive, reasons and missing entries', () => {
  const s = sample(today)
  assert.equal(s.habits.length, 21)
  const saturday = shift(today, 5)
  const h = s.habits[0]
  const archived = revise(h, { ...h.plans[0], archived: true }, saturday)
  assert(!scheduled(archived, saturday))
  assert(scheduled(archived, today))
  const restored = revise(archived, h.plans[0], shift(today, 6))
  assert(!scheduled(restored, saturday))
  assert(scheduled(restored, shift(today, 6)))
  const report = weekly(
    s.habits,
    {
      test0: { [today]: true },
      test1: { [today]: { status: 'missed', reason: 'Other' } },
      test2: { [today]: { status: 'partial', reason: 'Other' } },
    },
    today,
    today,
  )
  assert.deepEqual(report.byCategory.get('Faith'), { done: 1, due: 3 })
  assert.deepEqual(report.byCategory.get('Health'), { done: 0, due: 5 })
  assert.equal(report.partial, 1)
  assert.equal(report.missed, 1)
  assert.deepEqual(report.why, [['Other', 2]])
  assert.equal(report.unrecorded, report.byHabit.size - 3)
})

test('migration preserves legacy storage and historical edits do not mutate old values', () => {
  const old = { id: 'h', name: 'Read', emoji: '📚', color: '#111827', createdAt: '2027-01-01T02:20:00Z' }
  const raw = { habits_v2: JSON.stringify([old]), completions_v2: JSON.stringify({ h: { [today]: true } }) }
  const s = legacy({ getItem: (key: keyof typeof raw) => raw[key] } as unknown as Storage)
  assert.equal(s.habits[0].createdOn, toDateKey(new Date(old.createdAt)))
  assert.equal(streaks(s.habits[0], s.completions, today).total, 1)
  const next = apply(s, { kind: 'entry', id: 'h', day: today, before: true, after: null })
  assert.equal(next.completions.h[today], undefined)
  assert.equal(s.completions.h[today], true)
  assert.notEqual(storageKey('a'), storageKey('b'))
  assert.deepEqual(empty().pending, [])
})

test('backdated completions extend legacy history without filling gaps', () => {
  const createdAt = '2027-01-03T12:00:00Z'
  const entries = { '2027-01-03': true, '2027-01-02': true, '2026-12-30': true, '2027-01-01': true }
  const raw = {
    habits_v2: JSON.stringify([{ ...base, createdAt }]),
    completions_v2: JSON.stringify({ h: entries }),
  }
  const data = legacy({ getItem: (key: keyof typeof raw) => raw[key] } as unknown as Storage)
  const [h] = data.habits
  assert.equal(h.createdAt, createdAt)
  assert.equal(h.createdOn, '2026-12-30')
  assert(!scheduled(h, '2026-12-29'))
  assert.deepEqual(streaks(h, data.completions, today), { current: 3, best: 3, total: 4 })
  const week = weekly([h], data.completions, '2026-12-28', today)
  assert.deepEqual(week.byHabit.get('h'), { done: 4, due: 5 })
  assert.deepEqual(week.blanks.map((b) => b.day), ['2026-12-31'])
})

test('pagination loads 1,250 entries and rejects a failed page', async () => {
  let fail = false
  const db = {
    from(table: string) {
      const rows =
        table === 'habits'
          ? [{ ...base, created_at: base.createdAt }]
          : table === 'completions'
            ? Array.from({ length: 1250 }, (_, i) => ({ habit_id: 'h', date_key: shift(today, -i) }))
            : []
      return {
        select() {
          return this
        },
        eq() {
          return this
        },
        order() {
          return this
        },
        range(start: number, end: number) {
          if (fail && start > 0) throw Error('network')
          return { count: rows.length, data: rows.slice(start, end + 1) }
        },
      }
    },
  } as unknown as SupabaseClient
  const data = await download(db, 'a')
  assert.equal(data.habits[0].createdOn, shift(today, -1249))
  assert.deepEqual(streaks(data.habits[0], data.completions, today), { current: 1250, best: 1250, total: 1250 })
  fail = true
  await assert.rejects(download(db, 'a'), /network/)
})

test('an archive after a check-in keeps the original category and performance', () => {
  const archived = revise(base, { ...daily, archived: true, category: 'Health' }, today, true)
  const all: Completions = { h: { [today]: true } }
  assert(!scheduled(archived, today))
  assert.equal(streaks(archived, all, today).current, 1)
  assert.deepEqual(weekly([archived], all, today, today).byCategory.get('Other'), { done: 1, due: 1 })
  assert.equal(weekly([archived], {}, today, today).byCategory.size, 0)
  assert.equal(weekly([archived], all, today, shift(today, 1)).byCategory.size, 1)
})

test('retries retain the original expected value and the last offline edit', () => {
  const partial = { status: 'partial' as const, reason: 'Other' }
  const initial = { kind: 'entry' as const, id: 'h', day: today, before: null, after: true as const }
  const change = { ...initial, before: true as const, after: partial }
  assert.deepEqual(batch([initial, change]), [{ ...initial, after: partial }])
  const deletion = { kind: 'habit' as const, id: 'h', before: base, after: null }
  assert.deepEqual(batch([initial, deletion]), [deletion])
})
