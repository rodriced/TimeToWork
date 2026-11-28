import { db } from '../data/db.ts'
import { createDexieExampleRepository } from '../data/exampleRepository.ts'
import { createExampleService } from './exampleService.ts'

export type { Example } from '../data/exampleRepository.ts'

export const exampleService = createExampleService(
  createDexieExampleRepository(db),
)
