import type { Half, HalfDayType } from '@/services'

/** Labels and design-system colour classes for half-day types (literal classes for Tailwind). */
export const DAY_TYPES: { type: HalfDayType; label: string; className: string }[] = [
  { type: 'onsite', label: 'Sur place', className: 'bg-day-onsite' },
  { type: 'remote', label: 'Télétravail', className: 'bg-day-remote' },
  { type: 'leave', label: 'Congés', className: 'bg-day-leave' },
  { type: 'rtt', label: 'RTT', className: 'bg-day-rtt' },
  { type: 'sick', label: 'Maladie', className: 'bg-day-sick' },
  { type: 'other', label: 'Autre', className: 'bg-day-other' },
]

export const dayType = (type: HalfDayType) => DAY_TYPES.find((t) => t.type === type)!

export const HALVES: { half: Half; label: string }[] = [
  { half: 'am', label: 'Matin' },
  { half: 'pm', label: 'Après-midi' },
]
