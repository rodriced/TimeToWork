import type { DayKey, Half, HalfDayEntry, HalfDayType } from '@/services'
import { Button } from '@/presentation/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/presentation/components/ui/sheet'
import { DAY_TYPES, HALVES } from '@/presentation/dayTypes'
import { formatDayLabel } from '@/presentation/format'

type Props = {
  day: DayKey
  entries: HalfDayEntry[]
  onSet: (half: Half, type: HalfDayType | null) => Promise<void>
  onClose: () => void
}

export function DaySheet({ day, entries, onSet, onClose }: Props) {
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="pb-[max(1rem,env(safe-area-inset-bottom))]">
        <SheetHeader>
          <SheetTitle className="first-letter:uppercase">{formatDayLabel(day)}</SheetTitle>
          <SheetDescription>Type de chaque demi-journée.</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-4 px-4">
          {HALVES.map(({ half, label }) => {
            const current = entries.find((e) => e.half === half)?.type ?? null
            return (
              <div key={half} role="group" aria-label={label} className="flex flex-col gap-2">
                <span className="text-sm font-medium">{label}</span>
                <div className="flex flex-wrap gap-2">
                  {DAY_TYPES.map(({ type, label: typeLabel, className }) => (
                    <Button
                      key={type}
                      size="sm"
                      variant={current === type ? 'default' : 'outline'}
                      aria-pressed={current === type}
                      onClick={() => onSet(half, type)}
                    >
                      <span className={`size-2.5 rounded-full ${className}`} aria-hidden />
                      {typeLabel}
                    </Button>
                  ))}
                  <Button
                    size="sm"
                    variant={current === null ? 'secondary' : 'ghost'}
                    aria-pressed={current === null}
                    onClick={() => onSet(half, null)}
                  >
                    Aucun
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </SheetContent>
    </Sheet>
  )
}
