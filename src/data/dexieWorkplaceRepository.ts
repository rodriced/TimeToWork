import type { WorkplaceRepository } from '@/services/ports/workplacePorts'
import type { AppDb } from '@/data/db'

const ID = 'workplace'

export function createDexieWorkplaceRepository(db: AppDb): WorkplaceRepository {
  return {
    async get() {
      const row = await db.workplace.get(ID)
      if (!row) return undefined
      const { id: _id, ...workplace } = row
      return workplace
    },
    async save(workplace) {
      await db.workplace.put({ ...workplace, id: ID })
    },
  }
}
