import { afterEach, describe, expect, it } from 'vitest'
import { createDb } from '../../src/data/db.ts'
import { createDexieExampleRepository } from '../../src/data/exampleRepository.ts'

describe('DexieExampleRepository', () => {
  const db = createDb('test-example-repository')

  afterEach(async () => {
    await db.delete()
  })

  it('returns an empty list on an empty database', async () => {
    const repo = createDexieExampleRepository(db)
    expect(await repo.getAll()).toEqual([])
  })
})
