import { useState } from 'react'
import { Button } from '@/presentation/components/ui/button'
import { CardContent } from '@/presentation/components/ui/card'
import { SettingsSection } from '@/presentation/SettingsSection'
import { getThemePreference, setThemePreference, type ThemePreference } from '@/presentation/theme'

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
  { value: 'system', label: 'Système' },
]

export function ThemeSetting() {
  const [preference, setPreference] = useState<ThemePreference>(getThemePreference)

  function change(next: ThemePreference) {
    setPreference(next)
    setThemePreference(next)
  }

  return (
    <SettingsSection title="Apparence">
      <CardContent>
        <div role="group" aria-label="Thème" className="flex gap-1 rounded-lg bg-secondary p-1">
          {OPTIONS.map(({ value, label }) => (
            <Button
              key={value}
              variant="ghost"
              aria-pressed={preference === value}
              onClick={() => change(value)}
              className="h-11 flex-1 text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm dark:aria-pressed:bg-background"
            >
              {label}
            </Button>
          ))}
        </div>
      </CardContent>
    </SettingsSection>
  )
}
