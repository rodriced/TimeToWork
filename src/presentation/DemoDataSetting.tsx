import { useState } from 'react'
import type { DemoDataService } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/presentation/components/ui/dialog'

type Props = { demo: DemoDataService; onLoaded: () => void }

export function DemoDataSetting({ demo, onLoaded }: Props) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  async function load() {
    setBusy(true)
    try {
      await demo.load()
      setConfirming(false)
      onLoaded()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Données de démo</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          Huit semaines d'horaires, des congés, un RTT et du télétravail, pour essayer l'app.
        </p>
        <Button variant="outline" onClick={() => setConfirming(true)}>
          Charger les données de démo
        </Button>
      </CardContent>

      <Dialog open={confirming} onOpenChange={(open) => !busy && setConfirming(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remplacer vos données ?</DialogTitle>
            <DialogDescription>
              Les périodes, demi-journées, réglages et le lieu de travail actuels seront
              définitivement remplacés par les données de démo.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={busy}>
                Annuler
              </Button>
            </DialogClose>
            <Button variant="destructive" disabled={busy} onClick={load}>
              Remplacer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
