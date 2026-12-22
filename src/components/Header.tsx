import { cx } from './ui'
import { ROUTES, type Route } from '../routes'
import { VoiceSettings } from './VoiceSettings'

interface Props {
  route: Route
  onNavigate: (route: Route) => void
}

export function Header({ route, onNavigate }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:gap-5 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('kana')}
          className="group flex shrink-0 cursor-pointer items-center gap-3 text-left"
          aria-label="JPStudy — accueil"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-shu-400 to-shu-600 font-jp text-lg font-bold text-white shadow-lg shadow-shu-600/30 transition-transform duration-200 group-hover:-rotate-6 sm:h-10 sm:w-10 sm:text-xl">
            あ
          </span>
          <span className="hidden leading-tight min-[430px]:block">
            <span className="block text-[15px] font-bold tracking-tight text-white">JPStudy</span>
            <span className="block text-[10px] font-semibold tracking-[0.2em] text-sumi-500 uppercase">
              Kana · かな
            </span>
          </span>
        </button>

        <nav
          className="ml-auto flex items-center gap-0.5 overflow-x-auto [scrollbar-width:none] sm:gap-1 [&::-webkit-scrollbar]:hidden"
          aria-label="Navigation principale"
        >
          {ROUTES.map((r) => {
            const active = route === r.id
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onNavigate(r.id)}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'relative shrink-0 cursor-pointer rounded-lg px-1.5 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:px-3.5 sm:text-sm',
                  active ? 'bg-white/[0.08] text-white' : 'text-sumi-400 hover:bg-white/[0.04] hover:text-sumi-200',
                )}
              >
                {r.label}
                {active && <span className="absolute inset-x-2.5 -bottom-[13px] h-0.5 rounded-full bg-shu-500 sm:inset-x-3.5" />}
              </button>
            )
          })}
        </nav>

        <VoiceSettings />
      </div>
    </header>
  )
}
