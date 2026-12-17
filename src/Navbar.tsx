import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Container, Link } from './ui'
import { reveal, stagger } from './motion'
import { shouldInterceptClick, useRouter } from './router'
import groups from './footer-links.json'
import './hero.css'

const intro = 'We design spaces that are simple, functional, and thoughtfully planned to improve how you live and work.'
const pages = [
  ['Home', '/'],
  ['About', '/about'],
  ['Projects', '/projects'],
  ['Services', '/#service'],
  ['Contact', '/contact#contact'],
] as const
const contacts = [
  ['salaheldin.dev@gmail.com', 'mailto:salaheldin.dev@gmail.com'],
  ['01104136883', 'tel:01104136883'],
] as const

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hasHero, setHasHero] = useState(true)
  const { pathname, hash, navigate, isActive } = useRouter()

  useEffect(() => {
    setOpen(false)
  }, [pathname, hash])

  useLayoutEffect(() => {
    const hero = document.getElementById('hero')
    setHasHero(Boolean(hero))
    const update = () => {
      const heroEl = document.getElementById('hero')
      setScrolled(heroEl ? window.scrollY >= heroEl.offsetHeight : window.scrollY >= 72)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [pathname])

  const toggle = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 768px)')
    const close = () => setOpen(false)
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
        toggle.current?.focus()
      }
    }
    desktop.addEventListener('change', close)
    window.addEventListener('keydown', escape)
    return () => {
      desktop.removeEventListener('change', close)
      window.removeEventListener('keydown', escape)
    }
  }, [open])

  const handleBrandClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (shouldInterceptClick(event)) {
      event.preventDefault()
      navigate('/')
    }
    setOpen(false)
  }

  const links = [...pages, ...contacts].map(([label, href]) => (
    <Link
      key={label}
      href={href}
      aria-current={isActive(href) ? 'page' : undefined}
      onClick={() => setOpen(false)}
    >
      {label}
    </Link>
  ))

  return (
    <header
      className="studio-header"
      data-open={open}
      data-scrolled={scrolled}
      data-surface={hasHero ? 'dark' : 'light'}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <Container className="studio-bar">
        <a className="studio-brand type-brand" href="/" onClick={handleBrandClick}>
          Forma®
        </a>
        <nav aria-label="Main" className="studio-pages">
          {links.slice(0, pages.length)}
        </nav>
        <nav aria-label="Contact" className="studio-contacts">
          {links.slice(pages.length)}
        </nav>
        <button
          ref={toggle}
          type="button"
          className="studio-toggle"
          aria-controls="studio-menu"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </Container>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="studio-menu"
            aria-label="Mobile"
            data-lenis-prevent=""
            initial="closed"
            animate="open"
            exit="closed"
            variants={{
              closed: { opacity: 0, transition: { duration: reduced ? 0 : 0.2 } },
              open: { opacity: 1, transition: { duration: reduced ? 0 : 0.2, staggerChildren: reduced ? 0 : stagger } },
            }}
          >
            <p className="menu-description type-body">{intro}</p>
            <div className="menu-pages">
              {links.slice(0, pages.length).map(link => (
                <motion.div
                  key={link.key}
                  variants={{ closed: { y: reduced ? 0 : 20 }, open: { y: 0 } }}
                  transition={reduced ? { duration: 0 } : reveal}
                >
                  {link}
                </motion.div>
              ))}
            </div>
            <div className="menu-contacts">{links.slice(pages.length)}</div>
            <div className="menu-social">
              {groups[2].links.map(({ text, href }) => (
                <Link key={text} href={href}>
                  {text}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
