import { motion, useReducedMotion } from 'framer-motion'
import { RevealOnScroll, WordReveal, reveal, viewport } from './motion'
import { Badge, Button, Container } from './ui'
import './about.css'

const photo = 'https://framerusercontent.com/images/SZeGC9QaS5o75310oEPwg0rBU.jpg'
const dimensions = 'width=5824&height=3264'
const candidates = [512, 1024, 2048, 4096].map(
  width => `${photo}?scale-down-to=${width}&${dimensions} ${width}w`
)
const metrics = [
  { digits: '10', suffix: '+', label: 'Years of Experience' },
  { digits: '120', suffix: '+', label: 'Completed Projects' },
  { digits: '95', suffix: '%', label: 'Client Satisfaction' },
]

function Metric({ digits, suffix, label }: typeof metrics[number]) {
  const reduced = useReducedMotion()
  return (
    <li>
      <motion.div className="about-number type-metric" aria-hidden="true" initial={reduced ? "done" : "start"} whileInView="done" viewport={viewport}>
        {digits.split('').map((digit, index) => {
          const sequence = digit === '0' ? '1234567890' : '0123456789'.slice(0, Number(digit) + 1)
          const end = { y: `-${(sequence.length - 1) * 1.2}em` }
          return (
            <div className="about-digit" key={index}>
              <motion.div variants={{ start: { y: '0em' }, done: end }}
                transition={reveal}>
                {sequence.split('').map(value => <span key={value}>{value}</span>)}
              </motion.div>
            </div>
          )
        })}
        <span className="about-suffix">{suffix}</span>
      </motion.div>
      <p className="type-lead"><span className="sr-only">{digits}{suffix} </span>{label}</p>
    </li>
  )
}

export function About() {
  return (
    <section id="about" aria-labelledby="about-label">
      <Container>
        <RevealOnScroll className="about-inner">
          <div className="about-summary">
            <div className="about-media">
              <Badge id="about-label">About Us</Badge>
              <RevealOnScroll className="about-photo">
                <img alt="" width="5824" height="3264" src={photo + '?' + dimensions}
                  srcSet={[...candidates, photo + '?' + dimensions + ' 5824w'].join(', ')}
                  sizes="(max-width: 767px) calc(100vw - 32px), (min-width: 1600px) 576px, (min-width: 1440px) calc(40vw - 64px), calc(35.124vw + 6.22px)" />
              </RevealOnScroll>
            </div>
            <div className="about-copy">
              <h2 className="type-h2">
                <WordReveal>We are a design studio focused on crafting calm, intentional interiors that balance aesthetics, functionality, and everyday living.</WordReveal>
              </h2>
              <Button tone="dark" href="/about">Read Our Story</Button>
            </div>
          </div>
          <ul className="about-metrics">
            {metrics.map(metric => <Metric key={metric.label} {...metric} />)}
          </ul>
        </RevealOnScroll>
      </Container>
    </section>
  )
}



