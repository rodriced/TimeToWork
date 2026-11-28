import { workTimerService } from '@/services'
import { TimerScreen } from '@/presentation/TimerScreen'

export function App() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      <h1 className="text-2xl font-bold">TimeToWork</h1>
      <TimerScreen timer={workTimerService} />
    </main>
  )
}
