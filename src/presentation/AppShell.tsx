import { useState } from 'react'
import { Settings as SettingsIcon, Timer } from 'lucide-react'
import type { BalanceService, PeriodService, SettingsService, WorkTimerService } from '@/services'
import { BottomNav, type NavItem } from '@/presentation/BottomNav'
import { SettingsScreen } from '@/presentation/SettingsScreen'
import { TodayScreen } from '@/presentation/TodayScreen'

export type AppServices = {
  timer: WorkTimerService
  balance: BalanceService
  settings: SettingsService
  periods: PeriodService
}

type Tab = 'today' | 'settings'

const NAV: NavItem<Tab>[] = [
  { id: 'today', label: "Aujourd'hui", icon: Timer },
  { id: 'settings', label: 'Réglages', icon: SettingsIcon },
]

export function AppShell({ services }: { services: AppServices }) {
  const [tab, setTab] = useState<Tab>('today')

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <main className="flex flex-1 flex-col gap-6 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-28">
        {tab === 'today' && <TodayScreen services={services} />}
        {tab === 'settings' && <SettingsScreen settings={services.settings} />}
      </main>
      <BottomNav items={NAV} current={tab} onSelect={setTab} />
    </div>
  )
}
