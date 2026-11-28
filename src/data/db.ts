import Dexie, { type EntityTable } from 'dexie'
import type { Example } from '@/services/models/example'

export type AppDb = Dexie & {
  examples: EntityTable<Example, 'id'>
}

// Never edit an existing version(n): add version(n + 1) with an upgrade() if needed.
export function createDb(name = 'timetowork'): AppDb {
  const db = new Dexie(name) as AppDb
  db.version(1).stores({
    examples: '++id',
  })
  return db
}

export const db = createDb()
