import type { AppServices } from '@/presentation/AppShell'
import { createBalanceService } from '@/services/balanceService'
import { createHalfDayService } from '@/services/halfDayService'
import type { HalfDayEntry } from '@/services/models/halfDay'
import type { Settings } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import { createPeriodService } from '@/services/periodService'
import { createSettingsService } from '@/services/settingsService'
import { createWorkTimerService } from '@/services/workTimerService'
import {
  createFakeClock,
  createInMemoryHalfDayRepository,
  createInMemorySettingsRepository,
  createInMemoryWorkPeriodRepository,
} from './fakes'

/** Real services wired on in-memory fakes, for presentation tests. */
export function createTestServices(
  now: number,
  {
    periods = [],
    settings,
    halfDays = [],
  }: { periods?: Omit<WorkPeriod, 'id'>[]; settings?: Settings; halfDays?: HalfDayEntry[] } = {},
) {
  const clock = createFakeClock(now)
  const periodRepo = createInMemoryWorkPeriodRepository(periods)
  const settingsRepo = createInMemorySettingsRepository(settings)
  const halfDayRepo = createInMemoryHalfDayRepository(halfDays)
  const services: AppServices = {
    timer: createWorkTimerService(periodRepo, clock),
    balance: createBalanceService(periodRepo, settingsRepo, halfDayRepo, clock),
    settings: createSettingsService(settingsRepo),
    periods: createPeriodService(periodRepo, clock),
    halfDays: createHalfDayService(halfDayRepo, clock),
  }
  return { clock, periodRepo, settingsRepo, halfDayRepo, services }
}
