import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import type { Overview } from '@/services'
import { formatSignedDuration } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { formatMonthName, signClass } from '@/presentation/format'
import { cn } from '@/presentation/lib/utils'

type Props = { overview: Overview; month: string; onOpen?: () => void }

const tileClass =
  'h-auto flex-col items-stretch gap-0.5 rounded-xl bg-card p-4 text-left whitespace-normal shadow-sm'

function Tile({
  title,
  children,
  onOpen,
}: {
  title: string
  children: ReactNode
  onOpen?: () => void
}) {
  return (
    <Button variant="outline" className={tileClass} onClick={onOpen}>
      <span className="text-sm font-medium text-muted-foreground first-letter:uppercase">
        {title}
      </span>
      {children}
    </Button>
  )
}

/** One bar per finished day of the week, up for a surplus, down for a deficit. */
function WeekBars({ days }: { days: Overview['weekDays'] }) {
  const max = Math.max(...days.map((d) => Math.abs(d.balanceMs)), 1)
  return (
    <span className="mt-2 flex h-9 items-center gap-1.5" aria-hidden>
      {days.map(({ day, balanceMs }) => (
        <span key={day} className="flex h-full flex-1 flex-col justify-center">
          <span className="flex h-1/2 items-end">
            {balanceMs > 0 && (
              <span
                className="block w-full rounded-t-sm bg-success"
                style={{ height: `${Math.max(12, (balanceMs / max) * 100)}%` }}
              />
            )}
          </span>
          <span className="block h-px bg-border" />
          <span className="flex h-1/2 items-start">
            {balanceMs < 0 && (
              <span
                className="block w-full rounded-b-sm bg-destructive"
                style={{ height: `${Math.max(12, (-balanceMs / max) * 100)}%` }}
              />
            )}
          </span>
        </span>
      ))}
    </span>
  )
}

export function BalanceTiles({ overview, month, onOpen }: Props) {
  const value = 'text-2xl font-semibold tabular-nums'
  const finished = overview.weekDays.length
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Tile title="Semaine" onOpen={onOpen}>
          <output
            aria-label="Solde de la semaine"
            className={cn(value, signClass(overview.weekMs))}
          >
            {formatSignedDuration(overview.weekMs)}
          </output>
          <span className="text-xs text-muted-foreground">
            {finished === 0
              ? 'Aucun jour terminé'
              : `${finished} jour${finished > 1 ? 's' : ''} terminé${finished > 1 ? 's' : ''}`}
          </span>
          {finished > 0 && <WeekBars days={overview.weekDays} />}
        </Tile>
        <Tile title={formatMonthName(month)} onOpen={onOpen}>
          <output aria-label="Solde du mois" className={cn(value, signClass(overview.monthMs))}>
            {formatSignedDuration(overview.monthMs)}
          </output>
          <span className="text-xs text-muted-foreground">Jusqu'à hier</span>
        </Tile>
      </div>
      <Button
        variant="outline"
        className="h-auto justify-between rounded-xl bg-card px-4 py-3 text-sm shadow-sm"
        onClick={onOpen}
      >
        <span className="font-normal">Compteur d'heures sup</span>
        <span className="flex items-center gap-1">
          <output
            aria-label="Compteur d'heures sup"
            className={cn('font-semibold tabular-nums', signClass(overview.totalMs))}
          >
            {formatSignedDuration(overview.totalMs)}
          </output>
          <ChevronRight className="text-muted-foreground" />
        </span>
      </Button>
    </>
  )
}
