import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../lib/cn'
import { PASSING_SCORE } from '../data/domains'

export function Button({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-accent text-onaccent hover:opacity-90',
        variant === 'secondary' && 'border border-line bg-soft text-ink hover:opacity-90',
        variant === 'ghost' && 'border border-line bg-card text-ink hover:bg-soft',
        variant === 'danger' && 'border border-fail/40 bg-failsoft text-fail',
        className,
      )}
      {...props}
    />
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn('rounded-lg border border-line bg-card shadow-card', className)}>{children}</section>
}

export function Pill({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'pass' | 'fail' | 'warn' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium',
        tone === 'neutral' && 'border-line bg-soft text-muted',
        tone === 'pass' && 'border-pass/30 bg-passsoft text-pass',
        tone === 'fail' && 'border-fail/30 bg-failsoft text-fail',
        tone === 'warn' && 'border-warn/30 bg-warnsoft text-warn',
      )}
    >
      {children}
    </span>
  )
}

export function ScaleTrack({ score }: { score: number | null }) {
  const pct = score == null ? 0 : ((score - 100) / 800) * 100
  const passAt = ((PASSING_SCORE - 100) / 800) * 100
  return (
    <div>
      <div className="relative h-2 rounded-full bg-line">
        <div className="absolute inset-y-0 left-0 rounded-full bg-accent" style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
        <div className="absolute top-[-3px] h-[14px] w-px bg-warn" style={{ left: `${passAt}%` }} title="Pass line, 750" />
      </div>
      <div className="relative mt-1 h-4 text-[11px] text-faint">
        <span>100</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${passAt}%` }}>
          750 pass
        </span>
        <span className="absolute right-0">900</span>
      </div>
    </div>
  )
}

export function MasteryBar({ value }: { value: number | null }) {
  const pct = value == null ? 0 : Math.round(value * 100)
  return (
    <div className="h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
      <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string
  children: ReactNode
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-ink/40" aria-label="Close dialog" onClick={onClose} />
      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-line bg-card p-5 shadow-card">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button className="text-sm text-muted" onClick={onClose}>
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
