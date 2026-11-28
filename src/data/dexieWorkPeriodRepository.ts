import type { WorkPeriod } from '@/services/models/workPeriod'
import type { WorkPeriodRepository } from '@/services/ports/workPeriodRepository'
import type { AppDb } from '@/data/db'

export function createDexieWorkPeriodRepository(db: AppDb): WorkPeriodRepository {
  return {
    // Only one period can run at a time, and it is always the latest one.
    async getRunning() {
      const latest = await db.workPeriods.orderBy('startedAt').last()
      return latest?.endedAt === null ? latest : undefined
    },

    getOverlapping: (from, to) =>
      db.workPeriods
        .where('startedAt')
        .below(to)
        .filter((p) => p.endedAt === null || p.endedAt > from)
        .toArray(),

    async start(startedAt) {
      const period: Omit<WorkPeriod, 'id'> = { startedAt, endedAt: null }
      const id = await db.workPeriods.add(period as WorkPeriod)
      return { id, ...period }
    },

    async stop(id, endedAt) {
      await db.workPeriods.update(id, { endedAt })
      const period = await db.workPeriods.get(id)
      if (!period) throw new Error(`Unknown work period ${id}`)
      return period
    },
  }
}
