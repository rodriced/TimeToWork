import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react'
import type { DayKey, DayPeriods, PeriodService, WorkPeriod } from '@/services'
import { formatDuration, timeOf } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'
import { formatDayLabel } from '@/presentation/format'
import { PeriodDialog } from '@/presentation/PeriodDialog'
import { cn } from '@/presentation/lib/utils'

type Props = {
  periods: PeriodService
  className?: string
  day: DayKey
  /** When set, shows previous/next day buttons. */
  onDayChange?: (offset: -1 | 1) => void
  /** Called after a period was added, edited or removed. */
  onChange?: () => void
}

type Editing = { period?: WorkPeriod } | null

const periodLabel = (p: WorkPeriod) =>
  `${timeOf(p.startedAt)} – ${p.endedAt === null ? 'en cours' : timeOf(p.endedAt)}`

export function DayPeriodsCard({ periods, day, className, onDayChange, onChange }: Props) {
  const [data, setData] = useState<DayPeriods | null>(null)
  const [version, setVersion] = useState(0)
  const [editing, setEditing] = useState<Editing>(null)

  useEffect(() => {
    let cancelled = false
    periods.getDay(day).then((result) => {
      if (!cancelled) setData(result)
    })
    return () => {
      cancelled = true
    }
  }, [periods, day, version])

  function changed() {
    setVersion((v) => v + 1)
    onChange?.()
  }

  async function remove(period: WorkPeriod) {
    await periods.remove(period.id)
    changed()
  }

  return (
    <Card className={cn('shadow-sm', className)}>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        {onDayChange && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Jour précédent"
            onClick={() => onDayChange(-1)}
          >
            <ChevronLeft />
          </Button>
        )}
        <CardTitle className="flex-1 text-center first-letter:uppercase">
          {formatDayLabel(day)}
        </CardTitle>
        {onDayChange && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Jour suivant"
            onClick={() => onDayChange(1)}
          >
            <ChevronRight />
          </Button>
        )}
      </CardHeader>

      {data && (
        <CardContent className="flex flex-col gap-3">
          {data.periods.length === 0 && (
            <p className="text-sm text-muted-foreground">Aucune période ce jour-là.</p>
          )}
          <ul className="flex flex-col divide-y">
            {data.periods.map((period) => (
              <li key={period.id} className="flex items-center justify-between gap-3 py-1">
                <span className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      'h-6 w-1 rounded-full',
                      period.endedAt === null ? 'bg-success' : 'bg-primary',
                    )}
                    aria-hidden
                  />
                  <span className="tabular-nums">{periodLabel(period)}</span>
                </span>
                <span className="flex">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Modifier ${periodLabel(period)}`}
                    onClick={() => setEditing({ period })}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Supprimer ${periodLabel(period)}`}
                    onClick={() => remove(period)}
                  >
                    <Trash2 />
                  </Button>
                </span>
              </li>
            ))}
          </ul>

          <p className="flex items-baseline justify-between">
            <span className="text-muted-foreground">Total de la journée</span>
            <output aria-label="Total de la journée" className="font-semibold tabular-nums">
              {formatDuration(data.workedMs)}
            </output>
          </p>

          <Button variant="outline" onClick={() => setEditing({})}>
            <Plus /> Ajouter une période
          </Button>
        </CardContent>
      )}

      {editing && (
        <PeriodDialog
          day={day}
          period={editing.period}
          onSave={async (input) => {
            await (editing.period ? periods.update(editing.period.id, input) : periods.add(input))
            changed()
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </Card>
  )
}
