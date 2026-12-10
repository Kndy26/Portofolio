import { useState, useEffect } from 'react'

import { LanguageProvider } from './i18n/LanguageContext'
import { getLocalSeason, getLocalTimePhase } from './components/sceneryThemes'

import Navbar from './components/Navbar'
import ScrollProgress from './components/ScrollProgress'
import Footer from './components/Footer'

import Hero from './sections/Hero'
import About from './sections/About'
import Projects from './sections/Projects'
import Skills from './sections/Skills'
import Contact from './sections/Contact'

export default function App() {
  const [season, setSeason] = useState(() => getLocalSeason())
  const [timeSelection, setTimeSelection] = useState('auto')
  const [autoPhase, setAutoPhase] = useState(() => getLocalTimePhase())
  const [clockLabel, setClockLabel] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  )
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('theme')
      if (stored) return stored === 'dark'
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return false
  })

  useEffect(() => {
    const updateClock = () => {
      const now = new Date()
      setAutoPhase(getLocalTimePhase(now))
      setClockLabel(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }
    const timer = setInterval(updateClock, 30000)
    return () => clearInterval(timer)
  }, [])

  const effectiveTime = timeSelection === 'auto' ? autoPhase : timeSelection
  const heroIsDark = effectiveTime === 'night'

  useEffect(() => {
    const root = document.documentElement
    if (darkMode) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    document.documentElement.dataset.season = season
  }, [season])

  return (
    <LanguageProvider>
      <ScrollProgress />
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} heroIsDark={heroIsDark} />
      <main>
        <Hero
          season={season}
          onSeasonChange={setSeason}
          timeSelection={timeSelection}
          onTimeSelectionChange={setTimeSelection}
          effectiveTime={effectiveTime}
          clockLabel={clockLabel}
        />
        <About />
        <Projects season={season} />
        <Skills />
        <Contact
          season={season}
          timePhase={effectiveTime}
          darkMode={darkMode}
        />
      </main>
      <Footer
        season={season}
        timePhase={effectiveTime}
        clockLabel={clockLabel}
        darkMode={darkMode}
      />
    </LanguageProvider>
  )
}
