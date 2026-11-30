import type { AppServices } from '@/presentation/AppShell'
import { createAutoStartService } from '@/services/autoStartService'
import { createBalanceService } from '@/services/balanceService'
import { createDemoDataService } from '@/services/demoDataService'
import { createHalfDayService } from '@/services/halfDayService'
import { createHolidayService } from '@/services/holidayService'
import type { HalfDayEntry } from '@/services/models/halfDay'
import type { Settings } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import { createPeriodService } from '@/services/periodService'
import { createSettingsService } from '@/services/settingsService'
import { createWorkTimerService } from '@/services/workTimerService'
import { createWorkplaceService } from '@/services/workplaceService'
import type { Coordinates, Workplace } from '@/services/models/workplace'
import {
  createFakeClock,
  createInMemoryAppDataStore,
  createFakeGeocoder,
  createFakeLocation,
  createInMemoryHalfDayRepository,
  createInMemorySettingsRepository,
  createInMemoryWorkPeriodRepository,
  createInMemoryWorkplaceRepository,
} from './fakes'
import { createFakeHolidayRepository } from './holidays'

/** Real services wired on in-memory fakes, for presentation tests. */
export function createTestServices(
  now: number,
  {
    periods = [],
    settings,
    halfDays = [],
    workplace,
    position = { latitude: 48.85, longitude: 2.3 },
  }: {
    periods?: Omit<WorkPeriod, 'id'>[]
    settings?: Settings
    halfDays?: HalfDayEntry[]
    workplace?: Workplace
    position?: Coordinates
  } = {},
) {
  const clock = createFakeClock(now)
  const periodRepo = createInMemoryWorkPeriodRepository(periods)
  const settingsRepo = createInMemorySettingsRepository(settings)
  const halfDayRepo = createInMemoryHalfDayRepository(halfDays)
  const holidays = createHolidayService(createFakeHolidayRepository(), settingsRepo)
  const workplaceRepo = createInMemoryWorkplaceRepository(workplace)
  const location = createFakeLocation(position)
  const appDataStore = createInMemoryAppDataStore()
  const services: AppServices = {
    timer: createWorkTimerService(periodRepo, clock),
    balance: createBalanceService(periodRepo, settingsRepo, halfDayRepo, holidays, clock),
    settings: createSettingsService(settingsRepo),
    periods: createPeriodService(periodRepo, clock),
    halfDays: createHalfDayService(halfDayRepo, holidays, clock),
    workplace: createWorkplaceService(workplaceRepo, createFakeGeocoder(), location),
    demo: createDemoDataService(appDataStore, holidays, clock),
    autoStart: createAutoStartService({
      periods: periodRepo,
      settings: settingsRepo,
      workplace: workplaceRepo,
      halfDays: halfDayRepo,
      holidays,
      location,
      clock,
    }),
  }
  return {
    clock,
    periodRepo,
    settingsRepo,
    halfDayRepo,
    workplaceRepo,
    location,
    appDataStore,
    services,
  }
}
