import type { Half, HalfDayType } from '@/services'

type DayTypeStyle = { label: string; className: string; strokeClassName: string }

/** Labels and design-system colour classes for half-day types (literal classes for Tailwind). */
export const DAY_TYPES: (DayTypeStyle & { type: HalfDayType })[] = [
  {
    type: 'onsite',
    label: 'Sur place',
    className: 'bg-day-onsite',
    strokeClassName: 'stroke-day-onsite',
  },
  {
    type: 'remote',
    label: 'Télétravail',
    className: 'bg-day-remote',
    strokeClassName: 'stroke-day-remote',
  },
  {
    type: 'leave',
    label: 'Congés',
    className: 'bg-day-leave',
    strokeClassName: 'stroke-day-leave',
  },
  { type: 'rtt', label: 'RTT', className: 'bg-day-rtt', strokeClassName: 'stroke-day-rtt' },
  { type: 'sick', label: 'Maladie', className: 'bg-day-sick', strokeClassName: 'stroke-day-sick' },
  { type: 'other', label: 'Autre', className: 'bg-day-other', strokeClassName: 'stroke-day-other' },
]

export const HOLIDAY_STYLE: DayTypeStyle = {
  label: 'Férié',
  className: 'bg-day-holiday',
  strokeClassName: 'stroke-day-holiday',
}

export const dayType = (type: HalfDayType) => DAY_TYPES.find((t) => t.type === type)!

/** Style of a half-day type or of a public holiday. */
export const creditStyle = (credit: HalfDayType | 'holiday'): DayTypeStyle =>
  credit === 'holiday' ? HOLIDAY_STYLE : dayType(credit)

export const HALVES: { half: Half; label: string }[] = [
  { half: 'am', label: 'Matin' },
  { half: 'pm', label: 'Après-midi' },
]
