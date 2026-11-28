import type { Settings } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import type { Clock } from '@/services/ports/clock'
import type { SettingsRepository } from '@/services/ports/settingsRepository'
import type { WorkPeriodRepository } from '@/services/ports/workPeriodRepository'

/** 30 Nov 2026 (a Monday), local time. `day` overflows into December: 31 = 1 Dec, 35 = 5 Dec. */
export function at(hours: number, minutes = 0, seconds = 0, day = 30): number {
  return new Date(2026, 10, day, hours, minutes, seconds).getTime()
}

export const HOUR = 60 * 60 * 1000
export const MINUTE = 60 * 1000

export type FakeClock = Clock & { current: number; advance(ms: number): void }

export function createFakeClock(start: number): FakeClock {
  return {
    current: start,
    now() {
      return this.current
    },
    advance(ms: number) {
      this.current += ms
    },
  }
}

export function createInMemorySettingsRepository(initial?: Settings): SettingsRepository {
  let stored = initial && structuredClone(initial)
  return {
    get: async () => stored && structuredClone(stored),
    save: async (settings) => {
      stored = structuredClone(settings)
    },
  }
}

export function createInMemoryWorkPeriodRepository(
  initial: Omit<WorkPeriod, 'id'>[] = [],
): WorkPeriodRepository & { all(): WorkPeriod[] } {
  let nextId = 1
  const periods: WorkPeriod[] = initial.map((p) => ({ ...p, id: nextId++ }))

  return {
    all: () => periods.map((p) => ({ ...p })),
    getRunning: async () => {
      const running = periods.find((p) => p.endedAt === null)
      return running && { ...running }
    },
    getOverlapping: async (from, to) =>
      periods
        .filter((p) => p.startedAt < to && (p.endedAt === null || p.endedAt > from))
        .map((p) => ({ ...p })),
    start: async (startedAt) => {
      const period = { id: nextId++, startedAt, endedAt: null }
      periods.push(period)
      return { ...period }
    },
    stop: async (id, endedAt) => {
      const period = periods.find((p) => p.id === id)
      if (!period) throw new Error(`Unknown period ${id}`)
      period.endedAt = endedAt
      return { ...period }
    },
  }
}
