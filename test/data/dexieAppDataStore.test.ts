import { afterEach, describe, expect, it } from 'vitest'
import { createDb } from '@/data/db'
import { createDexieAppDataStore } from '@/data/dexieAppDataStore'
import { createDexieHalfDayRepository } from '@/data/dexieHalfDayRepository'
import { createDexieSettingsRepository } from '@/data/dexieSettingsRepository'
import { createDexieWorkPeriodRepository } from '@/data/dexieWorkPeriodRepository'
import { createDexieWorkplaceRepository } from '@/data/dexieWorkplaceRepository'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import { at } from '../helpers/fakes'

const DB_NAME = 'test-app-data-store'

describe('dexie app data store', () => {
  afterEach(async () => {
    await createDb(DB_NAME).delete()
  })

  it('replaces all user data and keeps the holidays cache', async () => {
    const db = createDb(DB_NAME)
    const periods = createDexieWorkPeriodRepository(db)
    const halfDays = createDexieHalfDayRepository(db)
    await periods.add({ startedAt: at(8), endedAt: at(9) })
    await halfDays.set({ day: '2026-11-27', half: 'am', type: 'sick' })
    await createDexieSettingsRepository(db).save({ ...DEFAULT_SETTINGS, workDays: [1] })
    await db.holidayYears.put({ zone: 'metropole', year: 2026, holidays: [], fetchedAt: 0 })

    await createDexieAppDataStore(db).replaceAll({
      settings: DEFAULT_SETTINGS,
      workplace: { latitude: 48.85, longitude: 2.3, radiusM: 150, label: 'Bureau' },
      periods: [{ startedAt: at(10), endedAt: null }],
      halfDays: [{ day: '2026-11-30', half: 'pm', type: 'remote' }],
    })

    expect(await periods.getOverlapping(at(0), at(0, 0, 0, 31))).toMatchObject([
      { startedAt: at(10), endedAt: null },
    ])
    expect(await halfDays.getBetween('2026-11-01', '2026-12-01')).toEqual([
      { day: '2026-11-30', half: 'pm', type: 'remote' },
    ])
    expect(await createDexieSettingsRepository(db).get()).toEqual(DEFAULT_SETTINGS)
    expect((await createDexieWorkplaceRepository(db).get())?.label).toBe('Bureau')
    expect(await db.holidayYears.count()).toBe(1)
    db.close()
  })
})
