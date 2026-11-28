import { X } from 'lucide-react'
import type { AutoStartResult } from '@/services'
import { timeOf } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { dayType } from '@/presentation/dayTypes'
import { cn } from '@/presentation/lib/utils'

function message(result: AutoStartResult): string {
  switch (result.kind) {
    case 'started':
      return `Période démarrée automatiquement à ${timeOf(result.period.startedAt)}.`
    case 'already-running':
      return `Une période est déjà en cours depuis ${timeOf(result.period.startedAt)}.`
    case 'no-workplace':
      return 'Aucun lieu de travail : définis-le dans les réglages. Période non démarrée.'
    case 'holiday':
      return `Jour férié (${result.name}) : période non démarrée.`
    case 'not-on-site':
      return `Demi-journée marquée ${dayType(result.type).label} : période non démarrée.`
    case 'position-unavailable':
      return 'Position indisponible (autorisation refusée ?) : période non démarrée.'
    case 'out-of-range': {
      const km = (result.distanceM / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })
      return `Tu es hors du lieu de travail (${km} km, rayon ${result.radiusM} m) : période non démarrée.`
    }
  }
}

export function AutoStartBanner({
  result,
  onClose,
}: {
  result: AutoStartResult
  onClose: () => void
}) {
  const ok = result.kind === 'started' || result.kind === 'already-running'
  return (
    <div
      role={ok ? 'status' : 'alert'}
      className={cn(
        'flex items-start gap-2 rounded-lg border p-3 text-sm',
        ok ? 'border-success text-success' : 'border-destructive text-destructive',
      )}
    >
      <p className="flex-1">{message(result)}</p>
      <Button variant="ghost" size="icon-sm" aria-label="Fermer" onClick={onClose}>
        <X />
      </Button>
    </div>
  )
}
