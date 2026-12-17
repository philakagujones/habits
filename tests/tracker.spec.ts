import { createServer, createConnection, type Socket } from 'node:net'
import { once } from 'node:events'
import { test, expect } from '@playwright/test'
import { sample } from './sample'
import { shift, scheduled } from '../lib/streaks'

test('21 habits, weekly breakdown and historical check-in', async ({ page }, info) => {
  const today = '2027-01-06'
  const data = sample(today)
  for (const h of data.habits) {
    const days = (data.completions[h.id] = {} as Record<string, true>)
    for (let i = 1; i < 180; i++) {
      const day = shift(today, -i)
      if (scheduled(h, day) && (i * 7 + (h.rank ?? 0)) % 10 < 7) days[day] = true
    }
  }
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.clock.setFixedTime(new Date(today + 'T20:00:00Z'))
  await page.addInitScript((seed) => {
    if (!localStorage.getItem('habits_v3:guest'))
      localStorage.setItem('habits_v3:guest', JSON.stringify(seed))
  }, data)
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await expect(page.getByText('Bible study', { exact: true })).toBeVisible()
  await expect(page.getByText('Church', { exact: true })).toHaveCount(0)
  await button('Mark complete').first().click()
  await button('Check-in options for Morning prayer').click()
  await button('Partial').click()
  await page.getByLabel('Reason').selectOption('Other')
  await button('Save check-in').click()
  await page.reload()
  await expect(page.getByText(/partial · Other/i)).toBeVisible()
  await page.screenshot({ path: info.outputPath('today.png') })
  await button('Stats').click()
  await expect(page.getByText('Faith', { exact: true })).toBeVisible()
  await expect(page.getByText(/1 partial/)).toBeVisible()
  await button('Previous week').click()
  await button('Next week').click()
  await page.screenshot({ path: info.outputPath('stats.png') })
  await button('History for Bible study').click()
  await page.getByRole('button', { name: /2027-01-05/ }).click()
  await button('Missed').click()
  await page.getByLabel('Reason').selectOption('Woke up late')
  await button('Save check-in').click()
  await button('2027-01-05 missed').click()
  await button('Clear check-in').click()
  await expect(button('2027-01-05 unrecorded')).toBeVisible()
  await page.keyboard.press('Escape')
  await button('Manage').click()
  await button('Manage Bible study').click()
  await button('Move down').click()
  await button('Archive').click()
  await page.getByText('Archived (1)').click()
  await button('Manage Bible study').click()
  await button('Restore').click()
  await expect(page.getByText('Archived (1)')).toHaveCount(0)
  expect(errors).toEqual([])
})

// WebKit's offline emulation can abort navigation before the service worker runs.
// Shut down a private TCP relay instead so the app really loses its origin.
async function relay() {
  const connections = new Set<Socket>()
  const server = createServer((client) => {
    const app = createConnection(3727, '127.0.0.1')
    connections.add(client)
    client.on('close', () => {
      app.destroy()
      connections.delete(client)
    })
    client.on('error', () => app.destroy())
    app.on('error', () => client.destroy())
    client.pipe(app).pipe(client)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const addr = server.address()
  if (!addr || typeof addr === 'string') throw Error('Missing test port')
  return {
    url: 'http://127.0.0.1:' + addr.port,
    close: () => {
      if (server.listening) server.close()
      for (const client of connections) client.destroy()
    },
  }
}

test('create, edit, one tap and offline reload', async ({ page, context, browserName }, info) => {
  const origin = browserName === 'webkit' ? await relay() : null
  page.on('close', () => origin?.close())
  await page.goto(origin?.url ?? '/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Add').click()
  await page.getByPlaceholder('e.g. Morning walk').fill('Technical interview preparation')
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Professional Development')
  await page.getByPlaceholder('What counts as done?').fill('30 minutes')
  await button('Sunday').click()
  await button('Every day').click()
  await page.screenshot({ path: info.outputPath('form.png') })
  await button('Save Habit').click()
  await button('Mark complete').click()
  await button('Manage').click()
  await page
    .getByRole('main')
    .getByRole('button')
    .filter({ hasText: 'Technical interview preparation' })
    .click()
  await page.getByPlaceholder('What counts as done?').fill('45 minutes')
  await button('Save Changes').click()
  await button('Today').click()
  await expect(page.getByText('45 minutes')).toBeVisible()
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect(button('Mark incomplete')).toBeVisible()
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  if (origin) origin.close()
  else await context.setOffline(true)
  await page.reload()
  await expect(button('Mark incomplete')).toBeVisible()
  await button('Mark incomplete').click()
  await page.reload()
  await expect(button('Mark complete')).toBeVisible()
})

test('legacy storage stays intact after a check-in and schedule change', async ({ page }) => {
  const stamp = '2027-01-06'
  await page.clock.setFixedTime(new Date(stamp + 'T20:00:00Z'))
  await page.addInitScript(() => {
    localStorage.setItem(
      'habits_v2',
      JSON.stringify([
        { id: 'v2', name: 'Read', emoji: '📖', color: '#499f91', createdAt: '2027-01-04T12:00:00Z' },
      ]),
    )
    localStorage.setItem('completions_v2', JSON.stringify({ v2: { '2027-01-05': true } }))
  })
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Mark complete').click()
  await expect(page.getByText('2 day streak')).toBeVisible()
  await button('Manage').click()
  await page.getByRole('main').getByRole('button').filter({ hasText: 'Read' }).click()
  await button('Wednesday').click()
  await button('Save Changes').click()
  await button('Today').click()
  await expect(page.getByText('Nothing scheduled today.')).toBeVisible()
  await page.reload()
  await button('Stats').click()
  await expect(page.getByText('This week · 2/3 · 67%')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('completions_v2'))).toEqual(
    JSON.stringify({ v2: { '2027-01-05': true } }),
  )
})
