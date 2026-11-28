import { balanceBetween, dayGoalMs, dueMs, workedMs } from '@/services/balance'
import { addDays, dayKeyBounds, startOfWeek, toDayKey } from '@/services/calendar'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import type { Clock } from '@/services/ports/clock'
import type { HolidayService } from '@/services/holidayService'
import type { HalfDayRepository } from '@/services/ports/halfDayRepository'
import type { SettingsRepository } from '@/services/ports/settingsRepository'
import type { WorkPeriodRepository } from '@/services/ports/workPeriodRepository'

export type WeekSummary = {
  /** Balance of the current week's finished days (up to yesterday). */
  balanceMs: number
  dayGoalMs: number
  /** Today, shown apart: completed work and what is owed today. */
  today: { workedMs: number; goalMs: number }
}

export type BalanceService = {
  getWeek(): Promise<WeekSummary>
}

export function createBalanceService(
  periods: WorkPeriodRepository,
  settingsRepo: SettingsRepository,
  halfDays: HalfDayRepository,
  holidays: HolidayService,
  clock: Clock,
): BalanceService {
  return {
    async getWeek() {
      const today = toDayKey(clock.now())
      const monday = startOfWeek(today)
      const [weekStart] = dayKeyBounds(monday)
      const [, todayEnd] = dayKeyBounds(today)
      const [settings, weekPeriods, weekHalfDays, weekHolidays] = await Promise.all([
        settingsRepo.get().then((s) => ({ ...DEFAULT_SETTINGS, ...s })),
        periods.getOverlapping(weekStart, todayEnd),
        halfDays.getBetween(monday, addDays(today, 1)),
        holidays.getBetween(monday, addDays(today, 1)),
      ])
      const extras = { halfDays: weekHalfDays, holidays: weekHolidays.map((h) => h.day) }
      return {
        balanceMs: balanceBetween(monday, today, weekPeriods, settings, extras),
        dayGoalMs: dayGoalMs(settings),
        today: { workedMs: workedMs(today, weekPeriods), goalMs: dueMs(today, settings) },
      }
    },
  }
}
