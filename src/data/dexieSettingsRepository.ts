import type { SettingsRepository } from '@/services/ports/settingsRepository'
import type { AppDb } from '@/data/db'

const ID = 'app'

export function createDexieSettingsRepository(db: AppDb): SettingsRepository {
  return {
    async get() {
      const row = await db.settings.get(ID)
      if (!row) return undefined
      const { id: _id, ...settings } = row
      return settings
    },
    async save(settings) {
      await db.settings.put({ ...settings, id: ID })
    },
  }
}
