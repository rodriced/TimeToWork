import type { WorkPeriod } from '@/services/models/workPeriod'

export type TimeRange = readonly [from: number, to: number]

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE

/** [start of the local day, start of the next local day) containing `instant`. DST-safe. */
export function localDayBounds(instant: number): TimeRange {
  const start = new Date(instant)
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return [start.getTime(), end.getTime()]
}

/** Total of completed periods, counting only the part inside `range`. */
export function completedTotal(periods: readonly WorkPeriod[], [from, to]: TimeRange): number {
  return periods.reduce((total, { startedAt, endedAt }) => {
    if (endedAt === null) return total
    const overlap = Math.min(endedAt, to) - Math.max(startedAt, from)
    return total + Math.max(0, overlap)
  }, 0)
}

const pad = (value: number) => String(value).padStart(2, '0')

/** Day total: H:MM (truncated). */
export function formatDuration(ms: number): string {
  const totalMinutes = Math.floor(Math.max(0, ms) / MINUTE)
  return `${Math.floor(totalMinutes / 60)}:${pad(totalMinutes % 60)}`
}

/** Balance: +H:MM / −H:MM (0:00 without sign). */
export function formatSignedDuration(ms: number): string {
  const formatted = formatDuration(Math.abs(ms))
  if (formatted === '0:00') return formatted
  return `${ms > 0 ? '+' : '−'}${formatted}`
}

/** Running counter: H:MM:SS (truncated). */
export function formatClock(ms: number): string {
  const totalSeconds = Math.floor(Math.max(0, ms) / SECOND)
  const hours = Math.floor(totalSeconds / (HOUR / SECOND))
  const minutes = Math.floor(totalSeconds / 60) % 60
  return `${hours}:${pad(minutes)}:${pad(totalSeconds % 60)}`
}
