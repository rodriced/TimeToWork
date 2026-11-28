import type { AppServices } from '@/presentation/AppShell'
import { createBalanceService } from '@/services/balanceService'
import type { Settings } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import { createPeriodService } from '@/services/periodService'
import { createSettingsService } from '@/services/settingsService'
import { createWorkTimerService } from '@/services/workTimerService'
import {
  createFakeClock,
  createInMemorySettingsRepository,
  createInMemoryWorkPeriodRepository,
} from './fakes'

/** Real services wired on in-memory fakes, for presentation tests. */
export function createTestServices(
  now: number,
  { periods = [], settings }: { periods?: Omit<WorkPeriod, 'id'>[]; settings?: Settings } = {},
) {
  const clock = createFakeClock(now)
  const periodRepo = createInMemoryWorkPeriodRepository(periods)
  const settingsRepo = createInMemorySettingsRepository(settings)
  const services: AppServices = {
    timer: createWorkTimerService(periodRepo, clock),
    balance: createBalanceService(periodRepo, settingsRepo, clock),
    settings: createSettingsService(settingsRepo),
    periods: createPeriodService(periodRepo, clock),
  }
  return { clock, periodRepo, settingsRepo, services }
}
