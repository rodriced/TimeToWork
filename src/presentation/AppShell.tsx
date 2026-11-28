import { useEffect, useRef, useState } from 'react'
import { CalendarDays, Scale, Settings as SettingsIcon, Timer } from 'lucide-react'
import type {
  AutoStartResult,
  AutoStartService,
  BalanceService,
  HalfDayService,
  PeriodService,
  SettingsService,
  WorkTimerService,
  WorkplaceService,
} from '@/services'
import { AutoStartBanner } from '@/presentation/AutoStartBanner'
import { BalanceScreen } from '@/presentation/BalanceScreen'
import { BottomNav, type NavItem } from '@/presentation/BottomNav'
import { CalendarScreen } from '@/presentation/CalendarScreen'
import { SettingsScreen } from '@/presentation/SettingsScreen'
import { TodayScreen } from '@/presentation/TodayScreen'

export type AppServices = {
  timer: WorkTimerService
  balance: BalanceService
  settings: SettingsService
  periods: PeriodService
  halfDays: HalfDayService
  workplace: WorkplaceService
  autoStart: AutoStartService
}

/** Action passed in the URL by a phone automation (`/?action=start`). */
export type AppAction = 'start'

type Tab = 'today' | 'calendar' | 'balance' | 'settings'

const NAV: NavItem<Tab>[] = [
  { id: 'today', label: "Aujourd'hui", icon: Timer },
  { id: 'calendar', label: 'Calendrier', icon: CalendarDays },
  { id: 'balance', label: 'Solde', icon: Scale },
  { id: 'settings', label: 'Réglages', icon: SettingsIcon },
]

type Props = { services: AppServices; initialAction?: AppAction }

export function AppShell({ services, initialAction }: Props) {
  const [tab, setTab] = useState<Tab>('today')
  const [autoStart, setAutoStart] = useState<AutoStartResult | null>(null)
  const actionHandled = useRef(false)
  const checking = useRef(false)

  useEffect(() => {
    // Ref guard: run once even when StrictMode replays effects.
    if (initialAction !== 'start' || actionHandled.current) return
    actionHandled.current = true
    services.autoStart.autoStart().then(setAutoStart)
  }, [initialAction, services])

  useEffect(() => {
    // Opt-in check on launch and on return to the foreground (iOS cannot open the app from a URL).
    // Silent unless a period starts.
    async function checkOnOpen() {
      if (checking.current || document.visibilityState === 'hidden') return
      checking.current = true
      try {
        const result = await services.autoStart.autoStartOnOpen()
        if (result.kind === 'started') setAutoStart(result)
      } finally {
        checking.current = false
      }
    }
    if (initialAction !== 'start') void checkOnOpen()
    document.addEventListener('visibilitychange', checkOnOpen)
    return () => document.removeEventListener('visibilitychange', checkOnOpen)
  }, [initialAction, services])

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <main className="flex flex-1 flex-col gap-6 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-28">
        {autoStart && tab === 'today' && (
          <AutoStartBanner result={autoStart} onClose={() => setAutoStart(null)} />
        )}
        {tab === 'today' && (
          // Remount after an auto start so the cards show the new period.
          <TodayScreen key={autoStart?.kind ?? 'none'} services={services} />
        )}
        {tab === 'calendar' && <CalendarScreen halfDays={services.halfDays} />}
        {tab === 'balance' && <BalanceScreen balance={services.balance} />}
        {tab === 'settings' && (
          <SettingsScreen settings={services.settings} workplace={services.workplace} />
        )}
      </main>
      <BottomNav items={NAV} current={tab} onSelect={setTab} />
    </div>
  )
}
