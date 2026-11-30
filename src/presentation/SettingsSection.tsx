import { useId, type ReactNode } from 'react'
import { Card } from '@/presentation/components/ui/card'

/** A titled group of settings: small uppercase heading above a card. */
export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h2
        id={id}
        className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
      >
        {title}
      </h2>
      <Card className="shadow-sm">{children}</Card>
    </section>
  )
}
