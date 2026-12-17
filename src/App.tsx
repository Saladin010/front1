import { useEffect } from 'react'
import { Foundation } from './motion'
import { RouterProvider, useRouter } from './router'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { Badge, Button, Container } from './ui'
import { HomePage } from './pages/HomePage'
import { AboutPage } from './pages/AboutPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { ContactPage } from './pages/ContactPage'
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage'
import { TermsConditionsPage } from './pages/TermsConditionsPage'
import './pages/pages.css'

function resolveRoute(pathname: string) {
  if (pathname === '/' || pathname === '/home') {
    return { title: 'Forma', element: <HomePage /> }
  }
  if (pathname === '/about') {
    return { title: 'About — Forma', element: <AboutPage /> }
  }
  if (pathname === '/projects' || pathname === '/projects/project') {
    return { title: 'Projects — Forma', element: <ProjectsPage /> }
  }
  if (pathname.startsWith('/projects/')) {
    const slug = pathname.slice('/projects/'.length)
    return { title: 'Project — Forma', element: <ProjectsPage slug={slug} /> }
  }
  if (pathname === '/contact') {
    return { title: 'Contact — Forma', element: <ContactPage /> }
  }
  if (
    pathname === '/privacy-policy' ||
    pathname === '/legals/privay-policy' ||
    pathname === '/legals/privacy-policy'
  ) {
    return { title: 'Privacy Policy — Forma', element: <PrivacyPolicyPage /> }
  }
  if (pathname === '/terms-conditions' || pathname === '/legals/terms-conditions') {
    return { title: 'Terms & Conditions — Forma', element: <TermsConditionsPage /> }
  }
  return {
    title: 'Page Not Found — Forma',
    element: (
      <section className="subpage-placeholder" aria-labelledby="not-found-title">
        <Container>
          <div className="subpage-inner">
            <Badge tone="dark">404</Badge>
            <h1 id="not-found-title" className="type-h1">
              Page Not Found
            </h1>
            <p className="type-body subpage-copy">The page you requested could not be found.</p>
            <div className="subpage-actions">
              <Button tone="dark" arrow={false} href="/">
                Back to Home
              </Button>
            </div>
          </div>
        </Container>
      </section>
    ),
  }
}

function AppShell() {
  const { pathname } = useRouter()
  const { title, element } = resolveRoute(pathname)

  useEffect(() => {
    document.title = title
  }, [title])

  return (
    <>
      <Navbar />
      {element}
      <Footer />
    </>
  )
}

export function App() {
  return (
    <Foundation>
      <RouterProvider>
        <AppShell />
      </RouterProvider>
    </Foundation>
  )
}
