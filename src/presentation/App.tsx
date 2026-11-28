import { services } from '@/services'
import { AppShell } from '@/presentation/AppShell'

export function App() {
  return <AppShell services={services} />
}
