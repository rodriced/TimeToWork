import type { Example, ExampleRepository } from '../data/exampleRepository.ts'

export type ExampleService = {
  getAll(): Promise<Example[]>
}

export function createExampleService(repo: ExampleRepository): ExampleService {
  return {
    getAll: () => repo.getAll(),
  }
}
