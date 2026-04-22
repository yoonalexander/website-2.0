import SectionHeading from './SectionHeading'

export default function AboutSection() {
  return (
    <section className="panel" id="about">
      <SectionHeading
        eyebrow="About"
        title="Engineer with a product mindset and a systems approach"
        description="I deliver polished interfaces and robust architecture by balancing design quality, technical depth, and measurable outcomes."
      />
      <div className="about-grid">
        <article>
          <h3>Core strengths</h3>
          <ul>
            <li>Frontend architecture and design systems</li>
            <li>Performance optimization and web vitals</li>
            <li>Accessibility-first product development</li>
          </ul>
        </article>
        <article>
          <h3>Engineering focus</h3>
          <ul>
            <li>Clean, testable, maintainable React codebases</li>
            <li>Cross-functional collaboration with product and design</li>
            <li>Scalable delivery with observability and CI/CD</li>
          </ul>
        </article>
      </div>
    </section>
  )
}
