/** A work period. Instants are epoch milliseconds; `endedAt` is null while running. */
export type WorkPeriod = {
  id: number
  startedAt: number
  endedAt: number | null
}
