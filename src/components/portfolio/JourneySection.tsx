import { timeline } from '../../data/portfolioData'
import SectionHeading from './SectionHeading'

export default function JourneySection() {
  return (
    <section className="panel" id="journey">
      <SectionHeading
        eyebrow="Experience"
        title="Professional journey"
        description="A quick timeline of experience, impact, and growth."
      />
      <ol className="timeline">
        {timeline.map((item) => (
          <li key={item.title}>
            <p className="timeline__period">{item.period}</p>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
