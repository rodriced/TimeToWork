import { afterEach, describe, expect, it } from 'vitest'
import { createDb } from '@/data/db'
import { createDexieExampleRepository } from '@/data/dexieExampleRepository'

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
