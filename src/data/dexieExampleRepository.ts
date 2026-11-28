import type { ExampleRepository } from '@/services/ports/exampleRepository'
import type { AppDb } from '@/data/db'

export function createDexieExampleRepository(db: AppDb): ExampleRepository {
  return {
    getAll: () => db.examples.toArray(),
  }
}
