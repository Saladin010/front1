import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { RevealOnScroll, WordReveal, reveal, viewport } from '../motion'
import { Badge, Button, Container } from '../ui'
import { Process } from '../Process'
import { FAQ } from '../FAQ'
import { CallToAction } from '../CallToAction'
import data from './about-data.json'
import './about-page.css'

function buildSrcSet(base: string, width: number, height: number, widths: number[]) {
  const dims = `width=${width}&height=${height}`
  return [
    ...widths.map(w => `${base}?scale-down-to=${w}&${dims} ${w}w`),
    `${base}?${dims} ${width}w`,
  ].join(', ')
}

function ImpactMetric({
  digits,
  suffix,
  description,
}: typeof data.impact.metrics[number]) {
  const reduced = useReducedMotion()
  return (
    <li className="impact-metric-row">
      <div className="impact-number-wrap">
        <motion.div
          className="impact-number type-metric"
          aria-hidden="true"
          initial={reduced ? 'done' : 'start'}
          whileInView="done"
          viewport={viewport}
        >
          {digits.split('').map((digit, index) => {
            const sequence =
              digit === '0'
                ? '1234567890'
                : '0123456789'.slice(0, Number(digit) + 1)
            const end = { y: `-${(sequence.length - 1) * 1.2}em` }
            return (
              <div className="impact-digit" key={index}>
                <motion.div
                  variants={{ start: { y: '0em' }, done: end }}
                  transition={reveal}
                >
                  {sequence.split('').map(value => (
                    <span key={value}>{value}</span>
                  ))}
                </motion.div>
              </div>
            )
          })}
          <span className="impact-suffix">{suffix}</span>
        </motion.div>
      </div>
      <p className="impact-desc type-body">
        <span className="sr-only">
          {digits}
          {suffix}{' '}
        </span>
        {description}
      </p>
    </li>
  )
}

function LogoSlot({
  pair,
  index,
}: {
  pair: typeof data.trusted.slots[number]
  index: number
}) {
  const reduced = useReducedMotion()
  const [step, setStep] = useState(0)
  const [instant, setInstant] = useState(false)

  useEffect(() => {
    if (reduced) return
    let resetTimer: number | undefined
    let intervalId: number | undefined
    const startDelay = index * 180

    const advance = () => {
      setStep(prev => {
        const next = prev + 1
        if (next === 2) {
          resetTimer = window.setTimeout(() => {
            setInstant(true)
            setStep(0)
            window.requestAnimationFrame(() => {
              window.requestAnimationFrame(() => setInstant(false))
            })
          }, 1050)
        }
        return next
      })
    }

    const timeoutId = window.setTimeout(() => {
      intervalId = window.setInterval(advance, 2800)
    }, startDelay)

    return () => {
      window.clearTimeout(timeoutId)
      if (intervalId) window.clearInterval(intervalId)
      if (resetTimer) window.clearTimeout(resetTimer)
    }
  }, [index, reduced])

  const items = [pair[0], pair[1], pair[0]]

  return (
    <div className="trusted-slot">
      <div className="trusted-window">
        <div
          className={`trusted-track${instant ? ' no-transition' : ''}`}
          style={{ transform: `translateY(-${step * 40}px)` }}
        >
          {items.map((logo, i) => (
            <div className="trusted-item" key={i} aria-hidden={i > 0 || undefined}>
              <img
                src={logo.src}
                width={logo.width}
                height={logo.height}
                alt={i === 0 ? logo.alt : ''}
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AboutPage() {
  const { hero, story, impact, team, awards, trusted } = data

  return (
    <main>
      {/* Section 1: About Hero */}
      <section id="hero" aria-labelledby="about-hero-title">
        <img
          className="about-hero-image"
          src={`${hero.image.base}?width=${hero.image.width}&height=${hero.image.height}`}
          srcSet={buildSrcSet(hero.image.base, hero.image.width, hero.image.height, [512, 1024, 2048])}
          sizes="100vw"
          width={hero.image.width}
          height={hero.image.height}
          alt={hero.image.alt}
          fetchPriority="high"
        />
        <Container className="about-hero-overlay">
          <RevealOnScroll className="about-hero-row">
            <h1 id="about-hero-title" className="about-hero-heading type-h2">
              <WordReveal>{hero.heading}</WordReveal>
            </h1>
            <Button tone="light" href={hero.ctaHref}>
              {hero.ctaLabel}
            </Button>
          </RevealOnScroll>
        </Container>
      </section>

      {/* Section 2: Our Story */}
      <section id="our-story" aria-labelledby="our-story-label">
        <Container>
          <RevealOnScroll className="story-inner">
            <Badge id="our-story-label">{story.badge}</Badge>
            <div className="story-columns">
              <div className="story-left">
                <div className="story-portrait">
                  <img
                    src={`${story.portrait.base}?width=${story.portrait.width}&height=${story.portrait.height}`}
                    srcSet={buildSrcSet(
                      story.portrait.base,
                      story.portrait.width,
                      story.portrait.height,
                      [1024, 2048, 4096]
                    )}
                    sizes="(max-width: 767px) calc(100vw - 32px), (min-width: 1600px) 384px, 30vw"
                    width={story.portrait.width}
                    height={story.portrait.height}
                    alt={story.portrait.alt}
                  />
                </div>
                <div className="story-lead">
                  <p className="type-lead">{story.leadTitle}</p>
                  <p className="type-lead">{story.leadBody}</p>
                </div>
              </div>
              <div className="story-right">
                <div className="story-paragraphs">
                  {story.paragraphs.map((text, index) => (
                    <p key={index} className="type-lead">
                      {text}
                    </p>
                  ))}
                </div>
                <div className="story-landscape">
                  <img
                    src={`${story.landscape.base}?width=${story.landscape.width}&height=${story.landscape.height}`}
                    srcSet={buildSrcSet(
                      story.landscape.base,
                      story.landscape.width,
                      story.landscape.height,
                      [512, 1024, 2048, 4096]
                    )}
                    sizes="(max-width: 767px) calc(100vw - 32px), (min-width: 1600px) 768px, 60vw"
                    width={story.landscape.width}
                    height={story.landscape.height}
                    alt={story.landscape.alt}
                  />
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </Container>
      </section>

      {/* Section 3: Impact */}
      <section id="impact" aria-labelledby="impact-title">
        <Container>
          <RevealOnScroll className="impact-layout">
            <div className="impact-heading">
              <Badge>{impact.badge}</Badge>
              <h2 id="impact-title" className="type-h1">
                <WordReveal>{impact.title}</WordReveal>
              </h2>
            </div>
            <ul className="impact-metrics">
              {impact.metrics.map(metric => (
                <ImpactMetric key={metric.suffix + metric.digits} {...metric} />
              ))}
            </ul>
          </RevealOnScroll>
        </Container>
      </section>

      {/* Section 4: Our Team */}
      <section id="team" aria-labelledby="team-title">
        <Container>
          <RevealOnScroll className="team-layout">
            <div className="team-heading">
              <Badge>{team.badge}</Badge>
              <div className="team-title-group">
                <h2 id="team-title" className="type-h1">
                  {team.titleLines[0]}
                  <br />
                  {team.titleLines[1]}
                </h2>
                <p className="team-subtitle type-body">{team.subtitle}</p>
              </div>
            </div>
            <div className="team-grid">
              {team.members.map(member => (
                <article key={member.name} className="team-card">
                  <div className="team-photo">
                    <img
                      src={`${member.base}?width=${member.width}&height=${member.height}`}
                      srcSet={buildSrcSet(member.base, member.width, member.height, [1024])}
                      sizes="(max-width: 767px) calc(100vw - 32px), 344px"
                      width={member.width}
                      height={member.height}
                      alt={member.name}
                    />
                  </div>
                  <div className="team-meta">
                    <h3 className="type-h5">{member.name}</h3>
                    <p className="team-role type-body">{member.role}</p>
                  </div>
                </article>
              ))}
            </div>
          </RevealOnScroll>
        </Container>
      </section>

      {/* Section 5: Awards */}
      <section id="awards" aria-labelledby="awards-title">
        <Container>
          <RevealOnScroll className="awards-inner">
            <div className="awards-header">
              <Badge tone="light" className="awards-badge">
                {awards.badge}
              </Badge>
              <div className="awards-heading-row">
                <h2 id="awards-title" className="type-h1">
                  {awards.title}
                </h2>
                <p className="awards-subtitle type-body">{awards.subtitle}</p>
              </div>
            </div>
            <ul className="awards-list">
              {awards.items.map(item => (
                <li key={item.title} className="awards-row">
                  <h3 className="awards-name type-h5">{item.title}</h3>
                  <div className="awards-meta">
                    <p className="awards-org type-body">{item.organization}</p>
                    <p className="awards-year type-body">{item.year}</p>
                  </div>
                </li>
              ))}
            </ul>
          </RevealOnScroll>
        </Container>
      </section>

      {/* Section 6: Our Process */}
      <Process />

      {/* Section 7: Trusted */}
      <section id="trusted" aria-labelledby="trusted-title">
        <Container>
          <RevealOnScroll className="trusted-inner">
            <h2 id="trusted-title" className="trusted-title type-h4">
              {trusted.title}
            </h2>
            <div className="trusted-grid">
              {trusted.slots.map((pair, index) => (
                <LogoSlot key={index} pair={pair} index={index} />
              ))}
            </div>
          </RevealOnScroll>
        </Container>
      </section>

      {/* Section 8: FAQ */}
      <FAQ />

      {/* Section 9: CTA */}
      <CallToAction />
    </main>
  )
}
