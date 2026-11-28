import Dexie, { type EntityTable } from 'dexie'
import type { HalfDayEntry } from '@/services/models/halfDay'
import type { Holiday, HolidayZone } from '@/services/models/holiday'
import type { Settings } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import type { Workplace } from '@/services/models/workplace'

/** Single settings row, stored under a fixed id. */
export type SettingsRow = Settings & { id: 'app' }

/** Single workplace row, stored under a fixed id. */
export type WorkplaceRow = Workplace & { id: 'workplace' }

/** Holidays of one zone and year, as fetched from the official API. */
export type HolidayYearRow = {
  zone: HolidayZone
  year: number
  holidays: Holiday[]
  fetchedAt: number
}

export type AppDb = Dexie & {
  workPeriods: EntityTable<WorkPeriod, 'id'>
  settings: EntityTable<SettingsRow, 'id'>
  halfDays: Dexie.Table<HalfDayEntry, [string, string]>
  holidayYears: Dexie.Table<HolidayYearRow, [HolidayZone, number]>
  workplace: EntityTable<WorkplaceRow, 'id'>
}

// Never edit an existing version(n): add version(n + 1) with an upgrade() if needed.
export function createDb(name = 'timetowork'): AppDb {
  const db = new Dexie(name) as AppDb
  db.version(1).stores({
    examples: '++id',
  })
  db.version(2).stores({
    examples: null,
    workPeriods: '++id, startedAt',
  })
  db.version(3).stores({
    settings: 'id',
  })
  db.version(4).stores({
    halfDays: '[day+half], day',
  })
  db.version(5).stores({
    holidayYears: '[zone+year]',
  })
  db.version(6).stores({
    workplace: 'id',
  })
  return db
}

export const db = createDb()
