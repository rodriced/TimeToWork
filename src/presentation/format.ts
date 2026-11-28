import type { DayKey } from '@/services'

const dayLabelFormat = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

/** "lundi 30 novembre" */
export function formatDayLabel(day: DayKey): string {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number]
  return dayLabelFormat.format(new Date(year, month - 1, date))
}
