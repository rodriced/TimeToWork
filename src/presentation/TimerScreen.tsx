import { useCallback, useEffect, useState } from 'react'
import type { TodaySummary, WorkTimerService } from '@/services'
import { formatClock, formatDuration } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'

type Props = {
  timer: WorkTimerService
  /** Counter refresh interval. */
  tickMs?: number
  /** Called after a period was started or stopped. */
  onChange?: () => void
}

export function TimerScreen({ timer, tickMs = 1000, onChange }: Props) {
  const [today, setToday] = useState<TodaySummary | null>(null)
  const [now, setNow] = useState(() => timer.now())
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    setToday(await timer.getToday())
    setNow(timer.now())
  }, [timer])

  // Initial load from storage (external system).
  useEffect(() => {
    let cancelled = false
    timer.getToday().then((summary) => {
      if (cancelled) return
      setToday(summary)
      setNow(timer.now())
    })
    return () => {
      cancelled = true
    }
  }, [timer])

  const running = today?.running ?? null

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setNow(timer.now()), tickMs)
    return () => clearInterval(id)
  }, [running, timer, tickMs])

  async function toggle() {
    setBusy(true)
    try {
      await (running ? timer.stop() : timer.start())
      await refresh()
      onChange?.()
    } finally {
      setBusy(false)
    }
  }

  if (!today) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aujourd'hui</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <Button
          className="size-32 rounded-full text-lg font-bold"
          variant={running ? 'destructive' : 'default'}
          disabled={busy}
          onClick={toggle}
        >
          {running ? 'Arrêter' : 'Démarrer'}
        </Button>

        {running && (
          <output aria-label="Durée en cours" className="text-4xl font-semibold tabular-nums">
            {formatClock(now - running.startedAt)}
          </output>
        )}

        <p className="flex items-baseline gap-2 text-muted-foreground">
          Total du jour
          <output
            aria-label="Total aujourd'hui"
            className="text-2xl font-semibold text-foreground tabular-nums"
          >
            {formatDuration(today.completedMs)}
          </output>
        </p>
      </CardContent>
    </Card>
  )
}
