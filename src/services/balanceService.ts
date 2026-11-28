import { balanceBetween, dayGoalMs, dueMs, workedMs } from '@/services/balance'
import { dayKeyBounds, startOfWeek, toDayKey } from '@/services/calendar'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import type { Clock } from '@/services/ports/clock'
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
  clock: Clock,
): BalanceService {
  return {
    async getWeek() {
      const today = toDayKey(clock.now())
      const monday = startOfWeek(today)
      const [weekStart] = dayKeyBounds(monday)
      const [, todayEnd] = dayKeyBounds(today)
      const [settings, weekPeriods] = await Promise.all([
        settingsRepo.get().then((s) => s ?? DEFAULT_SETTINGS),
        periods.getOverlapping(weekStart, todayEnd),
      ])
      return {
        balanceMs: balanceBetween(monday, today, weekPeriods, settings),
        dayGoalMs: dayGoalMs(settings),
        today: { workedMs: workedMs(today, weekPeriods), goalMs: dueMs(today, settings) },
      }
    },
  }
}
