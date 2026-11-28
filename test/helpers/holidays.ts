import type { Holiday, HolidayZone } from '@/services/models/holiday'
import type { HolidayRepository } from '@/services/ports/holidayRepository'

/** Responses of calendrier.api.gouv.fr for 2026 (fetched on 2026-11-28). */
export const API_2026: Record<HolidayZone, Record<string, string>> = {
  metropole: {
    '2026-01-01': '1er janvier',
    '2026-04-06': 'Lundi de Pâques',
    '2026-05-01': '1er mai',
    '2026-05-08': '8 mai',
    '2026-05-14': 'Ascension',
    '2026-05-25': 'Lundi de Pentecôte',
    '2026-07-14': '14 juillet',
    '2026-08-15': 'Assomption',
    '2026-11-01': 'Toussaint',
    '2026-11-11': '11 novembre',
    '2026-12-25': 'Jour de Noël',
  },
  'alsace-moselle': {
    '2026-01-01': '1er janvier',
    '2026-04-03': 'Vendredi saint',
    '2026-04-06': 'Lundi de Pâques',
    '2026-05-01': '1er mai',
    '2026-05-08': '8 mai',
    '2026-05-14': 'Ascension',
    '2026-05-25': 'Lundi de Pentecôte',
    '2026-07-14': '14 juillet',
    '2026-08-15': 'Assomption',
    '2026-11-01': 'Toussaint',
    '2026-11-11': '11 novembre',
    '2026-12-25': 'Jour de Noël',
    '2026-12-26': '2ème jour de Noël',
  },
}

export function createFakeHolidayRepository(): HolidayRepository & { calls: string[] } {
  const calls: string[] = []
  return {
    calls,
    getYear: async (zone, year): Promise<Holiday[]> => {
      calls.push(`${zone}/${year}`)
      if (year !== 2026) return []
      return Object.entries(API_2026[zone]).map(([day, name]) => ({ day, name }))
    },
  }
}
