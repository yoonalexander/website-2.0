import { projects } from '../../data/portfolioData'
import SectionHeading from './SectionHeading'

export default function ProjectsSection() {
  return (
    <section className="panel" id="projects">
      <SectionHeading
        eyebrow="Projects"
        title="Selected work"
        description="A few representative projects demonstrating product thinking, technical depth, and execution quality."
      />
      <div className="projects-grid">
        {projects.map((project) => (
          <article key={project.title} className="project-card">
            <h3>{project.title}</h3>
            <p>{project.summary}</p>
            <ul className="chip-list" aria-label={`${project.title} tech stack`}>
              {project.stack.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="project-card__links">
              <a href={project.githubUrl} target="_blank" rel="noreferrer">
                GitHub
              </a>
              <a href={project.liveUrl} target="_blank" rel="noreferrer">
                Live Demo
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
