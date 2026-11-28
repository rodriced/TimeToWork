import type { LocationProvider } from '@/services/ports/workplacePorts'

/** Device position through the browser Geolocation API. */
export const browserLocation: LocationProvider = {
  getCurrentPosition: () =>
    new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) return reject(new Error('Geolocation unavailable'))
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
        reject,
        { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
      )
    }),
}
