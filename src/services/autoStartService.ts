import { addDays, dayKeyBounds, toDayKey, weekdayOf } from '@/services/calendar'
import { distanceM } from '@/services/geo'
import type { HolidayService } from '@/services/holidayService'
import type { Half, HalfDayType } from '@/services/models/halfDay'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import type { Clock } from '@/services/ports/clock'
import type { HalfDayRepository } from '@/services/ports/halfDayRepository'
import type { SettingsRepository } from '@/services/ports/settingsRepository'
import type { LocationProvider, WorkplaceRepository } from '@/services/ports/workplacePorts'
import type { WorkPeriodRepository } from '@/services/ports/workPeriodRepository'

/** The afternoon starts at 13:00. */
const AFTERNOON_HOUR = 13

export type AutoStartResult =
  | { kind: 'started'; period: WorkPeriod }
  | { kind: 'already-running'; period: WorkPeriod }
  | { kind: 'no-workplace' }
  | { kind: 'holiday'; name: string }
  | { kind: 'not-on-site'; type: HalfDayType }
  | { kind: 'position-unavailable' }
  | { kind: 'out-of-range'; distanceM: number; radiusM: number }

export type OnOpenResult =
  | AutoStartResult
  | { kind: 'disabled' }
  | { kind: 'not-a-work-day' }
  | { kind: 'already-worked-today' }

export type AutoStartService = {
  /** Starts a period if I am at work and on site today (idempotent). */
  autoStart(): Promise<AutoStartResult>
  /**
   * Same check when the app is opened, if enabled in the settings: only on worked days,
   * and only until a first period is recorded for the day (no restart after a break).
   */
  autoStartOnOpen(): Promise<OnOpenResult>
}

type Dependencies = {
  periods: WorkPeriodRepository
  settings: SettingsRepository
  workplace: WorkplaceRepository
  halfDays: HalfDayRepository
  holidays: HolidayService
  location: LocationProvider
  clock: Clock
}

export function currentHalf(instant: number): Half {
  return new Date(instant).getHours() < AFTERNOON_HOUR ? 'am' : 'pm'
}

export function createAutoStartService(deps: Dependencies): AutoStartService {
  async function autoStart(): Promise<AutoStartResult> {
    const running = await deps.periods.getRunning()
    if (running) return { kind: 'already-running', period: running }

    const workplace = await deps.workplace.get()
    if (!workplace) return { kind: 'no-workplace' }

    const now = deps.clock.now()
    const today = toDayKey(now)
    const [holidays, halfDays] = await Promise.all([
      deps.holidays.getBetween(today, addDays(today, 1)),
      deps.halfDays.getBetween(today, addDays(today, 1)),
    ])
    const holiday = holidays[0]
    if (holiday) return { kind: 'holiday', name: holiday.name }

    const half = halfDays.find((entry) => entry.half === currentHalf(now))
    if (half && half.type !== 'onsite') return { kind: 'not-on-site', type: half.type }

    let position
    try {
      position = await deps.location.getCurrentPosition()
    } catch {
      return { kind: 'position-unavailable' }
    }
    const distance = distanceM(position, workplace)
    if (distance > workplace.radiusM) {
      return { kind: 'out-of-range', distanceM: distance, radiusM: workplace.radiusM }
    }

    // Re-check right before starting: the position lookup can take a few seconds.
    const runningNow = await deps.periods.getRunning()
    if (runningNow) return { kind: 'already-running', period: runningNow }
    return { kind: 'started', period: await deps.periods.start(deps.clock.now()) }
  }

  return {
    autoStart,
    async autoStartOnOpen() {
      const settings = { ...DEFAULT_SETTINGS, ...(await deps.settings.get()) }
      if (!settings.autoStartOnOpen) return { kind: 'disabled' }

      const today = toDayKey(deps.clock.now())
      if (!settings.workDays.includes(weekdayOf(today))) return { kind: 'not-a-work-day' }

      const [from, to] = dayKeyBounds(today)
      const todays = await deps.periods.getOverlapping(from, to)
      if (todays.length > 0) return { kind: 'already-worked-today' }

      return autoStart()
    },
  }
}
