import type { MouseEvent } from 'react'
import { CallToAction } from '../CallToAction'
import { RevealOnScroll } from '../motion'
import { isInternalHref, shouldInterceptClick, useRouter } from '../router'
import { Badge, Button, Container } from '../ui'
import projectsData from './projects-detail.json'
import '../projects.css'
import './pages.css'
import './projects-page.css'

type ArchiveCard = (typeof projectsData.archive.projects)[number]

type ProjectDetailImage = {
  src: string
  srcset: string
  alt: string
  width: number
  height: number
}

type ProjectDetail = {
  slug: string
  name: string
  subtitle: string
  year: string
  service: string
  duration: string
  budget: string
  overview: string
  constraints: string
  outcome: string
  images: ProjectDetailImage[]
  related: string[]
}

const detailsMap = projectsData.details as Record<string, ProjectDetail>

function ArchiveWorkCard({
  project,
  className,
  sizes,
}: {
  project: ArchiveCard
  className?: string
  sizes: string
}) {
  const { navigate } = useRouter()
  const { name, description, year, href, src, srcset, width, height } = project

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isInternalHref(href) && shouldInterceptClick(event)) {
      event.preventDefault()
      navigate(href)
    }
  }

  return (
    <a className={`work-card ${className ?? ''}`.trim()} href={href} onClick={handleClick}>
      <img alt="" width={width} height={height} src={src} srcSet={srcset} sizes={sizes} />
      <div className="work-caption type-action">
        <div className="work-line">
          <span>{name}</span>
          <span>{year}</span>
        </div>
        <div className="work-line" aria-hidden="true">
          <span>{description}</span>
          <span>{year}</span>
        </div>
      </div>
    </a>
  )
}

function buildStacks(items: ArchiveCard[]): ArchiveCard[][] {
  const stacks: ArchiveCard[][] = []
  for (let i = 0; i < items.length; i += 2) {
    stacks.push(items.slice(i, i + 2))
  }
  return stacks
}

function ProjectsArchiveView() {
  const { hero, badge, title, intro, projects } = projectsData.archive
  const stacks = buildStacks(projects)

  return (
    <>
      <section id="hero" className="projects-hero" aria-labelledby="projects-hero-title">
        <img
          className="projects-hero-image"
          alt={hero.image.alt}
          width={hero.image.width}
          height={hero.image.height}
          fetchPriority="high"
          src={hero.image.src}
          srcSet={hero.image.srcset}
          sizes="100vw"
        />
        <RevealOnScroll className="projects-hero-reveal">
          <Container className="projects-hero-content">
            <div className="projects-hero-row">
              <h1 id="projects-hero-title" className="type-h1">
                {hero.heading}
              </h1>
              <p className="projects-scroll-hint type-body">{hero.scrollHint}</p>
            </div>
          </Container>
        </RevealOnScroll>
      </section>

      <section id="projects-archive" className="projects-archive" aria-labelledby="all-projects-title">
        <Container>
          <RevealOnScroll className="projects-archive-heading">
            <Badge tone="dark">{badge}</Badge>
            <div className="projects-archive-intro">
              <h2 id="all-projects-title" className="type-h1">
                {title}
              </h2>
              <p className="type-body">{intro}</p>
            </div>
          </RevealOnScroll>

          <div className="projects-stacks">
            {stacks.map((pair, stackIndex) => (
              <div className="projects-stack" key={stackIndex}>
                {pair.map(project => (
                  <RevealOnScroll
                    key={project.slug}
                    className={project.size === 'wide' ? 'projects-card-wide' : 'projects-card-small'}
                  >
                    <ArchiveWorkCard
                      project={project}
                      sizes={`(max-width: 767px) calc(100vw - 32px), ${project.size === 'wide' ? '50vw' : '45vw'}`}
                    />
                  </RevealOnScroll>
                ))}
              </div>
            ))}
          </div>
        </Container>
      </section>

      <CallToAction />
    </>
  )
}

function resolveProjectDetail(slug: string): ProjectDetail | undefined {
  if (detailsMap[slug]) return detailsMap[slug]
  const archiveMatch = projectsData.archive.projects.find(item => item.slug === slug)
  if (!archiveMatch) return undefined

  const fallbackRelated = projectsData.archive.projects
    .filter(item => item.slug !== slug)
    .slice(0, 2)
    .map(item => item.slug)

  const fallbackImage: ProjectDetailImage = {
    src: archiveMatch.src,
    srcset: archiveMatch.srcset,
    alt: archiveMatch.name,
    width: archiveMatch.width,
    height: archiveMatch.height,
  }

  return {
    slug: archiveMatch.slug,
    name: archiveMatch.name,
    subtitle: 'A contemporary space designed with clarity, comfort, and lasting materiality.',
    year: archiveMatch.year,
    service: 'Interior Design',
    duration: '6 Months',
    budget: '$40k-$60k',
    overview:
      'Designed around proportion, natural light, and disciplined spatial organization to create an enduring environment.',
    constraints:
      'Balancing functional zones with clean circulation required bespoke detailing and careful material selection.',
    outcome:
      'The finished interior achieves a calm, cohesive atmosphere tailored to everyday living and work.',
    images: [fallbackImage, fallbackImage, fallbackImage, fallbackImage],
    related: fallbackRelated,
  }
}

function ProjectDetailView({ project }: { project: ProjectDetail }) {
  const relatedProjects = project.related
    .map(relSlug => projectsData.archive.projects.find(item => item.slug === relSlug))
    .filter((item): item is ArchiveCard => Boolean(item))

  const [coverImage, pairLeft, pairRight, bottomImage] = project.images

  return (
    <>
      <section id="project-detail" aria-labelledby="project-detail-title">
        <Container>
          <RevealOnScroll className="detail-header">
            <Badge tone="dark">Project</Badge>
            <h1 id="project-detail-title" className="type-h2 detail-title">
              {project.name}
            </h1>
            <div className="detail-intro-row">
              <p className="type-body detail-subtitle">{project.subtitle}</p>
              <Button tone="dark" href="/contact#contact">
                Start a Project
              </Button>
            </div>
            <div className="detail-meta">
              <div className="detail-meta-item">
                <span className="type-body detail-meta-label">Year:</span>
                <span className="type-action detail-meta-value">{project.year}</span>
              </div>
              <div className="detail-meta-item">
                <span className="type-body detail-meta-label">Service:</span>
                <span className="type-action detail-meta-value">{project.service}</span>
              </div>
              <div className="detail-meta-item">
                <span className="type-body detail-meta-label">Duration:</span>
                <span className="type-action detail-meta-value">{project.duration}</span>
              </div>
              <div className="detail-meta-item">
                <span className="type-body detail-meta-label">Budget:</span>
                <span className="type-action detail-meta-value">{project.budget}</span>
              </div>
            </div>
          </RevealOnScroll>

          {coverImage && (
            <RevealOnScroll className="detail-cover">
              <img
                className="detail-image-full"
                alt={coverImage.alt}
                width={coverImage.width}
                height={coverImage.height}
                fetchPriority="high"
                src={coverImage.src}
                srcSet={coverImage.srcset}
                sizes="(max-width: 767px) calc(100vw - 32px), min(1280px, calc(100vw - 160px))"
              />
            </RevealOnScroll>
          )}

          <div className="detail-narrative">
            <h2 className="type-action detail-narrative-label">Overview :</h2>
            <p className="type-body detail-narrative-copy">{project.overview}</p>
          </div>

          {pairLeft && pairRight && (
            <div className="detail-gallery-pair">
              <RevealOnScroll className="detail-pair-item">
                <img
                  alt={pairLeft.alt}
                  width={pairLeft.width}
                  height={pairLeft.height}
                  src={pairLeft.src}
                  srcSet={pairLeft.srcset}
                  sizes="(max-width: 767px) calc(100vw - 32px), 50vw"
                />
              </RevealOnScroll>
              <RevealOnScroll className="detail-pair-item">
                <img
                  alt={pairRight.alt}
                  width={pairRight.width}
                  height={pairRight.height}
                  src={pairRight.src}
                  srcSet={pairRight.srcset}
                  sizes="(max-width: 767px) calc(100vw - 32px), 50vw"
                />
              </RevealOnScroll>
            </div>
          )}

          <div className="detail-narrative">
            <h2 className="type-action detail-narrative-label">Constraints :</h2>
            <p className="type-body detail-narrative-copy">{project.constraints}</p>
          </div>

          {bottomImage && (
            <RevealOnScroll className="detail-block-space">
              <img
                className="detail-image-full"
                alt={bottomImage.alt}
                width={bottomImage.width}
                height={bottomImage.height}
                src={bottomImage.src}
                srcSet={bottomImage.srcset}
                sizes="(max-width: 767px) calc(100vw - 32px), min(1280px, calc(100vw - 160px))"
              />
            </RevealOnScroll>
          )}

          <div className="detail-narrative">
            <h2 className="type-action detail-narrative-label">Outcome :</h2>
            <p className="type-body detail-narrative-copy">{project.outcome}</p>
          </div>
        </Container>
      </section>

      <section id="related-work" aria-labelledby="related-work-title">
        <Container>
          <RevealOnScroll className="related-heading">
            <Badge tone="dark">Projects</Badge>
            <div className="related-intro">
              <h2 id="related-work-title" className="type-h1">
                Related Work
              </h2>
              <p className="type-body">A collection of spaces defined by simplicity and intention.</p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll className="related-grid">
            {relatedProjects.map(rel => (
              <ArchiveWorkCard
                key={rel.slug}
                project={rel}
                sizes="(max-width: 767px) calc(100vw - 32px), 48vw"
              />
            ))}
          </RevealOnScroll>
        </Container>
      </section>

      <CallToAction />
    </>
  )
}

export function ProjectsPage({ slug }: { slug?: string }) {
  if (!slug) {
    return <ProjectsArchiveView key="archive" />
  }

  const project = resolveProjectDetail(slug)
  if (!project) {
    return (
      <section id="projects-page" className="subpage-placeholder" aria-labelledby="projects-not-found-title">
        <Container>
          <div className="subpage-inner">
            <Badge tone="dark">404</Badge>
            <h1 id="projects-not-found-title" className="type-h1">
              Project Not Found
            </h1>
            <p className="type-body subpage-copy">The requested project could not be found.</p>
            <div className="subpage-actions">
              <Button tone="dark" arrow={false} href="/projects">
                All Projects
              </Button>
              <Button tone="dark" href="/contact#contact">
                Start a Project
              </Button>
            </div>
          </div>
        </Container>
      </section>
    )
  }

  return <ProjectDetailView key={project.slug} project={project} />
}
