import { useI18n } from '../i18n/I18nContext'
import { GithubIcon, HeartIcon } from './Icons'

const AUTHOR_URL = 'https://kynothan.com'
const GITHUB_URL = 'https://github.com/Kynothan/JPStudy'
const KOFI_URL = 'https://ko-fi.com/kynothan'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="mt-16 border-t border-line sm:mt-20">
      <div className="wrap grid gap-7 py-9 sm:grid-cols-[1fr_auto] sm:items-start">
        <div className="max-w-md">
          <div className="flex items-center gap-2.5">
            <span className="grid h-6 w-6 place-items-center rounded-[2px] bg-shu font-serif text-[13px] leading-none font-bold text-on-shu">
              学
            </span>
            <span className="font-serif text-base font-semibold tracking-tight text-ink">JPStudy</span>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">{t.footer.tagline}</p>
        </div>

        <div className="flex flex-col gap-3 text-[12px] leading-relaxed text-faint sm:items-end sm:text-right">
          <a
            href={KOFI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 rounded-[3px] border border-shu/45 bg-shu/[0.06] px-3 py-1.5 text-xs font-medium text-shu transition-colors hover:bg-shu hover:text-on-shu"
          >
            <HeartIcon className="h-3.5 w-3.5" />
            {t.footer.support}
          </a>

          <p>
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

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:justify-end">
            <span>
              {t.footer.createdBy}{' '}
              <a
                href={AUTHOR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-muted underline decoration-line-strong underline-offset-2 transition-colors hover:text-ink"
              >
                Kynothan
              </a>
            </span>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.footer.sourceAria}
              title={t.footer.sourceAria}
              className="inline-flex h-7 w-7 items-center justify-center rounded-[3px] text-muted transition-colors hover:bg-ink/[0.06] hover:text-ink"
            >
              <GithubIcon className="h-[15px] w-[15px]" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
