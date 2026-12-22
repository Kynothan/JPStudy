import type { ButtonHTMLAttributes } from 'react'
import type { Mastery } from '../lib/progress'

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

/** Bouton icône carré (navigation de tracé, actions discrètes) */
export function IconButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cx(
        'grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-[3px] border border-line bg-transparent text-muted transition-colors duration-150 hover:border-ink hover:bg-ink hover:text-paper active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-line disabled:hover:bg-transparent disabled:hover:text-muted sm:h-9 sm:w-9',
        className,
      )}
      {...props}
    />
  )
}

const DOT_STYLES: Record<Mastery, string> = {
  0: 'border border-faint/70 bg-transparent',
  1: 'bg-gold',
  2: 'bg-ai',
  3: 'bg-jade',
}

export function MasteryDot({
  level,
  label,
  className,
}: {
  level: Mastery
  label?: string
  className?: string
}) {
  return (
    <span
      className={cx('block h-[5px] w-[5px] rounded-full', DOT_STYLES[level], className)}
      title={label}
      aria-label={label}
    />
  )
}

/** Quadrillage discret d'une case d'écriture japonaise */
export function GuideGrid({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cx('pointer-events-none absolute inset-0 h-full w-full text-line-strong', className)}
      aria-hidden="true"
    >
      <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" strokeWidth="0.45" strokeDasharray="2.4 2.2" />
      <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" strokeWidth="0.45" strokeDasharray="2.4 2.2" />
    </svg>
  )
}
