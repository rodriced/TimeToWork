import { describe, expect, it } from 'vitest'
import { balanceBetween } from '@/services/balance'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import { createPeriodService, PeriodError } from '@/services/periodService'
import {
  at,
  createFakeClock,
  createInMemoryWorkPeriodRepository,
  HOUR,
  MINUTE,
} from '../helpers/fakes'

const MONDAY = '2026-11-30'

function setup(initial: Omit<WorkPeriod, 'id'>[] = [], now = at(12, 0, 0, 31)) {
  const repo = createInMemoryWorkPeriodRepository(initial)
  return { repo, service: createPeriodService(repo, createFakeClock(now)) }
}

describe('PeriodService', () => {
  it('fixes a forgotten stop: duration, day total and week balance are recomputed (criterion 1)', async () => {
    // Monday: started 9:00, forgot to stop, the period is still running on Tuesday.
    const { service, repo } = setup([{ startedAt: at(9), endedAt: null }])
    const [period] = (await service.getDay(MONDAY)).periods

    await service.update(period!.id, { startedAt: at(9), endedAt: at(17) })

    const day = await service.getDay(MONDAY)
    expect(day.workedMs).toBe(8 * HOUR)
    expect(balanceBetween(MONDAY, '2026-12-01', repo.all(), DEFAULT_SETTINGS)).toBe(HOUR)
  })

  it('adds a period from 9:00 to 12:30 on an empty day (criterion 2)', async () => {
    const { service } = setup()

    await service.add({ startedAt: at(9), endedAt: at(12, 30) })

    const day = await service.getDay(MONDAY)
    expect(day.periods).toHaveLength(1)
    expect(day.workedMs).toBe(3 * HOUR + 30 * MINUTE)
  })

  it('removes a period and recomputes the totals (criterion 3)', async () => {
    const { service } = setup([
      { startedAt: at(8), endedAt: at(10) },
      { startedAt: at(13), endedAt: at(14) },
    ])
    const [first] = (await service.getDay(MONDAY)).periods

    await service.remove(first!.id)

    const day = await service.getDay(MONDAY)
    expect(day.periods.map((p) => p.startedAt)).toEqual([at(13)])
    expect(day.workedMs).toBe(HOUR)
  })

  it('refuses an end before the start (criterion 4)', async () => {
    const { service } = setup()
    await expect(service.add({ startedAt: at(12), endedAt: at(9) })).rejects.toThrow(PeriodError)
    await expect(service.add({ startedAt: at(12), endedAt: at(12) })).rejects.toThrow(
      /après le début/,
    )
  })

  it('refuses a period overlapping another one (criterion 4)', async () => {
    const { service } = setup([{ startedAt: at(9), endedAt: at(12) }])
    await expect(service.add({ startedAt: at(11), endedAt: at(13) })).rejects.toThrow(/chevauche/)
  })

  it('allows editing a period without counting itself as an overlap', async () => {
    const { service } = setup([{ startedAt: at(9), endedAt: at(12) }])
    const [period] = (await service.getDay(MONDAY)).periods
    await expect(
      service.update(period!.id, { startedAt: at(9), endedAt: at(12, 30) }),
    ).resolves.toMatchObject({ endedAt: at(12, 30) })
  })

  it('refuses a period in the future', async () => {
    const { service } = setup([], at(10))
    await expect(service.add({ startedAt: at(9), endedAt: at(11) })).rejects.toThrow(/futur/)
  })

  it('requires an end, except for the running period', async () => {
    const { service } = setup([{ startedAt: at(9), endedAt: null }], at(10))
    const [running] = (await service.getDay(MONDAY)).periods
    await expect(service.add({ startedAt: at(7), endedAt: null })).rejects.toThrow(/fin/)
    await expect(
      service.update(running!.id, { startedAt: at(8, 30), endedAt: null }),
    ).resolves.toMatchObject({ startedAt: at(8, 30), endedAt: null })
  })
})
