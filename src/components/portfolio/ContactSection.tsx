import SectionHeading from './SectionHeading'

export default function ContactSection() {
  return (
    <section className="panel" id="contact">
      <SectionHeading
        eyebrow="Contact"
        title="Let’s build something exceptional"
        description="I’m available for full-time roles, consulting, and ambitious product collaborations."
      />
      <div className="contact-grid">
        <a href="mailto:hello@yourname.dev">hello@yourname.dev</a>
        <a href="https://www.linkedin.com" target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a href="https://github.com" target="_blank" rel="noreferrer">
          GitHub
        </a>
      </div>
    </section>
  )
}
