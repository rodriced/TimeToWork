import { useEffect, useState } from 'react'
import { LocateFixed } from 'lucide-react'
import type { Workplace, WorkplaceService } from '@/services'
import { formatCoordinates, WorkplaceError } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'
import { Input } from '@/presentation/components/ui/input'
import { Label } from '@/presentation/components/ui/label'

const parseNumber = (text: string) => Number(text.trim().replace(',', '.'))

export function WorkplaceSetting({ workplace }: { workplace: WorkplaceService }) {
  const [current, setCurrent] = useState<Workplace | undefined>()
  const [radius, setRadius] = useState('100')
  const [address, setAddress] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    workplace.get().then((saved) => {
      if (cancelled || !saved) return
      setCurrent(saved)
      setRadius(String(saved.radiusM))
    })
    return () => {
      cancelled = true
    }
  }, [workplace])

  async function run(save: (radiusM: number) => Promise<Workplace>) {
    setBusy(true)
    setError(null)
    try {
      setCurrent(await save(parseNumber(radius)))
    } catch (caught) {
      if (!(caught instanceof WorkplaceError)) throw caught
      setError(caught.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lieu de travail</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {current ? (
          <p aria-label="Lieu enregistré" className="text-sm">
            <span className="font-medium">{current.label}</span>
            <br />
            <span className="text-muted-foreground tabular-nums">
              {formatCoordinates(current)} · rayon {current.radiusM} m
            </span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Aucun lieu enregistré.</p>
        )}

        <div className="flex flex-col gap-2">
          <Label htmlFor="workplace-radius">Rayon (mètres)</Label>
          <Input
            id="workplace-radius"
            inputMode="numeric"
            value={radius}
            onChange={(event) => setRadius(event.target.value)}
          />
        </div>

        <Button disabled={busy} onClick={() => run((r) => workplace.saveFromPosition(r))}>
          <LocateFixed /> Utiliser ma position
        </Button>

        <div className="flex flex-col gap-2">
          <Label htmlFor="workplace-address">Adresse</Label>
          <Input
            id="workplace-address"
            autoComplete="street-address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => run((r) => workplace.saveFromAddress(address, r))}
          >
            Valider l'adresse
          </Button>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Coordonnées GPS</legend>
          <div className="grid grid-cols-2 gap-2">
            <Input
              aria-label="Latitude"
              placeholder="Latitude"
              inputMode="decimal"
              value={latitude}
              onChange={(event) => setLatitude(event.target.value)}
            />
            <Input
              aria-label="Longitude"
              placeholder="Longitude"
              inputMode="decimal"
              value={longitude}
              onChange={(event) => setLongitude(event.target.value)}
            />
          </div>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() =>
              run((r) =>
                workplace.saveFromCoordinates(
                  { latitude: parseNumber(latitude), longitude: parseNumber(longitude) },
                  r,
                ),
              )
            }
          >
            Valider les coordonnées
          </Button>
        </fieldset>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
