// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { browserLocation } from '@/data/browserLocation'

function stubGeolocation(impl: Geolocation['getCurrentPosition']) {
  vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition: impl } })
}

describe('browserLocation', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('returns the device position used to check the workplace radius (criteria 1, 3)', async () => {
    stubGeolocation((success) =>
      success({ coords: { latitude: 48.85, longitude: 2.3 } } as GeolocationPosition),
    )
    expect(await browserLocation.getCurrentPosition()).toEqual({ latitude: 48.85, longitude: 2.3 })
  })

  it('rejects when the permission is denied', async () => {
    stubGeolocation((_success, error) => error?.({ code: 1 } as GeolocationPositionError))
    await expect(browserLocation.getCurrentPosition()).rejects.toBeTruthy()
  })
})
