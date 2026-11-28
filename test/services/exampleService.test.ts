import { describe, expect, it } from 'vitest'
import type { ExampleRepository } from '../../src/data/exampleRepository.ts'
import { createExampleService } from '../../src/services/exampleService.ts'

describe('ExampleService', () => {
  it('returns what the repository returns', async () => {
    const fakeRepo: ExampleRepository = {
      getAll: async () => [{ id: 1, label: 'a' }],
    }
    const service = createExampleService(fakeRepo)
    expect(await service.getAll()).toEqual([{ id: 1, label: 'a' }])
  })
})
