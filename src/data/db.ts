import Dexie, { type EntityTable } from 'dexie'
import type { Example } from './exampleRepository.ts'

export type AppDb = Dexie & {
  examples: EntityTable<Example, 'id'>
}

export function createDb(name = 'timetowork'): AppDb {
  const db = new Dexie(name) as AppDb
  db.version(1).stores({
    examples: '++id',
  })
  return db
}

export const db = createDb()
