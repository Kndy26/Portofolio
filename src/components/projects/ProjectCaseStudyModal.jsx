import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { X, ExternalLink, CheckCircle2, Sparkles, Compass } from 'lucide-react'
import { GithubIcon } from '../BrandIcons'
import ProjectKineticVisual from './ProjectKineticVisual'
import ArchitectureBlueprint from './ArchitectureBlueprint'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'

export default function ProjectCaseStudyModal({ project, onClose, t, returnFocusRef }) {
  const prefersReducedMotion = useReducedMotion()
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!project) return undefined

    const previousOverflow = document.body.style.overflow
    const openerEl = returnFocusRef?.current ?? null
    document.body.style.overflow = 'hidden'

    // Move focus into the dialog cleanly on open
    const focusTimer = requestAnimationFrame(() => {
      closeButtonRef.current?.focus()
    })

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current?.()
        return
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        if (!focusables.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault()
            last.focus()
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      cancelAnimationFrame(focusTimer)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      // Return focus to the opener card/button
      openerEl?.focus?.()
    }
  }, [project, returnFocusRef])

  const itemKey = project ? `projects.items.${project.slug}` : ''
  const role = project ? t(`${itemKey}.role`) : ''
  const description = project ? t(`${itemKey}.description`) : ''
  const problem = project ? t(`${itemKey}.problem`) : ''
  const solution = project ? t(`${itemKey}.solution`) : ''
  const rawHighlights = project ? t(`${itemKey}.highlights`) : []
  const highlights = Array.isArray(rawHighlights) ? rawHighlights : []

  const modalContent = (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
          role="presentation"
        >
          {/* Dimming translucent scrim */}
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.14 : 0.22, ease: [0.23, 1, 0.32, 1] }}
            onClick={onClose}
            aria-hidden="true"
            className="bento-glass-scrim fixed inset-0"
          />

          {/* Centered Apple Liquid Glass Modal Dialog (transform-origin: center) */}
          <Motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 8 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: 6 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.14 : 0.24,
              ease: [0.23, 1, 0.32, 1],
            }}
            style={{ transformOrigin: 'center' }}
            className="bento-glass-modal relative z-10 flex flex-col w-full max-w-3xl max-h-[90svh] overflow-hidden rounded-3xl text-ink"
          >
            {/* Accessible 44x44px Close Button pinned cleanly inside rounded shell (no backdrop-blur over scroll) */}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label={t('projects.modal.close')}
              className="tactile-press absolute top-3.5 right-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-[#111625]/90 text-[#F4EAE2] shadow-md hover:bg-[#111625] cursor-pointer"
            >
              <X size={18} aria-hidden="true" />
            </button>

            {/* Inner scroll container so scrollbar stays inset within rounded-3xl corners */}
            <div className="modal-scroll-area flex-1 min-h-0 overflow-y-auto overscroll-contain">
              {/* Top Visual Stage */}
              <div className="relative">
                <ProjectKineticVisual
                  visualId={project.visualId}
                  palette={project.palette}
                  inModal
                  className="h-56 sm:h-64 border-b border-border/70"
                />

                {/* Category + Year pill anchored inside header corner */}
                <div className="absolute bottom-3.5 left-4 sm:left-6 z-20 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-white/25 bg-[#111625]/85 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#F4EAE2]">
                    {project.category}
                  </span>
                  <span className="rounded-full border border-white/20 bg-[#111625]/80 px-3 py-1 font-mono text-[11px] text-[#ECC8B8]">
                    {project.year}
                  </span>
                </div>
              </div>

              {/* Modal Content Body */}
              <div className="p-5 sm:p-7 space-y-6">
              {/* Title & Role */}
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-accent-warm mb-1.5">
                  <Compass size={13} aria-hidden="true" />
                  <span>
                    {t('projects.modal.role')}: {role}
                  </span>
                </div>
                <h3
                  id="project-modal-title"
                  className="font-headline text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink"
                >
                  {project.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-ink-muted">
                  {description}
                </p>
              </div>

              {/* Animated Architecture Blueprint */}
              <ArchitectureBlueprint
                nodes={project.architecture?.nodes}
                title={t('projects.modal.architecture')}
              />

              {/* Problem & Solution Two-Column Breakdown */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-border bg-elevated/85 p-4 sm:p-5">
                  <h4 className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-accent-warm mb-2">
                    {t('projects.modal.problem')}
                  </h4>
                  <p className="text-sm leading-relaxed text-ink-muted">{problem}</p>
                </div>

                <div className="rounded-2xl border border-border bg-elevated/85 p-4 sm:p-5">
                  <h4 className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-accent mb-2">
                    {t('projects.modal.solution')}
                  </h4>
                  <p className="text-sm leading-relaxed text-ink-muted">{solution}</p>
                </div>
              </div>

              {/* Engineering Highlights */}
              {highlights.length > 0 && (
                <div className="rounded-2xl border border-border bg-surface/65 p-4 sm:p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles size={14} aria-hidden="true" className="text-accent-warm" />
                    <h4 className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-ink-subtle">
                      {t('projects.modal.highlights')}
                    </h4>
                  </div>
                  <ul className="space-y-2.5">
                    {highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-ink"
                      >
                        <CheckCircle2
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 mt-0.5 text-success"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Footer: Stack & External Links */}
              <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle mb-2">
                    {t('projects.modal.stack')}
                  </p>
                  <ul className="flex flex-wrap gap-1.5" aria-label={t('projects.modal.stack')}>
                    {project.tech.map((technology) => (
                      <li
                        key={technology}
                        className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-accent-soft text-accent"
                      >
                        {technology}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {project.live && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tactile-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-accent text-accent-foreground text-xs font-semibold hover:bg-accent-hover cursor-pointer"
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
                      className="tactile-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border-strong bg-elevated text-ink text-xs font-semibold hover:bg-surface cursor-pointer"
                    >
                      <GithubIcon size={14} />
                      <span>{t('projects.code')}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
            </div>
          </Motion.div>
        </div>
      )}
    </AnimatePresence>
  )

  if (typeof document === 'undefined') return null
  return createPortal(modalContent, document.body)
}
