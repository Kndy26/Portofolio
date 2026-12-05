import SectionReveal from '../components/SectionReveal'
import { GraduationCap, Calendar, Award, BookOpen, Layers } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

export default function About() {
  const { t } = useLanguage()

  const education = [
    {
      institution: t('about.edu1Institution'),
      degree: t('about.edu1Degree'),
      years: t('about.edu1Years'),
      current: true,
    },
    {
      institution: t('about.edu2Institution'),
      degree: t('about.edu2Degree'),
      years: t('about.edu2Years'),
      current: false,
    },
  ]

  const stats = [
    {
      label: t('about.highlightGpaLabel'),
      value: t('about.highlightGpaValue'),
      icon: Award,
      featured: true,
    },
    {
      label: t('about.highlightSemesterLabel'),
      value: t('about.highlightSemesterValue'),
      icon: BookOpen,
      featured: false,
    },
    {
      label: t('about.highlightFocusLabel'),
      value: t('about.highlightFocusValue'),
      icon: Layers,
      featured: false,
    },
  ]

  return (
    <section id="about" className="py-24 md:py-32 section-padding bg-surface border-t border-border/60">
      <div className="section-container">
        <SectionReveal>
          <p className="section-label">{t('about.label')}</p>
          <h2 className="section-heading max-w-2xl">{t('about.heading')}</h2>
        </SectionReveal>

        <div className="mt-12 md:mt-14 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column: Identity + Bio + Prominent Bento Stats */}
          <SectionReveal className="lg:col-span-7 space-y-7" delay={0.08}>
            {/* Human Identity Strip (ready for a real portrait photo anytime) */}
            <div className="flex items-center gap-4">
              <div
                aria-hidden="true"
                className="relative h-14 w-14 shrink-0 rounded-2xl overflow-hidden border border-border-strong bg-gradient-to-br from-[#F4EAE2] via-[#ECC8B8] to-[#7989A7] dark:from-[#2A395E] dark:via-[#3E5079] dark:to-[#1B2438] flex items-center justify-center shadow-xs"
              >
                <span className="font-headline font-bold text-lg tracking-tight text-[#1B2438] dark:text-[#F4EAE2]">
                  KW
                </span>
              </div>
              <div>
                <p className="font-headline font-semibold text-base text-ink">Kennedy Wang</p>
                <p className="font-mono text-xs text-ink-muted mt-0.5">{t('about.roleSubtitle')}</p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-base sm:text-lg leading-relaxed text-ink-muted">
                {t('about.paragraph1')}
              </p>
              <p className="text-base sm:text-lg leading-relaxed text-ink-muted">
                {t('about.paragraph2prefix')}
                <span className="text-ink font-semibold">
                  {t('about.paragraph2highlight')}
                </span>
                {t('about.paragraph2suffix')}
              </p>
            </div>

            {/* Bento Stats Grid — elevates GPA 3.97 & core positioning */}
            <div className="grid sm:grid-cols-3 gap-3.5 pt-2">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className={`p-4 rounded-2xl border transition-colors ${
                    stat.featured
                      ? 'bg-accent text-accent-foreground border-accent shadow-sm'
                      : 'bg-elevated border-border text-ink'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`font-mono text-[11px] uppercase tracking-wider ${
                        stat.featured ? 'text-accent-foreground/80' : 'text-ink-subtle'
                      }`}
                    >
                      {stat.label}
                    </span>
                    <stat.icon
                      size={15}
                      aria-hidden="true"
                      className={stat.featured ? 'text-accent-foreground/85' : 'text-accent-warm'}
                    />
                  </div>
                  <p className="font-headline font-bold text-lg tracking-tight">{stat.value}</p>
                </div>
              ))}
            </div>
          </SectionReveal>

          {/* Right column: Education Timeline Cards */}
          <SectionReveal className="lg:col-span-5" delay={0.14}>
            <h3 className="font-mono text-xs font-medium tracking-[0.18em] uppercase text-ink-subtle mb-5">
              {t('about.education')}
            </h3>
            <div className="space-y-4">
              {education.map((edu) => (
                <div
                  key={edu.institution}
                  className="p-5 rounded-2xl bg-elevated border border-border hover:border-border-strong transition-colors duration-200"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="mt-0.5 p-2.5 rounded-xl bg-accent-soft text-accent shrink-0">
                      <GraduationCap size={18} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-headline font-semibold text-base text-ink">
                          {edu.institution}
                        </h4>
                        {edu.current && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-success-soft text-success">
                            <span className="h-1.5 w-1.5 rounded-full bg-success" />
                            {t('about.currentlyEnrolled')}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-ink-muted mt-1">{edu.degree}</p>
                      <div className="flex items-center gap-1.5 mt-2.5 font-mono text-xs text-ink-subtle">
                        <Calendar size={12} aria-hidden="true" />
                        <span>{edu.years}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </SectionReveal>
        </div>
      </div>
    </section>
  )
}
