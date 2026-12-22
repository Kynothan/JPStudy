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
      strokeWidth={1.7}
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
      <rect x="6" y="4.5" width="4.2" height="15" rx="0.8" />
      <rect x="13.8" y="4.5" width="4.2" height="15" rx="0.8" />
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

export function ArrowDownIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M12 4.5v15" />
      <path d="m6 13.5 6 6 6-6" />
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

export function KeyboardIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <rect x="3" y="6" width="18" height="12" rx="1.5" />
      <path d="M7 10h.01M10.5 10h.01M14 10h.01M17.5 10h.01M7.5 14h9" />
    </StrokeIcon>
  )
}

export function SunIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </StrokeIcon>
  )
}

export function MoonIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z" />
    </StrokeIcon>
  )
}

export function SystemIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <rect x="3" y="4.5" width="18" height="12" rx="1.5" />
      <path d="M9 20h6M12 16.5V20" />
    </StrokeIcon>
  )
}

export function GridIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" />
    </StrokeIcon>
  )
}

export function QuizIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </StrokeIcon>
  )
}

export function BookIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 6.5C10.2 5.2 7.6 4.6 4.5 4.8v12.8c3.1-.2 5.7.4 7.5 1.7 1.8-1.3 4.4-1.9 7.5-1.7V4.8c-3.1-.2-5.7.4-7.5 1.7Z" />
      <path d="M12 6.5v12.8" />
    </svg>
  )
}

export function GithubIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.53-1.33-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.78 1.2 1.78 1.2 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  )
}

export function HeartIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20.3 4.6 13a4.8 4.8 0 0 1 0-6.8 4.7 4.7 0 0 1 6.7 0l.7.7.7-.7a4.7 4.7 0 0 1 6.7 0 4.8 4.8 0 0 1 0 6.8Z" />
    </svg>
  )
}

export function ChartIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M4 20h16" />
      <path d="M7 20v-6M12 20V8M17 20v-9" />
    </StrokeIcon>
  )
}

export function EyeIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M2.6 12S6.1 5.7 12 5.7 21.4 12 21.4 12 17.9 18.3 12 18.3 2.6 12 2.6 12Z" />
      <circle cx="12" cy="12" r="2.9" />
    </StrokeIcon>
  )
}

export function TrashIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.8 12.2h9.4L17.5 7" />
      <path d="M10.2 10.5v5.2M13.8 10.5v5.2" />
    </StrokeIcon>
  )
}
