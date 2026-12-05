import { ArrowUp } from 'lucide-react'
import { GithubIcon, LinkedinIcon, XIcon } from './BrandIcons'
import { useLanguage } from '../i18n/LanguageContext'

export default function Footer() {
  const { t } = useLanguage()
  const currentYear = new Date().getFullYear()

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="border-t border-border bg-surface">
      <div className="section-padding">
        <div className="section-container py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <span className="font-headline font-bold text-sm text-ink">Kennedy Wang</span>
            <span className="hidden sm:inline text-border-strong" aria-hidden="true">•</span>
            <p className="text-sm text-ink-muted">
              © {currentYear} {t('footer.rights')}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="https://github.com/Kndy26"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-bg transition-colors"
              aria-label="GitHub"
            >
              <GithubIcon size={17} />
            </a>
            <a
              href="https://www.linkedin.com/in/kennedy-wang-67616a370/?locale=in"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-bg transition-colors"
              aria-label="LinkedIn"
            >
              <LinkedinIcon size={17} />
            </a>
            <a
              href="https://twitter.com/Kennnn26"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-bg transition-colors"
              aria-label="X"
            >
              <XIcon size={17} />
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              className="ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-elevated text-xs font-medium text-ink-muted hover:text-ink hover:border-border-strong transition-colors cursor-pointer"
            >
              <ArrowUp size={13} aria-hidden="true" />
              <span>{t('footer.backToTop')}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
