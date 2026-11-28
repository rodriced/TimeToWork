// Composition root: wires data implementations into services.
// The presentation layer imports services from here only.
import { db } from '@/data/db'
import { createDexieWorkPeriodRepository } from '@/data/dexieWorkPeriodRepository'
import { systemClock } from '@/data/systemClock'
import { createWorkTimerService } from '@/services/workTimerService'

export type { WorkPeriod } from '@/services/models/workPeriod'
export type { TodaySummary, WorkTimerService } from '@/services/workTimerService'
export { formatClock, formatDuration } from '@/services/workTime'

export const workTimerService = createWorkTimerService(
  createDexieWorkPeriodRepository(db),
  systemClock,
)
