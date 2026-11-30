import type { WorkPeriod } from '@/services/models/workPeriod'
import type { AppDataStore } from '@/services/ports/appDataStore'
import type { AppDb } from '@/data/db'

export function createDexieAppDataStore(db: AppDb): AppDataStore {
  const tables = [db.workPeriods, db.halfDays, db.settings, db.workplace]
  return {
    replaceAll: (data) =>
      db.transaction('rw', tables, async () => {
        await Promise.all(tables.map((table) => table.clear()))
        // Ids are auto-incremented by Dexie.
        await db.workPeriods.bulkAdd(data.periods as WorkPeriod[])
        await db.halfDays.bulkAdd(data.halfDays)
        await db.settings.put({ ...data.settings, id: 'app' })
        await db.workplace.put({ ...data.workplace, id: 'workplace' })
      }),
  }
}
