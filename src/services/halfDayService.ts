import {
  addDays,
  monthGrid,
  toDayKey,
  toMonthKey,
  type DayKey,
  type MonthKey,
} from '@/services/calendar'
import type { HolidayService } from '@/services/holidayService'
import type { Half, HalfDayEntry, HalfDayType } from '@/services/models/halfDay'
import type { Holiday } from '@/services/models/holiday'
import type { Clock } from '@/services/ports/clock'
import type { HalfDayRepository } from '@/services/ports/halfDayRepository'

export type MonthCalendar = {
  month: MonthKey
  /** Full weeks, Monday first. */
  weeks: DayKey[][]
  /** Half-days recorded on the visible days. */
  entries: HalfDayEntry[]
  /** Public holidays on the visible days. */
  holidays: Holiday[]
}

export type HalfDayService = {
  currentMonth(): MonthKey
  getMonth(month: MonthKey): Promise<MonthCalendar>
  /** Sets the type of a half-day, past or future; null clears it. */
  set(day: DayKey, half: Half, type: HalfDayType | null): Promise<void>
}

export function createHalfDayService(
  repo: HalfDayRepository,
  holidays: HolidayService,
  clock: Clock,
): HalfDayService {
  return {
    currentMonth: () => toMonthKey(toDayKey(clock.now())),

    async getMonth(month) {
      const weeks = monthGrid(month)
      const first = weeks[0]![0]!
      const last = weeks.at(-1)!.at(-1)!
      const end = addDays(last, 1)
      const [entries, monthHolidays] = await Promise.all([
        repo.getBetween(first, end),
        holidays.getBetween(first, end),
      ])
      return { month, weeks, entries, holidays: monthHolidays }
    },

    async set(day, half, type) {
      if (type === null) await repo.remove(day, half)
      else await repo.set({ day, half, type })
    },
  }
}
