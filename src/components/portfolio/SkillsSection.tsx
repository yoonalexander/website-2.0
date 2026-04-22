import { skills } from '../../data/portfolioData'
import SectionHeading from './SectionHeading'

export default function SkillsSection() {
  return (
    <section className="panel" id="skills">
      <SectionHeading eyebrow="Tech Stack" title="Tools I use to build and scale products" />
      <div className="skills-grid">
        {Object.entries(skills).map(([category, values]) => (
          <article key={category} className="skill-card">
            <h3>{category}</h3>
            <ul className="chip-list">
              {values.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
