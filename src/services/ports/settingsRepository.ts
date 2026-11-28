import type { Settings } from '@/services/models/settings'

/** Port implemented by the data layer. */
export interface SettingsRepository {
  get(): Promise<Settings | undefined>
  save(settings: Settings): Promise<void>
}
