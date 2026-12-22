import { cx } from './ui'
import { ROUTE_IDS, type Route } from '../routes'
import { LANGS, useI18n } from '../i18n/I18nContext'
import { THEME_PREFS, useTheme } from '../theme/ThemeContext'
import { VoiceSettings } from './VoiceSettings'
import { HeartIcon, MoonIcon, SunIcon, SystemIcon } from './Icons'

const KOFI_URL = 'https://ko-fi.com/kynothan'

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
              'h-8 cursor-pointer px-2 text-[11px] font-semibold tracking-wider uppercase transition-colors sm:h-9 sm:px-2.5',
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
              'grid h-8 w-8 cursor-pointer place-items-center transition-colors sm:h-9 sm:w-9',
              active ? 'bg-ink text-paper' : 'text-muted hover:text-ink',
            )}
          >
            <Icon className="h-[15px] w-[15px] sm:h-4 sm:w-4" />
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
          className="group flex shrink-0 cursor-pointer items-center gap-2.5 text-left"
          aria-label={t.nav.homeAria}
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[3px] bg-shu font-serif text-[18px] leading-none font-bold text-on-shu">
            学
          </span>
          <span className="hidden min-w-0 leading-tight min-[420px]:block">
            <span className="block font-serif text-[17px] font-semibold tracking-tight whitespace-nowrap text-ink">
              JPStudy
            </span>
            <span className="hidden text-[10px] font-medium tracking-[0.16em] whitespace-nowrap text-faint uppercase min-[480px]:block">
              {t.nav.brandSub}
            </span>
          </span>
        </button>

        <a
          href={KOFI_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.nav.supportAria}
          title={t.nav.supportAria}
          className="hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-[3px] border border-shu/55 bg-shu/[0.10] px-3 text-xs font-semibold text-shu transition-colors hover:bg-shu hover:text-on-shu lg:inline-flex"
        >
          <HeartIcon className="h-4 w-4 shrink-0" />
          {t.nav.support}
        </a>

        <nav className="ml-auto hidden items-center self-stretch lg:flex" aria-label={t.nav.mainAria}>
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

        <div className="ml-auto flex shrink-0 items-center gap-1.5 lg:ml-3">
          <a
            href={KOFI_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.nav.supportAria}
            title={t.nav.supportAria}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[3px] border border-shu/55 bg-shu/[0.10] px-2 text-xs font-semibold text-shu transition-colors hover:bg-shu hover:text-on-shu sm:h-9 sm:px-2.5 lg:hidden"
          >
            <HeartIcon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">{t.nav.support}</span>
          </a>
          <LangSwitch />
          <ThemeSwitch />
          <VoiceSettings />
        </div>
      </div>
    </header>
  )
}
