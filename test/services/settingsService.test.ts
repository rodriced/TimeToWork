import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, type Settings } from '@/services/models/settings'
import { createSettingsService, SettingsError } from '@/services/settingsService'
import { createInMemorySettingsRepository, HOUR } from '../helpers/fakes'

describe('SettingsService', () => {
  it('returns 35 h on Monday → Friday by default', async () => {
    const service = createSettingsService(createInMemorySettingsRepository())
    expect(await service.get()).toEqual(DEFAULT_SETTINGS)
  })

  it('saves and returns the settings (criterion 4)', async () => {
    const service = createSettingsService(createInMemorySettingsRepository())
    const settings = {
      weeklyGoalMs: 39 * HOUR,
      workDays: [1, 2, 3, 4] as const,
      holidayZone: 'alsace-moselle' as const,
      autoStartOnOpen: true,
    }

    await service.save({ ...settings, workDays: [4, 1, 3, 2] })

    expect(await service.get()).toEqual({ ...settings, workDays: [1, 2, 3, 4] })
  })

  it('rejects a goal that is zero or above a full week', async () => {
    const service = createSettingsService(createInMemorySettingsRepository())
    await expect(service.save({ ...DEFAULT_SETTINGS, weeklyGoalMs: 0 })).rejects.toThrow(
      SettingsError,
    )
    await expect(service.save({ ...DEFAULT_SETTINGS, weeklyGoalMs: 169 * HOUR })).rejects.toThrow(
      SettingsError,
    )
  })

  it('rejects settings without any worked day', async () => {
    const service = createSettingsService(createInMemorySettingsRepository())
    await expect(service.save({ ...DEFAULT_SETTINGS, workDays: [] })).rejects.toThrow(SettingsError)
  })

  it('fills the holiday zone of settings saved before lot 5', async () => {
    const legacy = { weeklyGoalMs: 39 * HOUR, workDays: [1, 2, 3, 4, 5] } as unknown as Settings
    const service = createSettingsService(createInMemorySettingsRepository(legacy))
    expect((await service.get()).holidayZone).toBe('metropole')
  })

  it('keeps the open check off for settings saved before it existed', async () => {
    const legacy = { weeklyGoalMs: 39 * HOUR, workDays: [1, 2, 3, 4, 5] } as unknown as Settings
    const service = createSettingsService(createInMemorySettingsRepository(legacy))
    expect((await service.get()).autoStartOnOpen).toBe(false)
  })
})
