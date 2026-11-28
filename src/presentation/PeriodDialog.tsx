import { useState } from 'react'
import type { DayKey, PeriodInput, WorkPeriod } from '@/services'
import { instantAt, PeriodError, timeOf, toDayKey } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/presentation/components/ui/dialog'
import { Input } from '@/presentation/components/ui/input'
import { Label } from '@/presentation/components/ui/label'

type Props = {
  day: DayKey
  /** The period being edited; undefined to add a new one. */
  period?: WorkPeriod
  onSave: (input: PeriodInput) => Promise<unknown>
  onClose: () => void
}

export function PeriodDialog({ day, period, onSave, onClose }: Props) {
  const [start, setStart] = useState(period ? timeOf(period.startedAt) : '')
  const [end, setEnd] = useState(period?.endedAt ? timeOf(period.endedAt) : '')
  const [error, setError] = useState<string | null>(null)
  const isRunning = period?.endedAt === null

  async function save() {
    if (!start) return setError("L'heure de début est obligatoire.")
    // Times are entered on the period's own day (a running period may have started earlier).
    const baseDay = period ? toDayKey(period.startedAt) : day
    const startedAt = instantAt(baseDay, start)
    const endedAt = end ? instantAt(baseDay, end) : null
    try {
      await onSave({ startedAt, endedAt })
      onClose()
    } catch (caught) {
      if (!(caught instanceof PeriodError)) throw caught
      setError(caught.message)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{period ? 'Modifier la période' : 'Ajouter une période'}</DialogTitle>
          <DialogDescription>
            {isRunning
              ? 'Laisse la fin vide si la période est toujours en cours.'
              : 'Heures locales.'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="period-start">Début</Label>
            <Input
              id="period-start"
              type="time"
              value={start}
              onChange={(event) => setStart(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="period-end">Fin</Label>
            <Input
              id="period-end"
              type="time"
              value={end}
              onChange={(event) => setEnd(event.target.value)}
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button onClick={save}>Enregistrer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
