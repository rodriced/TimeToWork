import type { HalfDayRepository } from '@/services/ports/halfDayRepository'
import type { AppDb } from '@/data/db'

export function createDexieHalfDayRepository(db: AppDb): HalfDayRepository {
  return {
    getBetween: (from, to) => db.halfDays.where('day').between(from, to, true, false).toArray(),
    getFirst: () => db.halfDays.orderBy('day').first(),
    async set(entry) {
      await db.halfDays.put(entry)
    },
    async remove(day, half) {
      await db.halfDays.delete([day, half])
    },
  }
}
