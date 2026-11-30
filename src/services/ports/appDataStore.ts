import type { AppData } from '@/services/models/appData'

/** Port implemented by the data layer. */
export interface AppDataStore {
  /** Deletes all user data and stores `data` instead, atomically. */
  replaceAll(data: AppData): Promise<void>
}
