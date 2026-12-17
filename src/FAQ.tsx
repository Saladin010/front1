import { useId, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { RevealOnScroll } from './motion'
import { Badge, Container } from './ui'
import questions from './faq.json'
import './faq.css'

function Question({ question, answer, initiallyOpen }: typeof questions[number] & { initiallyOpen: boolean }) {
  const [open, setOpen] = useState(initiallyOpen)
  const id = useId()
  const reduced = useReducedMotion()

  return (
    <li className="faq-item">
      <h3 className="type-h5">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {question}
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M0 0 L0 12.5" transform="translate(12 5.75)" />
            <path d="M12.5 0 L0 0" transform="translate(5.75 12)" />
          </svg>
        </button>
      </h3>
      <motion.div id={id} aria-hidden={!open} className="faq-answer"
        initial={false} animate={{ height: open ? 'auto' : 1 }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 800, damping: 44, mass: 1 }}>
        <p>{answer}</p>
      </motion.div>
    </li>
  )
}

export function FAQ() {
  return (
    <section id="faq" className="type-body" aria-labelledby="faq-title">
      <Container>
        <RevealOnScroll className="faq-layout">
          <div className="faq-heading">
            <Badge>FAQ</Badge>
            <h2 id="faq-title" className="type-h1">Your Questions, Answered</h2>
            <p>Find quick answers to the most common questions about our services and process.</p>
          </div>
          <ul className="faq-list">
            {questions.map((item, index) => (
              <Question key={item.question} {...item} initiallyOpen={index === 0} />
            ))}
          </ul>
        </RevealOnScroll>
      </Container>
    </section>
  )
}
