import { describe, expect, it } from 'vitest'
import { balanceBetween, dayGoalMs, dueMs, halfDayGoalMs } from '@/services/balance'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import { formatSignedDuration } from '@/services/workTime'
import { at, HOUR, MINUTE } from '../helpers/fakes'

const settings35 = DEFAULT_SETTINGS
const settings39 = { ...DEFAULT_SETTINGS, weeklyGoalMs: 39 * HOUR }

/** Mon 30 Nov → Fri 4 Dec 2026, `hours` per day starting at 9:00. */
function workWeek(hoursPerDay: number[]) {
  return hoursPerDay.map((hours, i) => ({
    id: i + 1,
    startedAt: at(9, 0, 0, 30 + i),
    endedAt: at(9, 0, 0, 30 + i) + hours * HOUR,
  }))
}

describe('balance', () => {
  it('derives the day and half-day goals: 35 h / 5 days = 7:00 and 3:30 (criterion 1)', () => {
    expect(dayGoalMs(settings35)).toBe(7 * HOUR)
    expect(halfDayGoalMs(settings35)).toBe(3 * HOUR + 30 * MINUTE)
  })

  it('derives 7:48 per day for 39 h / 5 days (criterion 3)', () => {
    expect(dayGoalMs(settings39)).toBe(7 * HOUR + 48 * MINUTE)
  })

  it('owes nothing on a day that is not worked', () => {
    expect(dueMs('2026-12-05', settings35)).toBe(0) // Saturday
    expect(dueMs('2026-12-04', settings35)).toBe(7 * HOUR) // Friday
  })

  it('gives +1:00 for a finished week with 36 h worked (criterion 2)', () => {
    const periods = workWeek([8, 7, 7, 7, 7])
    const balance = balanceBetween('2026-11-30', '2026-12-07', periods, settings35)
    expect(formatSignedDuration(balance)).toBe('+1:00')
  })

  it('recomputes the balance with a 39 h goal (criterion 3)', () => {
    const periods = workWeek([8, 7, 7, 7, 7])
    expect(balanceBetween('2026-11-30', '2026-12-07', periods, settings39)).toBe(-3 * HOUR)
  })

  it('formats negative balances with a minus sign', () => {
    expect(formatSignedDuration(-30 * MINUTE)).toBe('−0:30')
    expect(formatSignedDuration(0)).toBe('0:00')
  })
})
