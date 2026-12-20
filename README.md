# Habits

A mobile-first habit tracker built with Next.js, React, Tailwind and optional Supabase sync.

## Local review

Use Node 22 and run `npm ci`, then `npm run preview`. This binds to loopback and blanks both Supabase variables.

- [Sample tracker](http://127.0.0.1:3728/?demo=1) uses 21 fictionalized examples with 54 weeks of generated history in a separate development-only store. Project China uses Monday and Thursday as editable examples.
- [Local tracker](http://127.0.0.1:3728/) starts with the browser's own guest data. Nothing uploads in preview mode.

Tap the checkmark for a full completion. Tap the name or ellipsis for Partial, Missed, an optional reason, or Clear. Tap the dot grid to edit a date. The calendar shows full and half-filled days, outlined misses, crossed-out rest days and dim future dates. Manage opens the same form for edits as Add. The menu on each row includes moving, archiving, restoring and deleting. Deleting permanently removes associated check-ins.

Stats uses Monday through Sunday in local time. Only scheduled days through today enter the denominator. Partial and missed entries break a streak. A blank today leaves the streak open until tomorrow. Streaks and lifetime totals refer to the current history even while viewing a prior week's percentages. Schedule edits start today and preserve earlier plans. If today was already recorded, its original category still receives that check-in. If a legacy check-in predates creation, tracking starts on the earliest recorded day. The original creation timestamp stays intact. Gaps count as unrecorded days.

## Storage and sync

The app leaves `habits_v2` and `completions_v2` intact. The new `habits_v3:` snapshots hold both edits and pending sync work, scoped by account, local use or demo. Without Supabase the guest store reads older data automatically. With Supabase configured, old storage has no reliable owner. Use **Manage → Restore older local habits** when signed out or **Manage → Import local habits** after syncing when signed in. Confirm ownership first. Existing habit IDs are skipped. A cloud account never silently imports a shared browser cache.

Failed writes stay queued. Sync retries when online, when returning to the app and once per minute while visible. Conflicting edits stop sync. **Use cloud copy** retains the unsynced snapshot under a timestamped conflict key before downloading the cloud version. Clearing site data removes device-only history and pending edits.

## Database upgrade after review

The migration targets the existing Habits schema. It requires the original public habits and completions tables, their existing owner policies and Supabase Auth. A fresh database needs that baseline first.

1. Verify a fresh backup of both tables and test the change on an isolated project. The app's CSV backup requires the original Auth IDs for restoration. It does not include Auth, credentials or project settings.
2. In the intended project's Supabase SQL Editor, open a new query, paste the entire contents of [the migration](supabase/migrations/202612170001_habit_tracking.sql) and run it once as the database owner. It is one transaction. If old owner links fail validation, investigate the mismatches before retrying. Do not remove the constraint to force it through.
3. Verify row counts and existing policies. Test Google sign-in and cross-account isolation with test accounts. Check a full, partial and missed day from two devices. Existing full completions remain in place. The new exceptions table keeps older readers from treating partial or missed days as successes.
4. Only after verification, supply `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the intended environment before building. Use the public client key only. Keep environment files out of Git. Refresh older installed apps before using schedules. Old clients still show all habits and cannot understand archived days.

## Verification

- `npm test` runs date, scheduling, streak, statistics, storage and sync tests.
- `npm run test:postgres` needs local PostgreSQL tools. It creates a disposable private socket-only cluster and exercises the migration against synthetic data.
- Run `npm run lint` and `npx tsc --noEmit` for static checks.
- For browser tests, run `npx playwright install chromium webkit` if needed. With both Supabase variables blank, run `npm run build` and `npm start -- --hostname 127.0.0.1 --port 3727`. Run `npm run test:browser` in another terminal. The production build enables the service worker for offline reload tests.
