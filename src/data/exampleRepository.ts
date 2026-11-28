import type { AppDb } from './db.ts'

export type Example = {
  id: number
  label: string
}

export interface ExampleRepository {
  getAll(): Promise<Example[]>
}

export function createDexieExampleRepository(db: AppDb): ExampleRepository {
  return {
    getAll: () => db.examples.toArray(),
  }
}
