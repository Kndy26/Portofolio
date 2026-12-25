import { useState } from 'react'
import { ArrowUpRight, Copy, Check, Mail } from 'lucide-react'
import { GithubIcon, LinkedinIcon, XIcon } from '../components/BrandIcons'
import SectionReveal from '../components/SectionReveal'
import { getSeamlessSkyBridge } from '../components/pagodaAsciiEngine'
import { useLanguage } from '../i18n/LanguageContext'

const EMAIL_ADDRESS = 'kennedywang2005@gmail.com'

const socials = [
  { label: 'GitHub', href: 'https://github.com/Kndy26', icon: GithubIcon },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kennedy-wang-67616a370/?locale=in', icon: LinkedinIcon },
  { label: 'X', href: 'https://twitter.com/Kennnn26', icon: XIcon },
]

export default function Contact({
  season = 'autumn',
  timePhase = 'dusk',
  darkMode = false,
}) {
  const { t } = useLanguage()
  const { contactBg, contactForceDark } = getSeamlessSkyBridge(season, timePhase, darkMode)
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // Fallback: open mail client if clipboard permission is unavailable
      window.location.href = `mailto:${EMAIL_ADDRESS}`
    }
  }

  return (
    <>
      {/* Smooth Fuji twilight-to-night atmospheric bridge from Skills (#f4eae2) into Night Contact (#111625) */}
      {contactForceDark && (
        <div
          aria-hidden="true"
          className="pointer-events-none w-full h-36 sm:h-44 md:h-52"
          style={{
            background:
              'linear-gradient(to bottom, #f4eae2 0%, #ead5cb 16%, #c6b7c2 34%, #7989a7 54%, #3c4d73 74%, #1a233a 90%, #111625 100%)',
          }}
        />
      )}

      <section
        id="contact"
        className={`${
          contactForceDark
            ? 'dark pt-10 pb-28 md:pt-14 md:pb-36'
            : 'pt-24 pb-28 md:pt-32 md:pb-36 border-t border-border/60'
        } section-padding bg-bg text-ink transition-[background] duration-700`}
        style={{ background: contactBg }}
      >
        <div className="section-container">
          <SectionReveal className="max-w-2xl mx-auto text-center space-y-7">
            <div>
              <p className="section-label">{t('contact.label')}</p>
              <h2 className="section-heading">{t('contact.heading')}</h2>
              <p className="mt-4 text-base text-ink-muted leading-relaxed">
                {t('contact.description')}
              </p>
            </div>

            {/* Direct Email Card with One-Click Copy */}
            <div className="mx-auto max-w-lg p-5 rounded-2xl bg-elevated border border-border shadow-xs space-y-3 text-left">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-ink-subtle">
                <Mail size={14} aria-hidden="true" className="text-accent-warm" />
                <span>Direct Email</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="font-mono text-sm sm:text-base font-medium text-ink hover:text-accent transition-colors break-all"
                >
                  {EMAIL_ADDRESS}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-ink hover:border-border-strong transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check size={13} aria-hidden="true" className="text-success" />
                      <span className="text-success">{t('contact.copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} aria-hidden="true" />
                      <span>{t('contact.copyEmail')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-elevated text-sm font-medium text-ink-muted hover:text-ink hover:border-border-strong transition-colors cursor-pointer"
                >
                  <s.icon size={15} />
                  <span>{s.label}</span>
                  <ArrowUpRight
                    size={13}
                    aria-hidden="true"
                    className="text-ink-subtle group-hover:text-accent transition-colors"
                  />
                </a>
              ))}
            </div>
          </SectionReveal>
        </div>
      </section>
    </>
  )
}
