import { useState } from 'react'
import { CalendarDays, Scale, Settings as SettingsIcon, Timer } from 'lucide-react'
import type {
  BalanceService,
  HalfDayService,
  PeriodService,
  SettingsService,
  WorkTimerService,
  WorkplaceService,
} from '@/services'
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
}

type Tab = 'today' | 'calendar' | 'balance' | 'settings'

const NAV: NavItem<Tab>[] = [
  { id: 'today', label: "Aujourd'hui", icon: Timer },
  { id: 'calendar', label: 'Calendrier', icon: CalendarDays },
  { id: 'balance', label: 'Solde', icon: Scale },
  { id: 'settings', label: 'Réglages', icon: SettingsIcon },
]

export function AppShell({ services }: { services: AppServices }) {
  const [tab, setTab] = useState<Tab>('today')

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <main className="flex flex-1 flex-col gap-6 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-28">
        {tab === 'today' && <TodayScreen services={services} />}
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
