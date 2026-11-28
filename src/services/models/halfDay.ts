import type { DayKey } from '@/services/calendar'

export type Half = 'am' | 'pm'

export type HalfDayType = 'onsite' | 'remote' | 'leave' | 'rtt' | 'sick' | 'other'

/** Absences credit the half-day goal; on-site and remote work do not. */
export const ABSENCE_TYPES: readonly HalfDayType[] = ['leave', 'rtt', 'sick', 'other']

export type HalfDayEntry = {
  day: DayKey
  half: Half
  type: HalfDayType
}
