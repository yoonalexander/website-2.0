import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { portfolioBoard } from '../content/board'
import { beginCleaning, createExcavationState } from '../game/engine'
import ExcavationBoard from './ExcavationBoard'

describe('ExcavationBoard', () => {
  it('fires a hammer tap when the surface is pressed with the hammer active', () => {
    const state = createExcavationState(portfolioBoard)
    beginCleaning(state)

    const onHammerTap = vi.fn()
    const onDrillStroke = vi.fn()

    render(
      <ExcavationBoard
        board={portfolioBoard}
        state={state}
        activeTool="hammer"
        renderVersion={0}
        onHammerTap={onHammerTap}
        onDrillStroke={onDrillStroke}
      />,
    )

    const surface = screen.getByLabelText('Excavation surface')
    Object.defineProperty(surface, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({
        left: 0,
        top: 0,
        width: 256,
        height: 192,
        right: 256,
        bottom: 192,
        x: 0,
        y: 0,
        toJSON: () => {},
      }),
    })

    fireEvent.pointerDown(surface, { clientX: 100, clientY: 70, pointerId: 1 })

    expect(onHammerTap).toHaveBeenCalledTimes(1)
    expect(onDrillStroke).not.toHaveBeenCalled()
  })

  it('emits drill strokes while dragging with the drill active', () => {
    const state = createExcavationState(portfolioBoard)
    beginCleaning(state)

    const onHammerTap = vi.fn()
    const onDrillStroke = vi.fn()

    render(
      <ExcavationBoard
        board={portfolioBoard}
        state={state}
        activeTool="drill"
        renderVersion={0}
        onHammerTap={onHammerTap}
        onDrillStroke={onDrillStroke}
      />,
    )

    const surface = screen.getByLabelText('Excavation surface')
    Object.defineProperty(surface, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({
        left: 0,
        top: 0,
        width: 256,
        height: 192,
        right: 256,
        bottom: 192,
        x: 0,
        y: 0,
        toJSON: () => {},
      }),
    })

    fireEvent.pointerDown(surface, { clientX: 110, clientY: 120, pointerId: 1 })
    fireEvent.pointerMove(surface, { clientX: 128, clientY: 132, pointerId: 1 })
    fireEvent.pointerUp(surface, { clientX: 128, clientY: 132, pointerId: 1 })

    expect(onHammerTap).not.toHaveBeenCalled()
    expect(onDrillStroke).toHaveBeenCalled()
  })
})
