export type Coordinates = {
  latitude: number
  longitude: number
}

export type Workplace = Coordinates & {
  radiusM: number
  /** Address or description shown to the user. */
  label: string
}
