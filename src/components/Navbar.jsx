import { useState, useEffect, useRef } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Sun, Moon, ChevronDown } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

const navKeys = [
  { key: 'nav.home', href: '#home' },
  { key: 'nav.about', href: '#about' },
  { key: 'nav.projects', href: '#projects' },
  { key: 'nav.skills', href: '#skills' },
  { key: 'nav.contact', href: '#contact' },
]

const languages = [
  { code: 'en', label: 'EN' },
  { code: 'id', label: 'ID' },
]

function LangDropdown({ lang, setLang, onDarkHero, className = '' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Change language"
        className={`flex items-center gap-1 px-2.5 py-2 rounded-lg font-mono text-xs font-medium tracking-wide transition-colors cursor-pointer ${
          onDarkHero
            ? 'text-[#F4EAE2]/85 hover:bg-white/10'
            : 'text-ink-muted hover:text-ink hover:bg-accent-soft'
        }`}
      >
        {lang.toUpperCase()}
        <ChevronDown
          size={12}
          aria-hidden="true"
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <Motion.div
            initial={{ opacity: 0, y: -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            role="listbox"
            className="absolute right-0 top-full mt-1.5 w-24 bg-elevated border border-border rounded-xl shadow-lg overflow-hidden z-50"
          >
            {languages.map((l) => (
              <button
                key={l.code}
                type="button"
                role="option"
                aria-selected={lang === l.code}
                onClick={() => {
                  setLang(l.code)
                  setOpen(false)
                }}
                className={`w-full text-left px-3 py-2 font-mono text-xs font-medium transition-colors cursor-pointer ${
                  lang === l.code
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-muted hover:bg-surface hover:text-ink'
                }`}
              >
                {l.label}
              </button>
            ))}
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Navbar({ darkMode, setDarkMode, heroIsDark = false }) {
  const { lang, setLang, t } = useLanguage()
  const [scrolled, setScrolled] = useState(false)
  const [inDarkContact, setInDarkContact] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24)
      const contactEl = document.getElementById('contact')
      if (contactEl) {
        const top = contactEl.getBoundingClientRect().top
        const reachedContact = top <= 96
        setInDarkContact(heroIsDark && !darkMode && reachedContact)
        if (reachedContact) setActiveSection('contact')
      } else {
        setInDarkContact(false)
      }
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [heroIsDark, darkMode])

  useEffect(() => {
    const ids = navKeys.map((l) => l.href.replace('#', ''))
    const observers = []

    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id)
        },
        { rootMargin: '-40% 0px -55% 0px' }
      )
      obs.observe(el)
      observers.push(obs)
    })

    return () => observers.forEach((o) => o.disconnect())
  }, [])

  const handleClick = (e, href) => {
    e.preventDefault()
    setMobileOpen(false)
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
  }

  // When unscrolled at the very top, adapt link colors to the active Hero sky
  const onDarkHero = !scrolled && !mobileOpen && heroIsDark
  const onLightHero = !scrolled && !mobileOpen && !heroIsDark

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        inDarkContact ? 'dark ' : ''
      }${
        scrolled || mobileOpen
          ? 'bg-bg/85 backdrop-blur-xl border-b border-border/80 shadow-xs'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <nav className="section-padding" aria-label="Main navigation">
        <div className="section-container flex items-center justify-between h-16 md:h-20">
          {/* Brand Logo */}
          <a
            href="#home"
            onClick={(e) => handleClick(e, '#home')}
            className={`font-headline font-bold text-lg tracking-tight transition-colors ${
              onDarkHero
                ? 'text-[#F4EAE2]'
                : onLightHero
                  ? 'text-[#1B2438]'
                  : 'text-ink'
            }`}
          >
            Kennedy Wang
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navKeys.map((link) => {
              const isActive = activeSection === link.href.replace('#', '')
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleClick(e, link.href)}
                  className={`relative px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? onDarkHero
                        ? 'text-[#ECC8B8]'
                        : onLightHero
                          ? 'text-[#3E5079]'
                          : 'text-accent'
                      : onDarkHero
                        ? 'text-[#F4EAE2]/75 hover:text-[#F4EAE2]'
                        : onLightHero
                          ? 'text-[#32405C] hover:text-[#1B2438]'
                          : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {t(link.key)}
                  {isActive && (
                    <Motion.div
                      layoutId="activeNav"
                      className={`absolute bottom-0 left-3.5 right-3.5 h-[2px] rounded-full ${
                        onDarkHero
                          ? 'bg-[#ECC8B8]'
                          : onLightHero
                            ? 'bg-[#3E5079]'
                            : 'bg-accent'
                      }`}
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                </a>
              )
            })}

            {/* Primary Header CTA */}
            <a
              href="#contact"
              onClick={(e) => handleClick(e, '#contact')}
              className={`ml-3 px-4 py-2 text-sm font-medium rounded-xl transition-colors duration-200 cursor-pointer ${
                onDarkHero
                  ? 'bg-[#ECC8B8] text-[#141A2B] hover:bg-[#F5D8CB]'
                  : onLightHero
                    ? 'bg-[#3E5079] text-[#FAF6F2] hover:bg-[#2D3B5B]'
                    : 'bg-accent text-accent-foreground hover:bg-accent-hover'
              }`}
            >
              {t('nav.hireMe')}
            </a>

            {/* Language Switcher */}
            <LangDropdown
              lang={lang}
              setLang={setLang}
              onDarkHero={onDarkHero}
              className="ml-2"
            />

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className={`ml-1 p-2.5 rounded-xl transition-colors cursor-pointer ${
                onDarkHero
                  ? 'text-[#F4EAE2]/85 hover:bg-white/10'
                  : onLightHero
                    ? 'text-[#32405C] hover:bg-[#3E5079]/10'
                    : 'text-ink-muted hover:text-ink hover:bg-accent-soft'
              }`}
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-1">
            <LangDropdown lang={lang} setLang={setLang} onDarkHero={onDarkHero} />
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
                onDarkHero
                  ? 'text-[#F4EAE2]'
                  : onLightHero
                    ? 'text-[#1B2438]'
                    : 'text-ink-muted hover:text-ink'
              }`}
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
                onDarkHero
                  ? 'text-[#F4EAE2]'
                  : onLightHero
                    ? 'text-[#1B2438]'
                    : 'text-ink'
              }`}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <Motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden bg-bg/98 backdrop-blur-xl border-t border-border overflow-hidden"
          >
            <div className="section-padding py-4 flex flex-col gap-1">
              {navKeys.map((link) => {
                const isActive = activeSection === link.href.replace('#', '')
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleClick(e, link.href)}
                    className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-accent bg-accent-soft'
                        : 'text-ink-muted hover:text-ink hover:bg-surface'
                    }`}
                  >
                    {t(link.key)}
                  </a>
                )
              })}
              <a
                href="#contact"
                onClick={(e) => handleClick(e, '#contact')}
                className="mt-2 px-4 py-3 bg-accent text-accent-foreground text-sm font-medium rounded-xl text-center hover:bg-accent-hover transition-colors"
              >
                {t('nav.hireMe')}
              </a>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
