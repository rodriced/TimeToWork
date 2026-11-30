import { useCallback, useEffect, useState } from 'react'
import type { Overview, TodaySummary } from '@/services'
import { addDays, dayProgress, toDayKey } from '@/services'
import type { AppServices } from '@/presentation/AppShell'
import { BalanceTiles } from '@/presentation/BalanceTiles'
import { DayPeriodsCard } from '@/presentation/DayPeriodsCard'
import { creditStyle, dayType, HALVES } from '@/presentation/dayTypes'
import { formatDayLabel } from '@/presentation/format'
import { TodayHero } from '@/presentation/TodayHero'
import { cn } from '@/presentation/lib/utils'

type Props = {
  services: AppServices
  /** Counter refresh interval. */
  tickMs?: number
  /** Opens the balance tab (from the balance tiles). */
  onOpenBalance?: () => void
}

type Loaded = { today: TodaySummary; overview: Overview }

function DayChips({ halves, holiday }: { halves: Overview['today']['halves']; holiday: boolean }) {
  const chip =
    'flex h-7 items-center gap-1.5 rounded-full border bg-card px-2.5 text-xs font-medium'
  const items =
    halves.am && halves.am === halves.pm
      ? [{ label: 'Journée', type: halves.am }]
      : HALVES.flatMap(({ half, label }) => {
          const type = halves[half]
          return type ? [{ label, type }] : []
        })
  const holidayStyle = creditStyle('holiday')
  return (
    <>
      {holiday && (
        <span className={chip}>
          <span className={cn('size-2 rounded-full', holidayStyle.className)} aria-hidden />
          {holidayStyle.label}
        </span>
      )}
      {items.map(({ label, type }) => (
        <span key={label} className={chip}>
          <span className={cn('size-2 rounded-full', dayType(type).className)} aria-hidden />
          {label} · {dayType(type).label}
        </span>
      ))}
    </>
  )
}

export function TodayScreen({ services, tickMs = 1000, onOpenBalance }: Props) {
  const { timer, balance } = services
  /** Day shown in the periods card, relative to today (follows today across midnight). */
  const [dayOffset, setDayOffset] = useState(0)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [now, setNow] = useState(() => timer.now())
  const [busy, setBusy] = useState(false)
  // Bumped after any change so every card reloads its data.
  const [version, setVersion] = useState(0)
  const changed = useCallback(() => setVersion((v) => v + 1), [])
  const todayKey = toDayKey(now)

  // Reloads after a change, and when the day changes (app left open past midnight).
  useEffect(() => {
    let cancelled = false
    Promise.all([timer.getToday(), balance.getOverview()]).then(([today, overview]) => {
      if (cancelled) return
      setLoaded({ today, overview })
      setNow(timer.now())
    })
    return () => {
      cancelled = true
    }
  }, [timer, balance, version, todayKey])

  const running = loaded?.today.running ?? null

  // Every tick while running; slower when stopped, only to notice midnight.
  useEffect(() => {
    const id = setInterval(() => setNow(timer.now()), running ? tickMs : tickMs * 30)
    return () => clearInterval(id)
  }, [running, timer, tickMs])

  async function toggle() {
    setBusy(true)
    try {
      await (running ? timer.stop() : timer.start())
      changed()
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <header className="flex flex-col gap-2 px-1">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Aujourd'hui</p>
          <h1 className="text-3xl font-bold tracking-tight first-letter:uppercase">
            {formatDayLabel(todayKey)}
          </h1>
        </div>
        {loaded && (
          <div className="flex flex-wrap gap-1.5">
            <DayChips
              halves={loaded.overview.today.halves}
              holiday={loaded.overview.today.kind === 'holiday'}
            />
          </div>
        )}
      </header>

      {loaded && (
        <>
          <TodayHero
            progress={dayProgress({
              dueMs: loaded.overview.today.dueMs,
              creditMs: loaded.overview.today.creditMs,
              completedMs: loaded.today.completedMs,
              runningSince: running?.startedAt ?? null,
              now,
            })}
            creditMs={loaded.overview.today.creditMs}
            credits={loaded.overview.today.credits}
            kind={loaded.overview.today.kind}
            currentMs={running ? now - running.startedAt : null}
            busy={busy}
            onToggle={toggle}
          />
          <BalanceTiles
            overview={loaded.overview}
            month={balance.currentMonth()}
            onOpen={onOpenBalance}
          />
        </>
      )}

      <DayPeriodsCard
        // Remount at midnight too: an open edit dialog would otherwise save to the new day.
        key={`day-${version}-${todayKey}`}
        periods={services.periods}
        day={addDays(todayKey, dayOffset)}
        onDayChange={(offset) => setDayOffset((current) => current + offset)}
        onChange={changed}
      />
      <p className="px-3 text-center text-xs text-muted-foreground">
        Soldes de la semaine et du mois : jours terminés, jusqu'à hier.
      </p>
    </>
  )
}
