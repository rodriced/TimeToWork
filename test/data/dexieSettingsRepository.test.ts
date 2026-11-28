import { afterEach, describe, expect, it } from 'vitest'
import { createDb } from '@/data/db'
import { createDexieSettingsRepository } from '@/data/dexieSettingsRepository'
import { HOUR } from '../helpers/fakes'

const DB_NAME = 'test-settings'

describe('DexieSettingsRepository', () => {
  afterEach(async () => {
    await createDb(DB_NAME).delete()
  })

  it('returns nothing before the first save', async () => {
    const repo = createDexieSettingsRepository(createDb(DB_NAME))
    expect(await repo.get()).toBeUndefined()
  })

  it('keeps the settings after reopening the database (criterion 4)', async () => {
    const first = createDb(DB_NAME)
    const settings = {
      weeklyGoalMs: 39 * HOUR,
      workDays: [1, 2, 3, 4] as const,
      holidayZone: 'alsace-moselle' as const,
      autoStartOnOpen: false,
    }
    await createDexieSettingsRepository(first).save({ ...settings, workDays: [1, 2, 3, 4] })
    first.close()

    const reopened = createDexieSettingsRepository(createDb(DB_NAME))

    expect(await reopened.get()).toEqual(settings)
  })
})
