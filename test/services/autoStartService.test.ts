import { describe, expect, it } from 'vitest'
import { createAutoStartService } from '@/services/autoStartService'
import { distanceM } from '@/services/geo'
import { createHolidayService } from '@/services/holidayService'
import type { HalfDayEntry } from '@/services/models/halfDay'
import type { Coordinates } from '@/services/models/workplace'
import type { WorkPeriod } from '@/services/models/workPeriod'
import {
  at,
  createFakeClock,
  createFakeLocation,
  createInMemoryHalfDayRepository,
  createInMemorySettingsRepository,
  createInMemoryWorkPeriodRepository,
  createInMemoryWorkplaceRepository,
} from '../helpers/fakes'
import { createFakeHolidayRepository } from '../helpers/holidays'

const OFFICE = { latitude: 48.850699, longitude: 2.308628, radiusM: 100, label: 'Bureau' }
const AT_OFFICE = { latitude: 48.8507, longitude: 2.3087 } // a few metres away
const FAR_AWAY = { latitude: 48.8566, longitude: 2.3522 } // Hôtel de Ville, ~3 km

function setup({
  now = at(8, 45),
  position = AT_OFFICE,
  periods = [],
  halfDays = [],
  workplace = OFFICE,
}: {
  now?: number
  position?: Coordinates
  periods?: Omit<WorkPeriod, 'id'>[]
  halfDays?: HalfDayEntry[]
  workplace?: typeof OFFICE | null
} = {}) {
  const periodRepo = createInMemoryWorkPeriodRepository(periods)
  const service = createAutoStartService({
    periods: periodRepo,
    workplace: createInMemoryWorkplaceRepository(workplace ?? undefined),
    halfDays: createInMemoryHalfDayRepository(halfDays),
    holidays: createHolidayService(
      createFakeHolidayRepository(),
      createInMemorySettingsRepository(),
    ),
    location: createFakeLocation(position),
    clock: createFakeClock(now),
  })
  return { service, periodRepo }
}

describe('geo', () => {
  it('measures distances in metres', () => {
    expect(distanceM(OFFICE, AT_OFFICE)).toBeLessThan(10)
    expect(Math.round(distanceM(OFFICE, FAR_AWAY) / 100) / 10).toBeCloseTo(3.3, 0)
  })
})

describe('AutoStartService', () => {
  it('starts a period inside the workplace radius (criterion 1)', async () => {
    const { service, periodRepo } = setup()

    const result = await service.autoStart()

    expect(result.kind).toBe('started')
    expect(periodRepo.all()).toEqual([{ id: 1, startedAt: at(8, 45), endedAt: null }])
  })

  it('changes nothing when a period is already running (criterion 2)', async () => {
    const { service, periodRepo } = setup({ periods: [{ startedAt: at(8), endedAt: null }] })

    expect((await service.autoStart()).kind).toBe('already-running')
    expect(periodRepo.all()).toHaveLength(1)
  })

  it('does not start outside the radius (criterion 3)', async () => {
    const { service, periodRepo } = setup({ position: FAR_AWAY })

    const result = await service.autoStart()

    expect(result).toMatchObject({ kind: 'out-of-range' })
    expect(periodRepo.all()).toEqual([])
  })

  it('does not start on a remote or absence half-day (criterion 4)', async () => {
    const remoteMorning = setup({ halfDays: [{ day: '2026-11-30', half: 'am', type: 'remote' }] })
    expect(await remoteMorning.service.autoStart()).toEqual({
      kind: 'not-on-site',
      type: 'remote',
    })
    expect(remoteMorning.periodRepo.all()).toEqual([])

    const rttAfternoon = setup({
      now: at(13, 30),
      halfDays: [{ day: '2026-11-30', half: 'pm', type: 'rtt' }],
    })
    expect((await rttAfternoon.service.autoStart()).kind).toBe('not-on-site')
  })

  it('uses the morning before 13:00 and the afternoon after', async () => {
    const remoteAfternoon: HalfDayEntry[] = [{ day: '2026-11-30', half: 'pm', type: 'remote' }]
    expect(
      (await setup({ now: at(12, 59), halfDays: remoteAfternoon }).service.autoStart()).kind,
    ).toBe('started')
  })

  it('does not start on a public holiday', async () => {
    const { service } = setup({ now: at(9, 0, 0, 55) }) // Friday 25 Dec 2026
    expect((await service.autoStart()).kind).toBe('holiday')
  })

  it('reports a missing workplace', async () => {
    const { service } = setup({ workplace: null })
    expect((await service.autoStart()).kind).toBe('no-workplace')
  })
})
