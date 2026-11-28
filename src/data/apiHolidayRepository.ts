import type { Holiday } from '@/services/models/holiday'
import type { HolidayRepository } from '@/services/ports/holidayRepository'
import type { AppDb } from '@/data/db'

const API = 'https://calendrier.api.gouv.fr/jours-feries'

type Fetch = (url: string) => Promise<Response>

/**
 * Official French public holidays (calendrier.api.gouv.fr), cached in IndexedDB.
 * A year is fetched once; cached years are served offline.
 */
export function createApiHolidayRepository(
  db: AppDb,
  fetchFn: Fetch = (url) => fetch(url),
): HolidayRepository {
  return {
    async getYear(zone, year) {
      const cached = await db.holidayYears.get([zone, year])
      if (cached) return cached.holidays

      try {
        const response = await fetchFn(`${API}/${zone}/${year}.json`)
        if (!response.ok) return []
        const body = (await response.json()) as Record<string, string>
        const holidays: Holiday[] = Object.entries(body).map(([day, name]) => ({ day, name }))
        await db.holidayYears.put({ zone, year, holidays, fetchedAt: Date.now() })
        return holidays
      } catch {
        return [] // offline and never fetched
      }
    },
  }
}
