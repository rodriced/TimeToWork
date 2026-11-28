import type { WorkPeriod } from '@/services/models/workPeriod'
import type { Clock } from '@/services/ports/clock'
import type { WorkPeriodRepository } from '@/services/ports/workPeriodRepository'
import { completedTotal, localDayBounds } from '@/services/workTime'

export type TodaySummary = {
  /** The running period, if any. */
  running: WorkPeriod | null
  /** Total of today's completed periods, in ms. */
  completedMs: number
}

export type WorkTimerService = {
  now(): number
  /** Starts a period now. If one is already running, returns it (no duplicate). */
  start(): Promise<WorkPeriod>
  /** Stops the running period, if any. */
  stop(): Promise<WorkPeriod | undefined>
  getToday(): Promise<TodaySummary>
}

export function createWorkTimerService(repo: WorkPeriodRepository, clock: Clock): WorkTimerService {
  return {
    now: () => clock.now(),

    async start() {
      const running = await repo.getRunning()
      return running ?? repo.start(clock.now())
    },

    async stop() {
      const running = await repo.getRunning()
      return running && repo.stop(running.id, clock.now())
    },

    async getToday() {
      const day = localDayBounds(clock.now())
      const [periods, running] = await Promise.all([repo.getOverlapping(...day), repo.getRunning()])
      return { running: running ?? null, completedMs: completedTotal(periods, day) }
    },
  }
}
