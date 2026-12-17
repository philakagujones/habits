import { categories, defaultPlan, weekdays, shift, toDateKey, scheduled } from '../lib/streaks'
import type { Habit, Snapshot } from '../types'

const work = weekdays.slice(0, 5)
const samples: [string, string, number, number[]?, string?][] = [
  ['Bible study', '📖', 0, weekdays, 'Read six pages before work'],
  ['Morning prayer', '🙏', 0],
  ['Evening prayer', '🌙', 0],
  ['Church', '⛪', 0, [0]],
  ['Wake up by 7:30 AM', '⏰', 1],
  ['Nutrition adherence', '🥗', 1],
  ['Strength training', '🏋️', 1, work],
  ['Cardio', '🏃', 1],
  ['Sleep by 11 PM', '💤', 1],
  ['Independent programming', '💻', 2, work, '60 minutes'],
  ['Technical interview preparation', '🧩', 2, [1, 3, 5], '30 minutes'],
  ['Academic work', '📚', 2, work],
  ['Career applications', '📈', 2, [2, 4]],
  ['Specialized learning', '✏️', 2, [2, 6]],
  ['Latter House execution', '💎', 3, weekdays.slice(0, 6)],
  ['Project China', '📦', 3, [1, 4]],
  ['Business performance review', '📈', 3, [5]],
  ['Reading', '📚', 4, weekdays, '20 minutes'],
  ['Digital discipline', '📵', 4],
  ['Evening reflection', '🌙', 4],
  ['Weekly review', '📝', 4, [0]],
]

export function sample(today: string): Snapshot {
  const from = shift(today, -180)
  const habits = samples.map(([name, emoji, index, days = weekdays, criteria = ''], rank): Habit => ({
    id: 'test' + rank,
    createdOn: from,
    createdAt: from + 'T12:00:00Z',
    name,
    emoji,
    rank,
    color: ['#b58850', '#499f91', '#7384c8', '#cb6a78', '#9b8cc2'][rank % 5],
    plans: [{ ...defaultPlan(from), days, category: categories[index], criteria }],
  }))
  return { habits, completions: {}, pending: [] }
}

// Loaded only by the local development preview. Never seed an account or guest store.
export function demo() {
  const today = toDateKey(new Date())
  const data = sample(today)
  for (const [index, h] of data.habits.entries()) {
    const history = (data.completions[h.id] = {} as Snapshot['completions'][string])
    for (let i = 0; i < 180; i++) {
      const day = shift(today, -i)
      if (!scheduled(h, day)) continue
      if (!i) {
        if (index < 2) history[day] = true
        continue
      }
      const score = Math.abs(Math.sin(i * 94.4 + index * 22.3) * 100) % 1
      if (score < 0.68) history[day] = true
      else if (score < 0.78) history[day] = { status: 'partial', reason: 'Distraction' }
      else if (score < 0.9) history[day] = { status: 'missed', reason: 'Poor planning' }
    }
  }
  return data
}
