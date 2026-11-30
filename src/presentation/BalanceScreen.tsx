import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { BalanceService, MonthSummary, WeekSummary } from '@/services'
import { addMonths, formatDuration, formatSignedDuration } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'
import { formatMonth, formatShortDay, signClass } from '@/presentation/format'
import { cn } from '@/presentation/lib/utils'

/** Horizontal bar from the centre line: right for a surplus, left for a deficit. */
function DivergingBar({ ms, max }: { ms: number; max: number }) {
  const width = `${(Math.abs(ms) / max) * 50}%`
  return (
    <span className="relative h-2 w-16 shrink-0" aria-hidden>
      <span className="absolute inset-y-[-4px] left-1/2 w-px bg-border" />
      <span
        data-testid="week-bar"
        className={cn(
          'absolute inset-y-0 rounded-full',
          ms >= 0 ? 'left-1/2 bg-success' : 'right-1/2 bg-destructive',
        )}
        style={{ width }}
      />
    </span>
  )
}

export function BalanceScreen({ balance }: { balance: BalanceService }) {
  const [month, setMonth] = useState(() => balance.currentMonth())
  const [summary, setSummary] = useState<MonthSummary | null>(null)
  const [week, setWeek] = useState<WeekSummary | null>(null)

  useEffect(() => {
    let cancelled = false
    balance.getMonth(month).then((result) => {
      if (!cancelled) setSummary(result)
    })
    return () => {
      cancelled = true
    }
  }, [balance, month])

  useEffect(() => {
    let cancelled = false
    balance.getWeek().then((result) => {
      if (!cancelled) setWeek(result)
    })
    return () => {
      cancelled = true
    }
  }, [balance])

  const maxWeek = Math.max(
    ...(summary?.weeks ?? []).map((w) => Math.abs(w.balanceMs)),
    60 * 60 * 1000,
  )

  return (
    <>
      <header className="px-1">
        <p className="text-sm font-medium text-muted-foreground">Jours terminés, jusqu'à hier</p>
        <h1 className="text-3xl font-bold tracking-tight">Solde</h1>
      </header>

      {summary && (
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="flex flex-col gap-1">
            <span className="text-sm font-medium text-muted-foreground">Compteur d'heures sup</span>
            <output
              aria-label="Compteur d'heures sup"
              className={cn(
                'text-5xl font-bold tracking-tight tabular-nums',
                signClass(summary.totalMs),
              )}
            >
              {formatSignedDuration(summary.totalMs)}
            </output>
            <span className="text-xs text-muted-foreground">Depuis le premier jour saisi.</span>
          </CardContent>
        </Card>
      )}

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

        {summary?.month === month && (
          <CardContent className="flex flex-col gap-3">
            <p className="flex flex-col items-center gap-0.5">
              <span className="text-sm text-muted-foreground">Solde du mois</span>
              <output
                aria-label="Solde du mois"
                className={cn('text-3xl font-semibold tabular-nums', signClass(summary.balanceMs))}
              >
                {formatSignedDuration(summary.balanceMs)}
              </output>
            </p>
            {summary.weeks.length > 0 ? (
              <ul className="flex flex-col divide-y text-sm" aria-label="Semaines du mois">
                {summary.weeks.map((w) => (
                  <li key={w.start} className="flex min-h-12 items-center gap-3">
                    <span className="flex-1 whitespace-nowrap">
                      Semaine du {formatShortDay(w.start)}
                    </span>
                    <DivergingBar ms={w.balanceMs} max={maxWeek} />
                    <span
                      className={cn(
                        'w-14 text-right font-semibold tabular-nums',
                        signClass(w.balanceMs),
                      )}
                    >
                      {formatSignedDuration(w.balanceMs)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-2 text-center text-sm text-muted-foreground">
                Aucun jour terminé ce mois-ci.
              </p>
            )}
          </CardContent>
        )}
      </Card>

      {week && (
        <Card size="sm" className="shadow-sm">
          <CardContent className="text-sm">
            <p className="flex justify-between py-2">
              <span className="text-muted-foreground">Objectif par jour</span>
              <output aria-label="Objectif par jour" className="font-semibold tabular-nums">
                {formatDuration(week.dayGoalMs)}
              </output>
            </p>
          </CardContent>
        </Card>
      )}

      <p className="px-3 text-center text-xs text-muted-foreground">
        Une semaine à cheval sur deux mois est répartie entre les deux. Absences et fériés créditent
        l'objectif.
      </p>
    </>
  )
}
