import SectionReveal from '../components/SectionReveal'
import { Layout, Server, Smartphone, Gamepad2 } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

const skillCategories = [
  {
    key: 'webDevelopment',
    icon: Layout,
    projects: ['FindIt: Campus Lost & Found', 'CyberSafe Youth'],
    skills: ['React', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'Vite', 'Framer Motion'],
  },
  {
    key: 'backendData',
    icon: Server,
    projects: ['FindIt: Campus Lost & Found', 'CineMatch', 'MuGenGym App'],
    skills: [
      'Node.js',
      'Express.js',
      'Python',
      'FastAPI',
      'PostgreSQL',
      'Firebase',
      'Supabase',
      'Drizzle ORM',
      'scikit-learn',
    ],
  },
  {
    key: 'mobileDevelopment',
    icon: Smartphone,
    projects: ['MuGenGym App', 'Simple Running Path Generator'],
    skills: ['Flutter', 'Dart', 'Firebase', 'OpenRouteService API'],
  },
  {
    key: 'desktopGames',
    icon: Gamepad2,
    projects: ['Jet Lag Sleep Optimizer', 'Temple of Banaspati FPS Game'],
    skills: ['Python', 'CustomTkinter', 'GeoPy', 'Unity', 'C#'],
  },
]

export default function Skills() {
  const { t } = useLanguage()

  return (
    <section id="skills" className="py-24 md:py-32 section-padding bg-surface border-t border-border/60">
      <div className="section-container">
        <SectionReveal>
          <p className="section-label">{t('skills.label')}</p>
          <h2 className="section-heading">{t('skills.heading')}</h2>
          <p className="mt-3 text-base text-ink-muted max-w-2xl leading-relaxed">
            {t('skills.subtitle')}
          </p>
        </SectionReveal>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {skillCategories.map((cat, index) => (
            <SectionReveal key={cat.key} delay={index * 0.06}>
              <div className="h-full rounded-2xl border border-border bg-elevated p-6 flex flex-col">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-accent-soft text-accent shrink-0">
                    <cat.icon size={18} aria-hidden="true" />
                  </div>
                  <h3 className="font-headline text-lg font-bold text-ink">
                    {t(`skills.${cat.key}`)}
                  </h3>
                </div>

                <p className="mt-3 text-xs font-mono text-ink-subtle leading-relaxed">
                  <span className="text-accent-warm mr-1.5">{t('skills.usedIn')}</span>
                  {cat.projects.join(' · ')}
                </p>

                {/* Static, clean skill tags — no deceptive interactive hover bounce */}
                <ul className="mt-5 flex flex-wrap gap-2">
                  {cat.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-lg border border-border bg-bg px-3 py-1.5 text-sm font-medium text-ink"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
