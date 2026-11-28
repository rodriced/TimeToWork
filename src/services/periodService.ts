import { workedMs } from '@/services/balance'
import { dayKeyBounds, type DayKey } from '@/services/calendar'
import type { WorkPeriod } from '@/services/models/workPeriod'
import type { Clock } from '@/services/ports/clock'
import type { WorkPeriodRepository } from '@/services/ports/workPeriodRepository'

export type PeriodInput = Omit<WorkPeriod, 'id'>

export type DayPeriods = {
  /** Periods intersecting the day, ordered by start. */
  periods: WorkPeriod[]
  /** Completed work inside the day. */
  workedMs: number
}

export class PeriodError extends Error {}

export type PeriodService = {
  getDay(day: DayKey): Promise<DayPeriods>
  add(input: PeriodInput): Promise<WorkPeriod>
  update(id: number, input: PeriodInput): Promise<WorkPeriod>
  remove(id: number): Promise<void>
}

export function createPeriodService(repo: WorkPeriodRepository, clock: Clock): PeriodService {
  async function validate(input: PeriodInput, current?: WorkPeriod) {
    const now = clock.now()
    const { startedAt, endedAt } = input

    if (endedAt === null && current?.endedAt !== null) {
      throw new PeriodError("L'heure de fin est obligatoire.")
    }
    if (endedAt !== null && endedAt <= startedAt) {
      throw new PeriodError('La fin doit être après le début.')
    }
    if (startedAt > now || (endedAt ?? now) > now) {
      throw new PeriodError('Une période ne peut pas être dans le futur.')
    }

    const end = endedAt ?? now
    const others = await repo.getOverlapping(startedAt, end)
    if (others.some((other) => other.id !== current?.id)) {
      throw new PeriodError('Cette période chevauche une autre période.')
    }
  }

  return {
    async getDay(day) {
      const periods = await repo.getOverlapping(...dayKeyBounds(day))
      return { periods, workedMs: workedMs(day, periods) }
    },

    async add(input) {
      await validate(input)
      return repo.add(input)
    },

    async update(id, input) {
      const current = await repo.getById(id)
      if (!current) throw new PeriodError('Cette période n’existe plus.')
      await validate(input, current)
      return repo.update({ ...input, id })
    },

    remove: (id) => repo.remove(id),
  }
}
