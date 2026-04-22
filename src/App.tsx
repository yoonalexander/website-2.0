import AboutSection from './components/portfolio/AboutSection'
import ContactSection from './components/portfolio/ContactSection'
import HeroSection from './components/portfolio/HeroSection'
import JourneySection from './components/portfolio/JourneySection'
import ProjectsSection from './components/portfolio/ProjectsSection'
import SiteFooter from './components/portfolio/SiteFooter'
import SkillsSection from './components/portfolio/SkillsSection'

export default function App() {
  return (
    <div className="portfolio-app">
      <HeroSection />
      <AboutSection />
      <ProjectsSection />
      <SkillsSection />
      <JourneySection />
      <ContactSection />
      <SiteFooter />
    </div>
  )
}
