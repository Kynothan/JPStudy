import type { ReactNode } from 'react'
import { cx } from './ui'

interface IconProps {
  className?: string
}

function StrokeIcon({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx('h-5 w-5 shrink-0', className)}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function SpeakerIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </StrokeIcon>
  )
}

export function PlayIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cx('h-5 w-5 shrink-0', className)} aria-hidden="true">
      <path d="M8 5.3v13.4c0 .6.7 1 1.2.7l10.4-6.7c.5-.3.5-1 0-1.3L9.2 4.6c-.5-.3-1.2 0-1.2.7Z" />
    </svg>
  )
}

export function PauseIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cx('h-5 w-5 shrink-0', className)} aria-hidden="true">
      <rect x="6" y="4.5" width="4.2" height="15" rx="1.2" />
      <rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" />
    </svg>
  )
}

export function ResetIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.4" />
      <path d="M3.5 4v4.4H8" />
    </StrokeIcon>
  )
}

export function PenIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M4 20h4.5L20 8.5a2.1 2.1 0 0 0-3-3L4.5 17 4 20Z" />
      <path d="M15 6.5l2.5 2.5" />
    </StrokeIcon>
  )
}

export function ChevronLeftIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M14.5 5.5 8 12l6.5 6.5" />
    </StrokeIcon>
  )
}

export function ChevronRightIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M9.5 5.5 16 12l-6.5 6.5" />
    </StrokeIcon>
  )
}

export function CheckIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />
    </StrokeIcon>
  )
}

export function XIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </StrokeIcon>
  )
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M4.5 12h15" />
      <path d="m13.5 6 6 6-6 6" />
    </StrokeIcon>
  )
}

export function SparkIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.5l-1.9-5.7L4.5 11l5.6-2L12 3.5Z" />
      <path d="M19 3v3M17.5 4.5h3" />
    </StrokeIcon>
  )
}

export function KeyboardIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <rect x="3" y="6" width="18" height="12" rx="2.5" />
      <path d="M7 10h.01M10.5 10h.01M14 10h.01M17.5 10h.01M7.5 14h9" />
    </StrokeIcon>
  )
}
