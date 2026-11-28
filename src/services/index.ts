// Composition root: wires data implementations into services.
// The presentation layer imports services from here only.
import { db } from '@/data/db'
import { createDexieExampleRepository } from '@/data/dexieExampleRepository'
import { createExampleService } from '@/services/exampleService'

export type { Example } from '@/services/models/example'

export const exampleService = createExampleService(createDexieExampleRepository(db))
