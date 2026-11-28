import { dayKeyBounds, daysBetween, weekdayOf, type DayKey } from '@/services/calendar'
import { ABSENCE_TYPES, type HalfDayEntry } from '@/services/models/halfDay'
import type { Settings } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import { completedTotal } from '@/services/workTime'

/** What, besides worked time, changes a day balance. */
export type BalanceExtras = {
  halfDays?: readonly HalfDayEntry[]
  /** Public holidays (day keys). */
  holidays?: readonly DayKey[]
}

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

/**
 * Time credited on worked days only: the full day goal on a public holiday,
 * otherwise the half-day goal per absent half.
 */
export function creditMs(day: DayKey, settings: Settings, extras: BalanceExtras = {}): number {
  const due = dueMs(day, settings)
  if (due === 0) return 0
  if (extras.holidays?.includes(day)) return due
  const absentHalves = (extras.halfDays ?? []).filter(
    (entry) => entry.day === day && ABSENCE_TYPES.includes(entry.type),
  ).length
  return absentHalves * halfDayGoalMs(settings)
}

export function dayBalance(
  day: DayKey,
  periods: readonly WorkPeriod[],
  settings: Settings,
  extras: BalanceExtras = {},
): number {
  return workedMs(day, periods) + creditMs(day, settings, extras) - dueMs(day, settings)
}

/** Sum of day balances over [from, to). */
export function balanceBetween(
  from: DayKey,
  to: DayKey,
  periods: readonly WorkPeriod[],
  settings: Settings,
  extras: BalanceExtras = {},
): number {
  return daysBetween(from, to).reduce(
    (sum, day) => sum + dayBalance(day, periods, settings, extras),
    0,
  )
}
