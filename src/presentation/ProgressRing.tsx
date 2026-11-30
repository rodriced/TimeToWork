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
  /** The same progress in words (e.g. "1:30 restant"). */
  valueText: string
  /** How the credit is split (e.g. leave in the morning, RTT in the afternoon), drawn in order. */
  creditSegments?: { weight: number; className: string }[]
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

/** Ring geometry: share the credited arc between segments in proportion to their weights. */
function splitCredit(creditRatio: number, segments: { weight: number; className: string }[]) {
  const total = segments.reduce((sum, s) => sum + s.weight, 0)
  let offset = 0
  return segments.map(({ weight, className }) => {
    const ratio = total === 0 ? 0 : (creditRatio * weight) / total
    const arc = { ratio, offset, className }
    offset += ratio
    return arc
  })
}

export function ProgressRing({
  creditRatio,
  workedRatio,
  valueNow,
  valueText,
  creditSegments = [],
  progressClassName,
  children,
}: Props) {
  return (
    // The progressbar is the drawing only: its children are presentational, so the centre
    // (with its own labelled values) sits beside it.
    <div className="relative size-54">
      <svg
        role="progressbar"
        aria-label="Progression du jour"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={valueNow}
        aria-valuetext={valueText}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="size-full -rotate-90"
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          className="stroke-secondary"
        />
        {splitCredit(creditRatio, creditSegments).map(({ ratio, offset, className }, i) => (
          <Arc key={i} ratio={ratio} offset={offset} className={className} />
        ))}
        <Arc ratio={workedRatio} offset={creditRatio} className={progressClassName} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 text-center">
        {children}
      </div>
    </div>
  )
}
