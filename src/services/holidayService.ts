import type { DayKey } from '@/services/calendar'
import type { Holiday } from '@/services/models/holiday'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import type { HolidayRepository } from '@/services/ports/holidayRepository'
import type { SettingsRepository } from '@/services/ports/settingsRepository'

export type HolidayService = {
  /** Public holidays in [from, to), for the zone chosen in the settings. */
  getBetween(from: DayKey, to: DayKey): Promise<Holiday[]>
}

export function createHolidayService(
  repo: HolidayRepository,
  settingsRepo: SettingsRepository,
): HolidayService {
  return {
    async getBetween(from, to) {
      const zone = (await settingsRepo.get())?.holidayZone ?? DEFAULT_SETTINGS.holidayZone
      const firstYear = Number(from.slice(0, 4))
      const lastYear = Number(to.slice(0, 4))
      const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i)
      const holidays = (await Promise.all(years.map((year) => repo.getYear(zone, year)))).flat()
      return holidays.filter((h) => h.day >= from && h.day < to)
    },
  }
}
