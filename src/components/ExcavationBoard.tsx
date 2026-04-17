import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'

import { renderEffectsLayer, renderFossilLayer, renderRockLayer } from '../game/rendering'
import type { BoardDefinition, ExcavationState, ToolKind, ToolPoint } from '../game/types'

interface ExcavationBoardProps {
  board: BoardDefinition
  state: ExcavationState
  activeTool: ToolKind
  renderVersion: number
  onHammerTap: (point: ToolPoint) => void
  onDrillStroke: (from: ToolPoint, to: ToolPoint) => void
  disabled?: boolean
}

const getBoardPoint = (
  event: ReactPointerEvent<HTMLCanvasElement>,
  board: BoardDefinition,
): ToolPoint => {
  const bounds = event.currentTarget.getBoundingClientRect()
  const scaleX = board.width / bounds.width
  const scaleY = board.height / bounds.height

  return {
    x: (event.clientX - bounds.left) * scaleX,
    y: (event.clientY - bounds.top) * scaleY,
  }
}

export default function ExcavationBoard({
  board,
  state,
  activeTool,
  renderVersion,
  onHammerTap,
  onDrillStroke,
  disabled = false,
}: ExcavationBoardProps) {
  const fossilCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const rockCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const effectCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const draggingRef = useRef(false)
  const lastPointRef = useRef<ToolPoint | null>(null)

  useEffect(() => {
    const canvases = [fossilCanvasRef.current, rockCanvasRef.current, effectCanvasRef.current]
    for (const canvas of canvases) {
      if (!canvas) {
        continue
      }

      canvas.width = board.width
      canvas.height = board.height
    }
  }, [board])

  useEffect(() => {
    const fossilContext = fossilCanvasRef.current?.getContext('2d')
    const rockContext = rockCanvasRef.current?.getContext('2d')
    const effectContext = effectCanvasRef.current?.getContext('2d')

    if (!fossilContext || !rockContext || !effectContext) {
      return
    }

    renderFossilLayer(fossilContext, board, state)
    renderRockLayer(rockContext, board, state)
    renderEffectsLayer(effectContext, board, state)
  }, [board, state, renderVersion])

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (disabled) {
      return
    }

    const point = getBoardPoint(event, board)

    if (activeTool === 'hammer') {
      onHammerTap(point)
      return
    }

    draggingRef.current = true
    lastPointRef.current = point
    event.currentTarget.setPointerCapture(event.pointerId)
    onDrillStroke(point, point)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (disabled || activeTool !== 'drill' || !draggingRef.current || !lastPointRef.current) {
      return
    }

    const point = getBoardPoint(event, board)
    onDrillStroke(lastPointRef.current, point)
    lastPointRef.current = point
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = false
    lastPointRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <div className="excavation-board" data-tool={activeTool}>
      <div className="excavation-board__bedrock" aria-hidden="true" />
      <canvas ref={fossilCanvasRef} className="excavation-board__layer" aria-hidden="true" />
      <canvas ref={rockCanvasRef} className="excavation-board__layer" aria-hidden="true" />
      <canvas
        ref={effectCanvasRef}
        className="excavation-board__layer excavation-board__surface"
        data-testid="board-overlay"
        aria-label="Excavation surface"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />
    </div>
  )
}
