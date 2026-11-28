import type { Geocoder } from '@/services/ports/workplacePorts'

/** Official French geocoding service (Géoplateforme, successor of api-adresse.data.gouv.fr). */
const API = 'https://data.geopf.fr/geocodage/search'

type Fetch = (url: string) => Promise<Response>

type SearchResponse = {
  features: { geometry: { coordinates: [number, number] }; properties: { label: string } }[]
}

export function createGeoplateformeGeocoder(fetchFn: Fetch = (url) => fetch(url)): Geocoder {
  return {
    async geocode(address) {
      const query = new URLSearchParams({ q: address, limit: '1' })
      const response = await fetchFn(`${API}?${query}`)
      if (!response.ok) throw new Error(`Geocoding failed: ${response.status}`)
      const [feature] = ((await response.json()) as SearchResponse).features
      if (!feature) return null
      const [longitude, latitude] = feature.geometry.coordinates
      return { latitude, longitude, label: feature.properties.label }
    },
  }
}
