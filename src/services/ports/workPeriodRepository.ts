import type { WorkPeriod } from '@/services/models/workPeriod'

/** Port implemented by the data layer. */
export interface WorkPeriodRepository {
  /** The period without an end, if any. */
  getRunning(): Promise<WorkPeriod | undefined>
  /** Periods intersecting [from, to), running ones included. */
  getOverlapping(from: number, to: number): Promise<WorkPeriod[]>
  start(startedAt: number): Promise<WorkPeriod>
  stop(id: number, endedAt: number): Promise<WorkPeriod>
}
