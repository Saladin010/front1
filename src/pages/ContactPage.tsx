import { useId, useRef, useState, type FormEvent } from 'react'
import { FAQ } from '../FAQ'
import { RevealOnScroll } from '../motion'
import { Badge, Button, Container } from '../ui'
import './contact-legal.css'

const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/salaheldin.dev@gmail.com'
const STUDIO_EMAIL = 'salaheldin.dev@gmail.com'
const SERVICE_OPTIONS = ['Interior', 'Architecture', 'Construction', 'Other'] as const

type FormValues = {
  name: string
  email: string
  service: string
  message: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

function SubmitArrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="transparent"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="translate(7 7)">
        <path d="M0 0H10V10" />
        <path d="M0 10L10 0" />
      </g>
    </svg>
  )
}

function SelectChevron() {
  return (
    <svg
      className="contact-select-chevron"
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 6L8 10L12 6" />
    </svg>
  )
}

function validate(values: FormValues): FormErrors {
  const next: FormErrors = {}
  if (!values.name.trim()) next.name = 'Please enter your name.'
  if (!values.email.trim()) {
    next.email = 'Please enter your email address.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    next.email = 'Please enter a valid email address.'
  }
  if (!values.service) next.service = 'Please select a service.'
  if (!values.message.trim()) next.message = 'Please tell us about your project.'
  return next
}

export function ContactPage() {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    service: '',
    message: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const serviceRef = useRef<HTMLSelectElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  const nameId = useId()
  const emailId = useId()
  const serviceId = useId()
  const messageId = useId()

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues(prev => ({ ...prev, [field]: value }))
    if (submitError) setSubmitError(null)
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.name) nameRef.current?.focus()
      else if (nextErrors.email) emailRef.current?.focus()
      else if (nextErrors.service) serviceRef.current?.focus()
      else if (nextErrors.message) messageRef.current?.focus()
      return
    }

    setSubmitError(null)
    setSubmitting(true)

    const trimmedName = values.name.trim()
    const trimmedEmail = values.email.trim()
    const trimmedMessage = values.message.trim()

    try {
      const res = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          service: values.service,
          message: trimmedMessage,
          _subject: `New Forma Studio Inquiry: ${values.service}`,
          _replyto: trimmedEmail,
          _template: 'table',
        }),
      })

      const data: { success?: string | boolean; message?: string } | null = await res
        .json()
        .catch(() => null)

      if (res.ok && (data?.success === 'true' || data?.success === true)) {
        setSubmitted(true)
      } else {
        setSubmitError(
          data?.message ||
            'Unable to send your inquiry right now. Please try again or email us directly.'
        )
      }
    } catch {
      setSubmitError(
        'Unable to send your inquiry right now. Please check your connection or email us directly.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleReset = () => {
    setValues({ name: '', email: '', service: '', message: '' })
    setErrors({})
    setSubmitError(null)
    setSubmitted(false)
  }

  const fallbackSubject = `New Forma Studio Inquiry: ${values.service || 'General'}`
  const fallbackBody = [
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    `Service: ${values.service}`,
    '',
    values.message.trim(),
  ].join('\n')
  const mailtoFallbackHref = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(
    fallbackSubject
  )}&body=${encodeURIComponent(fallbackBody)}`

  return (
    <>
      <section id="contact" className="contact-page" aria-labelledby="contact-page-title">
        <Container>
          <div className="contact-stack">
            <RevealOnScroll className="contact-header">
              <Badge tone="dark">Contact</Badge>
              <div className="contact-title-row">
                <h1 id="contact-page-title" className="type-h1 contact-title">
                  Let’s discuss your project.
                </h1>
                <p className="type-body contact-subtitle">
                  Share your requirements and we’ll get back with a clear next step.
                </p>
              </div>
            </RevealOnScroll>

            <div className="contact-grid">
              <RevealOnScroll className="contact-form-col">
                {submitted ? (
                  <div className="contact-feedback" role="status" aria-live="polite">
                    <h2 className="type-h4">Inquiry received</h2>
                    <p className="type-body">
                      Thank you, {values.name.trim()}. We have received your {values.service.toLowerCase()} inquiry and
                      will reply to {values.email.trim()} shortly.
                    </p>
                    <Button tone="dark" arrow={false} onClick={handleReset}>
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form className="contact-form" onSubmit={handleSubmit} noValidate>
                    <label className="contact-field" htmlFor={nameId}>
                      <span className="contact-label">Name</span>
                      <div className="contact-control-box" data-invalid={Boolean(errors.name)}>
                        <input
                          ref={nameRef}
                          id={nameId}
                          className="contact-input"
                          type="text"
                          name="Name"
                          autoComplete="name"
                          placeholder="Jane Smith"
                          value={values.name}
                          onChange={e => handleChange('name', e.target.value)}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? `${nameId}-error` : undefined}
                        />
                      </div>
                      {errors.name && (
                        <span id={`${nameId}-error`} className="contact-error" role="alert">
                          {errors.name}
                        </span>
                      )}
                    </label>

                    <label className="contact-field" htmlFor={emailId}>
                      <span className="contact-label">Email</span>
                      <div className="contact-control-box" data-invalid={Boolean(errors.email)}>
                        <input
                          ref={emailRef}
                          id={emailId}
                          className="contact-input"
                          type="email"
                          name="Email"
                          autoComplete="email"
                          placeholder="jamesmith@gmail.com"
                          value={values.email}
                          onChange={e => handleChange('email', e.target.value)}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? `${emailId}-error` : undefined}
                        />
                      </div>
                      {errors.email && (
                        <span id={`${emailId}-error`} className="contact-error" role="alert">
                          {errors.email}
                        </span>
                      )}
                    </label>

                    <label className="contact-field" htmlFor={serviceId}>
                      <span className="contact-label">Service</span>
                      <div
                        className="contact-control-box contact-select-box"
                        data-empty={values.service === ''}
                        data-invalid={Boolean(errors.service)}
                      >
                        <select
                          ref={serviceRef}
                          id={serviceId}
                          className="contact-select"
                          name="Services"
                          value={values.service}
                          onChange={e => handleChange('service', e.target.value)}
                          aria-invalid={Boolean(errors.service)}
                          aria-describedby={errors.service ? `${serviceId}-error` : undefined}
                        >
                          <option value="" disabled>
                            Select…
                          </option>
                          {SERVICE_OPTIONS.map(option => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <SelectChevron />
                      </div>
                      {errors.service && (
                        <span id={`${serviceId}-error`} className="contact-error" role="alert">
                          {errors.service}
                        </span>
                      )}
                    </label>

                    <label className="contact-field" htmlFor={messageId}>
                      <span className="contact-label">Message</span>
                      <div className="contact-textarea-box" data-invalid={Boolean(errors.message)}>
                        <textarea
                          ref={messageRef}
                          id={messageId}
                          className="contact-textarea"
                          name="Tell Us About Project"
                          placeholder="tell us about your project"
                          value={values.message}
                          onChange={e => handleChange('message', e.target.value)}
                          aria-invalid={Boolean(errors.message)}
                          aria-describedby={errors.message ? `${messageId}-error` : undefined}
                        />
                      </div>
                      {errors.message && (
                        <span id={`${messageId}-error`} className="contact-error" role="alert">
                          {errors.message}
                        </span>
                      )}
                    </label>

                    {submitError && (
                      <div className="contact-submit-error" role="alert">
                        <p className="contact-submit-error-text">{submitError}</p>
                        <a className="contact-submit-fallback" href={mailtoFallbackHref}>
                          Email us directly at {STUDIO_EMAIL}
                        </a>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="contact-submit type-action"
                      disabled={submitting}
                      aria-busy={submitting}
                    >
                      <span>{submitting ? 'Sending…' : 'Submit'}</span>
                      <span className="arrow" aria-hidden="true">
                        <SubmitArrow />
                        <SubmitArrow />
                      </span>
                    </button>
                  </form>
                )}
              </RevealOnScroll>

              <RevealOnScroll className="contact-info-col">
                <div className="contact-map">
                  <iframe
                    title="Forma Studio Location Map"
                    src="https://www.openstreetmap.org/export/embed.html?bbox=31.4443%2C30.5598%2C31.4943%2C30.5998&layer=mapnik&marker=30.579764%2C31.469280"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  <a
                    className="contact-map-link"
                    href="https://maps.app.goo.gl/aZoDxxxMQwESv5ob7"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open in Maps
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                </div>
                <div className="contact-details">
                  <div className="contact-detail-item">
                    <p className="type-body contact-detail-label">Email </p>
                    <a className="contact-detail-link" href="mailto:salaheldin.dev@gmail.com">
                      salaheldin.dev@gmail.com
                    </a>
                  </div>
                  <div className="contact-detail-item">
                    <p className="type-body contact-detail-label">Phone</p>
                    <a className="contact-detail-link" href="tel:01104136883">
                      01104136883
                    </a>
                  </div>
                  <div className="contact-detail-item">
                    <p className="type-body contact-detail-label">Working Hours</p>
                    <p className="contact-detail-value">All Week 9:00 AM – 6:00 PM (EET)</p>
                  </div>
                </div>
              </RevealOnScroll>
            </div>
          </div>
        </Container>
      </section>
      <FAQ />
    </>
  )
}
