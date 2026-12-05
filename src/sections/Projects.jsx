import { useEffect, useState } from 'react'
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ExternalLink, Globe, Smartphone, Terminal, Gamepad2 } from 'lucide-react'
import { GithubIcon } from '../components/BrandIcons'
import SectionReveal from '../components/SectionReveal'
import { useLanguage } from '../i18n/LanguageContext'
import { fetchGitHubLanguages, fetchGitHubProjects } from './githubProjects'

const categoryKeys = [
  { key: 'projects.filterAll', value: 'All' },
  { key: 'projects.filterWeb', value: 'Web' },
  { key: 'projects.filterMobile', value: 'Mobile' },
  { key: 'projects.filterOther', value: 'Other' },
]

// Curated Fuji Morning-harmonized visual themes for each project preview header
const featuredProjects = [
  {
    id: 1,
    title: 'CyberSafe Youth',
    description:
      'Interactive React SPA teaching teens to spot online manipulation and cyber grooming across gaming and chat platforms.',
    tech: ['React', 'Tailwind CSS', 'Firebase'],
    category: 'Web',
    previewType: 'web',
    previewUrl: 'website-cybersafe-youth.web.app',
    github: 'https://github.com/Kndy26/website-cybersafe-youth',
    live: 'https://website-cybersafe-youth.web.app/',
    palette: ['#2B3958', '#3E5079', '#7989A7'],
    image: null,
  },
  {
    id: 8,
    title: 'Digital Empathy Campaign',
    description:
      'Awareness web platform built to promote digital empathy and healthier online interactions through interactive storytelling.',
    tech: ['React', 'Vite', 'Tailwind CSS', 'Firebase'],
    category: 'Web',
    previewType: 'web',
    previewUrl: 'digital-empathy-cyber.web.app',
    github: 'https://github.com/Kndy26/Digital-Empathy-Campaign-Website',
    live: 'https://digital-empathy-cyber.web.app/',
    palette: ['#5D495C', '#8C6E81', '#ECC8B8'],
    image: null,
  },
  {
    id: 3,
    title: 'Simple Running Path Generator',
    description:
      'Flutter app that calculates closed-loop running routes from target step counts, or snaps free-hand shapes onto real streets.',
    tech: ['Flutter', 'Dart', 'OpenRouteService API'],
    category: 'Mobile',
    previewType: 'mobile',
    previewUrl: 'Running Loop Planner',
    github: 'https://github.com/Kndy26/running_app',
    live: null,
    palette: ['#2F475E', '#53728F', '#C0B7BE'],
    image: null,
  },
  {
    id: 7,
    title: 'MuGenGym App',
    description:
      'Flutter & Firebase mobile platform streamlining gym operations by connecting Admins and Members with role-based access.',
    tech: ['Flutter', 'Dart', 'Firebase'],
    category: 'Mobile',
    previewType: 'mobile',
    previewUrl: 'Role-Based Gym Suite',
    github: 'https://github.com/Kndy26/gym_member',
    live: null,
    palette: ['#6E4A47', '#A4695C', '#ECC8B8'],
    image: null,
  },
  {
    id: 5,
    title: 'Jet Lag Sleep Optimizer',
    description:
      'Python desktop utility that analyzes departure and destination time zones to generate actionable sleep-shift schedules for travelers.',
    tech: ['Python', 'CustomTkinter', 'GeoPy', 'timezonefinder'],
    category: 'Other',
    previewType: 'desktop',
    previewUrl: 'jetlag_optimizer.py',
    github: 'https://github.com/Kndy26/jetlag-optimizer',
    live: null,
    palette: ['#293D5C', '#4A688D', '#97A8C2'],
    image: null,
  },
  {
    id: 4,
    title: 'Temple of Banaspati FPS Game',
    description:
      '3D horror first-person shooter built in Unity & C# featuring atmospheric exploration, spatial puzzles, and enemy encounters.',
    tech: ['Unity', 'C#', '3D Level Design'],
    category: 'Other',
    previewType: 'game',
    previewUrl: 'Unity 3D • C#',
    github: 'https://github.com/Kndy26/Temple-of-Banaspati-FPS',
    live: null,
    palette: ['#1E3738', '#33585A', '#7989A7'],
    image: null,
  },
]

const featuredRepoUrls = new Set(featuredProjects.map(({ github }) => github.toLowerCase()))

const githubPalettes = [
  ['#2B3958', '#4A5F8A', '#C0B7BE'],
  ['#5C4959', '#8A6F82', '#ECC8B8'],
  ['#2D4559', '#56748F', '#B6C3D4'],
  ['#614746', '#996A60', '#F4EAE2'],
]

function ProjectPreview({ project }) {
  const [c1, c2, c3] = project.palette || githubPalettes[0]

  // Ready for real screenshots: drop an image path on any project to render it natively
  if (project.image) {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-surface">
        <img
          src={project.image}
          alt={`${project.title} preview`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      className="relative aspect-[16/10] w-full overflow-hidden border-b border-border flex items-end justify-center px-6 pt-6"
      style={{
        background: `linear-gradient(145deg, ${c1} 0%, ${c2} 62%, ${c3} 100%)`,
      }}
    >
      {/* Topographic Fuji contour bands inside preview */}
      <svg
        className="absolute inset-0 w-full h-full opacity-35"
        viewBox="0 0 600 360"
        preserveAspectRatio="none"
      >
        <path
          d="M0 110 C 150 70, 320 155, 600 95"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.2"
        />
        <path
          d="M0 195 C 190 235, 390 155, 600 205"
          fill="none"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="1.2"
        />
        <path
          d="M0 280 C 210 245, 380 315, 600 265"
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.2"
        />
      </svg>

      {/* Device / App Window Mockup Frame matching project type */}
      {project.previewType === 'mobile' ? (
        <div className="relative z-10 w-44 h-[86%] rounded-t-[26px] border-x-[3px] border-t-[3px] border-white/30 bg-[#111625]/75 backdrop-blur-md p-3.5 shadow-2xl transition-transform duration-300 group-hover:-translate-y-1">
          <div className="w-12 h-1.5 rounded-full bg-white/30 mx-auto mb-3.5" />
          <div className="flex items-center gap-2 mb-3">
            <Smartphone size={13} className="text-[#ECC8B8]" />
            <span className="font-mono text-[10px] text-[#F4EAE2]/85 truncate">
              {project.previewUrl || project.title}
            </span>
          </div>
          <div className="space-y-2">
            <div className="h-10 rounded-lg bg-white/12 border border-white/10" />
            <div className="grid grid-cols-2 gap-2">
              <div className="h-12 rounded-lg bg-[#ECC8B8]/25 border border-[#ECC8B8]/20" />
              <div className="h-12 rounded-lg bg-white/10 border border-white/10" />
            </div>
            <div className="h-2.5 w-3/4 rounded-full bg-white/20" />
          </div>
        </div>
      ) : (
        <div className="relative z-10 w-full max-w-[92%] h-[84%] rounded-t-xl border-x border-t border-white/25 bg-[#111625]/72 backdrop-blur-md shadow-2xl overflow-hidden transition-transform duration-300 group-hover:-translate-y-1">
          {/* Window chrome */}
          <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-white/12 bg-white/5">
            <span className="h-2 w-2 rounded-full bg-[#ECC8B8]/80" />
            <span className="h-2 w-2 rounded-full bg-white/35" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
            <div className="ml-2 flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/10 text-[10px] font-mono text-[#F4EAE2]/80 truncate">
              {project.previewType === 'game' ? (
                <Gamepad2 size={11} className="shrink-0 text-[#ECC8B8]" />
              ) : project.previewType === 'desktop' ? (
                <Terminal size={11} className="shrink-0 text-[#ECC8B8]" />
              ) : (
                <Globe size={11} className="shrink-0 text-[#ECC8B8]" />
              )}
              <span className="truncate">{project.previewUrl || project.title}</span>
            </div>
          </div>
          {/* Abstract UI structure */}
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-3 w-2/5 rounded-full bg-[#F4EAE2]/30" />
              <div className="h-5 w-16 rounded-md bg-[#ECC8B8]/30 border border-[#ECC8B8]/25" />
            </div>
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className="col-span-2 h-16 rounded-lg bg-white/10 border border-white/10" />
              <div className="h-16 rounded-lg bg-[#ECC8B8]/18 border border-[#ECC8B8]/20" />
            </div>
            <div className="flex gap-2">
              <div className="h-2 w-1/3 rounded-full bg-white/18" />
              <div className="h-2 w-1/4 rounded-full bg-white/12" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ProjectCard({ project, t, reducedMotion }) {
  return (
    <Motion.article
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: 12 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col rounded-2xl overflow-hidden bg-elevated border border-border hover:border-border-strong transition-all duration-200 shadow-xs hover:shadow-md"
    >
      {/* Visual Preview Header */}
      <ProjectPreview project={project} />

      {/* Content Body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-headline font-bold text-xl text-ink tracking-tight">
            {project.title}
          </h3>
          <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-md bg-surface text-ink-muted border border-border">
            {project.category}
          </span>
        </div>

        {project.description && (
          <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-ink-muted flex-1">
            {project.description}
          </p>
        )}

        {/* Tech Stack Tags */}
        {project.tech.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies used">
            {project.tech.slice(0, 5).map((technology) => (
              <li
                key={technology}
                className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-accent-soft text-accent"
              >
                {technology}
              </li>
            ))}
          </ul>
        )}

        {/* Permanent Action Links (always visible — desktop, touch, keyboard accessible) */}
        <div className="mt-6 pt-4 border-t border-border flex flex-wrap items-center gap-3">
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-medium hover:bg-accent-hover transition-colors cursor-pointer"
            >
              <ExternalLink size={14} aria-hidden="true" />
              <span>{t('projects.liveDemo')}</span>
            </a>
          )}
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border-strong bg-bg text-ink text-xs font-medium hover:bg-surface transition-colors cursor-pointer"
            >
              <GithubIcon size={14} />
              <span>{t('projects.code')}</span>
            </a>
          )}
        </div>
      </div>
    </Motion.article>
  )
}

export default function Projects() {
  const { t } = useLanguage()
  const prefersReducedMotion = useReducedMotion()
  const [filter, setFilter] = useState('All')
  const [githubProjects, setGitHubProjects] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function loadGitHubProjects() {
      const projects = await fetchGitHubProjects(signal)
      if (signal.aborted) return

      const newProjects = projects
        .filter(({ github }) => !featuredRepoUrls.has(github.toLowerCase()))
        .filter(({ github }) => !github.toLowerCase().endsWith('/portofolio'))
        .map((project, index) => ({
          ...project,
          previewType:
            project.category === 'Mobile'
              ? 'mobile'
              : project.category === 'Web'
                ? 'web'
                : 'desktop',
          previewUrl: project.live
            ? project.live.replace(/^https?:\/\//, '').replace(/\/$/, '')
            : project.title,
          palette: githubPalettes[index % githubPalettes.length],
          image: null,
        }))
      setGitHubProjects(newProjects)

      for (const { id, languagesUrl } of newProjects) {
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

  const projects = [...featuredProjects, ...githubProjects]
  const filtered = filter === 'All' ? projects : projects.filter((p) => p.category === filter)

  const countFor = (value) =>
    value === 'All' ? projects.length : projects.filter((p) => p.category === value).length

  return (
    <section id="projects" className="py-24 md:py-32 section-padding bg-bg border-t border-border/60">
      <div className="section-container">
        <SectionReveal>
          <p className="section-label">{t('projects.label')}</p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h2 className="section-heading">{t('projects.heading')}</h2>
              <p className="mt-3 text-base text-ink-muted max-w-2xl leading-relaxed">
                {t('projects.subtitle')}
              </p>
            </div>

            {/* Category Filter Pills with Live Item Counts */}
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter projects by category"
            >
              {categoryKeys.map((cat) => {
                const active = filter === cat.value
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setFilter(cat.value)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-accent text-accent-foreground border-accent shadow-xs'
                        : 'bg-elevated text-ink-muted border-border hover:text-ink hover:border-border-strong'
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

        {/* Balanced 2-Column Project Grid */}
        <div className="mt-10 grid md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                t={t}
                reducedMotion={prefersReducedMotion}
              />
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <p className="mt-12 text-center text-sm text-ink-muted">{t('projects.emptyCategory')}</p>
        )}
      </div>
    </section>
  )
}
