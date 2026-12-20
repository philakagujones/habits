# Habits

a simple habit tracker made as a mobile focused progressive web app. you can track daily habits, see your streaks, and sync across devices with optional cloud backup.

i built it to replace the app i was using as i didn’t want to pay for a subscription

## Features

- **Daily Check-ins** — Mark habits complete with a single tap
- **Streak Tracking** — Current and best streaks calculated automatically
- **Dot Grid History** — 6 month visual completion grid per habit
- **Calendar View** — Browse and edit any past day's completions
- **Stats Overview** — Per habit totals, streaks, and progress
- **Habit Management** — Add with custom emoji and colour, delete anytime
- **Cloud Sync** — Sign in with Google to back up and sync across devices
- **Offline-first** — Fully functional without an account via localStorage
- **PWA** — Installable on mobile and desktop

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Database | Supabase (PostgreSQL) |
| Auth | Google OAuth via Supabase |
| Storage | localStorage + Supabase cloud |