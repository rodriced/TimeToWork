import type { Coordinates, Workplace } from '@/services/models/workplace'

/** Ports implemented by the data layer. */
export interface WorkplaceRepository {
  get(): Promise<Workplace | undefined>
  save(workplace: Workplace): Promise<void>
}

export interface Geocoder {
  /** Coordinates of an address, or null if not found. Throws when unreachable. */
  geocode(address: string): Promise<(Coordinates & { label: string }) | null>
}

export interface LocationProvider {
  /** Current device position. Throws if denied or unavailable. */
  getCurrentPosition(): Promise<Coordinates>
}
