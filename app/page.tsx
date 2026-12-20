'use client'

import { useEffect, useRef, useState } from 'react'
import AddHabitModal from '@/components/AddHabitModal'
import BottomNav from '@/components/BottomNav'
import CalendarModal from '@/components/CalendarModal'
import CheckIn from '@/components/CheckIn'
import Header from '@/components/Header'
import HabitList from '@/components/HabitList'
import ManageView from '@/components/ManageView'
import StatsView from '@/components/StatsView'
import { useHabits } from '@/hooks/useHabits'
import { toDateKey } from '@/lib/streaks'
import type { Entry, Habit } from '@/types'

type View = 'home' | 'stats' | 'manage'

export default function Page() {
  const model = useHabits()
  if (model.status === 'loading') return null
  return <Tracker model={model} key={model.owner} />
}

function Tracker({ model }: { model: ReturnType<typeof useHabits> }) {
  const [view, setView] = useState<View>('home')
  const [editor, setEditor] = useState<Habit | 'new' | null>(null)
  const [calendarView, setCalendarView] = useState<{ id: string; day: string } | null>(null)
  const [detail, setDetail] = useState<{ id: string; day: string } | null>(null)
  const [today, setToday] = useState(() => toDateKey(new Date()))
  function history(id: string, day = today) {
    setCalendarView({ id, day })
  }
  useEffect(() => {
    function refresh() {
      setToday(toDateKey(new Date()))
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      if (detail) setDetail(null)
      else {
        setEditor(null)
        setCalendarView(null)
      }
    }
    const timer = setInterval(refresh, 15000)
    document.addEventListener('visibilitychange', refresh)
    document.addEventListener('keydown', escape)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      document.removeEventListener('keydown', escape)
    }
  }, [detail])
  const { habits, completions } = model.data
  const previous = useRef(new Map<string, { day: string; entry: Entry }>())
  function toggle(id: string) {
    const entry = completions[id]?.[today]
    const saved = previous.current.get(id)
    if (entry && entry !== true) previous.current.set(id, { day: today, entry })
    else previous.current.delete(id)
    model.check(id, today, entry !== true ? true : saved?.day === today ? saved.entry : null)
  }
  const calendar = habits.find((h) => h.id === calendarView?.id)
  const target = habits.find((h) => h.id === detail?.id)
  const status = model.status
  return (
    <div className="flex flex-col h-full items-center">
      <div className={`flex flex-col h-full w-full max-w-sm ${view === 'stats' ? 'lg:max-w-[800px]' : ''}`}>
        {status === 'offline' && (
          <button className="text-xs !pt-3" onClick={model.sync}>
            Offline or unable to sync · Retry
          </button>
        )}
        {status === 'setup' && (
          <p className="text-xs text-center !pt-3">Cloud upgrade required. Changes saved on this device.</p>
        )}
        {status === 'conflict' && (
          <div role="alert" className="text-xs !p-3">
            Another device changed this history. Local edits are saved.
            <button className="underline ml-2" onClick={model.useCloud}>
              Use cloud copy
            </button>
          </div>
        )}
        {status === 'storage' && (
          <p role="alert" className="text-xs text-center !p-3">
            Device storage unavailable. Changes cannot be saved. Check storage and reload.
          </p>
        )}
        {view === 'home' && (
          <>
            <Header />
            <main className="flex-1 min-h-0 overflow-y-auto px-4 !pb-24 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <HabitList
                habits={habits}
                completions={completions}
                today={today}
                onToggle={toggle}
                details={(id) => setDetail({ id, day: today })}
                onCalendarOpen={history}
              />
            </main>
          </>
        )}
        {view === 'stats' && (
          <StatsView
            habits={habits}
            completions={completions}
            today={today}
            history={history}
            review={setDetail}
          />
        )}
        {view === 'manage' && <ManageView model={model} today={today} edit={setEditor} history={history} />}
      </div>
      <BottomNav active={view} onNavigate={setView} onAdd={() => setEditor('new')} />
      {editor && (
        <AddHabitModal
          today={today}
          habit={editor === 'new' ? undefined : editor}
          recorded={editor === 'new' ? undefined : completions[editor.id]?.[today]}
          custom={habits.flatMap((h) => h.plans.map((p) => p.category))}
          onSave={(h) => {
            model.update(h, editor === 'new' ? undefined : editor)
            if (editor === 'new') setView('home')
          }}
          onClose={() => setEditor(null)}
        />
      )}
      {calendar && calendarView && (
        <CalendarModal
          initialDay={calendarView.day}
          habit={calendar}
          today={today}
          completions={completions}
          onToggle={(day) => setDetail({ id: calendar.id, day })}
          onClose={() => setCalendarView(null)}
        />
      )}
      {detail && target && (
        <CheckIn
          habit={target}
          day={detail.day}
          entry={completions[detail.id]?.[detail.day]}
          close={() => setDetail(null)}
          save={(entry) => {
            if (detail.day === today) previous.current.delete(detail.id)
            model.check(detail.id, detail.day, entry)
            setDetail(null)
          }}
        />
      )}
    </div>
  )
}
