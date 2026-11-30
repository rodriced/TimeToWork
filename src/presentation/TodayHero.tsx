import type { ReactNode } from 'react'
import { Play, Square } from 'lucide-react'
import type { DayProgress, HalfDayType } from '@/services'
import { formatClock, formatDuration, timeOf } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent } from '@/presentation/components/ui/card'
import { creditStyle } from '@/presentation/dayTypes'
import { ProgressRing } from '@/presentation/ProgressRing'

type Props = {
  progress: DayProgress
  creditMs: number
  credit: HalfDayType | 'holiday' | null
  /** Elapsed time of the running period, or null when stopped. */
  currentMs: number | null
  busy: boolean
  onToggle: () => void
}

function RingCenter({
  progress,
  creditMs,
  running,
}: Pick<Props, 'progress' | 'creditMs'> & { running: boolean }) {
  const label = 'text-sm font-medium text-muted-foreground'
  const value = 'text-5xl font-bold tracking-tight tabular-nums'
  const sub = 'text-xs text-muted-foreground'

  if (progress.goalMs === 0) {
    return (
      <>
        <span className={label}>{creditMs > 0 ? "Journée d'absence" : 'Jour non travaillé'}</span>
        <span className={value}>{formatDuration(progress.workedMs)}</span>
        <span className={sub}>travaillé</span>
      </>
    )
  }
  if (progress.reached) {
    return (
      <>
        <span className={label}>Objectif atteint</span>
        <output aria-label="Au-delà de l'objectif" className={`${value} text-success`}>
          +{formatDuration(progress.overMs)}
        </output>
        <span className={sub}>au-delà de l'objectif</span>
      </>
    )
  }
  return (
    <>
      <span className={label}>Restant</span>
      <output aria-label="Temps restant" className={value}>
        {formatDuration(progress.remainingMs)}
      </output>
      <span className={sub}>
        {progress.estimatedEndAt !== null ? (
          <>
            Fin estimée{' '}
            <output aria-label="Fin estimée" className="font-semibold text-foreground tabular-nums">
              {timeOf(progress.estimatedEndAt)}
            </output>
          </>
        ) : running || progress.workedMs > 0 ? (
          'En pause'
        ) : (
          'Pas encore démarré'
        )}
      </span>
    </>
  )
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-0.5 px-1">
      <span className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      {children}
    </div>
  )
}

export function TodayHero({ progress, creditMs, credit, currentMs, busy, onToggle }: Props) {
  const running = currentMs !== null
  const style = credit && creditStyle(credit)
  const statValue = 'text-lg font-semibold tabular-nums'

  return (
    <Card className="items-center gap-5 rounded-2xl py-6 shadow-sm">
      <ProgressRing
        creditRatio={progress.creditRatio}
        workedRatio={progress.workedRatio}
        valueNow={
          progress.goalMs === 0
            ? 100
            : Math.round(Math.min(1, progress.workedMs / progress.goalMs) * 100)
        }
        creditClassName={style?.strokeClassName}
        progressClassName={progress.reached ? 'stroke-success' : 'stroke-primary'}
      >
        <RingCenter progress={progress} creditMs={creditMs} running={running} />
      </ProgressRing>

      <CardContent className="grid w-full grid-cols-3 divide-x">
        <Stat label="Travaillé">
          <output aria-label="Travaillé aujourd'hui" className={statValue}>
            {formatDuration(progress.workedMs)}
          </output>
        </Stat>
        <Stat label="Objectif">
          <output aria-label="Objectif du jour" className={statValue}>
            {formatDuration(progress.goalMs)}
          </output>
          {style && creditMs > 0 && (
            <output aria-label="Crédit d'absence" className="text-xs text-muted-foreground">
              {style.label} {formatDuration(creditMs)}
            </output>
          )}
        </Stat>
        <Stat label="En cours">
          {running ? (
            <output aria-label="Durée en cours" className={statValue}>
              {formatClock(currentMs)}
            </output>
          ) : (
            <span className={`${statValue} text-muted-foreground`}>—</span>
          )}
        </Stat>
      </CardContent>

      <CardContent className="w-full">
        <Button
          size="lg"
          className="h-14 w-full rounded-full text-base font-semibold"
          variant={running ? 'destructive' : 'default'}
          disabled={busy}
          onClick={onToggle}
        >
          {running ? <Square className="fill-current" /> : <Play className="fill-current" />}
          {running ? 'Arrêter' : 'Démarrer'}
        </Button>
      </CardContent>
    </Card>
  )
}
