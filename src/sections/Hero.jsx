import { useEffect, useRef, useState } from 'react'
import { motion as Motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown,
  Sunrise,
  CloudSun,
  Sunset,
  Moon,
  Flower2,
  Sun,
  Leaf,
  Snowflake,
  Clock,
} from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'
import LiveScenery from '../components/LiveScenery'
import { getLocalSeason, getLocalTimePhase } from '../components/sceneryThemes'

const TIME_OPTIONS = [
  { id: 'auto', icon: Clock },
  { id: 'morning', icon: Sunrise },
  { id: 'day', icon: CloudSun },
  { id: 'dusk', icon: Sunset },
  { id: 'night', icon: Moon },
]

const SEASON_OPTIONS = [
  { id: 'spring', icon: Flower2 },
  { id: 'summer', icon: Sun },
  { id: 'autumn', icon: Leaf },
  { id: 'winter', icon: Snowflake },
]

export default function Hero({
  season: controlledSeason,
  onSeasonChange,
  timeSelection: controlledTimeSelection,
  onTimeSelectionChange,
  effectiveTime: controlledEffectiveTime,
  clockLabel: controlledClockLabel,
  onSceneryDarkChange,
}) {
  const { t } = useLanguage()
  const prefersReducedMotion = useReducedMotion()
  const sectionRef = useRef(null)

  const [internalTimeSelection, setInternalTimeSelection] = useState('auto')
  const [internalSeason, setInternalSeason] = useState(() => getLocalSeason())
  const season = controlledSeason ?? internalSeason
  const setSeason = onSeasonChange ?? setInternalSeason
  const timeSelection = controlledTimeSelection ?? internalTimeSelection
  const setTimeSelection = onTimeSelectionChange ?? setInternalTimeSelection
  const [internalClockLabel, setInternalClockLabel] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  )
  const [autoPhase, setAutoPhase] = useState(() => getLocalTimePhase())

  useEffect(() => {
    if (controlledEffectiveTime && controlledClockLabel) return undefined
    const updateClock = () => {
      const now = new Date()
      setAutoPhase(getLocalTimePhase(now))
      setInternalClockLabel(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }
    const timer = setInterval(updateClock, 30000)
    return () => clearInterval(timer)
  }, [controlledEffectiveTime, controlledClockLabel])

  const clockLabel = controlledClockLabel ?? internalClockLabel
  const effectiveTime = controlledEffectiveTime ?? (timeSelection === 'auto' ? autoPhase : timeSelection)
  const isNight = effectiveTime === 'night'

  useEffect(() => {
    onSceneryDarkChange?.(isNight)
  }, [isNight, onSceneryDarkChange])

  const container = prefersReducedMotion
    ? {}
    : {
        hidden: {},
        show: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
      }

  const item = prefersReducedMotion
    ? {}
    : {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
      }

  const scrollTo = (e, selector) => {
    e.preventDefault()
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleGlassMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100
    const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100
    e.currentTarget.style.setProperty('--glass-x', `${x.toFixed(1)}%`)
    e.currentTarget.style.setProperty('--glass-y', `${y.toFixed(1)}%`)
  }

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-[100svh] flex flex-col justify-between pt-28 pb-8 md:pt-32 md:pb-10 section-padding overflow-hidden"
    >
      {/* Live Adaptable 2.5D 4-Season Scenery */}
      <LiveScenery timePhase={effectiveTime} season={season} containerRef={sectionRef} />

      {/* Main Content sitting cleanly in the open sky */}
      <div className="section-container relative z-10 flex-1 flex flex-col justify-center">
        <Motion.div
          variants={container}
          initial={prefersReducedMotion ? false : 'hidden'}
          animate="show"
          className="max-w-3xl mx-auto text-center pb-24 sm:pb-28 md:pb-32"
        >
          {/* Positioning Eyebrow */}
          <Motion.p
            variants={item}
            className={`font-mono text-xs sm:text-[13px] font-medium tracking-[0.18em] uppercase mb-4 transition-colors duration-500 ${
              isNight ? 'text-[#ECC8B8]' : 'text-[#3E5079]'
            }`}
          >
            {t('hero.label')}
          </Motion.p>

          {/* High-contrast Editorial Headline */}
          <Motion.h1
            variants={item}
            className={`font-headline font-bold text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] tracking-[-0.03em] leading-[1.08] text-balance transition-colors duration-500 ${
              isNight ? 'text-[#F4EAE2]' : 'text-[#1B2438]'
            }`}
          >
            {t('hero.titleLine1')}
            <br />
            {t('hero.titleLine2')}{' '}
            <span
              className={`italic font-semibold whitespace-nowrap transition-colors duration-500 ${
                isNight ? 'text-[#ECC8B8]' : 'text-[#B5614E]'
              }`}
            >
              {t('hero.titleHighlight')}.
            </span>
          </Motion.h1>

          {/* Concise Subheadline */}
          <Motion.p
            variants={item}
            className={`mt-6 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed transition-colors duration-500 ${
              isNight ? 'text-[#D3DCEB]' : 'text-[#32405C]'
            }`}
          >
            {t('hero.description')}
          </Motion.p>

          {/* Primary & Secondary CTAs — Apple Liquid Glass + Frosted Glass */}
          <Motion.div
            variants={item}
            className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            <a
              href="#projects"
              onClick={(e) => scrollTo(e, '#projects')}
              onPointerMove={handleGlassMove}
              className={`liquid-glass-btn group inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold tracking-[0.01em] cursor-pointer ${
                isNight ? 'liquid-glass-primary-night' : 'liquid-glass-primary-light'
              }`}
            >
              <span className="relative z-10 inline-flex items-center gap-2">
                {t('hero.viewProjects')}
                <ArrowDown
                  size={16}
                  aria-hidden="true"
                  className="group-hover:translate-y-0.5 transition-transform duration-200"
                />
              </span>
            </a>

            <a
              href="#contact"
              onClick={(e) => scrollTo(e, '#contact')}
              onPointerMove={handleGlassMove}
              className={`liquid-glass-btn inline-flex items-center px-7 py-3.5 text-sm font-semibold tracking-[0.01em] cursor-pointer ${
                isNight ? 'liquid-glass-secondary-night' : 'liquid-glass-secondary-light'
              }`}
            >
              <span className="relative z-10">{t('hero.getInTouch')}</span>
            </a>
          </Motion.div>
        </Motion.div>
      </div>

      {/* Live Scenery Interactive Controls Dock — Apple Frosted Liquid Glass */}
      <div className="section-container relative z-10">
        <div
          onPointerMove={handleGlassMove}
          className={`liquid-glass-dock flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-2.5 rounded-2xl lg:rounded-full ${
            isNight ? 'liquid-glass-dock-night' : 'liquid-glass-dock-light'
          }`}
        >
          {/* Time of day controls */}
          <div className="relative z-10 flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
            <span
              className={`font-mono text-[11px] font-medium uppercase tracking-wider mr-1.5 flex items-center gap-1.5 ${
                isNight ? 'text-[#F4EAE2]/85' : 'text-[#141C2E]/80'
              }`}
            >
              <span>{clockLabel}</span>
              <span className="opacity-45">•</span>
              <span>{t('hero.scenery.timeLabel')}</span>
            </span>
            <div
              className="flex flex-wrap items-center gap-1"
              role="group"
              aria-label={t('hero.scenery.timeLabel')}
            >
              {TIME_OPTIONS.map((opt) => {
                const active = timeSelection === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTimeSelection(opt.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 active:scale-[0.96] cursor-pointer ${
                      active
                        ? isNight
                          ? 'liquid-glass-chip-active-night'
                          : 'liquid-glass-chip-active-light'
                        : isNight
                          ? 'text-[#F4EAE2]/85 hover:text-white hover:bg-white/14 border border-transparent'
                          : 'text-[#141C2E]/80 hover:text-[#141C2E] hover:bg-white/30 border border-transparent'
                    }`}
                  >
                    <opt.icon size={13} aria-hidden="true" />
                    <span>{t(`hero.scenery.${opt.id}`)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 4-Season controls */}
          <div className="relative z-10 flex flex-wrap items-center justify-center sm:justify-end gap-1.5">
            <span
              className={`font-mono text-[11px] font-medium uppercase tracking-wider mr-1 hidden md:inline ${
                isNight ? 'text-[#F4EAE2]/80' : 'text-[#141C2E]/75'
              }`}
            >
              {t('hero.scenery.seasonLabel')}
            </span>
            <div
              className="flex flex-wrap items-center gap-1"
              role="group"
              aria-label={t('hero.scenery.seasonLabel')}
            >
              {SEASON_OPTIONS.map((opt) => {
                const active = season === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSeason(opt.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 active:scale-[0.96] cursor-pointer ${
                      active
                        ? isNight
                          ? 'liquid-glass-chip-active-night'
                          : 'liquid-glass-chip-active-light'
                        : isNight
                          ? 'text-[#F4EAE2]/85 hover:text-white hover:bg-white/14 border border-transparent'
                          : 'text-[#141C2E]/80 hover:text-[#141C2E] hover:bg-white/30 border border-transparent'
                    }`}
                  >
                    <opt.icon size={13} aria-hidden="true" />
                    <span>{t(`hero.scenery.${opt.id}`)}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
