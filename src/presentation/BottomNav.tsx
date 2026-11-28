import type { LucideIcon } from 'lucide-react'
import { Button } from '@/presentation/components/ui/button'
import { cn } from '@/presentation/lib/utils'

export type NavItem<Id extends string> = { id: Id; label: string; icon: LucideIcon }

type Props<Id extends string> = {
  items: NavItem<Id>[]
  current: Id
  onSelect: (id: Id) => void
}

export function BottomNav<Id extends string>({ items, current, onSelect }: Props<Id>) {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 border-t bg-background pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-md">
        {items.map(({ id, label, icon: Icon }) => (
          <li key={id} className="flex-1">
            <Button
              variant="ghost"
              aria-current={id === current ? 'page' : undefined}
              onClick={() => onSelect(id)}
              className={cn(
                'h-auto min-h-14 w-full flex-col gap-1 rounded-none text-xs text-muted-foreground',
                id === current && 'text-primary',
              )}
            >
              <Icon className="size-5" aria-hidden />
              {label}
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
