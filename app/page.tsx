'use client'

import { useState } from 'react'
import AddHabitModal from '@/components/AddHabitModal'
import BottomNav from '@/components/BottomNav'
import CalendarModal from '@/components/CalendarModal'
import Header from '@/components/Header'
import HabitList from '@/components/HabitList'
import ManageView from '@/components/ManageView'
import SideNav from '@/components/SideNav'
import StatsView from '@/components/StatsView'
import { useHabits } from '@/hooks/useHabits'

type View = 'home' | 'stats' | 'manage'

export default function Page() {
  const [view, setView] = useState<View>('home')
  const [addOpen, setAddOpen] = useState(false)
  const [calendarHabitId, setCalendarHabitId] = useState<string | null>(null)
  const { habits, completions, user, addHabit, deleteHabit, toggleCompletion, togglePastCompletion, signIn, signOut } = useHabits()

  const calendarHabit = calendarHabitId ? habits.find(h => h.id === calendarHabitId) : null

  return (
    <div className="flex h-full">
      {/* Desktop sidebar (lg+) */}
      <SideNav active={view} onNavigate={setView} onAdd={() => setAddOpen(true)} />

      {/* Main content — items-center centers the column in flex-col context */}
      <div className="flex flex-col flex-1 min-w-0 h-full items-center">
        <div className="flex flex-col h-full w-full max-w-107.5 lg:max-w-2xl">

          {view === 'home' && (
            <>
              <Header />
              <main className="flex-1 overflow-y-auto px-4 pb-30 lg:pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <HabitList
                  habits={habits}
                  completions={completions}
                  onToggle={toggleCompletion}
                  onCalendarOpen={setCalendarHabitId}
                />
              </main>
            </>
          )}

          {view === 'stats' && (
            <StatsView habits={habits} completions={completions} />
          )}

          {view === 'manage' && (
            <ManageView habits={habits} user={user} onDelete={deleteHabit} onSignIn={signIn} onSignOut={signOut} />
          )}

        </div>
      </div>

      {/* Mobile bottom nav (< lg) */}
      <BottomNav active={view} onNavigate={setView} onAdd={() => setAddOpen(true)} />

      {addOpen && (
        <AddHabitModal onSave={addHabit} onClose={() => setAddOpen(false)} />
      )}

      {calendarHabit && (
        <CalendarModal
          habit={calendarHabit}
          completions={completions}
          onToggle={dateKey => togglePastCompletion(calendarHabit.id, dateKey)}
          onClose={() => setCalendarHabitId(null)}
        />
      )}
    </div>
  )
}
