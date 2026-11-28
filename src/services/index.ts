// Composition root: wires data implementations into services.
// The presentation layer imports services from here only.
import { db } from '@/data/db'
import { createDexieSettingsRepository } from '@/data/dexieSettingsRepository'
import { createDexieWorkPeriodRepository } from '@/data/dexieWorkPeriodRepository'
import { systemClock } from '@/data/systemClock'
import { createBalanceService } from '@/services/balanceService'
import { createPeriodService } from '@/services/periodService'
import { createSettingsService } from '@/services/settingsService'
import { createWorkTimerService } from '@/services/workTimerService'

export type { Settings, Weekday } from '@/services/models/settings'
export type { WorkPeriod } from '@/services/models/workPeriod'
export type { BalanceService, WeekSummary } from '@/services/balanceService'
export type { SettingsService } from '@/services/settingsService'
export type { DayPeriods, PeriodInput, PeriodService } from '@/services/periodService'
export type { DayKey } from '@/services/calendar'
export type { TodaySummary, WorkTimerService } from '@/services/workTimerService'
export { dayGoalMs, halfDayGoalMs } from '@/services/balance'
export { SettingsError } from '@/services/settingsService'
export { PeriodError } from '@/services/periodService'
export { addDays, instantAt, timeOf, toDayKey } from '@/services/calendar'
export { formatClock, formatDuration, formatSignedDuration } from '@/services/workTime'

const workPeriods = createDexieWorkPeriodRepository(db)
const settings = createDexieSettingsRepository(db)

export const services = {
  timer: createWorkTimerService(workPeriods, systemClock),
  balance: createBalanceService(workPeriods, settings, systemClock),
  settings: createSettingsService(settings),
  periods: createPeriodService(workPeriods, systemClock),
}
