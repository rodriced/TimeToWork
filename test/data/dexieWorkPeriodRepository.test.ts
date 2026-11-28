import { afterEach, describe, expect, it } from 'vitest'
import { createDb } from '@/data/db'
import { createDexieWorkPeriodRepository } from '@/data/dexieWorkPeriodRepository'
import { at } from '../helpers/fakes'

const DB_NAME = 'test-work-periods'

describe('DexieWorkPeriodRepository', () => {
  afterEach(async () => {
    await createDb(DB_NAME).delete()
  })

  it('stores a started period without an end (criterion 1)', async () => {
    const repo = createDexieWorkPeriodRepository(createDb(DB_NAME))

    const period = await repo.start(at(9))

    expect(period).toEqual({ id: expect.any(Number), startedAt: at(9), endedAt: null })
    expect(await repo.getRunning()).toEqual(period)
  })

  it('stores the end of a stopped period (criterion 2)', async () => {
    const repo = createDexieWorkPeriodRepository(createDb(DB_NAME))
    const period = await repo.start(at(9))

    const stopped = await repo.stop(period.id, at(11))

    expect(stopped).toEqual({ ...period, endedAt: at(11) })
    expect(await repo.getRunning()).toBeUndefined()
  })

  it('finds the running period again after reopening the database (criterion 3)', async () => {
    const first = createDb(DB_NAME)
    const period = await createDexieWorkPeriodRepository(first).start(at(9))
    first.close()

    const reopened = createDexieWorkPeriodRepository(createDb(DB_NAME))

    expect(await reopened.getRunning()).toEqual(period)
  })

  it('returns the periods overlapping a range, running ones included', async () => {
    const repo = createDexieWorkPeriodRepository(createDb(DB_NAME))
    const yesterday = await repo.start(at(9, 0, 0, 29))
    await repo.stop(yesterday.id, at(17, 0, 0, 29))
    const night = await repo.start(at(23, 0, 0, 29))
    await repo.stop(night.id, at(1))
    const running = await repo.start(at(9))

    const today = await repo.getOverlapping(at(0), at(0, 0, 0, 31))

    expect(today.map((p) => p.id)).toEqual([night.id, running.id])
  })
})
