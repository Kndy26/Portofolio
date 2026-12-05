import { useState } from 'react'
import { Send, ArrowUpRight, Loader2, Copy, Check, Mail, CheckCircle2, AlertCircle } from 'lucide-react'
import { GithubIcon, LinkedinIcon, XIcon } from '../components/BrandIcons'
import SectionReveal from '../components/SectionReveal'
import { useLanguage } from '../i18n/LanguageContext'

const EMAIL_ADDRESS = 'kennedywang2005@gmail.com'

const socials = [
  { label: 'GitHub', href: 'https://github.com/Kndy26', icon: GithubIcon },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kennedy-wang-67616a370/?locale=in', icon: LinkedinIcon },
  { label: 'X', href: 'https://twitter.com/Kennnn26', icon: XIcon },
]

export default function Contact() {
  const { t } = useLanguage()
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // Fallback: open mail client if clipboard permission is unavailable
      window.location.href = `mailto:${EMAIL_ADDRESS}`
    }
  }

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (submitted) setSubmitted(false)
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')
    setSubmitted(false)

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: import.meta.env.VITE_WEB3FORMS_KEY,
          name: formData.name,
          email: formData.email,
          message: formData.message,
        }),
      })

      const json = await response.json()

      if (response.status === 200) {
        setSubmitted(true)
        setFormData({ name: '', email: '', message: '' })
      } else {
        setError(json.message || t('contact.error'))
      }
    } catch {
      setError(t('contact.error'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section id="contact" className="py-24 md:py-32 section-padding bg-bg border-t border-border/60">
      <div className="section-container">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column: Direct contact channels & response expectation */}
          <SectionReveal className="lg:col-span-5 space-y-6">
            <div>
              <p className="section-label">{t('contact.label')}</p>
              <h2 className="section-heading">{t('contact.heading')}</h2>
              <p className="mt-4 text-base text-ink-muted leading-relaxed">
                {t('contact.description')}
              </p>
            </div>

            {/* Direct Email Card with One-Click Copy */}
            <div className="p-4 rounded-2xl bg-elevated border border-border space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-ink-subtle">
                <Mail size={14} aria-hidden="true" className="text-accent-warm" />
                <span>Direct Email</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="font-mono text-sm sm:text-base font-medium text-ink hover:text-accent transition-colors break-all"
                >
                  {EMAIL_ADDRESS}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-ink hover:border-border-strong transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check size={13} aria-hidden="true" className="text-success" />
                      <span className="text-success">{t('contact.copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} aria-hidden="true" />
                      <span>{t('contact.copyEmail')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border bg-elevated text-sm font-medium text-ink-muted hover:text-ink hover:border-border-strong transition-colors cursor-pointer"
                >
                  <s.icon size={15} />
                  <span>{s.label}</span>
                  <ArrowUpRight
                    size={13}
                    aria-hidden="true"
                    className="text-ink-subtle group-hover:text-accent transition-colors"
                  />
                </a>
              ))}
            </div>
          </SectionReveal>

          {/* Right column: Clean Framed Contact Form */}
          <SectionReveal className="lg:col-span-7" delay={0.1}>
            <div className="p-6 sm:p-8 rounded-2xl bg-elevated border border-border shadow-xs">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-ink mb-2"
                    >
                      {t('contact.nameLabel')}
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-bg border border-border text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent transition-all"
                      placeholder={t('contact.namePlaceholder')}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-ink mb-2"
                    >
                      {t('contact.emailLabel')}
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-bg border border-border text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent transition-all"
                      placeholder={t('contact.emailPlaceholder')}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-ink mb-2"
                  >
                    {t('contact.messageLabel')}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={(e) => handleFieldChange('message', e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-bg border border-border text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent transition-all resize-y"
                    placeholder={t('contact.messagePlaceholder')}
                  />
                </div>

                {/* Persistent Accessible Feedback Banners */}
                {submitted && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-3 p-4 rounded-xl bg-success-soft border border-success/25 text-success text-sm"
                  >
                    <CheckCircle2 size={18} aria-hidden="true" className="shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">{t('contact.sentTitle')}</p>
                      <p className="opacity-90 mt-0.5">{t('contact.sentDetail')}</p>
                    </div>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 p-4 rounded-xl bg-danger-soft border border-danger/25 text-danger text-sm"
                  >
                    <AlertCircle size={18} aria-hidden="true" className="shrink-0 mt-0.5" />
                    <p>{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-accent text-accent-foreground text-sm font-medium rounded-xl hover:bg-accent-hover transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} aria-hidden="true" className="animate-spin" />
                      <span>{t('contact.sending')}</span>
                    </>
                  ) : (
                    <>
                      <Send size={16} aria-hidden="true" />
                      <span>{t('contact.send')}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </SectionReveal>
        </div>
      </div>
    </section>
  )
}
