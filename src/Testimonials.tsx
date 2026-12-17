import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { RevealOnScroll, WordReveal, spring } from './motion'
import { Badge, Container } from './ui'
import { reviews, starPath, hoverEase } from './testimonials.json'
import './testimonials.css'

function Rating() {
  return (
    <div className="review-rating">
      <div className="review-score">
        <span className="type-quote">4.9/5</span>
        <span className="review-stars" aria-hidden="true">
          {Array.from({length: 5}, (_, i) => (
            <svg key={i} width="14" height="14" viewBox="0 0 24 24">
              <path d={starPath} transform="translate(2.251 2.25)" fill="currentColor"
                stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          ))}
        </span>
      </div>
      <p>Rated by 1200+ Verified Clients</p>
    </div>
  )
}

export function Testimonials() {
  const [index, setIndex] = useState(0)
  const [changed, setChanged] = useState(false)
  const reduced = useReducedMotion()
  const review = reviews[index]
  const transition = reduced ? { duration: 0 } : spring

  function move(direction: number) {
    // The phone carousel cycles in the opposite order to desktop.
    const step = window.matchMedia('(min-width: 768px)').matches ? direction : -direction
    setChanged(true)
    setIndex(i => (i + step + reviews.length) % reviews.length)
  }

  return (
    <section id="testimonials" className="type-body" aria-labelledby="review-title" aria-roledescription="carousel">
      <Container>
        <RevealOnScroll className="reviews-inner">
          <div className="reviews-heading">
            <Badge>Testimonials</Badge>
            <h2 id="review-title" className="type-h1">What Our Client Say</h2>
          </div>
          <motion.div className="reviews-body" layout transition={transition}>
            <motion.figure layout="position" transition={transition} aria-live="polite" aria-atomic="true">
              <figcaption>
                <img width="40" height="40" src={review.src} srcSet={review.srcset} sizes="40px" alt={review.alt} />
                <div>
                  <p className="type-action">{review.name}</p>
                  <p className="review-role">{review.role}</p>
                </div>
              </figcaption>
              <blockquote className="type-h2">
                {changed ? review.quote.split(' ').map((word, i) =>
                  <span key={i}>{i > 0 && ' '}<span className="inline-block">{word}</span></span>
                ) : <WordReveal>{review.quote}</WordReveal>}
              </blockquote>
            </motion.figure>
            <div className="reviews-side">
              <Rating />
              <motion.div className="review-controls" layout="position" transition={transition}>
                {[-1, 1].map(direction => (
                  <button key={direction} type="button" onClick={() => move(direction)}
                    style={{ transitionTimingFunction: hoverEase }}
                    aria-label={direction === 1 ? 'Next testimonial' : 'Previous testimonial'}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M0 0 L5.5 5.25 L0 10.5" transform="translate(13.75 6.75)" />
                      <path d="M14.25 0 L0 0" transform="translate(4.75 12)" />
                    </svg>
                  </button>
                ))}
              </motion.div>
            </div>
          </motion.div>
        </RevealOnScroll>
      </Container>
    </section>
  )
}
