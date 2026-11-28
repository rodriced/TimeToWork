import { describe, expect, it } from 'vitest'
import { createHolidayService } from '@/services/holidayService'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import type { HolidayZone } from '@/services/models/holiday'
import { createInMemorySettingsRepository } from '../helpers/fakes'
import { createFakeHolidayRepository } from '../helpers/holidays'

function setup(holidayZone: HolidayZone) {
  const holidays = createFakeHolidayRepository()
  const settings = createInMemorySettingsRepository({ ...DEFAULT_SETTINGS, holidayZone })
  return { holidays, service: createHolidayService(holidays, settings) }
}

describe('HolidayService', () => {
  it('gives 1 May, 8 May and Ascension in May for metropolitan France (criterion 1)', async () => {
    const { service } = setup('metropole')

    const may = await service.getBetween('2026-05-01', '2026-06-01')

    expect(may.map((h) => h.day)).toEqual(
      expect.arrayContaining(['2026-05-01', '2026-05-08', '2026-05-14']),
    )
    expect(may.find((h) => h.day === '2026-05-14')?.name).toBe('Ascension')
  })

  it('adds Good Friday and 26 December in Alsace-Moselle (criterion 2)', async () => {
    const alsace = setup('alsace-moselle').service
    const metropole = setup('metropole').service

    const days = async (s: typeof alsace) =>
      (await s.getBetween('2026-01-01', '2027-01-01')).map((h) => h.day)

    expect(await days(alsace)).toEqual(expect.arrayContaining(['2026-04-03', '2026-12-26']))
    expect(await days(metropole)).not.toContain('2026-04-03')
    expect(await days(metropole)).not.toContain('2026-12-26')
  })

  it('asks every year covered by the range, for the zone in the settings', async () => {
    const { service, holidays } = setup('alsace-moselle')
    await service.getBetween('2026-12-28', '2027-01-04')
    expect(holidays.calls).toEqual(['alsace-moselle/2026', 'alsace-moselle/2027'])
  })
})
