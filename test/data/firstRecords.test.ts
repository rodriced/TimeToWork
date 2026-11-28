import { afterEach, describe, expect, it } from 'vitest'
import { createDb } from '@/data/db'
import { createDexieHalfDayRepository } from '@/data/dexieHalfDayRepository'
import { createDexieWorkPeriodRepository } from '@/data/dexieWorkPeriodRepository'
import { at } from '../helpers/fakes'

const DB_NAME = 'test-first-records'

describe('first records (start of the overtime counter)', () => {
  afterEach(async () => {
    await createDb(DB_NAME).delete()
  })

  it('finds the earliest period', async () => {
    const repo = createDexieWorkPeriodRepository(createDb(DB_NAME))
    await repo.add({ startedAt: at(9, 0, 0, 31), endedAt: at(10, 0, 0, 31) })
    const first = await repo.add({ startedAt: at(9), endedAt: at(10) })

    expect(await repo.getFirst()).toEqual(first)
  })

  it('finds the earliest half-day', async () => {
    const repo = createDexieHalfDayRepository(createDb(DB_NAME))
    await repo.set({ day: '2026-12-18', half: 'am', type: 'rtt' })
    await repo.set({ day: '2026-11-02', half: 'pm', type: 'leave' })

    expect(await repo.getFirst()).toEqual({ day: '2026-11-02', half: 'pm', type: 'leave' })
  })
})
