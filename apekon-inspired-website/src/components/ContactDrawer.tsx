import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Check, Copy, Send, X } from 'lucide-react'
import { brand } from '../config/brand'
import './Drawers.css'

const SERVICE_OPTIONS = [
  'Amazon & Flipkart Ops',
  'Software Development',
  'FETA Training Academy',
  'DMAX Digital Marketing',
  'FlexSell Wholesale',
  'Jamaat Cloud',
  'Fakhri HRMS',
  'Workspace',
  'General Ecosystem Inquiry',
]

function resolveInitialServices(initialService?: string | null): string[] {
  if (!initialService) return []
  const matched = SERVICE_OPTIONS.find(
    (opt) =>
      opt.toLowerCase().includes(initialService.toLowerCase()) ||
      initialService.toLowerCase().includes(opt.split(' ')[0].toLowerCase()),
  )
  return matched ? [matched] : []
}

function ContactDrawerContent({
  initialService,
  onClose,
  onCopyEmail,
}: {
  initialService?: string | null
  onClose: () => void
  onCopyEmail: () => void
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const [selectedServices, setSelectedServices] = useState<string[]>(() =>
    resolveInitialServices(initialService),
  )
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle')
  const [copiedLocal, setCopiedLocal] = useState(false)

  useEffect(() => {
    closeBtnRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const toggleService = (option: string) => {
    setSelectedServices((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option],
    )
  }

  const handleCopy = () => {
    onCopyEmail()
    setCopiedLocal(true)
    window.setTimeout(() => setCopiedLocal(false), 2000)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!name.trim()) nextErrors.name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Please enter a valid email.'
    if (message.trim().length < 10) nextErrors.message = 'Please add at least 10 characters.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setStatus('loading')
    window.setTimeout(() => {
      setStatus('success')
    }, 550)
  }

  return (
    <div
      className="drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-drawer-title"
      >
        <div className="drawer-header">
          <div className="drawer-meta-row">
            <span className="drawer-eyebrow">06 · START A CONVERSATION</span>
            <span className="drawer-badge">BHOPAL HQ</span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="drawer-close"
            data-cursor="magnetic"
            aria-label="Close inquiry drawer"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body" data-lenis-prevent>
          <div>
            <h3 id="contact-drawer-title" className="drawer-title">
              Let&rsquo;s talk.
            </h3>
            <p className="drawer-tagline">
              Select the verticals or products you want to discuss, send a quick project brief, or copy our direct inbox.
            </p>
          </div>

          <div className="drawer-email-row">
            <div className="drawer-email-meta">
              <span>Direct Inbox</span>
              <a href={`mailto:${brand.email}`}>{brand.email}</a>
            </div>
            <button
              type="button"
              className="drawer-btn-secondary"
              data-cursor="magnetic"
              onClick={handleCopy}
            >
              {copiedLocal ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedLocal ? 'Copied' : 'Copy Email'}</span>
            </button>
          </div>

          <div>
            <span className="drawer-section-label">Verticals &amp; Products of Interest</span>
            <div className="drawer-service-pills" role="group" aria-label="Service selection">
              {SERVICE_OPTIONS.map((option) => {
                const pressed = selectedServices.includes(option)
                return (
                  <button
                    key={option}
                    type="button"
                    className="drawer-service-pill"
                    aria-pressed={pressed}
                    data-cursor="magnetic"
                    onClick={() => toggleService(option)}
                  >
                    {option}
                  </button>
                )
              })}
            </div>
          </div>

          {status === 'success' ? (
            <div className="drawer-success-card" role="status" aria-live="polite">
              <h4>Inquiry Prepared</h4>
              <p>{brand.form.successMessage}</p>
              {selectedServices.length > 0 && (
                <p>
                  <strong>Focus:</strong> {selectedServices.join(', ')}
                </p>
              )}
              <div>
                <button
                  type="button"
                  className="drawer-btn-secondary"
                  onClick={() => {
                    setName('')
                    setEmail('')
                    setMessage('')
                    setStatus('idle')
                  }}
                >
                  Send another inquiry
                </button>
              </div>
            </div>
          ) : (
            <form className="drawer-form" onSubmit={handleSubmit} noValidate>
              <div className="drawer-field">
                <label htmlFor="contact-name">Name</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name or organization"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <span className="drawer-field-err">{errors.name}</span>}
              </div>

              <div className="drawer-field">
                <label htmlFor="contact-email">Email</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <span className="drawer-field-err">{errors.email}</span>}
              </div>

              <div className="drawer-field">
                <label htmlFor="contact-message">Project Brief</label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your marketplace operations, training goals, or software requirements..."
                  aria-invalid={Boolean(errors.message)}
                />
                {errors.message && <span className="drawer-field-err">{errors.message}</span>}
              </div>

              <button
                type="submit"
                className="drawer-btn-primary"
                data-cursor="magnetic"
                disabled={status === 'loading'}
              >
                <Send size={14} />
                <span>{status === 'loading' ? 'Sending…' : brand.form.submitLabel}</span>
              </button>
            </form>
          )}
        </div>
      </aside>
    </div>
  )
}

export default function ContactDrawer({
  open,
  initialService,
  onClose,
  onCopyEmail,
}: {
  open: boolean
  initialService?: string | null
  onClose: () => void
  onCopyEmail: () => void
}) {
  if (!open) return null
  return (
    <ContactDrawerContent
      key={initialService ?? 'general'}
      initialService={initialService}
      onClose={onClose}
      onCopyEmail={onCopyEmail}
    />
  )
}
