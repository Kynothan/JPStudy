import { useI18n } from '../i18n/I18nContext'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="mt-16 border-t border-line sm:mt-20">
      <div className="wrap flex flex-col gap-6 py-9 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-md">
          <div className="flex items-center gap-2.5">
            <span className="grid h-6 w-6 place-items-center rounded-[2px] bg-shu font-serif text-[12px] leading-none font-bold text-on-shu">
              あ
            </span>
            <span className="font-serif text-base font-semibold tracking-tight text-ink">JPStudy</span>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">{t.footer.tagline}</p>
        </div>
        <div className="text-[12px] leading-relaxed text-faint sm:max-w-xs sm:text-right">
          <p>{t.footer.audioCredit}</p>
          <p className="mt-1.5">
            {t.footer.strokesCredit}{' '}
            <a
              href="https://kanjivg.tagaini.net"
              target="_blank"
              rel="noreferrer"
              className="text-muted underline decoration-line-strong underline-offset-2 transition-colors hover:text-ink"
            >
              KanjiVG
            </a>{' '}
            ({t.footer.licence}).
          </p>
        </div>
      </div>
    </footer>
  )
}
