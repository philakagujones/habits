'use client'

import { useState } from 'react'
import BottomNav from '@/components/BottomNav'
import Header from '@/components/Header'

type View = 'home' | 'stats' | 'manage'

export default function Page() {
  const [view, setView] = useState<View>('home')

  return (
    <div className="flex flex-col h-full max-w-107.5 mx-auto">
      {view === 'home' && (
        <>
          <Header />
          <main className="flex-1 overflow-y-auto px-4 pb-30 scrollbar-none">
            <p className="text-muted text-sm text-center pt-16">Habit list coming soon</p>
          </main>
        </>
      )}
      {view === 'stats' && (
        <main className="flex-1 overflow-y-auto pb-30 scrollbar-none">
          <h2 className="font-serif text-4xl px-6 pt-13 pb-4">Overview</h2>
          <p className="text-muted text-sm px-6">Stats coming soon</p>
        </main>
      )}
      {view === 'manage' && (
        <main className="flex-1 overflow-y-auto pb-30 scrollbar-none">
          <h2 className="font-serif text-4xl px-6 pt-13 pb-4">Habits</h2>
          <p className="text-muted text-sm px-6">Manage coming soon</p>
        </main>
      )}

      <BottomNav
        active={view}
        onNavigate={setView}
        onAdd={() => {}}
      />
    </div>
  )
}
