import type { HolidayZone } from '@/services/models/holiday'

/** Day of week as returned by `Date.getDay()`: 0 = Sunday … 6 = Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type Settings = {
  weeklyGoalMs: number
  /** Worked days of the week; the number of days is its length. */
  workDays: Weekday[]
  holidayZone: HolidayZone
  /** Run the auto-start check whenever the app is opened (iOS cannot open the app from a URL). */
  autoStartOnOpen: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  weeklyGoalMs: 35 * 60 * 60 * 1000,
  workDays: [1, 2, 3, 4, 5],
  holidayZone: 'metropole',
  autoStartOnOpen: false,
}
