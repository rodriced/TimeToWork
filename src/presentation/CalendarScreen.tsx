import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type {
  DayKey,
  Half,
  HalfDayEntry,
  HalfDayService,
  MonthCalendar,
  PeriodService,
} from '@/services'
import { addMonths } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'
import { DaySheet } from '@/presentation/DaySheet'
import { DAY_TYPES, dayType, HALVES, HOLIDAY_STYLE } from '@/presentation/dayTypes'
import { formatMonth, formatShortDay } from '@/presentation/format'
import { cn } from '@/presentation/lib/utils'

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

type Props = {
  halfDays: HalfDayService
  /** Shows the periods of the selected day in its sheet. */
  periods?: PeriodService
  /** Today, highlighted in the grid; checked again every `tickMs` to follow midnight. */
  getToday?: () => DayKey
  tickMs?: number
}

export function CalendarScreen({ halfDays, periods, getToday, tickMs = 60_000 }: Props) {
  const [today, setToday] = useState(() => getToday?.())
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

  useEffect(() => {
    if (!getToday) return
    const id = setInterval(() => setToday(getToday()), tickMs)
    return () => clearInterval(id)
  }, [getToday, tickMs])

  const entryOf = (day: DayKey, half: Half): HalfDayEntry | undefined =>
    calendar?.entries.find((e) => e.day === day && e.half === half)

  return (
    <>
      <header className="flex items-end justify-between gap-2 px-1">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Demi-journées</p>
          <h1 className="text-3xl font-bold tracking-tight">Calendrier</h1>
        </div>
        <Button variant="outline" size="sm" onClick={() => setMonth(halfDays.currentMonth())}>
          Aujourd'hui
        </Button>
      </header>

      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Mois précédent"
            onClick={() => setMonth((m) => addMonths(m, -1))}
          >
            <ChevronLeft />
          </Button>
          <CardTitle className="text-base first-letter:uppercase">{formatMonth(month)}</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Mois suivant"
            onClick={() => setMonth((m) => addMonths(m, 1))}
          >
            <ChevronRight />
          </Button>
        </CardHeader>

        {calendar?.month === month && (
          <CardContent className="grid grid-cols-7 gap-1 px-2">
            {WEEKDAYS.map((label, i) => (
              <span
                key={i}
                className="pb-1 text-center text-xs font-medium text-muted-foreground"
                aria-hidden
              >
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
                  aria-current={day === today ? 'date' : undefined}
                  onClick={() => setSelected(day)}
                  className={cn(
                    'h-14 flex-col justify-between gap-1 rounded-lg px-1 py-1.5',
                    !inMonth && 'opacity-30',
                  )}
                >
                  <span
                    className={cn(
                      'relative grid size-6 place-items-center rounded-full text-xs tabular-nums',
                      day === today && 'bg-primary font-semibold text-primary-foreground',
                    )}
                  >
                    {Number(day.slice(8))}
                    {holiday && (
                      <span
                        aria-label={`Férié : ${holiday.name}`}
                        title={holiday.name}
                        className={cn(
                          'absolute -top-0.5 -right-0.5 size-2 rounded-full ring-2 ring-card',
                          HOLIDAY_STYLE.className,
                        )}
                      />
                    )}
                  </span>
                  <span className="flex w-full gap-0.5">
                    {HALVES.map(({ half, label }) => {
                      const entry = entryOf(day, half)
                      const type = entry && dayType(entry.type)
                      return (
                        <span
                          key={half}
                          aria-label={`${name}, ${label.toLowerCase()} : ${type?.label ?? 'non renseigné'}`}
                          className={cn(
                            'h-1.5 flex-1 rounded-full bg-secondary',
                            // An unset half of a holiday takes the holiday colour.
                            !type && holiday && HOLIDAY_STYLE.className,
                            type?.className,
                          )}
                        />
                      )
                    })}
                  </span>
                </Button>
              )
            })}
          </CardContent>
        )}
      </Card>

      <Card size="sm" className="shadow-sm">
        <CardContent className="flex flex-col gap-2">
          <ul className="flex flex-wrap gap-x-3 gap-y-1.5" aria-label="Légende">
            {[...DAY_TYPES, HOLIDAY_STYLE].map(({ label, className }) => (
              <li key={label} className="flex items-center gap-1.5 text-xs">
                <span className={cn('size-2.5 rounded-full', className)} aria-hidden />
                {label}
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Gauche : matin · droite : après-midi. Touchez un jour pour le modifier.
          </p>
        </CardContent>
      </Card>

      {selected && (
        <DaySheet
          day={selected}
          entries={calendar?.entries.filter((e) => e.day === selected) ?? []}
          periods={periods}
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
