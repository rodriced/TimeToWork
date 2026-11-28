import { describe, expect, it } from 'vitest'
import { createBalanceService } from '@/services/balanceService'
import { createHolidayService } from '@/services/holidayService'
import type { WorkPeriod } from '@/services/models/workPeriod'
import { formatSignedDuration } from '@/services/workTime'
import {
  at,
  createFakeClock,
  createInMemoryHalfDayRepository,
  createInMemorySettingsRepository,
  createInMemoryWorkPeriodRepository,
  HOUR,
  MINUTE,
} from '../helpers/fakes'
import { createFakeHolidayRepository } from '../helpers/holidays'

/** A period starting at 9:00 on `day` (30 = Mon 30 Nov, 31 = Tue 1 Dec…). */
const work = (day: number, ms: number) => ({
  startedAt: at(9, 0, 0, day),
  endedAt: at(9, 0, 0, day) + ms,
})

function setup(now: number, periods: Omit<WorkPeriod, 'id'>[]) {
  const settings = createInMemorySettingsRepository()
  const periodRepo = createInMemoryWorkPeriodRepository(periods)
  const service = createBalanceService(
    periodRepo,
    settings,
    createInMemoryHalfDayRepository(),
    createHolidayService(createFakeHolidayRepository(), settings),
    createFakeClock(now),
  )
  return { service, periodRepo }
}

describe('BalanceService · month and overtime counter', () => {
  it('counts each day of a week spanning two months in its own month (criterion 1)', async () => {
    // Mon 30 Nov: 8 h (+1 h), Tue 1 Dec: 6 h (−1 h), Wed 2 Dec: 7 h. Today is Thu 3 Dec.
    const { service } = setup(at(12, 0, 0, 33), [
      work(30, 8 * HOUR),
      work(31, 6 * HOUR),
      work(32, 7 * HOUR),
    ])

    const november = await service.getMonth('2026-11')
    const december = await service.getMonth('2026-12')

    expect(november.balanceMs).toBe(HOUR)
    expect(december.balanceMs).toBe(-HOUR)
    expect(november.weeks).toEqual([{ start: '2026-11-30', balanceMs: HOUR }])
    expect(december.weeks[0]).toEqual({ start: '2026-12-01', balanceMs: -HOUR })
  })

  it('gives +0:30 for +1 h in week 1 and −30 min in week 2 (criterion 2)', async () => {
    const week1 = [work(30, 8 * HOUR), ...[31, 32, 33, 34].map((d) => work(d, 7 * HOUR))]
    const week2 = [
      work(37, 6 * HOUR + 30 * MINUTE),
      ...[38, 39, 40, 41].map((d) => work(d, 7 * HOUR)),
    ]
    const { service } = setup(at(12, 0, 0, 42), [...week1, ...week2]) // Saturday 12 Dec

    expect(formatSignedDuration((await service.getMonth('2026-12')).totalMs)).toBe('+0:30')
  })

  it('starts counting on the first recorded day', async () => {
    // Nothing is owed before Mon 30 Nov, the first recorded day.
    const { service } = setup(at(12, 0, 0, 31), [work(30, 7 * HOUR)])
    const november = await service.getMonth('2026-11')
    expect(november.balanceMs).toBe(0)
    expect(november.totalMs).toBe(0)
  })

  it('recomputes the counter after a correction in a past month (criterion 3)', async () => {
    const { service, periodRepo } = setup(at(12, 0, 0, 35), [
      work(30, 7 * HOUR),
      ...[31, 32, 33, 34].map((d) => work(d, 7 * HOUR)),
    ])
    expect((await service.getMonth('2026-12')).totalMs).toBe(0)

    const [monday] = periodRepo.all()
    await periodRepo.update({ ...monday!, endedAt: monday!.startedAt + 9 * HOUR })

    expect((await service.getMonth('2026-12')).totalMs).toBe(2 * HOUR)
  })
})
