import { Button, Container, FitText } from './ui'
import { RevealOnScroll } from './motion'
import './hero.css'

const image = 'https://framerusercontent.com/images/dbPAzHQotBtcCD0MbsaCTyiCRw.png'
const size = 'width=1344&height=768'
const intro = 'We design spaces that are simple, functional, and thoughtfully planned to improve how you live and work.'

export function Hero() {
  return (
    <>
      <a className="framer-credit" href="https://www.framer.com" aria-label="Made in Framer" rel="noopener">
        <span aria-hidden="true" />
      </a>
      <section id="hero" aria-labelledby="studio-name">
        <img
          className="studio-image"
          alt=""
          width="1344"
          height="768"
          fetchPriority="high"
          src={image + '?' + size}
          sizes="100vw"
          srcSet={`${image}?scale-down-to=512&${size} 512w, ${image}?scale-down-to=1024&${size} 1024w, ${image}?${size} 1344w`}
        />
        <RevealOnScroll className="studio-reveal">
          <Container className="studio-content">
            <div className="studio-intro">
              <p className="type-body">
                {intro.split(' ').map((word, index) => (
                  <span key={index}>
                    {index > 0 && ' '}
                    <span className="inline-block">{word}</span>
                  </span>
                ))}
              </p>
              <Button href="/contact#contact">Start a Project</Button>
            </div>
            <h1 id="studio-name">
              <FitText variant="display">Forma Studio®</FitText>
            </h1>
          </Container>
        </RevealOnScroll>
      </section>
    </>
  )
}
