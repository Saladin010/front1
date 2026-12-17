import type { MouseEvent } from 'react'
import projects from './projects.json'
import { RevealOnScroll } from './motion'
import { Badge, Button, Container } from './ui'
import { isInternalHref, shouldInterceptClick, useRouter } from './router'
import './projects.css'

function ProjectCard({ project }: { project: typeof projects[number] }) {
  const { navigate } = useRouter()
  const { name, description, year, href, src, srcset, width, height, size } = project
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isInternalHref(href) && shouldInterceptClick(event)) {
      event.preventDefault()
      navigate(href)
    }
  }

  return (
    <RevealOnScroll className={'work-item work-' + size}>
      <a className="work-card" href={href} onClick={handleClick}>
        <img alt="" width={width} height={height} src={src} srcSet={srcset}
          sizes={`(max-width: 767px) calc(100vw - 32px), ${size === 'small' ? '35' : size === 'wide' ? '62' : '70'}vw`} />
        <div className="work-caption type-action">
          <div className="work-line"><span>{name}</span><span>{year}</span></div>
          <div className="work-line" aria-hidden="true"><span>{description}</span><span>{year}</span></div>
        </div>
      </a>
    </RevealOnScroll>
  )
}

export function Projects() {
  return (
    <section id="projects" aria-labelledby="works-title">
      <Container>
        <RevealOnScroll className="works-heading">
          <Badge>Projects</Badge>
          <div className="works-intro">
            <h2 className="type-h1" id="works-title">Selected Works</h2>
            <p className="type-body">A collection of spaces defined by simplicity and intention.</p>
          </div>
        </RevealOnScroll>
        <div className="works-list">
          {projects.map(project => <ProjectCard project={project} key={project.href} />)}
          <div className="works-all"><Button arrow={false} tone="dark" href="/projects">
            See All Works
          </Button></div>
        </div>
      </Container>
    </section>
  )
}
