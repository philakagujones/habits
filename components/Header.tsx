'use client'

import { QUOTES } from '@/lib/constants'

export default function Header() {
  const today = new Date()
  const dayName = today.toLocaleDateString('en-US', { weekday: 'long' })
  const dateMonth = today.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
  const year = today.getFullYear()
  const quote = QUOTES[today.getDate() % QUOTES.length]

  return (
    <header className="px-4 md:px-6 lg:px-8 pt-12 md:pt-14 lg:pt-16 pb-6">
      <div className="flex items-start justify-between">
        <h1 className="font-serif text-5xl md:text-6xl leading-none text-app-text">{dayName}</h1>
        <div className="text-right">
          <p className="text-xs font-light text-muted">{dateMonth}</p>
          <p className="text-2xl font-light text-muted">{year}</p>
        </div>
      </div>
      <p className="font-serif italic text-sm text-muted leading-relaxed mt-4">
        &ldquo;{quote}&rdquo;
      </p>
    </header>
  )
}
