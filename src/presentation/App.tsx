import { services } from '@/services'
import { AppShell, type AppAction } from '@/presentation/AppShell'

/** Reads `?action=start` once, then cleans the URL so a reload does not repeat it. */
function readAction(): AppAction | undefined {
  const params = new URLSearchParams(window.location.search)
  if (params.get('action') !== 'start') return undefined
  window.history.replaceState(null, '', window.location.pathname)
  return 'start'
}

const initialAction = readAction()

export function App() {
  return <AppShell services={services} initialAction={initialAction} />
}
