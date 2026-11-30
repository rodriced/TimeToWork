import type { ReactNode } from 'react'
import { cn } from '@/presentation/lib/utils'

const SIZE = 216
const STROKE = 14
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

type Props = {
  /** Share of the ring credited by an absence, drawn first. */
  creditRatio: number
  /** Share of the ring worked, drawn after the credit. */
  workedRatio: number
  /** Progress announced to assistive tech (0–100). */
  valueNow: number
  creditClassName?: string
  progressClassName: string
  children: ReactNode
}

function Arc({ ratio, offset, className }: { ratio: number; offset: number; className: string }) {
  if (ratio <= 0) return null
  return (
    <circle
      cx={SIZE / 2}
      cy={SIZE / 2}
      r={RADIUS}
      fill="none"
      strokeWidth={STROKE}
      strokeLinecap="round"
      strokeDasharray={`${ratio * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
      strokeDashoffset={-offset * CIRCUMFERENCE}
      className={cn('transition-[stroke-dasharray] duration-500', className)}
    />
  )
}

export function ProgressRing({
  creditRatio,
  workedRatio,
  valueNow,
  creditClassName = 'stroke-muted-foreground',
  progressClassName,
  children,
}: Props) {
  return (
    <div
      role="progressbar"
      aria-label="Progression du jour"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={valueNow}
      className="relative size-54"
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full -rotate-90" aria-hidden>
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          className="stroke-secondary"
        />
        <Arc ratio={creditRatio} offset={0} className={creditClassName} />
        <Arc ratio={workedRatio} offset={creditRatio} className={progressClassName} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 text-center">
        {children}
      </div>
    </div>
  )
}
