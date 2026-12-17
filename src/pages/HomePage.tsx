import { Hero } from '../Hero'
import { About } from '../About'
import { Projects } from '../Projects'
import { Services } from '../Services'
import { Process } from '../Process'
import { Testimonials } from '../Testimonials'
import { FAQ } from '../FAQ'
import { CallToAction } from '../CallToAction'

export function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Projects />
      <Services />
      <Process />
      <Testimonials />
      <FAQ />
      <CallToAction />
    </>
  )
}
