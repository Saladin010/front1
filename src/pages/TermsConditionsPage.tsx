import { FAQ } from '../FAQ'
import { Container } from '../ui'
import './contact-legal.css'

const SECTIONS = [
  {
    heading: 'Use of Website',
    body: 'This website is provided for general informational purposes. You agree not to misuse the website, attempt to disrupt its functionality, or access it in any unauthorized way.',
  },
  {
    heading: 'Intellectual Property',
    body: 'All content on this website, including design, text, graphics, and visuals, is the property of the studio. It may not be copied, reproduced, or distributed without prior permission.',
  },
  {
    heading: 'Services',
    body: 'Any services presented on this website are subject to availability and may be modified or discontinued without prior notice.',
  },
  {
    heading: 'Limitation of Liability',
    body: 'We are not responsible for any direct or indirect damages resulting from the use or inability to use this website.',
  },
  {
    heading: 'External Links',
    body: 'This website may include links to third-party websites. We do not control or take responsibility for the content or policies of those external sites.',
  },
  {
    heading: 'Updates',
    body: 'These terms may be updated from time to time. Continued use of the website after changes are made constitutes acceptance of the updated terms.',
  },
] as const

export function TermsConditionsPage() {
  return (
    <>
      <section
        id="terms-conditions"
        className="legal-page"
        data-legal="terms"
        aria-labelledby="terms-page-title"
      >
        <Container>
          <div className="legal-stack">
            <div className="legal-heading">
              <h1 id="terms-page-title" className="type-h1">
                Terms &amp; Conditions
              </h1>
            </div>

            <div className="legal-columns">
              <div className="legal-meta">
                <p className="type-body legal-meta-label">Last updated:</p>
                <time className="type-body legal-meta-date" dateTime="2026-03-12">
                  12 March 2026
                </time>
              </div>

              <div className="legal-body">
                <div className="legal-block">
                  <p className="type-body legal-copy">
                    By accessing and using this website, you agree to comply with the following terms and conditions.
                    These terms are intended to ensure a clear and fair use of the website and its content.
                  </p>
                </div>

                {SECTIONS.map(section => (
                  <div key={section.heading} className="legal-block">
                    <h2 className="type-h4">{section.heading}</h2>
                    <p className="type-body legal-copy">{section.body}</p>
                  </div>
                ))}

                <div className="legal-block">
                  <h2 className="type-h4">Contact</h2>
                  <p className="type-body legal-copy">
                    For any questions regarding these terms, please contact:
                    <br />
                    <a className="legal-email" href="mailto:salaheldin.dev@gmail.com">
                      salaheldin.dev@gmail.com
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
      <FAQ />
    </>
  )
}
