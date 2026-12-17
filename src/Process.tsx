import { RevealOnScroll } from './motion'
import { Badge, Button, Container } from './ui'
import steps from './process.json'
import './process.css'

export function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="type-body">
      <Container>
        <RevealOnScroll className="process-heading">
          <Badge tone="light">Process</Badge>
          <h2 id="process-title" className="type-h1">How We Work</h2>
          <div className="process-intro">
            <p>We follow a clear process to keep every step simple, structured, and easy to manage.</p>
            <Button href="/contact#contact">Start a Project</Button>
          </div>
        </RevealOnScroll>
        <ol className="process-grid">
          {steps.map(({ number, title, description, image }) => (
            <li key={number}>
              <div className="process-step">
                <span>{number}</span>
                <div>
                  <h3 className="type-h4">{title}</h3>
                  <p>{description}</p>
                </div>
              </div>
              <div className="process-art">
                <img width="1024" height="1536" alt={image.alt} src={image.src} srcSet={image.srcset}
                  sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 50vw, (min-width: 1600px) 354px, calc(25vw - 46px)" />
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
