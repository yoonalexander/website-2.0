export default function HeroSection() {
  return (
    <section className="hero" id="top">
      <p className="hero__badge">Software Engineer · Frontend & Platform</p>
      <h1>Designing reliable products with engineering precision and modern web craftsmanship.</h1>
      <p className="hero__summary">
        I build high-impact digital experiences with React, TypeScript, and scalable architecture.
        I care deeply about performance, accessibility, and beautiful interaction design.
      </p>
      <div className="hero__actions">
        <a className="button" href="#projects">
          View Projects
        </a>
        <a className="button button--ghost" href="#contact">
          Contact Me
        </a>
      </div>
    </section>
  )
}
