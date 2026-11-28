import type { Coordinates, Workplace } from '@/services/models/workplace'
import type {
  Geocoder,
  LocationProvider,
  WorkplaceRepository,
} from '@/services/ports/workplacePorts'

const MAX_RADIUS_M = 50_000

export class WorkplaceError extends Error {}

export type WorkplaceService = {
  get(): Promise<Workplace | undefined>
  saveFromPosition(radiusM: number): Promise<Workplace>
  saveFromAddress(address: string, radiusM: number): Promise<Workplace>
  saveFromCoordinates(coordinates: Coordinates, radiusM: number): Promise<Workplace>
}

export const formatCoordinates = ({ latitude, longitude }: Coordinates) =>
  `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`

function validateRadius(radiusM: number) {
  if (!Number.isFinite(radiusM) || radiusM <= 0 || radiusM > MAX_RADIUS_M) {
    throw new WorkplaceError('Le rayon doit être compris entre 1 et 50 000 mètres.')
  }
}

function validateCoordinates({ latitude, longitude }: Coordinates) {
  const valid =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180
  if (!valid) throw new WorkplaceError('Coordonnées GPS invalides.')
}

export function createWorkplaceService(
  repo: WorkplaceRepository,
  geocoder: Geocoder,
  location: LocationProvider,
): WorkplaceService {
  async function save(workplace: Workplace) {
    validateCoordinates(workplace)
    await repo.save(workplace)
    return workplace
  }

  return {
    get: () => repo.get(),

    async saveFromPosition(radiusM) {
      validateRadius(radiusM)
      let position: Coordinates
      try {
        position = await location.getCurrentPosition()
      } catch {
        throw new WorkplaceError("Position indisponible : vérifie l'autorisation de localisation.")
      }
      return save({ ...position, radiusM, label: `Position GPS ${formatCoordinates(position)}` })
    },

    async saveFromAddress(address, radiusM) {
      validateRadius(radiusM)
      if (!address.trim()) throw new WorkplaceError('Saisis une adresse.')
      let found: Awaited<ReturnType<Geocoder['geocode']>>
      try {
        found = await geocoder.geocode(address.trim())
      } catch {
        throw new WorkplaceError("Recherche d'adresse impossible : vérifie la connexion.")
      }
      if (!found) throw new WorkplaceError('Adresse introuvable.')
      const { label, ...coordinates } = found
      return save({ ...coordinates, radiusM, label })
    },

    async saveFromCoordinates(coordinates, radiusM) {
      validateRadius(radiusM)
      validateCoordinates(coordinates)
      return save({ ...coordinates, radiusM, label: `GPS ${formatCoordinates(coordinates)}` })
    },
  }
}
