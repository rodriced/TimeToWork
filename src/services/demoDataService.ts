import {
  addDays,
  daysBetween,
  instantAt,
  startOfWeek,
  toDayKey,
  weekdayOf,
  type DayKey,
} from '@/services/calendar'
import type { HolidayService } from '@/services/holidayService'
import type { AppData } from '@/services/models/appData'
import type { HalfDayEntry, HalfDayType } from '@/services/models/halfDay'
import type { Holiday } from '@/services/models/holiday'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import type { AppDataStore } from '@/services/ports/appDataStore'
import type { Clock } from '@/services/ports/clock'

export type DemoDataService = {
  /** Replaces all user data with the demo dataset, relative to today. */
  load(): Promise<void>
}

/** Full weeks of history before the current week. */
export const DEMO_WEEKS = 8

const THURSDAY = 4

const DEMO_WORKPLACE = {
  latitude: 48.850699,
  longitude: 2.308628,
  radiusM: 150,
  label: '20 Avenue de Ségur 75007 Paris',
}

const pad = (value: number) => String(value).padStart(2, '0')
const hhmm = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`

/** Varied but deterministic schedule for the n-th day: about 7 h with a 1 h lunch break. */
function scheduleOf(n: number) {
  const morningStart = 8 * 60 + 30 + ((n * 7) % 5) * 10 // 08:30 → 09:10
  const morningEnd = 12 * 60 + 15 + ((n * 2) % 3) * 15 // 12:15 → 12:45
  const afternoonStart = morningEnd + 60
  const afternoonEnd = 16 * 60 + 30 + ((n * 11) % 7) * 10 // 16:30 → 17:30
  return { morningStart, morningEnd, afternoonStart, afternoonEnd }
}

/**
 * Demo dataset ending now: Monday–Friday work periods over the last weeks, a week of leave,
 * an RTT day, a sick afternoon and remote Thursdays. No work on public holidays.
 * Today has a running period if the day has started.
 */
export function buildDemoData(now: number, holidays: Holiday[]): AppData {
  const today = toDayKey(now)
  const monday = startOfWeek(today)
  const holidayDays = new Set(holidays.map((h) => h.day))
  const leaveWeek = daysBetween(addDays(monday, -21), addDays(monday, -16))
  const rttDay = addDays(monday, -10) // Friday, two weeks ago
  const sickDay = addDays(monday, -34) // Tuesday, five weeks ago

  const periods: Omit<WorkPeriod, 'id'>[] = []
  const halfDays: HalfDayEntry[] = []
  const wholeDay = (day: DayKey, type: HalfDayType) =>
    halfDays.push({ day, half: 'am', type }, { day, half: 'pm', type })

  daysBetween(addDays(monday, -7 * DEMO_WEEKS), addDays(today, 1)).forEach((day, n) => {
    if (!DEFAULT_SETTINGS.workDays.includes(weekdayOf(day)) || holidayDays.has(day)) return
    if (leaveWeek.includes(day)) return wholeDay(day, 'leave')
    if (day === rttDay) return wholeDay(day, 'rtt')
    if (weekdayOf(day) === THURSDAY) wholeDay(day, 'remote')

    const s = scheduleOf(n)
    const at = (minutes: number) => instantAt(day, hhmm(minutes))
    const slots: [number, number][] = [[at(s.morningStart), at(s.morningEnd)]]
    if (day === sickDay) halfDays.push({ day, half: 'pm', type: 'sick' })
    else slots.push([at(s.afternoonStart), at(s.afternoonEnd)])

    for (const [startedAt, endedAt] of slots) {
      if (startedAt > now) break
      periods.push({ startedAt, endedAt: endedAt <= now ? endedAt : null })
      if (endedAt > now) break
    }
  })

  return { settings: { ...DEFAULT_SETTINGS }, workplace: { ...DEMO_WORKPLACE }, periods, halfDays }
}

export function createDemoDataService(
  store: AppDataStore,
  holidays: HolidayService,
  clock: Clock,
): DemoDataService {
  return {
    async load() {
      const now = clock.now()
      const today = toDayKey(now)
      const from = addDays(startOfWeek(today), -7 * DEMO_WEEKS)
      const known = await holidays.getBetween(from, addDays(today, 1))
      await store.replaceAll(buildDemoData(now, known))
    },
  }
}
