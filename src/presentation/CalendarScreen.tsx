import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { DayKey, Half, HalfDayEntry, HalfDayService, MonthCalendar } from '@/services'
import { addMonths } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent } from '@/presentation/components/ui/card'
import { DaySheet } from '@/presentation/DaySheet'
import { DAY_TYPES, dayType, HALVES } from '@/presentation/dayTypes'
import { formatMonth, formatShortDay } from '@/presentation/format'
import { cn } from '@/presentation/lib/utils'

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

type Props = { halfDays: HalfDayService }

export function CalendarScreen({ halfDays }: Props) {
  const [month, setMonth] = useState(() => halfDays.currentMonth())
  const [calendar, setCalendar] = useState<MonthCalendar | null>(null)
  const [version, setVersion] = useState(0)
  const [selected, setSelected] = useState<DayKey | null>(null)

  useEffect(() => {
    let cancelled = false
    halfDays.getMonth(month).then((result) => {
      if (!cancelled) setCalendar(result)
    })
    return () => {
      cancelled = true
    }
  }, [halfDays, month, version])

  const entryOf = (day: DayKey, half: Half): HalfDayEntry | undefined =>
    calendar?.entries.find((e) => e.day === day && e.half === half)

  return (
    <>
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Mois précédent"
          onClick={() => setMonth((m) => addMonths(m, -1))}
        >
          <ChevronLeft />
        </Button>
        <h1 className="text-xl font-bold first-letter:uppercase">{formatMonth(month)}</h1>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Mois suivant"
          onClick={() => setMonth((m) => addMonths(m, 1))}
        >
          <ChevronRight />
        </Button>
      </div>

      {calendar?.month === month && (
        <Card>
          <CardContent className="grid grid-cols-7 gap-1 px-2">
            {WEEKDAYS.map((label, i) => (
              <span key={i} className="text-center text-xs text-muted-foreground" aria-hidden>
                {label}
              </span>
            ))}
            {calendar.weeks.flat().map((day) => {
              const inMonth = day.startsWith(month)
              const name = formatShortDay(day)
              const holiday = calendar.holidays.find((h) => h.day === day)
              return (
                <Button
                  key={day}
                  variant="ghost"
                  aria-label={name}
                  onClick={() => setSelected(day)}
                  className={cn(
                    'h-14 flex-col gap-0.5 rounded-md border p-1',
                    !inMonth && 'opacity-40',
                  )}
                >
                  <span className="flex items-center gap-1 text-xs tabular-nums">
                    {Number(day.slice(8))}
                    {holiday && (
                      <span
                        aria-label={`Férié : ${holiday.name}`}
                        title={holiday.name}
                        className="size-1.5 rounded-full bg-day-holiday"
                      />
                    )}
                  </span>
                  {HALVES.map(({ half, label }) => {
                    const entry = entryOf(day, half)
                    const type = entry && dayType(entry.type)
                    return (
                      <span
                        key={half}
                        aria-label={`${name}, ${label.toLowerCase()} : ${type?.label ?? 'non renseigné'}`}
                        className={cn('h-1.5 w-full rounded-full bg-muted', type?.className)}
                      />
                    )
                  })}
                </Button>
              )
            })}
          </CardContent>
        </Card>
      )}

      <ul className="flex flex-wrap gap-2" aria-label="Légende">
        {DAY_TYPES.map(({ type, label, className }) => (
          <li key={type} className="flex items-center gap-1.5 text-xs">
            <span className={cn('size-2.5 rounded-full', className)} aria-hidden />
            {label}
          </li>
        ))}
        <li className="flex items-center gap-1.5 text-xs">
          <span className="size-2.5 rounded-full bg-day-holiday" aria-hidden />
          Férié
        </li>
      </ul>

      {selected && (
        <DaySheet
          day={selected}
          entries={calendar?.entries.filter((e) => e.day === selected) ?? []}
          onSet={async (half, type) => {
            await halfDays.set(selected, half, type)
            setVersion((v) => v + 1)
          }}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}
