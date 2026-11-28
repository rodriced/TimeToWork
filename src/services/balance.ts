import { dayKeyBounds, daysBetween, weekdayOf, type DayKey } from '@/services/calendar'
import type { Settings } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import { completedTotal } from '@/services/workTime'

export function dayGoalMs(settings: Settings): number {
  return settings.workDays.length === 0 ? 0 : settings.weeklyGoalMs / settings.workDays.length
}

export function halfDayGoalMs(settings: Settings): number {
  return dayGoalMs(settings) / 2
}

/** Time owed on a day: the day goal on worked days, nothing otherwise. */
export function dueMs(day: DayKey, settings: Settings): number {
  return settings.workDays.includes(weekdayOf(day)) ? dayGoalMs(settings) : 0
}

export function workedMs(day: DayKey, periods: readonly WorkPeriod[]): number {
  return completedTotal(periods, dayKeyBounds(day))
}

export function dayBalance(
  day: DayKey,
  periods: readonly WorkPeriod[],
  settings: Settings,
): number {
  return workedMs(day, periods) - dueMs(day, settings)
}

/** Sum of day balances over [from, to). */
export function balanceBetween(
  from: DayKey,
  to: DayKey,
  periods: readonly WorkPeriod[],
  settings: Settings,
): number {
  return daysBetween(from, to).reduce((sum, day) => sum + dayBalance(day, periods, settings), 0)
}
