import { useState, type FormEvent } from 'react'
import { RevealOnScroll } from './motion'
import { Button, Container, FitText, Link } from './ui'
import { useRouter } from './router'
import groups from './footer-links.json'
import './footer.css'

function Newsletter() {
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState('')

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const endpoint = import.meta.env.VITE_NEWSLETTER_URL
    if (!endpoint) {
      setNotice('Newsletter signup is currently unavailable.')
      return
    }
    if (pending) return
    const form = event.currentTarget
    setPending(true)
    setNotice('Subscribing…')
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: new FormData(form).get('email') }),
        signal: AbortSignal.timeout(12000),
      })
      if (!response.ok) throw new Error('Subscription failed')
      form.reset()
      setNotice('Thank you for subscribing.')
    } catch {
      setNotice('Could not subscribe. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="newsletter">
      <h2 className="type-h3">Studio Insights &amp; Updates</h2>
      <form onSubmit={subscribe} aria-label="Studio newsletter">
        <input type="email" name="email" autoComplete="email" required className="type-input"
          placeholder="Enter Your Email" aria-label="Email address" readOnly={pending}
          onChange={() => setNotice('')} />
        <Button type="submit" disabled={pending}>Subscribe</Button>
      </form>
      <p role="status" className="type-caption">{notice}</p>
    </div>
  )
}

export function Footer() {
  const { isActive } = useRouter()
  return (
    <footer className="studio-footer type-body">
      <Container>
        <RevealOnScroll className="footer-inner">
          <div className="footer-top">
            <Newsletter />
            <div className="footer-links">
              {groups.map(({ label, links }) => (
                <nav key={label} aria-label={label}>
                  {links.map(({ text, href }) => (
                    <Link key={text} href={href} aria-current={isActive(href) ? 'page' : undefined}>
                      {text}
                    </Link>
                  ))}
                </nav>
              ))}
            </div>
          </div>
          <div className="footer-logo"><FitText variant="wordmark">Forma Studio®</FitText></div>
          <div className="footer-bottom">
            <p>Copyright @ 2026 FormStudio. All rights reserved.</p>
            <a href="https://x.com/DesignsByGolem">Made by Hariom</a>
          </div>
        </RevealOnScroll>
      </Container>
    </footer>
  )
}
