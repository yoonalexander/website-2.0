import { TOOL_LIBRARY } from '../game/tools'
import type { BoardDefinition, ExcavationState, ToolKind } from '../game/types'

interface StatusHudProps {
  board: BoardDefinition
  state: ExcavationState
  activeTool: ToolKind
  onToolChange: (tool: ToolKind) => void
  onStart: () => void
  onReset: () => void
  onSkip: () => void
}

const formatClock = (milliseconds: number): string => {
  const wholeSeconds = Math.max(0, Math.ceil(milliseconds / 1000))
  const minutes = Math.floor(wholeSeconds / 60)
  const seconds = wholeSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export default function StatusHud({
  board,
  state,
  activeTool,
  onToolChange,
  onStart,
  onReset,
  onSkip,
}: StatusHudProps) {
  const activeToolSpec = TOOL_LIBRARY[activeTool]
  const timerLabel =
    state.status === 'overtime' ? `+${formatClock(state.overtimeMs)}` : formatClock(state.timerMs)
  const unlockedCount = state.unlockedSectionIds.length
  const modeLabel =
    state.status === 'intro'
      ? 'Awaiting first strike'
      : state.status === 'cleaning'
        ? 'Cleaning phase'
        : state.status === 'overtime'
          ? 'Overtime excavation'
          : state.status === 'revealing'
            ? 'Auto-reveal sequence'
            : 'Portfolio unearthed'

  return (
    <section className="status-panel">
      <div className="status-panel__header">
        <div>
          <p className="status-panel__eyebrow">Field Console</p>
          <h2>{modeLabel}</h2>
        </div>
        <div className="status-panel__score">
          <span>Score</span>
          <strong>{state.score}</strong>
        </div>
      </div>

      <div className="tool-switcher" role="group" aria-label="Excavation tools">
        {(['hammer', 'drill'] as ToolKind[]).map((tool) => (
          <button
            key={tool}
            type="button"
            className="tool-switcher__button"
            aria-pressed={activeTool === tool}
            onClick={() => onToolChange(tool)}
          >
            <span>{TOOL_LIBRARY[tool].label}</span>
            <small>{tool === 'hammer' ? 'Wide impact' : 'Fine cleanup'}</small>
          </button>
        ))}
      </div>

      <div className="status-panel__actions">
        {state.status === 'intro' ? (
          <button type="button" className="cta-button" onClick={onStart}>
            Begin excavation
          </button>
        ) : (
          <button type="button" className="cta-button cta-button--secondary" onClick={onReset}>
            Restart dig
          </button>
        )}
        <button type="button" className="cta-button cta-button--ghost" onClick={onSkip}>
          Skip excavation
        </button>
      </div>

      <div className="metric-grid">
        <article className="metric-card">
          <div className="metric-card__label">
            <span>Par timer</span>
            <strong data-testid="timer-label">{timerLabel}</strong>
          </div>
          <small>Relaxed mode keeps digging alive after par time expires.</small>
        </article>
        <article className="metric-card">
          <div className="metric-card__label">
            <span>Active tool</span>
            <strong>{activeToolSpec.label}</strong>
          </div>
          <small>{activeToolSpec.subtitle}</small>
        </article>
      </div>

      <div className="meter-stack">
        <div className="meter-row">
          <div className="meter-row__label">
            <span>Fossil exposed</span>
            <strong>{Math.round(state.exposedRatio * 100)}%</strong>
          </div>
          <div className="meter">
            <div className="meter__fill" style={{ width: `${state.exposedRatio * 100}%` }} />
            <div
              className="meter__marker"
              style={{ left: `${board.requiredExposeRatio * 100}%` }}
              aria-hidden="true"
            />
          </div>
        </div>
        <div className="meter-row">
          <div className="meter-row__label">
            <span>Fossil damage</span>
            <strong>{Math.round(state.damageRatio * 100)}%</strong>
          </div>
          <div className="meter meter--danger">
            <div className="meter__fill" style={{ width: `${state.damageRatio * 100}%` }} />
            <div
              className="meter__marker"
              style={{ left: `${board.softDamageCap * 100}%` }}
              aria-hidden="true"
            />
          </div>
        </div>
        <div className="meter-row">
          <div className="meter-row__label">
            <span>Drill dust</span>
            <strong>{Math.round(state.dustAmount * 100)}%</strong>
          </div>
          <div className="meter meter--dust">
            <div className="meter__fill" style={{ width: `${state.dustAmount * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="status-note">
        <p>
          {unlockedCount}/{board.unlockZones.length} dossier chambers revealed. Dark crust must be
          cracked by hammer taps before the drill can remove it.
        </p>
      </div>
    </section>
  )
}
