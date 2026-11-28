import type { Example } from '@/services/models/example'
import type { ExampleRepository } from '@/services/ports/exampleRepository'

export type ExampleService = {
  getAll(): Promise<Example[]>
}

export function createExampleService(repo: ExampleRepository): ExampleService {
  return {
    getAll: () => repo.getAll(),
  }
}
