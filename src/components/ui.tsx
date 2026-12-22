import type { ButtonHTMLAttributes } from 'react'
import { MASTERY_LABELS, type Mastery } from '../lib/progress'

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

/** Bouton icône rond (navigation, lecture, etc.) */
export function IconButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cx(
        'grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/10 bg-white/[0.03] text-sumi-300 transition-all duration-150 hover:border-shu-400/50 hover:bg-white/[0.07] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-30',
        className,
      )}
      {...props}
    />
  )
}

const DOT_STYLES: Record<Mastery, string> = {
  0: 'bg-white/15',
  1: 'bg-gold-400',
  2: 'bg-ai-400',
  3: 'bg-jade-400',
}

export function MasteryDot({ level, className }: { level: Mastery; className?: string }) {
  return (
    <span
      className={cx('h-1.5 w-1.5 rounded-full', DOT_STYLES[level], className)}
      title={MASTERY_LABELS[level]}
      aria-label={MASTERY_LABELS[level]}
    />
  )
}

export const MASTERY_TILE_STYLES: Record<Mastery, string> = {
  0: 'border-white/[0.06] bg-ink-800/60 text-sumi-600',
  1: 'border-gold-500/30 bg-gold-500/10 text-gold-300',
  2: 'border-ai-500/35 bg-ai-500/10 text-ai-300',
  3: 'border-jade-400/40 bg-jade-500/15 text-jade-300',
}

/** Quadrillage discret d'une case d'écriture japonaise */
export function GuideGrid({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cx('pointer-events-none absolute inset-0 h-full w-full text-white/[0.07]', className)}
      aria-hidden="true"
    >
      <line x1="50" y1="3" x2="50" y2="97" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 2.5" />
      <line x1="3" y1="50" x2="97" y2="50" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 2.5" />
    </svg>
  )
}
