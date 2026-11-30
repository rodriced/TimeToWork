import { describe, expect, it } from 'vitest'
import { createBalanceService } from '@/services/balanceService'
import { createHolidayService } from '@/services/holidayService'
import type { HalfDayEntry } from '@/services/models/halfDay'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import {
  at,
  createFakeClock,
  createInMemoryHalfDayRepository,
  createInMemorySettingsRepository,
  createInMemoryWorkPeriodRepository,
  HOUR,
} from '../helpers/fakes'
import { createFakeHolidayRepository } from '../helpers/holidays'

/** Mon 30 Nov → Fri 4 Dec 2026: 8 h then 7 h per day. */
const week = [8, 7, 7, 7, 7].map((hours, i) => ({
  startedAt: at(9, 0, 0, 30 + i),
  endedAt: at(9, 0, 0, 30 + i) + hours * HOUR,
}))

function setup(
  now: number,
  {
    periods = week,
    halfDays = [],
  }: { periods?: Omit<WorkPeriod, 'id'>[]; halfDays?: HalfDayEntry[] } = {},
) {
  const settings = createInMemorySettingsRepository({
    ...DEFAULT_SETTINGS,
    weeklyGoalMs: 35 * HOUR,
  })
  const holidays = createHolidayService(createFakeHolidayRepository(), settings)
  return createBalanceService(
    createInMemoryWorkPeriodRepository(periods),
    settings,
    createInMemoryHalfDayRepository(halfDays),
    holidays,
    createFakeClock(now),
  )
}

describe('BalanceService.getOverview (lot 9)', () => {
  it('gives the week, month and counter balances of finished days (criterion 5)', async () => {
    // Wednesday 2 Dec at 18:00. Mon 30 Nov +1 h, Tue 1 Dec 0; today is not counted.
    const overview = await setup(at(18, 0, 0, 32)).getOverview()
    expect(overview.weekMs).toBe(HOUR)
    expect(overview.monthMs).toBe(0) // December only has Tuesday 1st so far.
    expect(overview.totalMs).toBe(HOUR)
    expect(overview.weekDays).toEqual([
      { day: '2026-11-30', balanceMs: HOUR },
      { day: '2026-12-01', balanceMs: 0 },
    ])
  })

  it('gives what is owed today and the credit of a morning RTT (criterion 4)', async () => {
    const overview = await setup(at(15, 0, 0, 32), {
      halfDays: [
        { day: '2026-12-02', half: 'am', type: 'rtt' },
        { day: '2026-12-02', half: 'pm', type: 'onsite' },
      ],
    }).getOverview()
    expect(overview.today).toEqual({
      dueMs: 7 * HOUR,
      creditMs: 3.5 * HOUR,
      credits: [{ kind: 'rtt', ms: 3.5 * HOUR }],
      kind: 'worked',
      halves: { am: 'rtt', pm: 'onsite' },
    })
  })

  it('credits the full day on a public holiday', async () => {
    // Friday 25 Dec 2026.
    const overview = await setup(at(10, 0, 0, 55)).getOverview()
    expect(overview.today).toMatchObject({
      dueMs: 7 * HOUR,
      creditMs: 7 * HOUR,
      credits: [{ kind: 'holiday', ms: 7 * HOUR }],
    })
  })

  it('owes nothing before the first recorded day but still describes today', async () => {
    const overview = await setup(at(10, 0, 0, 30), { periods: [] }).getOverview()
    expect(overview).toEqual({
      weekMs: 0,
      monthMs: 0,
      totalMs: 0,
      weekDays: [],
      today: {
        dueMs: 7 * HOUR,
        creditMs: 0,
        credits: [],
        kind: 'worked',
        halves: { am: null, pm: null },
      },
    })
  })

  it('lists each absent half-day, morning first, whatever the storage order', async () => {
    const overview = await setup(at(15, 0, 0, 32), {
      halfDays: [
        { day: '2026-12-02', half: 'pm', type: 'rtt' },
        { day: '2026-12-02', half: 'am', type: 'leave' },
      ],
    }).getOverview()
    expect(overview.today.creditMs).toBe(7 * HOUR)
    expect(overview.today.credits).toEqual([
      { kind: 'leave', ms: 3.5 * HOUR },
      { kind: 'rtt', ms: 3.5 * HOUR },
    ])
  })

  it('starts the week days at the first recorded day', async () => {
    // First period on Wednesday 2 Dec; today Friday 4 Dec.
    const overview = await setup(at(10, 0, 0, 34), {
      periods: [{ startedAt: at(9, 0, 0, 32), endedAt: at(17, 0, 0, 32) }],
    }).getOverview()
    expect(overview.weekDays).toEqual([
      { day: '2026-12-02', balanceMs: HOUR },
      { day: '2026-12-03', balanceMs: -7 * HOUR },
    ])
    expect(overview.weekMs).toBe(-6 * HOUR)
  })

  it('says what kind of day today is (second review)', async () => {
    const kindAt = async (now: number, halfDays: HalfDayEntry[] = []) =>
      (await setup(now, { halfDays }).getOverview()).today.kind

    expect(await kindAt(at(10, 0, 0, 32))).toBe('worked')
    expect(await kindAt(at(10, 0, 0, 55))).toBe('holiday') // Friday 25 Dec
    expect(await kindAt(at(10, 0, 0, 35))).toBe('off') // Saturday 5 Dec
    expect(
      await kindAt(at(10, 0, 0, 32), [
        { day: '2026-12-02', half: 'am', type: 'leave' },
        { day: '2026-12-02', half: 'pm', type: 'sick' },
      ]),
    ).toBe('absence')
  })
})
