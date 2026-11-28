import type { WorkPeriod } from '@/services/models/workPeriod'

/** Port implemented by the data layer. */
export interface WorkPeriodRepository {
  /** The period without an end, if any. */
  getRunning(): Promise<WorkPeriod | undefined>
  getById(id: number): Promise<WorkPeriod | undefined>
  /** The earliest period, if any. */
  getFirst(): Promise<WorkPeriod | undefined>
  /** Periods intersecting [from, to), running ones included, ordered by start. */
  getOverlapping(from: number, to: number): Promise<WorkPeriod[]>
  start(startedAt: number): Promise<WorkPeriod>
  stop(id: number, endedAt: number): Promise<WorkPeriod>
  add(period: Omit<WorkPeriod, 'id'>): Promise<WorkPeriod>
  update(period: WorkPeriod): Promise<WorkPeriod>
  remove(id: number): Promise<void>
}
