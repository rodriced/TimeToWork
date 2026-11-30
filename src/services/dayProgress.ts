import { localDayBounds } from '@/services/workTime'

export type DayProgressInput = {
  /** Time owed today (day goal on a worked day, 0 otherwise). */
  dueMs: number
  /** Part of the goal credited by absences or a public holiday. */
  creditMs: number
  /** Today's completed periods. */
  completedMs: number
  /** Start of the running period, if any. */
  runningSince: number | null
  now: number
}

export type DayProgress = {
  /** Work still owed today once credits are deducted. */
  goalMs: number
  workedMs: number
  remainingMs: number
  /** Work beyond the goal. */
  overMs: number
  reached: boolean
  /** When the goal will be reached if the running period goes on. */
  estimatedEndAt: number | null
  /** Shares of the day goal, for a progress ring: credit first, then work (capped at 1 together). */
  creditRatio: number
  workedRatio: number
  /** Filling of the ring in percent (credit + work), as announced to assistive tech. */
  percent: number
}

/** Today's progress towards the day goal, live: the running period counts up to `now`. */
export function dayProgress({
  dueMs,
  creditMs,
  completedMs,
  runningSince,
  now,
}: DayProgressInput): DayProgress {
  const [dayStart] = localDayBounds(now)
  const runningMs = runningSince === null ? 0 : Math.max(0, now - Math.max(runningSince, dayStart))
  const workedMs = completedMs + runningMs
  const credit = Math.min(creditMs, dueMs)
  const goalMs = dueMs - credit
  const remainingMs = Math.max(0, goalMs - workedMs)
  const creditRatio = dueMs === 0 ? 0 : credit / dueMs
  const workedRatio = dueMs === 0 ? 0 : Math.min(workedMs / dueMs, 1 - creditRatio)
  return {
    goalMs,
    workedMs,
    remainingMs,
    overMs: Math.max(0, workedMs - goalMs),
    reached: goalMs > 0 && workedMs >= goalMs,
    estimatedEndAt: runningSince !== null && remainingMs > 0 ? now + remainingMs : null,
    creditRatio,
    workedRatio,
    percent: Math.round((creditRatio + workedRatio) * 100),
  }
}
