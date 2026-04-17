import type { PortfolioSection } from '../game/types'

export const portfolioSections: PortfolioSection[] = [
  {
    id: 'about',
    label: 'Name / About',
    summary: 'The crest shard reveals the person behind the site.',
    unlockZoneId: 'about',
    content: [
      'Alex Y. is a product-minded developer who likes playful interfaces, responsive frontends, and systems that reward curiosity.',
      'This first pass turns the portfolio into an excavation so the site feels more like a hands-on artifact than a static landing page.',
    ],
  },
  {
    id: 'experience',
    label: 'Experience',
    summary: 'Expose the upper-right ridge to surface work history.',
    unlockZoneId: 'experience',
    content: [
      'Frontend engineering with a focus on interaction-heavy UI, motion, and maintainable component systems.',
      'Comfortable moving between design polish, game-feel logic, and production hardening.',
    ],
  },
  {
    id: 'projects',
    label: 'Projects',
    summary: 'Excavate the lower-left wing to reveal shipped work.',
    unlockZoneId: 'projects',
    content: [
      'Interactive marketing pages, dashboards, prototype tools, and small web games.',
      'This placeholder block is intentionally data-driven so future case studies can swap in without rewriting the excavation system.',
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    summary: 'Clean the last chamber to uncover contact details.',
    unlockZoneId: 'contact',
    content: [
      'Email: alex@example.com',
      'GitHub: github.com/alexy',
      'LinkedIn: linkedin.com/in/alexy',
    ],
  },
]
