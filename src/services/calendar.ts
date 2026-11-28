import type { Weekday } from '@/services/models/settings'
import type { TimeRange } from '@/services/workTime'

/** A local calendar day: `YYYY-MM-DD`. */
export type DayKey = string

const pad = (value: number) => String(value).padStart(2, '0')

function toDate(key: DayKey): Date {
  const [year, month, day] = key.split('-').map(Number) as [number, number, number]
  return new Date(year, month - 1, day)
}

function fromDate(date: Date): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function toDayKey(instant: number): DayKey {
  return fromDate(new Date(instant))
}

/** [local midnight, next local midnight) of the day. DST-safe. */
export function dayKeyBounds(key: DayKey): TimeRange {
  const start = toDate(key)
  const end = toDate(key)
  end.setDate(end.getDate() + 1)
  return [start.getTime(), end.getTime()]
}

/** Instant of a local `HH:MM` time on the day. */
export function instantAt(key: DayKey, time: string): number {
  const [hours, minutes] = time.split(':').map(Number) as [number, number]
  const date = toDate(key)
  date.setHours(hours, minutes, 0, 0)
  return date.getTime()
}

/** Local `HH:MM` of an instant. */
export function timeOf(instant: number): string {
  const date = new Date(instant)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function addDays(key: DayKey, days: number): DayKey {
  const date = toDate(key)
  date.setDate(date.getDate() + days)
  return fromDate(date)
}

export function weekdayOf(key: DayKey): Weekday {
  return toDate(key).getDay() as Weekday
}

/** Monday of the week containing the day. */
export function startOfWeek(key: DayKey): DayKey {
  return addDays(key, -((weekdayOf(key) + 6) % 7))
}

/** Days in [from, to), in order. */
export function daysBetween(from: DayKey, to: DayKey): DayKey[] {
  const days: DayKey[] = []
  for (let day = from; day < to; day = addDays(day, 1)) days.push(day)
  return days
}
