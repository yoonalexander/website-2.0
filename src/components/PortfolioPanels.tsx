import type { ExcavationStatus, PortfolioSection } from '../game/types'

interface PortfolioPanelsProps {
  sections: PortfolioSection[]
  unlockedSectionIds: string[]
  unlockProgressById: Record<string, number>
  status: ExcavationStatus
}

export default function PortfolioPanels({
  sections,
  unlockedSectionIds,
  unlockProgressById,
  status,
}: PortfolioPanelsProps) {
  const unlockedSet = new Set(unlockedSectionIds)

  return (
    <>
      {sections.map((section) => {
        const isUnlocked = unlockedSet.has(section.id) || status === 'complete'
        const progress = Math.round((unlockProgressById[section.unlockZoneId] ?? 0) * 100)

        return (
          <article
            key={section.id}
            className={`section-card section-card--${section.id}`}
            data-unlocked={isUnlocked}
          >
            <span className="section-card__status">
              {isUnlocked ? 'Unearthed' : `${progress}% exposed`}
            </span>
            <h3>{section.label}</h3>
            <p>{section.summary}</p>
            <ul className="section-card__list">
              {(isUnlocked ? section.content : ['Continue digging around this chamber to reveal the details.']).map(
                (line) => (
                  <li key={line}>{line}</li>
                ),
              )}
            </ul>
          </article>
        )
      })}
    </>
  )
}
