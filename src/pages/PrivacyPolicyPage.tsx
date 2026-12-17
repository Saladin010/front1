import { FAQ } from '../FAQ'
import { Container } from '../ui'
import './contact-legal.css'

const SECTIONS = [
  {
    heading: 'Information We Collect',
    body: 'We may collect personal information such as your name, email address, and any details you provide through contact forms. In addition, basic technical data such as browser type or usage patterns may be collected to help improve performance and usability.',
  },
  {
    heading: 'How We Use Information',
    body: 'The information collected is used to respond to inquiries, provide relevant communication, and improve the quality of our services. We do not sell, rent, or share your personal information with third parties for marketing purposes.',
  },
  {
    heading: 'Third-Party Services',
    body: 'We may use trusted third-party tools to support website functionality and performance. These services may process limited data as required to operate effectively.',
  },
  {
    heading: 'Data Protection',
    body: 'We take reasonable steps to protect your information and maintain its security. However, no method of data transmission or storage can be guaranteed to be completely secure.',
  },
  {
    heading: 'Updates',
    body: 'This policy may be updated periodically to reflect changes in practices or requirements. Any updates will be reflected on this page with a revised date.',
  },
] as const

export function PrivacyPolicyPage() {
  return (
    <>
      <section
        id="privacy-policy"
        className="legal-page"
        data-legal="privacy"
        aria-labelledby="privacy-page-title"
      >
        <Container>
          <div className="legal-stack">
            <div className="legal-heading">
              <h1 id="privacy-page-title" className="type-title">
                Privacy Policy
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
                    We respect your privacy and are committed to handling your information responsibly. This website
                    collects only the information necessary to respond to inquiries and improve the overall experience.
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
                    If you have any questions regarding this policy, please contact us at:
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
