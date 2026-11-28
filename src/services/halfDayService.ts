import {
  addDays,
  monthGrid,
  toDayKey,
  toMonthKey,
  type DayKey,
  type MonthKey,
} from '@/services/calendar'
import type { Half, HalfDayEntry, HalfDayType } from '@/services/models/halfDay'
import type { Clock } from '@/services/ports/clock'
import type { HalfDayRepository } from '@/services/ports/halfDayRepository'

export type MonthCalendar = {
  month: MonthKey
  /** Full weeks, Monday first. */
  weeks: DayKey[][]
  /** Half-days recorded on the visible days. */
  entries: HalfDayEntry[]
}

export type HalfDayService = {
  currentMonth(): MonthKey
  getMonth(month: MonthKey): Promise<MonthCalendar>
  /** Sets the type of a half-day, past or future; null clears it. */
  set(day: DayKey, half: Half, type: HalfDayType | null): Promise<void>
}

export function createHalfDayService(repo: HalfDayRepository, clock: Clock): HalfDayService {
  return {
    currentMonth: () => toMonthKey(toDayKey(clock.now())),

    async getMonth(month) {
      const weeks = monthGrid(month)
      const first = weeks[0]![0]!
      const last = weeks.at(-1)!.at(-1)!
      return { month, weeks, entries: await repo.getBetween(first, addDays(last, 1)) }
    },

    async set(day, half, type) {
      if (type === null) await repo.remove(day, half)
      else await repo.set({ day, half, type })
    },
  }
}
