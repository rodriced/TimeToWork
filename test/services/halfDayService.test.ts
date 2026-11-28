import { describe, expect, it } from 'vitest'
import { monthGrid } from '@/services/calendar'
import { createHalfDayService } from '@/services/halfDayService'
import { createHolidayService } from '@/services/holidayService'
import {
  at,
  createFakeClock,
  createInMemoryHalfDayRepository,
  createInMemorySettingsRepository,
} from '../helpers/fakes'
import { createFakeHolidayRepository } from '../helpers/holidays'

function setup() {
  const repo = createInMemoryHalfDayRepository()
  const holidays = createHolidayService(
    createFakeHolidayRepository(),
    createInMemorySettingsRepository(),
  )
  return { repo, service: createHalfDayService(repo, holidays, createFakeClock(at(10))) }
}

describe('HalfDayService', () => {
  it('starts on the current month', () => {
    expect(setup().service.currentMonth()).toBe('2026-11')
  })

  it('stores a future half-day and returns it with its month (criteria 1, 2)', async () => {
    const { service } = setup()

    await service.set('2026-12-18', 'pm', 'rtt')

    const month = await service.getMonth('2026-12')
    expect(month.entries).toEqual([{ day: '2026-12-18', half: 'pm', type: 'rtt' }])
    expect(month.holidays).toEqual([{ day: '2026-12-25', name: 'Jour de Noël' }])
  })

  it('replaces then clears a half-day', async () => {
    const { service, repo } = setup()
    await service.set('2026-12-18', 'am', 'leave')

    await service.set('2026-12-18', 'am', 'sick')
    expect(repo.all()).toEqual([{ day: '2026-12-18', half: 'am', type: 'sick' }])

    await service.set('2026-12-18', 'am', null)
    expect(repo.all()).toEqual([])
  })
})

describe('calendar · month grid', () => {
  it('lays out a month in full weeks starting on Monday', () => {
    const weeks = monthGrid('2026-12')
    expect(weeks[0]).toEqual([
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ])
    expect(weeks.at(-1)?.at(-1)).toBe('2027-01-03')
    expect(weeks.every((week) => week.length === 7)).toBe(true)
  })
})
