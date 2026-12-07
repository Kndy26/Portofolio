import { useEffect, useRef, useState } from 'react'
import { motion as Motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ChevronDown, ChevronUp, ExternalLink, Layers, Sparkles } from 'lucide-react'
import { GithubIcon } from '../components/BrandIcons'
import SectionReveal from '../components/SectionReveal'
import ProjectKineticVisual from '../components/projects/ProjectKineticVisual'
import ProjectCaseStudyModal from '../components/projects/ProjectCaseStudyModal'
import GitHubArchiveStrip from '../components/projects/GitHubArchiveStrip'
import { FEATURED_PROJECTS, FEATURED_REPO_URLS } from '../data/projectsData'
import { useLanguage } from '../i18n/LanguageContext'
import { fetchGitHubLanguages, fetchGitHubProjects } from './githubProjects'

const CATEGORY_KEYS = [
  { key: 'projects.filterAll', value: 'All' },
  { key: 'projects.filterWeb', value: 'Web' },
  { key: 'projects.filterMobile', value: 'Mobile' },
  { key: 'projects.filterOther', value: 'Other' },
]

function BentoProjectCard({ project, isPrimarySpotlight, isBentoMode, t, onOpen }) {
  const triggerBtnRef = useRef(null)

  const handleGlassMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100
    const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100
    e.currentTarget.style.setProperty('--glass-x', `${x.toFixed(1)}%`)
    e.currentTarget.style.setProperty('--glass-y', `${y.toFixed(1)}%`)
  }

  const openModal = () => {
    onOpen(project, triggerBtnRef)
  }

  const itemKey = `projects.items.${project.slug}`
  const role = t(`${itemKey}.role`)
  const description = t(`${itemKey}.description`)
  const rawHighlights = t(`${itemKey}.highlights`)
  const firstHighlight = Array.isArray(rawHighlights) ? rawHighlights[0] : null

  const spanClass = isBentoMode ? project.bentoSpan : ''
  const useHorizontalSplit = isBentoMode && isPrimarySpotlight

  return (
    <article
      onPointerMove={handleGlassMove}
      onClick={openModal}
      className={`bento-glass-card group cursor-pointer flex flex-col ${
        useHorizontalSplit ? 'lg:grid lg:grid-cols-12' : ''
      } ${spanClass}`}
    >
      {/* Bespoke Coded Kinetic Visual Header */}
      <div
        className={`relative overflow-hidden ${
          useHorizontalSplit
            ? 'lg:col-span-6 xl:col-span-7 min-h-[250px] sm:min-h-[290px] lg:min-h-[340px] border-b lg:border-b-0 lg:border-r border-border/60'
            : 'aspect-[16/10] border-b border-border/60'
        }`}
      >
        <ProjectKineticVisual
          visualId={project.visualId}
          palette={project.palette}
          className="h-full w-full"
        />

        {/* Flagship badge */}
        {project.flagship && (
          <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-[#111625]/72 backdrop-blur-md px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#F4EAE2] shadow-sm">
            <Sparkles size={11} className="text-[#ECC8B8]" aria-hidden="true" />
            <span>
              {project.flagship === 'primary'
                ? t('projects.flagshipPrimary')
                : t('projects.flagshipSecondary')}
            </span>
          </div>
        )}
      </div>

      {/* Editorial Content Body */}
      <div
        className={`relative z-10 flex flex-1 flex-col p-5 sm:p-6 ${
          useHorizontalSplit ? 'lg:col-span-6 xl:col-span-5 lg:p-7 justify-between' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] font-medium text-accent-warm truncate">
              {role}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-[10px] text-ink-subtle">{project.year}</span>
              <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-surface/90 text-ink-muted border border-border">
                {project.category}
              </span>
            </div>
          </div>

          <h3
            className={`mt-2 font-headline font-bold text-ink tracking-[-0.02em] leading-snug ${
              useHorizontalSplit ? 'text-2xl sm:text-[1.75rem]' : 'text-xl'
            }`}
          >
            {project.title}
          </h3>

          <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-ink-muted">
            {description}
          </p>

          {/* Extra highlight callout for Primary Flagship */}
          {useHorizontalSplit && firstHighlight && (
            <p className="mt-4 rounded-xl border border-border/80 bg-surface/70 px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed text-ink">
              {firstHighlight}
            </p>
          )}
        </div>

        <div className="mt-5">
          {/* Tech Stack Tags */}
          <ul className="flex flex-wrap gap-1.5" aria-label="Technologies used">
            {project.tech.slice(0, 5).map((technology) => (
              <li
                key={technology}
                className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-accent-soft text-accent"
              >
                {technology}
              </li>
            ))}
          </ul>

          {/* Action Row (semantic button + external links with stopPropagation) */}
          <div className="mt-5 pt-4 border-t border-border/80 flex flex-wrap items-center justify-between gap-2.5">
            <button
              ref={triggerBtnRef}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                openModal()
              }}
              className="tactile-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-semibold hover:bg-accent-hover cursor-pointer"
            >
              <Layers size={13} aria-hidden="true" />
              <span>{t('projects.exploreCaseStudy')}</span>
              <ArrowUpRight
                size={13}
                aria-hidden="true"
                className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </button>

            <div className="flex items-center gap-2">
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="tactile-press inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border-strong bg-elevated/90 text-ink text-xs font-medium hover:bg-surface cursor-pointer"
                >
                  <ExternalLink size={13} aria-hidden="true" />
                  <span>{t('projects.liveDemo')}</span>
                </a>
              )}
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${project.title} ${t('projects.code')}`}
                  className="tactile-press inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border-strong bg-elevated/90 text-ink text-xs font-medium hover:bg-surface cursor-pointer"
                >
                  <GithubIcon size={13} />
                  <span className="hidden sm:inline">{t('projects.code')}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Projects({ season = 'spring' }) {
  const { t } = useLanguage()
  const prefersReducedMotion = useReducedMotion()
  const [filter, setFilter] = useState('All')
  const [showAll, setShowAll] = useState(false)
  const [githubProjects, setGitHubProjects] = useState([])
  const [activeProject, setActiveProject] = useState(null)
  const modalReturnFocusRef = useRef(null)
  const revealAnchorRef = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadGitHubProjects() {
      const projects = await fetchGitHubProjects(signal)
      if (signal.aborted) return

      const extraProjects = projects
        .filter(({ github }) => !FEATURED_REPO_URLS.has(github.toLowerCase()))
        .filter(({ github }) => !github.toLowerCase().endsWith('/portofolio'))

      setGitHubProjects(extraProjects)

      for (const { id, languagesUrl } of extraProjects) {
        if (signal.aborted) return

        const languages = await fetchGitHubLanguages(languagesUrl, signal)
        if (languages && !signal.aborted) {
          setGitHubProjects((current) =>
            current.map((project) =>
              project.id === id ? { ...project, tech: languages } : project
            )
          )
        }
      }
    }

    loadGitHubProjects().catch(() => {
      // Keep curated featured projects visible when GitHub API is unavailable
    })

    return () => controller.abort()
  }, [])

  const filteredFeatured =
    filter === 'All'
      ? FEATURED_PROJECTS
      : FEATURED_PROJECTS.filter((p) => p.category === filter)

  const filteredArchive =
    filter === 'All'
      ? githubProjects
      : githubProjects.filter((p) => p.category === filter)

  const allProjects = [...FEATURED_PROJECTS, ...githubProjects]
  const countFor = (value) =>
    value === 'All'
      ? allProjects.length
      : allProjects.filter((p) => p.category === value).length

  const isBentoMode = filter === 'All'
  const highlightedProjects = isBentoMode ? filteredFeatured.slice(0, 3) : filteredFeatured
  const remainingProjects = isBentoMode ? filteredFeatured.slice(3) : []
  const hiddenCount = remainingProjects.length + filteredArchive.length
  const hasExpandable = isBentoMode && hiddenCount > 0

  const seeMoreLabel = t('projects.seeMore').replace('{count}', String(hiddenCount))

  const handleOpenProject = (project, triggerRef) => {
    modalReturnFocusRef.current = triggerRef?.current ?? null
    setActiveProject(project)
  }

  const handleCollapse = () => {
    setShowAll(false)
    revealAnchorRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'center',
    })
  }

  return (
    <section
      id="projects"
      data-season={season}
      className="projects-season-stage py-24 md:py-32 section-padding bg-bg border-t border-border/60"
    >
      <div className="section-container">
        <SectionReveal>
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <p className="section-label !mb-0">{t('projects.label')}</p>
            <span
              aria-hidden="true"
              className="h-1 w-1 rounded-full bg-border-strong"
            />
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
              {t(`hero.scenery.${season}`)}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h2 className="section-heading">{t('projects.heading')}</h2>
              <p className="mt-3 text-base text-ink-muted max-w-2xl leading-relaxed">
                {t('projects.subtitle')}
              </p>
            </div>

            {/* Category Filter Pills with Live Counts & Tactile Feedback */}
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter projects by category"
            >
              {CATEGORY_KEYS.map((cat) => {
                const active = filter === cat.value
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setFilter(cat.value)}
                    aria-pressed={active}
                    className={`tactile-press inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-xl border cursor-pointer ${
                      active
                        ? 'bg-accent text-accent-foreground border-accent shadow-xs'
                        : 'bg-elevated/85 text-ink-muted border-border hover:text-ink hover:border-border-strong'
                    }`}
                  >
                    <span>{t(cat.key)}</span>
                    <span
                      className={`font-mono text-[11px] px-1.5 py-0.5 rounded-md ${
                        active
                          ? 'bg-accent-foreground/15 text-accent-foreground'
                          : 'bg-surface text-ink-subtle'
                      }`}
                    >
                      {countFor(cat.value)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </SectionReveal>

        {/* Primary Highlighted Bento Rows (crisp key={filter} transition — zero FLIP/CSS conflict on rapid tab switching) */}
        <Motion.div
          key={filter}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.22, ease: [0.23, 1, 0.32, 1] }}
        >
          <div
            className={`mt-10 grid gap-6 ${
              isBentoMode ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1 md:grid-cols-2'
            }`}
          >
            {highlightedProjects.map((project) => (
              <BentoProjectCard
                key={project.id}
                project={project}
                isPrimarySpotlight={project.flagship === 'primary'}
                isBentoMode={isBentoMode}
                t={t}
                onOpen={handleOpenProject}
              />
            ))}
          </div>

          {/* Collapsible Blurred Preview -> Smooth Reveal for Row 3+ in 'All' mode */}
          {hasExpandable && (
            <div ref={revealAnchorRef} className="mt-6">
              {!showAll ? (
                <div className="relative">
                  {/* Blurred Row 3 Peek (non-interactive & skipped by keyboard/screen readers) */}
                  <div
                    aria-hidden="true"
                    inert
                    className="max-h-[250px] sm:max-h-[275px] overflow-hidden rounded-3xl pointer-events-none select-none"
                  >
                    <div className="projects-blur-veil grid grid-cols-1 lg:grid-cols-12 gap-6">
                      {remainingProjects.slice(0, 2).map((project) => (
                        <BentoProjectCard
                          key={project.id}
                          project={project}
                          isPrimarySpotlight={false}
                          isBentoMode={true}
                          t={t}
                          onOpen={() => {}}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Smooth Atmospheric Fog Curtain + Centered See More CTA */}
                  <div className="projects-reveal-fog absolute inset-0 flex items-end justify-center pb-6 sm:pb-8">
                    <button
                      type="button"
                      aria-expanded="false"
                      onClick={() => setShowAll(true)}
                      className="tactile-press group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-accent text-accent-foreground text-sm font-semibold shadow-lg hover:bg-accent-hover cursor-pointer"
                    >
                      <span>{seeMoreLabel}</span>
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-y-0.5"
                      />
                    </button>
                  </div>
                </div>
              ) : (
                <Motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0.65, filter: 'blur(6px)', y: 10 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, filter: 'blur(0px)', y: 0 }
                  }
                  transition={{ duration: prefersReducedMotion ? 0.16 : 0.38, ease: [0.23, 1, 0.32, 1] }}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {remainingProjects.map((project) => (
                      <BentoProjectCard
                        key={project.id}
                        project={project}
                        isPrimarySpotlight={false}
                        isBentoMode={true}
                        t={t}
                        onOpen={handleOpenProject}
                      />
                    ))}
                  </div>

                  <GitHubArchiveStrip projects={filteredArchive} t={t} />

                  <div className="mt-10 flex justify-center">
                    <button
                      type="button"
                      aria-expanded="true"
                      onClick={handleCollapse}
                      className="tactile-press group inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border-strong bg-elevated text-ink text-xs sm:text-sm font-semibold hover:bg-surface cursor-pointer"
                    >
                      <span>{t('projects.showLess')}</span>
                      <ChevronUp
                        size={15}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:-translate-y-0.5"
                      />
                    </button>
                  </div>
                </Motion.div>
              )}
            </div>
          )}

          {/* Show GitHub Archive directly when filtering by a specific category */}
          {!isBentoMode && <GitHubArchiveStrip projects={filteredArchive} t={t} />}
        </Motion.div>

        {filteredFeatured.length === 0 && filteredArchive.length === 0 && (
          <p className="mt-12 text-center text-sm text-ink-muted">{t('projects.emptyCategory')}</p>
        )}
      </div>

      {/* Accessible Apple Liquid Glass Case Study Modal */}
      <ProjectCaseStudyModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        t={t}
        returnFocusRef={modalReturnFocusRef}
      />
    </section>
  )
}
