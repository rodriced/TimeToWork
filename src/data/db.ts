import Dexie, { type EntityTable } from 'dexie'
import type { HalfDayEntry } from '@/services/models/halfDay'
import type { Settings } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'

/** Single settings row, stored under a fixed id. */
export type SettingsRow = Settings & { id: 'app' }

export type AppDb = Dexie & {
  workPeriods: EntityTable<WorkPeriod, 'id'>
  settings: EntityTable<SettingsRow, 'id'>
  halfDays: Dexie.Table<HalfDayEntry, [string, string]>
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
  return db
}

export const db = createDb()
