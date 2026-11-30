import { useEffect, useState } from 'react'
import type {
  DemoDataService,
  HolidayZone,
  Settings,
  SettingsService,
  Weekday,
  WorkplaceService,
} from '@/services'
import { dayGoalMs, formatDuration, halfDayGoalMs, SettingsError } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'
import { Input } from '@/presentation/components/ui/input'
import { Label } from '@/presentation/components/ui/label'
import { AutomationHelp } from '@/presentation/AutomationHelp'
import { DemoDataSetting } from '@/presentation/DemoDataSetting'
import { ThemeSetting } from '@/presentation/ThemeSetting'
import { WorkplaceSetting } from '@/presentation/WorkplaceSetting'

const HOUR = 60 * 60 * 1000

const WEEK: { day: Weekday; short: string; name: string }[] = [
  { day: 1, short: 'L', name: 'Lundi' },
  { day: 2, short: 'M', name: 'Mardi' },
  { day: 3, short: 'M', name: 'Mercredi' },
  { day: 4, short: 'J', name: 'Jeudi' },
  { day: 5, short: 'V', name: 'Vendredi' },
  { day: 6, short: 'S', name: 'Samedi' },
  { day: 0, short: 'D', name: 'Dimanche' },
]

const toHoursText = (ms: number) => String(Math.round((ms / HOUR) * 100) / 100).replace('.', ',')
const parseHours = (text: string) => Number(text.trim().replace(',', '.')) * HOUR

const ZONES: { zone: HolidayZone; label: string }[] = [
  { zone: 'metropole', label: 'France métropolitaine' },
  { zone: 'alsace-moselle', label: 'Alsace-Moselle' },
]

type Status = { kind: 'saved' } | { kind: 'error'; message: string } | null

type Props = {
  settings: SettingsService
  workplace?: WorkplaceService
  demo?: { service: DemoDataService; onLoaded: () => void }
}

export function SettingsScreen({ settings, workplace, demo }: Props) {
  const [goalText, setGoalText] = useState<string | null>(null)
  const [workDays, setWorkDays] = useState<Weekday[]>([])
  const [holidayZone, setHolidayZone] = useState<HolidayZone>('metropole')
  const [autoStartOnOpen, setAutoStartOnOpen] = useState(false)
  const [status, setStatus] = useState<Status>(null)

  useEffect(() => {
    let cancelled = false
    settings.get().then((saved) => {
      if (cancelled) return
      setGoalText(toHoursText(saved.weeklyGoalMs))
      setWorkDays(saved.workDays)
      setHolidayZone(saved.holidayZone)
      setAutoStartOnOpen(saved.autoStartOnOpen)
    })
    return () => {
      cancelled = true
    }
  }, [settings])

  if (goalText === null) return null

  const draft: Settings = {
    weeklyGoalMs: parseHours(goalText),
    workDays,
    holidayZone,
    autoStartOnOpen,
  }
  const draftIsValid = Number.isFinite(draft.weeklyGoalMs) && draft.weeklyGoalMs > 0

  function toggleDay(day: Weekday) {
    setStatus(null)
    setWorkDays((days) => (days.includes(day) ? days.filter((d) => d !== day) : [...days, day]))
  }

  /** Saved at once, on top of the stored settings: the other fields keep their own Save button. */
  async function changeAutoStartOnOpen(enabled: boolean) {
    setAutoStartOnOpen(enabled)
    await settings.save({ ...(await settings.get()), autoStartOnOpen: enabled })
  }

  async function save() {
    try {
      const saved = await settings.save(draft)
      setWorkDays(saved.workDays)
      setStatus({ kind: 'saved' })
    } catch (error) {
      if (!(error instanceof SettingsError)) throw error
      setStatus({ kind: 'error', message: error.message })
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Réglages</h1>

      <Card>
        <CardHeader>
          <CardTitle>Temps de travail</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="weekly-goal">Objectif hebdomadaire (heures)</Label>
            <Input
              id="weekly-goal"
              inputMode="decimal"
              value={goalText}
              onChange={(event) => {
                setStatus(null)
                setGoalText(event.target.value)
              }}
            />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Jours travaillés</legend>
            <div className="flex justify-between gap-1">
              {WEEK.map(({ day, short, name }) => (
                <Button
                  key={day}
                  aria-label={name}
                  aria-pressed={workDays.includes(day)}
                  variant={workDays.includes(day) ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => toggleDay(day)}
                >
                  {short}
                </Button>
              ))}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Jours fériés</legend>
            <div className="grid grid-cols-2 gap-2">
              {ZONES.map(({ zone, label }) => (
                <Button
                  key={zone}
                  aria-pressed={holidayZone === zone}
                  variant={holidayZone === zone ? 'default' : 'outline'}
                  onClick={() => {
                    setStatus(null)
                    setHolidayZone(zone)
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>
          </fieldset>

          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-muted-foreground">Objectif jour</dt>
            <dd className="text-right tabular-nums">
              <output aria-label="Objectif jour">
                {draftIsValid ? formatDuration(dayGoalMs(draft)) : '—'}
              </output>
            </dd>
            <dt className="text-muted-foreground">Objectif demi-journée</dt>
            <dd className="text-right tabular-nums">
              <output aria-label="Objectif demi-journée">
                {draftIsValid ? formatDuration(halfDayGoalMs(draft)) : '—'}
              </output>
            </dd>
          </dl>

          <Button onClick={save}>Enregistrer</Button>
          {status?.kind === 'saved' && (
            <p role="status" className="text-sm text-success">
              Réglages enregistrés
            </p>
          )}
          {status?.kind === 'error' && (
            <p role="alert" className="text-sm text-destructive">
              {status.message}
            </p>
          )}
        </CardContent>
      </Card>

      {workplace && <WorkplaceSetting workplace={workplace} />}
      {workplace && (
        <AutomationHelp
          url={`${window.location.origin}/?action=start`}
          onOpen={{ enabled: autoStartOnOpen, onChange: changeAutoStartOnOpen }}
        />
      )}

      <ThemeSetting />

      {demo && <DemoDataSetting demo={demo.service} onLoaded={demo.onLoaded} />}
    </>
  )
}
