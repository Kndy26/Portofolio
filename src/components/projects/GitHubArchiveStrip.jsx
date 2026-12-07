import { ArrowUpRight, ExternalLink, FolderGit2 } from 'lucide-react'
import { GithubIcon } from '../BrandIcons'

export default function GitHubArchiveStrip({ projects, t }) {
  if (!projects.length) return null

  return (
    <div className="mt-14 pt-10 border-t border-border/70">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-[0.18em] uppercase text-accent-warm flex items-center gap-2">
            <FolderGit2 size={13} aria-hidden="true" />
            <span>{t('projects.archive.label')}</span>
          </p>
          <h3 className="mt-1.5 font-headline text-xl sm:text-2xl font-bold tracking-tight text-ink">
            {t('projects.archive.heading')}
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-ink-subtle max-w-md">
          {t('projects.archive.subtitle')}
        </p>
      </div>

      <ul className="space-y-3" aria-label={t('projects.archive.heading')}>
        {projects.map((repo, idx) => (
          <li
            key={repo.id}
            className="bento-glass-card rounded-2xl px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[11px] text-ink-subtle">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h4 className="font-headline text-base sm:text-lg font-bold text-ink tracking-tight">
                  {repo.title}
                </h4>
                <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-surface text-ink-muted border border-border">
                  {repo.category}
                </span>
              </div>
              {repo.description && (
                <p className="mt-1.5 text-sm text-ink-muted leading-relaxed line-clamp-2">
                  {repo.description}
                </p>
              )}
              {repo.tech?.length > 0 && (
                <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Technologies used">
                  {repo.tech.slice(0, 4).map((lang) => (
                    <li
                      key={lang}
                      className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-accent-soft text-accent"
                    >
                      {lang}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {repo.live && (
                <a
                  href={repo.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tactile-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent text-accent-foreground text-xs font-semibold hover:bg-accent-hover cursor-pointer"
                >
                  <ExternalLink size={13} aria-hidden="true" />
                  <span>{t('projects.archive.demo')}</span>
                </a>
              )}
              {repo.github && (
                <a
                  href={repo.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tactile-press group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border-strong bg-elevated text-ink text-xs font-semibold hover:bg-surface cursor-pointer"
                >
                  <GithubIcon size={13} />
                  <span>{t('projects.archive.viewRepo')}</span>
                  <ArrowUpRight
                    size={13}
                    aria-hidden="true"
                    className="text-ink-subtle group-hover:text-accent transition-colors duration-150"
                  />
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
