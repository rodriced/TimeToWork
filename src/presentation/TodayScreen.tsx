import { useState } from 'react'
import { addDays, toDayKey } from '@/services'
import type { AppServices } from '@/presentation/AppShell'
import { DayPeriodsCard } from '@/presentation/DayPeriodsCard'
import { TimerScreen } from '@/presentation/TimerScreen'
import { WeekSummaryCard } from '@/presentation/WeekSummaryCard'

export function TodayScreen({ services }: { services: AppServices }) {
  const [day, setDay] = useState(() => toDayKey(services.timer.now()))
  // Bumped after any change so every card reloads its data.
  const [version, setVersion] = useState(0)
  const changed = () => setVersion((v) => v + 1)

  return (
    <>
      <TimerScreen key={`timer-${version}`} timer={services.timer} onChange={changed} />
      <WeekSummaryCard key={`week-${version}`} balance={services.balance} />
      <DayPeriodsCard
        key={`day-${version}`}
        periods={services.periods}
        day={day}
        onDayChange={(offset) => setDay((current) => addDays(current, offset))}
        onChange={changed}
      />
    </>
  )
}
