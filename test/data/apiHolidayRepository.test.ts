import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApiHolidayRepository } from '@/data/apiHolidayRepository'
import { createDb } from '@/data/db'
import { API_2026 } from '../helpers/holidays'

const DB_NAME = 'test-holidays'

const okFetch = () =>
  vi.fn(async (url: string) => {
    const zone = url.includes('alsace-moselle') ? 'alsace-moselle' : 'metropole'
    return new Response(JSON.stringify(API_2026[zone]), { status: 200 })
  })
const offlineFetch = () =>
  vi.fn(async () => {
    throw new TypeError('Failed to fetch')
  })

describe('ApiHolidayRepository', () => {
  afterEach(async () => {
    await createDb(DB_NAME).delete()
  })

  it('fetches a year from the official API (criteria 1, 2)', async () => {
    const fetch = okFetch()
    const repo = createApiHolidayRepository(createDb(DB_NAME), fetch)

    const holidays = await repo.getYear('alsace-moselle', 2026)

    expect(fetch).toHaveBeenCalledWith(
      'https://calendrier.api.gouv.fr/jours-feries/alsace-moselle/2026.json',
    )
    expect(holidays).toContainEqual({ day: '2026-04-03', name: 'Vendredi saint' })
    expect(holidays).toContainEqual({ day: '2026-12-26', name: '2ème jour de Noël' })
  })

  it('keeps showing fetched holidays when offline (criterion 4)', async () => {
    await createApiHolidayRepository(createDb(DB_NAME), okFetch()).getYear('metropole', 2026)

    const offline = offlineFetch()
    const holidays = await createApiHolidayRepository(createDb(DB_NAME), offline).getYear(
      'metropole',
      2026,
    )

    expect(holidays).toContainEqual({ day: '2026-05-01', name: '1er mai' })
    expect(offline).not.toHaveBeenCalled()
  })

  it('returns nothing when offline and never fetched', async () => {
    const repo = createApiHolidayRepository(createDb(DB_NAME), offlineFetch())
    expect(await repo.getYear('metropole', 2026)).toEqual([])
  })
})
