import { describe, expect, it } from 'vitest'
import { createExampleService } from '@/services/exampleService'
import type { ExampleRepository } from '@/services/ports/exampleRepository'

describe('ExampleService', () => {
  it('returns what the repository returns', async () => {
    const fakeRepo: ExampleRepository = {
      getAll: async () => [{ id: 1, label: 'a' }],
    }
    const service = createExampleService(fakeRepo)
    expect(await service.getAll()).toEqual([{ id: 1, label: 'a' }])
  })
})
