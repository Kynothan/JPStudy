import { cx } from './ui'
import { ROUTE_IDS, type Route } from '../routes'
import { LANGS, useI18n } from '../i18n/I18nContext'
import { THEME_PREFS, useTheme } from '../theme/ThemeContext'
import { VoiceSettings } from './VoiceSettings'
import { MoonIcon, SunIcon, SystemIcon } from './Icons'

interface Props {
  route: Route
  onNavigate: (route: Route) => void
}

const THEME_ICONS = { light: SunIcon, dark: MoonIcon, system: SystemIcon } as const

function LangSwitch() {
  const { lang, setLang, t } = useI18n()
  return (
    <div
      className="flex items-center rounded-[3px] border border-line"
      role="group"
      aria-label={t.lang.groupAria}
    >
      {LANGS.map((l) => {
        const active = lang === l
        return (
          <button
            key={l}
            type="button"
            onClick={() => setLang(l)}
            aria-pressed={active}
            aria-label={t.lang[l]}
            title={t.lang[l]}
            className={cx(
              'h-8 cursor-pointer px-2 text-[11px] font-semibold tracking-wider uppercase transition-colors',
              active ? 'bg-ink text-paper' : 'text-muted hover:text-ink',
            )}
          >
            {l}
          </button>
        )
      })}
    </div>
  )
}

function ThemeSwitch() {
  const { pref, setPref } = useTheme()
  const { t } = useI18n()
  return (
    <div
      className="flex items-center rounded-[3px] border border-line"
      role="group"
      aria-label={t.theme.groupAria}
    >
      {THEME_PREFS.map((id) => {
        const Icon = THEME_ICONS[id]
        const active = pref === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => setPref(id)}
            aria-pressed={active}
            aria-label={t.theme[id]}
            title={t.theme[id]}
            className={cx(
              'grid h-8 w-8 cursor-pointer place-items-center transition-colors',
              active ? 'bg-ink text-paper' : 'text-muted hover:text-ink',
            )}
          >
            <Icon className="h-[15px] w-[15px]" />
          </button>
        )
      })}
    </div>
  )
}

export function Header({ route, onNavigate }: Props) {
  const { t } = useI18n()

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-[3px]">
      <div className="wrap flex h-14 items-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate('kana')}
          className="group flex min-w-0 cursor-pointer items-center gap-2.5 text-left"
          aria-label={t.nav.homeAria}
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[3px] bg-shu font-serif text-[17px] leading-none font-bold text-on-shu">
            あ
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block font-serif text-[17px] font-semibold tracking-tight whitespace-nowrap text-ink">
              JPStudy
            </span>
            <span className="hidden text-[10px] font-medium tracking-[0.16em] whitespace-nowrap text-faint uppercase min-[480px]:block">
              {t.nav.brandSub}
            </span>
          </span>
        </button>

        <nav className="ml-auto hidden items-center self-stretch md:flex" aria-label={t.nav.mainAria}>
          {ROUTE_IDS.map((id) => {
            const active = route === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'flex h-14 cursor-pointer items-center border-b-2 px-4 text-sm transition-colors',
                  active ? 'border-shu text-ink' : 'border-transparent text-muted hover:text-ink',
                )}
              >
                {t.nav[id]}
              </button>
            )
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 md:ml-3">
          <LangSwitch />
          <ThemeSwitch />
          <VoiceSettings />
        </div>
      </div>

      {/* Onglets mobiles */}
      <nav className="wrap grid grid-cols-4 md:hidden" aria-label={t.nav.mainAria}>
        {ROUTE_IDS.map((id) => {
          const active = route === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={active ? 'page' : undefined}
              className={cx(
                'cursor-pointer border-t border-line py-2.5 text-center text-[13px] transition-colors',
                active ? 'font-medium text-ink shadow-[inset_0_2px_0_var(--shu)]' : 'text-muted hover:text-ink',
              )}
            >
              {t.nav[id]}
            </button>
          )
        })}
      </nav>
    </header>
  )
}
