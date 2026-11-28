import { useEffect, useState } from 'react'
import { exampleService, type Example } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/presentation/components/ui/card'
import { Input } from '@/presentation/components/ui/input'
import { Label } from '@/presentation/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/presentation/components/ui/select'
import { toggleTheme } from '@/presentation/theme'

const dayTypes = [
  { label: 'Sur place', className: 'bg-day-onsite' },
  { label: 'Télétravail', className: 'bg-day-remote' },
  { label: 'Congés', className: 'bg-day-leave' },
  { label: 'RTT', className: 'bg-day-rtt' },
  { label: 'Maladie', className: 'bg-day-sick' },
  { label: 'Autre', className: 'bg-day-other' },
  { label: 'Férié', className: 'bg-day-holiday' },
]

// Temporary design system preview, to be removed in lot 1.
export function ExampleView() {
  const [examples, setExamples] = useState<Example[]>([])

  useEffect(() => {
    exampleService.getAll().then(setExamples)
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <Button variant="outline" className="self-end" onClick={toggleTheme}>
        Clair / sombre
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Semaine 48</CardTitle>
          <CardDescription>Objectif 35 h</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-6">
          <Button className="size-28 rounded-full text-lg font-bold">Démarrer</Button>
          <p className="text-3xl font-semibold tabular-nums">
            36:00 <span className="text-success">+1:00</span>
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button>Enregistrer</Button>
        <Button variant="secondary">Annuler</Button>
        <Button variant="ghost">Modifier</Button>
        <Button variant="destructive">Supprimer</Button>
        <Button disabled>Désactivé</Button>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="goal">Objectif hebdomadaire</Label>
          <Input id="goal" defaultValue="35" inputMode="numeric" />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Type de demi-journée</Label>
          <Select defaultValue="Sur place">
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {dayTypes.map((type) => (
                <SelectItem key={type.label} value={type.label}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {dayTypes.map((type) => (
          <span
            key={type.label}
            className="inline-flex items-center gap-2 rounded-full border bg-muted px-3 py-1 text-sm"
          >
            <span className={`size-2.5 rounded-full ${type.className}`} />
            {type.label}
          </span>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">
        {examples.length === 0 ? 'Aucun élément' : `${examples.length} élément(s)`}
      </p>
    </div>
  )
}
