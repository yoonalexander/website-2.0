import { describe, expect, it } from 'vitest'

import { portfolioBoard } from '../content/board'
import {
  applyDrillStroke,
  applyHammerTap,
  beginCleaning,
  createExcavationState,
  tickExcavation,
  triggerReveal,
} from './engine'

describe('excavation engine', () => {
  it('blocks the drill on unopened dark crust until the hammer cracks it', () => {
    const state = createExcavationState(portfolioBoard)
    beginCleaning(state)

    const testPoint = { x: 128, y: 62 }
    const index = Math.floor(testPoint.y) * portfolioBoard.width + Math.floor(testPoint.x)
    const originalDepth = state.rockDepth[index]

    applyDrillStroke(state, portfolioBoard, testPoint, testPoint)
    expect(state.rockDepth[index]).toBe(originalDepth)

    applyHammerTap(state, portfolioBoard, testPoint)
    expect(state.crackedCrustMask[index]).toBe(1)

    applyDrillStroke(state, portfolioBoard, testPoint, { x: 131, y: 64 })
    expect(state.rockDepth[index]).toBeLessThan(originalDepth)
  })

  it('adds fossil damage once the surface has been exposed', () => {
    const state = createExcavationState(portfolioBoard)
    beginCleaning(state)

    const testPoint = { x: 90, y: 138 }
    const index = Math.floor(testPoint.y) * portfolioBoard.width + Math.floor(testPoint.x)

    for (let step = 0; step < 4; step += 1) {
      applyHammerTap(state, portfolioBoard, testPoint)
    }

    expect(state.rockDepth[index]).toBeLessThanOrEqual(0.05)
    expect(state.fossilDamage[index]).toBeGreaterThan(0)
    expect(state.damageRatio).toBeGreaterThan(0)
  })

  it('moves into overtime after the par timer expires', () => {
    const state = createExcavationState(portfolioBoard)
    beginCleaning(state)

    tickExcavation(state, portfolioBoard, 95_000)

    expect(state.status).toBe('overtime')
    expect(state.timerMs).toBe(0)
  })

  it('completes the reveal sequence and unlocks every section', () => {
    const state = createExcavationState(portfolioBoard)
    beginCleaning(state)
    triggerReveal(state)

    for (let step = 0; step < 15; step += 1) {
      tickExcavation(state, portfolioBoard, 160)
    }

    expect(state.status).toBe('complete')
    expect(state.unlockedSectionIds).toHaveLength(4)
    expect(state.exposedRatio).toBeGreaterThan(portfolioBoard.requiredExposeRatio)
  })
})
