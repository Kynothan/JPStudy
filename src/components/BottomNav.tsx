import { cx } from './ui'
import { ROUTE_IDS, type Route } from '../routes'
import { useI18n } from '../i18n/I18nContext'
import { BookIcon, ChartIcon, GridIcon, PenIcon, QuizIcon } from './Icons'

interface Props {
  route: Route
  onNavigate: (route: Route) => void
}

const NAV_ICONS = {
  kana: GridIcon,
  writing: PenIcon,
  practice: QuizIcon,
  reading: BookIcon,
  progress: ChartIcon,
} as const

/** Barre de navigation basse, façon application mobile (masquée à partir de md). */
export function BottomNav({ route, onNavigate }: Props) {
  const { t } = useI18n()

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-[3px] md:hidden"
      aria-label={t.nav.mainAria}
    >
      <div className="grid grid-cols-5">
        {ROUTE_IDS.map((id) => {
          const active = route === id
          const Icon = NAV_ICONS[id]
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={active ? 'page' : undefined}
              className={cx(
                'relative flex h-[3.6rem] cursor-pointer flex-col items-center justify-center gap-1.5 transition-colors active:bg-ink/[0.05]',
                active ? 'text-ink' : 'text-muted',
              )}
            >
              {active && <span className="absolute inset-x-6 top-0 h-[2px] rounded-b-full bg-shu" />}
              <Icon className={cx('h-[21px] w-[21px]', active && 'text-shu')} />
              <span className={cx('text-[10.5px] leading-none', active ? 'font-semibold' : 'font-medium')}>
                {t.nav[id]}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
