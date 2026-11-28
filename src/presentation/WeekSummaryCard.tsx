import { useEffect, useState } from 'react'
import type { BalanceService, WeekSummary } from '@/services'
import { formatDuration, formatSignedDuration } from '@/services'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'
import { cn } from '@/presentation/lib/utils'

export function WeekSummaryCard({ balance }: { balance: BalanceService }) {
  const [week, setWeek] = useState<WeekSummary | null>(null)

  useEffect(() => {
    let cancelled = false
    balance.getWeek().then((summary) => {
      if (!cancelled) setWeek(summary)
    })
    return () => {
      cancelled = true
    }
  }, [balance])

  if (!week) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cette semaine</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <p className="flex items-baseline justify-between">
          <span className="text-muted-foreground">Solde de la semaine</span>
          <output
            aria-label="Solde de la semaine"
            className={cn(
              'text-2xl font-semibold tabular-nums',
              week.balanceMs > 0 && 'text-success',
              week.balanceMs < 0 && 'text-destructive',
            )}
          >
            {formatSignedDuration(week.balanceMs)}
          </output>
        </p>
        <p className="flex items-baseline justify-between text-sm">
          <span className="text-muted-foreground">Objectif par jour</span>
          <output aria-label="Objectif par jour" className="tabular-nums">
            {formatDuration(week.dayGoalMs)}
          </output>
        </p>
        <p className="text-xs text-muted-foreground">
          Jours terminés ; aujourd'hui n'est pas inclus.
        </p>
      </CardContent>
    </Card>
  )
}
