import type { Holiday, HolidayZone } from '@/services/models/holiday'

/** Port implemented by the data layer (official API + local cache). */
export interface HolidayRepository {
  /** Holidays of a year; cached ones when offline, empty if never fetched. */
  getYear(zone: HolidayZone, year: number): Promise<Holiday[]>
}
