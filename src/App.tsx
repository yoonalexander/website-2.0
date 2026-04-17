import { startTransition, useEffect, useRef, useState } from 'react'

import ExcavationBoard from './components/ExcavationBoard'
import PortfolioPanels from './components/PortfolioPanels'
import StatusHud from './components/StatusHud'
import { portfolioBoard } from './content/board'
import { portfolioSections } from './content/portfolio'
import {
  applyDrillStroke,
  applyHammerTap,
  beginCleaning,
  createExcavationState,
  resetExcavation,
  tickExcavation,
  triggerReveal,
} from './game/engine'
import type { ToolKind, ToolPoint } from './game/types'

const board = portfolioBoard

export default function App() {
  const stateRef = useRef(createExcavationState(board))
  const [renderVersion, setRenderVersion] = useState(0)
  const [activeTool, setActiveTool] = useState<ToolKind>('hammer')
  const viewState = stateRef.current

  const requestRender = () => {
    startTransition(() => {
      setRenderVersion((value) => value + 1)
    })
  }

  const startIfNeeded = () => {
    if (stateRef.current.status === 'intro') {
      beginCleaning(stateRef.current)
    }
  }

  const queueAutoRevealIfReady = () => {
    const state = stateRef.current
    if (
      state.status !== 'revealing' &&
      state.status !== 'complete' &&
      state.unlockedSectionIds.length === board.unlockZones.length
    ) {
      triggerReveal(state)
    }
  }

  useEffect(() => {
    let frameId = 0
    let lastFrame = performance.now()

    const loop = (timestamp: number) => {
      const delta = Math.min(64, timestamp - lastFrame)
      lastFrame = timestamp
      const changed = tickExcavation(stateRef.current, board, delta)
      queueAutoRevealIfReady()

      if (changed) {
        requestRender()
      }

      frameId = window.requestAnimationFrame(loop)
    }

    frameId = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(frameId)
  }, [])

  const handleStart = () => {
    startIfNeeded()
    requestRender()
  }

  const handleReset = () => {
    stateRef.current = resetExcavation(board)
    setActiveTool('hammer')
    requestRender()
  }

  const handleSkip = () => {
    startIfNeeded()
    triggerReveal(stateRef.current)
    requestRender()
  }

  const handleHammerTap = (point: ToolPoint) => {
    startIfNeeded()
    if (applyHammerTap(stateRef.current, board, point)) {
      queueAutoRevealIfReady()
      requestRender()
    }
  }

  const handleDrillStroke = (from: ToolPoint, to: ToolPoint) => {
    startIfNeeded()
    if (applyDrillStroke(stateRef.current, board, from, to)) {
      queueAutoRevealIfReady()
      requestRender()
    }
  }

  return (
    <div className={`app-shell app-shell--${viewState.status}`}>
      <header className="site-header">
        <div className="site-header__lead">
          <p className="site-header__eyebrow">Portfolio excavation</p>
          <h1>Break the rock. Reveal the dossier.</h1>
          <p className="site-header__copy">
            This portfolio opens like a fossil-cleaning minigame. The hammer clears the outer crust,
            the drill handles final cleanup, and each unearthed chamber unlocks another part of the
            page.
          </p>
        </div>
        <aside className="site-header__aside">
          <h2>Expedition rules</h2>
          <ul>
            <li>Three rock layers cover a protected fossil surface.</li>
            <li>Damage hurts score, but relaxed mode never blocks access.</li>
            <li>Dark crust opens with the hammer before the drill can remove it.</li>
          </ul>
        </aside>
      </header>

      <main className="expedition-grid">
        <PortfolioPanels
          sections={portfolioSections}
          unlockedSectionIds={viewState.unlockedSectionIds}
          unlockProgressById={viewState.unlockProgressById}
          status={viewState.status}
        />

        <section className="board-column">
          <div className="board-frame">
            <div className="board-frame__header">
              <div>
                <p className="board-frame__eyebrow">Artifact board A-01</p>
                <h2>Relic surface</h2>
              </div>
              <span className="board-frame__tag">{activeTool.toUpperCase()}</span>
            </div>

            <ExcavationBoard
              board={board}
              state={viewState}
              activeTool={activeTool}
              renderVersion={renderVersion}
              onHammerTap={handleHammerTap}
              onDrillStroke={handleDrillStroke}
              disabled={viewState.status === 'complete'}
            />

            {viewState.status === 'intro' ? (
              <div className="board-frame__intro">
                <p>Start digging or skip straight to the revealed portfolio.</p>
                <div className="board-frame__intro-actions">
                  <button type="button" className="cta-button" onClick={handleStart}>
                    Start excavation
                  </button>
                  <button type="button" className="cta-button cta-button--ghost" onClick={handleSkip}>
                    Skip to reveal
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <StatusHud
            board={board}
            state={viewState}
            activeTool={activeTool}
            onToolChange={setActiveTool}
            onStart={handleStart}
            onReset={handleReset}
            onSkip={handleSkip}
          />
        </section>
      </main>

      <section
        className={`archive-panel ${viewState.status === 'complete' ? 'archive-panel--visible' : ''}`}
        data-testid="expanded-portfolio"
      >
        <div className="archive-panel__header">
          <div>
            <p className="site-header__eyebrow">Expanded view</p>
            <h2>Full portfolio dossier</h2>
          </div>
          <p>
            Once every chamber is cleaned, the site opens into a straightforward reading view for the
            same content.
          </p>
        </div>

        <div className="archive-grid">
          {portfolioSections.map((section) => (
            <article key={section.id} className="archive-card">
              <h3>{section.label}</h3>
              <p>{section.summary}</p>
              <div className="archive-card__content">
                {section.content.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
