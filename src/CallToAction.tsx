import { RevealOnScroll } from './motion'
import { Button, Container } from './ui'
import './cta.css'

const photo = 'https://framerusercontent.com/images/WC6lU6Cq8jTS9FM3qLuwPfGn0.jpg'
const source = photo + '?width=4096&height=4096'
const candidates = [512, 1024, 2048].map(
  width => `${photo}?scale-down-to=${width}&width=4096&height=4096 ${width}w`
)

export function CallToAction() {
  return (
    <section id="cta" aria-labelledby="cta-title">
      <img className="cta-photo" alt="" width="4096" height="4096" sizes="100vw"
        src={source} srcSet={[...candidates, source + ' 4096w'].join(', ')} />
      <Container className="cta-frame">
        <RevealOnScroll className="cta-content">
          <h2 id="cta-title" className="type-title">Ready to Elevate Your Space?</h2>
          <p className="type-lead">Let’s create something memorable together</p>
          <Button href="/contact#contact">Start a Project</Button>
        </RevealOnScroll>
      </Container>
    </section>
  )
}
