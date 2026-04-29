'use client'

import { useState } from 'react'
import AddHabitModal from '@/components/AddHabitModal'
import BottomNav from '@/components/BottomNav'
import Header from '@/components/Header'
import HabitList from '@/components/HabitList'
import SideNav from '@/components/SideNav'
import { useHabits } from '@/hooks/useHabits'

type View = 'home' | 'stats' | 'manage'

export default function Page() {
  const [view, setView] = useState<View>('home')
  const [addOpen, setAddOpen] = useState(false)
  const { habits, completions, addHabit, toggleCompletion } = useHabits()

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
                  onCalendarOpen={() => {}}
                />
              </main>
            </>
          )}

          {view === 'stats' && (
            <main className="flex-1 overflow-y-auto pb-30 lg:pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <h2 className="font-serif text-4xl px-6 pt-13 pb-4">Overview</h2>
              <p className="text-muted text-sm px-6">Stats coming soon</p>
            </main>
          )}

          {view === 'manage' && (
            <main className="flex-1 overflow-y-auto pb-30 lg:pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <h2 className="font-serif text-4xl px-6 pt-13 pb-4">Habits</h2>
              <p className="text-muted text-sm px-6">Manage coming soon</p>
            </main>
          )}

        </div>
      </div>

      {/* Mobile bottom nav (< lg) */}
      <BottomNav active={view} onNavigate={setView} onAdd={() => setAddOpen(true)} />

      {addOpen && (
        <AddHabitModal onSave={addHabit} onClose={() => setAddOpen(false)} />
      )}
    </div>
  )
}
