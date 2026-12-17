import { RevealOnScroll } from './motion'
import { Badge, Container } from './ui'
import services from './services.json'
import './services.css'

function ServiceCard({ service }: { service: typeof services[number] }) {
  const { number, title, description, scope, image } = service
  return (
    <article className="service-card">
      <div className="service-copy">
        <div>
          <p>{number}</p>
          <h3 className="type-h3">{title}</h3>
          <p className="service-description">{description}</p>
        </div>
        <p>{scope}</p>
      </div>
      <img src={image.src} srcSet={image.srcset} alt={image.alt}
        width={image.width} height={image.height}
        sizes="(max-width: 767px) calc(100vw - 64px), (min-width: 1600px) 387px, calc(28.5vw - 67px)" />
    </article>
  )
}

export function Services() {
  return (
    <section id="service" className="type-body" aria-labelledby="services-title">
      <Container>
        <RevealOnScroll className="service-layout">
          <div className="service-heading">
            <Badge tone="light">Services</Badge>
            <h2 id="services-title" className="type-h1">What we design</h2>
            <p className="service-description">
              We follow a clear process to keep every step simple, structured, and easy to manage.
            </p>
          </div>
          <div className="service-stack">
            {services.map(service => <ServiceCard key={service.number} service={service} />)}
          </div>
        </RevealOnScroll>
      </Container>
    </section>
  )
}
