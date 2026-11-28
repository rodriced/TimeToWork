import { afterEach, describe, expect, it } from 'vitest'
import { createDb } from '@/data/db'
import { createDexieWorkPeriodRepository } from '@/data/dexieWorkPeriodRepository'
import { at } from '../helpers/fakes'

const DB_NAME = 'test-work-periods-edit'

describe('DexieWorkPeriodRepository · corrections', () => {
  afterEach(async () => {
    await createDb(DB_NAME).delete()
  })

  it('stores an added period (criterion 2)', async () => {
    const repo = createDexieWorkPeriodRepository(createDb(DB_NAME))

    const period = await repo.add({ startedAt: at(9), endedAt: at(12, 30) })

    expect(await repo.getById(period.id)).toEqual(period)
  })

  it('stores an updated period (criterion 1)', async () => {
    const repo = createDexieWorkPeriodRepository(createDb(DB_NAME))
    const period = await repo.start(at(9))

    await repo.update({ ...period, endedAt: at(17) })

    expect(await repo.getById(period.id)).toEqual({ ...period, endedAt: at(17) })
    expect(await repo.getRunning()).toBeUndefined()
  })

  it('deletes a period (criterion 3)', async () => {
    const repo = createDexieWorkPeriodRepository(createDb(DB_NAME))
    const period = await repo.add({ startedAt: at(9), endedAt: at(10) })

    await repo.remove(period.id)

    expect(await repo.getById(period.id)).toBeUndefined()
  })
})
