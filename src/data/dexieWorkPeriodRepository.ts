import type { WorkPeriod } from '@/services/models/workPeriod'
import type { WorkPeriodRepository } from '@/services/ports/workPeriodRepository'
import type { AppDb } from '@/data/db'

export function createDexieWorkPeriodRepository(db: AppDb): WorkPeriodRepository {
  async function insert(period: Omit<WorkPeriod, 'id'>): Promise<WorkPeriod> {
    const id = await db.workPeriods.add(period as WorkPeriod)
    return { id, ...period }
  }

  return {
    // Only one period can run at a time, and it is always the latest one.
    async getRunning() {
      const latest = await db.workPeriods.orderBy('startedAt').last()
      return latest?.endedAt === null ? latest : undefined
    },

    getById: (id) => db.workPeriods.get(id),

    getFirst: () => db.workPeriods.orderBy('startedAt').first(),

    getOverlapping: (from, to) =>
      db.workPeriods
        .where('startedAt')
        .below(to)
        .filter((p) => p.endedAt === null || p.endedAt > from)
        .sortBy('startedAt'),

    start: (startedAt) => insert({ startedAt, endedAt: null }),

    async stop(id, endedAt) {
      await db.workPeriods.update(id, { endedAt })
      const period = await db.workPeriods.get(id)
      if (!period) throw new Error(`Unknown work period ${id}`)
      return period
    },

    add: (period) => insert(period),

    async update(period) {
      await db.workPeriods.put(period)
      return period
    },

    remove: (id) => db.workPeriods.delete(id),
  }
}
