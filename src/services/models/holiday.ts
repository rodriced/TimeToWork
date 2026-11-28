import type { DayKey } from '@/services/calendar'

/** Zones of the official French public holidays API. */
export type HolidayZone = 'metropole' | 'alsace-moselle'

export type Holiday = {
  day: DayKey
  name: string
}
