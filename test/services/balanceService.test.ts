import { describe, expect, it } from 'vitest'
import { createBalanceService } from '@/services/balanceService'
import { createHolidayService } from '@/services/holidayService'
import type { HalfDayEntry } from '@/services/models/halfDay'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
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

/** Mon 30 Nov → Fri 4 Dec 2026: 8 h then 7 h per day = 36 h. */
const week36 = [8, 7, 7, 7, 7].map((hours, i) => ({
  startedAt: at(9, 0, 0, 30 + i),
  endedAt: at(9, 0, 0, 30 + i) + hours * HOUR,
}))

function setup(now: number, weeklyGoalMs = 35 * HOUR, halfDays: HalfDayEntry[] = []) {
  const settings = createInMemorySettingsRepository({ ...DEFAULT_SETTINGS, weeklyGoalMs })
  const periods = createInMemoryWorkPeriodRepository(week36)
  const halfDayRepo = createInMemoryHalfDayRepository(halfDays)
  const holidays = createHolidayService(createFakeHolidayRepository(), settings)
  return createBalanceService(periods, settings, halfDayRepo, holidays, createFakeClock(now))
}

describe('BalanceService', () => {
  it('gives +1:00 on Saturday for a 36 h week (criterion 2)', async () => {
    const week = await setup(at(10, 0, 0, 35)).getWeek()
    expect(week.balanceMs).toBe(HOUR)
  })

  it('only counts days up to yesterday; today is shown apart', async () => {
    // Wednesday 2 Dec at 18:00: Monday +1 h, Tuesday 0; Wednesday (7 h) is today.
    const week = await setup(at(18, 0, 0, 32)).getWeek()
    expect(week.balanceMs).toBe(HOUR)
    expect(week.today).toEqual({ workedMs: 7 * HOUR, goalMs: 7 * HOUR })
  })

  it('uses the saved goal: 39 h gives 7:48 per day and −3:00 (criterion 3)', async () => {
    const week = await setup(at(10, 0, 0, 35), 39 * HOUR).getWeek()
    expect(week.balanceMs).toBe(-3 * HOUR)
    expect(week.dayGoalMs).toBe(7 * HOUR + 48 * MINUTE)
  })

  it('counts a full day of leave as 7 h in the week balance (lot 4, criterion 4)', async () => {
    // Friday 4 Dec is a leave day on top of the 36 h week: +7 h.
    const leave: HalfDayEntry[] = [
      { day: '2026-12-04', half: 'am', type: 'leave' },
      { day: '2026-12-04', half: 'pm', type: 'leave' },
    ]
    const week = await setup(at(10, 0, 0, 35), 35 * HOUR, leave).getWeek()
    expect(week.balanceMs).toBe(8 * HOUR)
  })

  it('credits Christmas in the week balance (lot 5, criterion 3)', async () => {
    // Saturday 26 Dec, nothing worked Mon 21 → Thu 24, Fri 25 is a holiday: −28 h.
    const week = await setup(at(10, 0, 0, 56)).getWeek()
    expect(week.balanceMs).toBe(-28 * HOUR)
  })
})
