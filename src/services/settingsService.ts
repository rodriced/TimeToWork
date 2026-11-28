import { DEFAULT_SETTINGS, type Settings } from '@/services/models/settings'
import type { SettingsRepository } from '@/services/ports/settingsRepository'

const MAX_WEEKLY_GOAL_MS = 7 * 24 * 60 * 60 * 1000

export class SettingsError extends Error {}

export type SettingsService = {
  get(): Promise<Settings>
  save(settings: Settings): Promise<Settings>
}

export function validateSettings(settings: Settings): Settings {
  const { weeklyGoalMs, workDays, holidayZone, autoStartOnOpen } = settings
  if (!Number.isFinite(weeklyGoalMs) || weeklyGoalMs <= 0 || weeklyGoalMs > MAX_WEEKLY_GOAL_MS) {
    throw new SettingsError("L'objectif hebdomadaire doit être compris entre 0 et 168 h.")
  }
  if (workDays.length === 0) {
    throw new SettingsError('Choisis au moins un jour travaillé.')
  }
  if (holidayZone !== 'metropole' && holidayZone !== 'alsace-moselle') {
    throw new SettingsError('Zone des jours fériés inconnue.')
  }
  return {
    weeklyGoalMs,
    workDays: [...new Set(workDays)].sort((a, b) => a - b),
    holidayZone,
    autoStartOnOpen: autoStartOnOpen === true,
  }
}

export function createSettingsService(repo: SettingsRepository): SettingsService {
  return {
    async get() {
      // Settings saved by older versions may miss newer fields.
      return { ...DEFAULT_SETTINGS, ...(await repo.get()) }
    },
    async save(settings) {
      const valid = validateSettings(settings)
      await repo.save(valid)
      return valid
    },
  }
}
