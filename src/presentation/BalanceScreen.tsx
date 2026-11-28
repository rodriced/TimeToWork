import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { BalanceService, MonthSummary } from '@/services'
import { addMonths, formatSignedDuration } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'
import { formatMonth, formatShortDay } from '@/presentation/format'
import { cn } from '@/presentation/lib/utils'

const signClass = (ms: number) => cn(ms > 0 && 'text-success', ms < 0 && 'text-destructive')

export function BalanceScreen({ balance }: { balance: BalanceService }) {
  const [month, setMonth] = useState(() => balance.currentMonth())
  const [summary, setSummary] = useState<MonthSummary | null>(null)

  useEffect(() => {
    let cancelled = false
    balance.getMonth(month).then((result) => {
      if (!cancelled) setSummary(result)
    })
    return () => {
      cancelled = true
    }
  }, [balance, month])

  return (
    <>
      <h1 className="text-2xl font-bold">Solde</h1>

      {summary && (
        <Card>
          <CardHeader>
            <CardTitle>Compteur d'heures sup</CardTitle>
          </CardHeader>
          <CardContent>
            <output
              aria-label="Compteur d'heures sup"
              className={cn('text-4xl font-semibold tabular-nums', signClass(summary.totalMs))}
            >
              {formatSignedDuration(summary.totalMs)}
            </output>
            <p className="mt-1 text-xs text-muted-foreground">
              Depuis le premier jour saisi, jusqu'à hier.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Mois précédent"
            onClick={() => setMonth((m) => addMonths(m, -1))}
          >
            <ChevronLeft />
          </Button>
          <CardTitle className="first-letter:uppercase">{formatMonth(month)}</CardTitle>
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
            <p className="flex items-baseline justify-between">
              <span className="text-muted-foreground">Solde du mois</span>
              <output
                aria-label="Solde du mois"
                className={cn('text-2xl font-semibold tabular-nums', signClass(summary.balanceMs))}
              >
                {formatSignedDuration(summary.balanceMs)}
              </output>
            </p>
            {summary.weeks.length > 0 && (
              <ul className="flex flex-col divide-y text-sm">
                {summary.weeks.map((week) => (
                  <li key={week.start} className="flex justify-between py-2">
                    <span>Semaine du {formatShortDay(week.start)}</span>
                    <span className={cn('tabular-nums', signClass(week.balanceMs))}>
                      {formatSignedDuration(week.balanceMs)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        )}
      </Card>
    </>
  )
}
