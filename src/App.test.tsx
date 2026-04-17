import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App'

describe('App', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('supports tool switching, timer display, and the skip reveal flow', async () => {
    render(<App />)

    fireEvent.click(screen.getAllByRole('button', { name: /Begin excavation/i })[0])

    expect(screen.getByTestId('timer-label')).toHaveTextContent('01:30')

    const drillButton = screen.getByRole('button', { name: /Drill/i })
    fireEvent.click(drillButton)
    expect(drillButton).toHaveAttribute('aria-pressed', 'true')

    const surface = screen.getByTestId('board-overlay')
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

    fireEvent.pointerDown(surface, { clientX: 84, clientY: 138, pointerId: 1 })
    fireEvent.pointerMove(surface, { clientX: 96, clientY: 144, pointerId: 1 })
    fireEvent.pointerUp(surface, { clientX: 96, clientY: 144, pointerId: 1 })

    expect(screen.getByText(/Drill dust/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Skip excavation/i }))

    await act(async () => {
      vi.advanceTimersByTime(2400)
    })

    expect(screen.getByTestId('expanded-portfolio')).toHaveClass('archive-panel--visible')
    expect(screen.getAllByText(/Unearthed/i).length).toBeGreaterThan(0)
  })
})
