import { afterEach, describe, expect, it } from 'vitest'
import { createDb } from '@/data/db'
import { createDexieHalfDayRepository } from '@/data/dexieHalfDayRepository'

const DB_NAME = 'test-half-days'

describe('DexieHalfDayRepository', () => {
  afterEach(async () => {
    await createDb(DB_NAME).delete()
  })

  it('keeps a future half-day after reopening the database (criterion 2)', async () => {
    const first = createDb(DB_NAME)
    await createDexieHalfDayRepository(first).set({ day: '2026-12-18', half: 'pm', type: 'rtt' })
    first.close()

    const reopened = createDexieHalfDayRepository(createDb(DB_NAME))

    expect(await reopened.getBetween('2026-12-01', '2027-01-01')).toEqual([
      { day: '2026-12-18', half: 'pm', type: 'rtt' },
    ])
  })

  it('replaces a half-day, filters by range and removes', async () => {
    const repo = createDexieHalfDayRepository(createDb(DB_NAME))
    await repo.set({ day: '2026-11-30', half: 'am', type: 'leave' })
    await repo.set({ day: '2026-12-01', half: 'am', type: 'leave' })
    await repo.set({ day: '2026-12-01', half: 'am', type: 'sick' })

    expect(await repo.getBetween('2026-12-01', '2026-12-02')).toEqual([
      { day: '2026-12-01', half: 'am', type: 'sick' },
    ])

    await repo.remove('2026-12-01', 'am')
    expect(await repo.getBetween('2026-12-01', '2026-12-02')).toEqual([])
  })
})
