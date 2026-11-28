import type { DayKey } from '@/services'

const dayLabelFormat = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const shortDayFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })
const monthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })

const toDate = (day: DayKey) => {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number]
  return new Date(year, month - 1, date)
}

/** "lundi 30 novembre" */
export function formatDayLabel(day: DayKey): string {
  return dayLabelFormat.format(toDate(day))
}

/** "30 novembre" */
export function formatShortDay(day: DayKey): string {
  return shortDayFormat.format(toDate(day))
}

/** "décembre 2026" */
export function formatMonth(month: string): string {
  return monthFormat.format(toDate(`${month}-01`))
}
