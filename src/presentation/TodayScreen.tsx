import type { BalanceService, WorkTimerService } from '@/services'
import { TimerScreen } from '@/presentation/TimerScreen'
import { WeekSummaryCard } from '@/presentation/WeekSummaryCard'

type Props = { timer: WorkTimerService; balance: BalanceService }

export function TodayScreen({ timer, balance }: Props) {
  return (
    <>
      <TimerScreen timer={timer} />
      <WeekSummaryCard balance={balance} />
    </>
  )
}
