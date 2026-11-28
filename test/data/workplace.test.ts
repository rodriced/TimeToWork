import { afterEach, describe, expect, it, vi } from 'vitest'
import { createDb } from '@/data/db'
import { createDexieWorkplaceRepository } from '@/data/dexieWorkplaceRepository'
import { createGeoplateformeGeocoder } from '@/data/geoplateformeGeocoder'

const DB_NAME = 'test-workplace'

/** Trimmed response of data.geopf.fr/geocodage/search (2026-11-28). */
const SEGUR = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [2.308628, 48.850699] },
      properties: { label: '20 Avenue de Ségur 75007 Paris', score: 0.97 },
    },
  ],
}

describe('workplace data', () => {
  afterEach(async () => {
    await createDb(DB_NAME).delete()
  })

  it('keeps the workplace after reopening the database (criterion 4)', async () => {
    const workplace = { latitude: 48.85, longitude: 2.3, radiusM: 100, label: 'Bureau' }
    const first = createDb(DB_NAME)
    await createDexieWorkplaceRepository(first).save(workplace)
    first.close()

    expect(await createDexieWorkplaceRepository(createDb(DB_NAME)).get()).toEqual(workplace)
  })

  it('geocodes an address with the official API (criterion 2)', async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify(SEGUR)))
    const geocoder = createGeoplateformeGeocoder(fetch)

    const result = await geocoder.geocode('20 av de Ségur, Paris')

    expect(fetch).toHaveBeenCalledWith(
      'https://data.geopf.fr/geocodage/search?q=20+av+de+S%C3%A9gur%2C+Paris&limit=1',
    )
    expect(result).toEqual({
      latitude: 48.850699,
      longitude: 2.308628,
      label: '20 Avenue de Ségur 75007 Paris',
    })
  })

  it('returns null when the address is not found', async () => {
    const fetch = vi.fn(async () => new Response(JSON.stringify({ features: [] })))
    expect(await createGeoplateformeGeocoder(fetch).geocode('nulle part')).toBeNull()
  })
})
