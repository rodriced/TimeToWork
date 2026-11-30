import type { AppData } from '@/services/models/appData'
import type { Half, HalfDayEntry } from '@/services/models/halfDay'
import type { Settings } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import type { Coordinates, Workplace } from '@/services/models/workplace'
import type { AppDataStore } from '@/services/ports/appDataStore'
import type { Clock } from '@/services/ports/clock'
import type { HalfDayRepository } from '@/services/ports/halfDayRepository'
import type { SettingsRepository } from '@/services/ports/settingsRepository'
import type { WorkPeriodRepository } from '@/services/ports/workPeriodRepository'
import type {
  Geocoder,
  LocationProvider,
  WorkplaceRepository,
} from '@/services/ports/workplacePorts'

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
  let periods: WorkPeriod[] = initial.map((p) => ({ ...p, id: nextId++ }))
  const find = (id: number) => {
    const period = periods.find((p) => p.id === id)
    if (!period) throw new Error(`Unknown period ${id}`)
    return period
  }

  return {
    all: () => periods.map((p) => ({ ...p })),
    getRunning: async () => {
      const running = periods.find((p) => p.endedAt === null)
      return running && { ...running }
    },
    getFirst: async () => {
      const first = [...periods].sort((a, b) => a.startedAt - b.startedAt)[0]
      return first && { ...first }
    },
    getById: async (id) => {
      const period = periods.find((p) => p.id === id)
      return period && { ...period }
    },
    getOverlapping: async (from, to) =>
      periods
        .filter((p) => p.startedAt < to && (p.endedAt === null || p.endedAt > from))
        .sort((a, b) => a.startedAt - b.startedAt)
        .map((p) => ({ ...p })),
    start: async (startedAt) => {
      const period = { id: nextId++, startedAt, endedAt: null }
      periods.push(period)
      return { ...period }
    },
    stop: async (id, endedAt) => {
      const period = find(id)
      period.endedAt = endedAt
      return { ...period }
    },
    add: async (input) => {
      const period = { ...input, id: nextId++ }
      periods.push(period)
      return { ...period }
    },
    update: async (input) => {
      Object.assign(find(input.id), input)
      return { ...input }
    },
    remove: async (id) => {
      periods = periods.filter((p) => p.id !== id)
    },
  }
}

export function createInMemoryHalfDayRepository(
  initial: HalfDayEntry[] = [],
): HalfDayRepository & { all(): HalfDayEntry[] } {
  let entries = initial.map((e) => ({ ...e }))
  const same = (e: HalfDayEntry, day: string, half: Half) => e.day === day && e.half === half
  return {
    all: () => entries.map((e) => ({ ...e })),
    getBetween: async (from, to) =>
      entries.filter((e) => e.day >= from && e.day < to).map((e) => ({ ...e })),
    getFirst: async () => {
      const first = [...entries].sort((a, b) => a.day.localeCompare(b.day))[0]
      return first && { ...first }
    },
    set: async (entry) => {
      entries = [...entries.filter((e) => !same(e, entry.day, entry.half)), { ...entry }]
    },
    remove: async (day, half) => {
      entries = entries.filter((e) => !same(e, day, half))
    },
  }
}

export function createInMemoryWorkplaceRepository(initial?: Workplace): WorkplaceRepository {
  let stored = initial && { ...initial }
  return {
    get: async () => stored && { ...stored },
    save: async (workplace) => {
      stored = { ...workplace }
    },
  }
}

/** Geocoder knowing a single address. */
export function createFakeGeocoder(): Geocoder {
  return {
    geocode: async (address) =>
      /ségur/i.test(address)
        ? { latitude: 48.850699, longitude: 2.308628, label: '20 Avenue de Ségur 75007 Paris' }
        : null,
  }
}

export function createFakeLocation(
  position: Coordinates,
): LocationProvider & { current: Coordinates } {
  return {
    current: position,
    async getCurrentPosition() {
      return { ...this.current }
    },
  }
}

export function createInMemoryAppDataStore(): AppDataStore & { data: AppData | undefined } {
  return {
    data: undefined,
    async replaceAll(data) {
      this.data = structuredClone(data)
    },
  }
}
