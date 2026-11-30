// Composition root: wires data implementations into services.
// The presentation layer imports services from here only.
import { createApiHolidayRepository } from '@/data/apiHolidayRepository'
import { browserLocation } from '@/data/browserLocation'
import { db } from '@/data/db'
import { createDexieAppDataStore } from '@/data/dexieAppDataStore'
import { createDexieHalfDayRepository } from '@/data/dexieHalfDayRepository'
import { createDexieSettingsRepository } from '@/data/dexieSettingsRepository'
import { createDexieWorkPeriodRepository } from '@/data/dexieWorkPeriodRepository'
import { createDexieWorkplaceRepository } from '@/data/dexieWorkplaceRepository'
import { createGeoplateformeGeocoder } from '@/data/geoplateformeGeocoder'
import { systemClock } from '@/data/systemClock'
import { createAutoStartService } from '@/services/autoStartService'
import { createBalanceService } from '@/services/balanceService'
import { createDemoDataService } from '@/services/demoDataService'
import { createHalfDayService } from '@/services/halfDayService'
import { createHolidayService } from '@/services/holidayService'
import { createPeriodService } from '@/services/periodService'
import { createSettingsService } from '@/services/settingsService'
import { createWorkTimerService } from '@/services/workTimerService'
import { createWorkplaceService } from '@/services/workplaceService'

export type { Settings, Weekday } from '@/services/models/settings'
export type { WorkPeriod } from '@/services/models/workPeriod'
export type { BalanceService, MonthSummary, Overview, WeekSummary } from '@/services/balanceService'
export type { DayProgress } from '@/services/dayProgress'
export type { SettingsService } from '@/services/settingsService'
export type { DayPeriods, PeriodInput, PeriodService } from '@/services/periodService'
export type { DayKey, MonthKey } from '@/services/calendar'
export type { Half, HalfDayEntry, HalfDayType } from '@/services/models/halfDay'
export type { Holiday, HolidayZone } from '@/services/models/holiday'
export type { Coordinates, Workplace } from '@/services/models/workplace'
export type { WorkplaceService } from '@/services/workplaceService'
export type { AutoStartResult, AutoStartService, OnOpenResult } from '@/services/autoStartService'
export type { HalfDayService, MonthCalendar } from '@/services/halfDayService'
export type { DemoDataService } from '@/services/demoDataService'
export type { TodaySummary, WorkTimerService } from '@/services/workTimerService'
export { dayGoalMs, halfDayGoalMs } from '@/services/balance'
export { dayProgress } from '@/services/dayProgress'
export { SettingsError } from '@/services/settingsService'
export { PeriodError } from '@/services/periodService'
export { formatCoordinates, WorkplaceError } from '@/services/workplaceService'
export { addDays, addMonths, instantAt, timeOf, toDayKey } from '@/services/calendar'
export { formatClock, formatDuration, formatSignedDuration } from '@/services/workTime'

const workPeriods = createDexieWorkPeriodRepository(db)
const settings = createDexieSettingsRepository(db)
const halfDays = createDexieHalfDayRepository(db)
const holidays = createHolidayService(createApiHolidayRepository(db), settings)
const workplaceRepo = createDexieWorkplaceRepository(db)

export const services = {
  timer: createWorkTimerService(workPeriods, systemClock),
  balance: createBalanceService(workPeriods, settings, halfDays, holidays, systemClock),
  settings: createSettingsService(settings),
  periods: createPeriodService(workPeriods, systemClock),
  halfDays: createHalfDayService(halfDays, holidays, systemClock),
  workplace: createWorkplaceService(workplaceRepo, createGeoplateformeGeocoder(), browserLocation),
  demo: createDemoDataService(createDexieAppDataStore(db), holidays, systemClock),
  autoStart: createAutoStartService({
    periods: workPeriods,
    settings,
    workplace: workplaceRepo,
    halfDays,
    holidays,
    location: browserLocation,
    clock: systemClock,
  }),
}
