import { describe, expect, it } from 'vitest'
import { toDayKey, weekdayOf } from '@/services/calendar'
import { buildDemoData, createDemoDataService } from '@/services/demoDataService'
import { createHolidayService } from '@/services/holidayService'
import type { AppData } from '@/services/models/appData'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import {
  at,
  createFakeClock,
  createInMemoryAppDataStore,
  createInMemorySettingsRepository,
  HOUR,
} from '../helpers/fakes'
import { createFakeHolidayRepository } from '../helpers/holidays'

const workedDays = (data: AppData) => new Set(data.periods.map((p) => toDayKey(p.startedAt)))
const halfDaysOf = (data: AppData, day: string) =>
  data.halfDays.filter((h) => h.day === day).map((h) => `${h.half}:${h.type}`)

async function loadAt(now: number) {
  const store = createInMemoryAppDataStore()
  const holidays = createHolidayService(
    createFakeHolidayRepository(),
    createInMemorySettingsRepository(),
  )
  await createDemoDataService(store, holidays, createFakeClock(now)).load()
  return store.data!
}

// Today is Monday 30 Nov 2026 (see `at`).
describe('demo data', () => {
  it('replaces the data with default settings and a workplace', async () => {
    const data = await loadAt(at(10))

    expect(data.settings).toEqual(DEFAULT_SETTINGS)
    expect(data.workplace.label).toBe('20 Avenue de Ségur 75007 Paris')
  })

  it('covers the 8 previous weeks, on worked days only', async () => {
    const days = workedDays(await loadAt(at(10)))

    expect([...days].sort()[0]).toBe('2026-10-05')
    for (const day of days) expect(DEFAULT_SETTINGS.workDays).toContain(weekdayOf(day))
  })

  it('has no work on public holidays', async () => {
    const data = await loadAt(at(10))

    expect(workedDays(data).has('2026-11-11')).toBe(false)
    expect(halfDaysOf(data, '2026-11-11')).toEqual([])
  })

  it('has a week of leave, an RTT day, a sick afternoon and remote Thursdays', async () => {
    const data = await loadAt(at(10))
    const days = workedDays(data)

    expect(halfDaysOf(data, '2026-11-09')).toEqual(['am:leave', 'pm:leave'])
    expect(days.has('2026-11-09')).toBe(false)
    expect(halfDaysOf(data, '2026-11-20')).toEqual(['am:rtt', 'pm:rtt'])
    expect(days.has('2026-11-20')).toBe(false)
    expect(halfDaysOf(data, '2026-10-27')).toEqual(['pm:sick'])
    expect(data.periods.filter((p) => toDayKey(p.startedAt) === '2026-10-27')).toHaveLength(1)
    expect(halfDaysOf(data, '2026-11-26')).toEqual(['am:remote', 'pm:remote'])
    expect(days.has('2026-11-26')).toBe(true)
  })

  it('has ended, non-overlapping periods of about 7 h a day in the past', async () => {
    const data = await loadAt(at(10))
    const past = data.periods.filter((p) => toDayKey(p.startedAt) < '2026-11-30')

    for (const [i, period] of past.entries()) {
      expect(period.endedAt).not.toBeNull()
      expect(period.endedAt!).toBeGreaterThan(period.startedAt)
      if (i > 0) expect(period.startedAt).toBeGreaterThanOrEqual(past[i - 1]!.endedAt!)
    }
    const fullDays = past.filter((p) => toDayKey(p.startedAt) !== '2026-10-27')
    const total = fullDays.reduce((sum, p) => sum + p.endedAt! - p.startedAt, 0)
    const average = total / new Set(fullDays.map((p) => toDayKey(p.startedAt))).size
    expect(average).toBeGreaterThan(6.5 * HOUR)
    expect(average).toBeLessThan(7.5 * HOUR)
  })

  it('has a running period today once the day has started', async () => {
    const today = (await loadAt(at(10))).periods.filter(
      (p) => toDayKey(p.startedAt) === '2026-11-30',
    )

    expect(today).toHaveLength(1)
    expect(today[0]!.endedAt).toBeNull()
  })

  it('has nothing today before work starts', () => {
    const data = buildDemoData(at(7), [])

    expect(data.periods.some((p) => toDayKey(p.startedAt) === '2026-11-30')).toBe(false)
    expect(data.periods.every((p) => p.endedAt !== null)).toBe(true)
  })
})
