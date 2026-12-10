import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react'
import { GithubIcon, LinkedinIcon, XIcon } from './BrandIcons'
import SeasonalPagodaAscii from './SeasonalPagodaAscii'
import { getFooterFloorColors, getSeamlessSkyBridge } from './pagodaAsciiEngine'
import { useLanguage } from '../i18n/LanguageContext'

const NAV_LINKS = [
  { key: 'nav.home', href: '#home' },
  { key: 'nav.about', href: '#about' },
  { key: 'nav.projects', href: '#projects' },
  { key: 'nav.skills', href: '#skills' },
  { key: 'nav.contact', href: '#contact' },
]

const SOCIAL_LINKS = [
  { label: 'GitHub', href: 'https://github.com/Kndy26', icon: GithubIcon },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/kennedy-wang-67616a370/?locale=in',
    icon: LinkedinIcon,
  },
  { label: 'X', href: 'https://twitter.com/Kennnn26', icon: XIcon },
  { label: 'Email', href: 'mailto:kennedywang2005@gmail.com', icon: Mail, isMail: true },
]

export default function Footer({
  season = 'autumn',
  timePhase = 'dusk',
  clockLabel = '',
  darkMode = false,
}) {
  const { t } = useLanguage()
  const currentYear = new Date().getFullYear()
  const { floorHex, floorRgb } = getFooterFloorColors(season, timePhase)
  const { seamHex } = getSeamlessSkyBridge(season, timePhase, darkMode)
  const [fr, fg, fb] = floorRgb

  const scrollToSection = (e, href) => {
    e.preventDefault()
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer
      className="relative overflow-hidden transition-colors duration-700"
      style={{ backgroundColor: floorHex }}
    >
      {/* Zone 1: Scenic Pagoda Halftone ASCII Horizon (synced with Hero season & time) */}
      <div className="relative w-full h-[260px] sm:h-[330px] md:h-[380px] lg:h-[420px] overflow-hidden">
        <SeasonalPagodaAscii season={season} timePhase={timePhase} darkMode={darkMode} />

        {/* Whisper-thin seam feather matching Contact's exact bottom edge color */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-8 sm:h-10"
          style={{
            background: `linear-gradient(to bottom, ${seamHex} 0%, transparent 100%)`,
          }}
        />

        {/* Smooth pond-to-floor scrim dissolving only the lower pond into the navigation base */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-24"
          style={{
            background: `linear-gradient(to bottom, rgba(${fr}, ${fg}, ${fb}, 0) 0%, rgba(${fr}, ${fg}, ${fb}, 0.58) 56%, rgb(${fr}, ${fg}, ${fb}) 100%)`,
          }}
        />
      </div>

      {/* Zone 2: Grounded Navigation Floor (high-contrast calm surface, zero text collision) */}
      <div className="relative z-10 section-padding">
        <div className="section-container pt-6 pb-10 sm:pb-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-0 items-start">
            {/* Column 1: Brand Identity & Live Synced Scene Status */}
            <div className="md:col-span-5 md:pr-8 lg:pr-10 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="font-headline font-bold text-lg tracking-tight text-[#F4EAE2]">
                  Kennedy Wang
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#52C99D]" aria-hidden="true" />
              </div>

              <p className="text-sm leading-relaxed text-[#C6D0E3] max-w-sm">
                {t('footer.tagline')}
              </p>

              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#95A3BE] pt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>{t('footer.location')}</span>
                <span className="opacity-45" aria-hidden="true">•</span>
                <span>{t(`hero.scenery.${season}`)}</span>
                <span className="opacity-45" aria-hidden="true">·</span>
                <span>{t(`hero.scenery.${timePhase}`)}</span>
                {clockLabel && (
                  <>
                    <span className="opacity-45" aria-hidden="true">·</span>
                    <span>{clockLabel}</span>
                  </>
                )}
              </p>
            </div>

            {/* Column 2: Quick Navigation (separated by vertical hairline on desktop) */}
            <div className="md:col-span-4 md:px-8 lg:px-10 md:border-l md:border-white/12">
              <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#95A3BE] mb-4">
                {t('footer.exploreHeading')}
              </h2>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => scrollToSection(e, link.href)}
                      className="text-sm font-medium text-[#E4EAF5] hover:text-[#ECC8B8] transition-colors"
                    >
                      {t(link.key)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Social Channels & Back to Top */}
            <div className="md:col-span-3 md:pl-8 lg:pl-10 md:border-l md:border-white/12 flex flex-col justify-between gap-5">
              <div>
                <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#95A3BE] mb-4">
                  {t('footer.connectHeading')}
                </h2>
                <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                  {SOCIAL_LINKS.map((s) => (
                    <li key={s.label}>
                      <a
                        href={s.href}
                        target={s.isMail ? undefined : '_blank'}
                        rel={s.isMail ? undefined : 'noopener noreferrer'}
                        className="group inline-flex items-center gap-2 text-sm font-medium text-[#E4EAF5] hover:text-[#ECC8B8] transition-colors"
                      >
                        <s.icon size={14} aria-hidden="true" className="text-[#95A3BE] group-hover:text-[#ECC8B8] transition-colors shrink-0" />
                        <span>{s.label}</span>
                        {!s.isMail && (
                          <ArrowUpRight
                            size={12}
                            aria-hidden="true"
                            className="opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                          />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Attribution Strip */}
          <div className="mt-9 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left text-xs text-[#9AA8C2]">
              <p>© {currentYear} {t('footer.rights')}</p>
              <span className="hidden sm:inline opacity-40" aria-hidden="true">•</span>
              <p className="text-[#8796B3]">
                {t('footer.asciiCredit')}{' '}
                <a
                  href="https://github.com/kailashsr38/ascii-magic-art"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-white/25 underline-offset-4 hover:text-[#ECC8B8] hover:decoration-[#ECC8B8]/60 transition-colors"
                >
                  ascii-magic-art
                </a>{' '}
                (MIT)
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="tactile-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 bg-white/[0.06] text-xs font-medium text-[#E8EEF8] hover:bg-white/[0.12] hover:border-white/28 transition-colors cursor-pointer"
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
