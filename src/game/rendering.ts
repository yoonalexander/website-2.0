import { MaterialType } from './types'
import type { BoardDefinition, ExcavationState } from './types'

const mixChannel = (from: number, to: number, amount: number): number =>
  Math.round(from + (to - from) * amount)

const pseudoNoise = (x: number, y: number): number => ((x * 17 + y * 23) % 17) / 16

const setPixel = (
  data: Uint8ClampedArray,
  offset: number,
  color: [number, number, number],
  alpha = 255,
): void => {
  data[offset] = color[0]
  data[offset + 1] = color[1]
  data[offset + 2] = color[2]
  data[offset + 3] = alpha
}

export const renderFossilLayer = (
  context: CanvasRenderingContext2D,
  board: BoardDefinition,
  state: ExcavationState,
): void => {
  const image = context.createImageData(board.width, board.height)

  for (let index = 0; index < board.fossilMask.length; index += 1) {
    if (board.fossilMask[index] !== 1) {
      continue
    }

    const x = index % board.width
    const y = Math.floor(index / board.width)
    const offset = index * 4
    const noise = pseudoNoise(x, y)
    const stripe = (x + y * 2) % 29 < 9 ? 0.18 : 0
    const accent = (y / board.height) * 0.2 + stripe + noise * 0.08
    const damage = Math.min(1, state.fossilDamage[index])

    const color: [number, number, number] = [
      mixChannel(board.fossilArt.base[0], board.fossilArt.highlight[0], accent),
      mixChannel(board.fossilArt.base[1], board.fossilArt.highlight[1], accent),
      mixChannel(board.fossilArt.base[2], board.fossilArt.highlight[2], accent),
    ]

    const withAccent: [number, number, number] = [
      mixChannel(color[0], board.fossilArt.accent[0], 0.12 + noise * 0.1),
      mixChannel(color[1], board.fossilArt.accent[1], 0.12 + noise * 0.1),
      mixChannel(color[2], board.fossilArt.accent[2], 0.12 + noise * 0.1),
    ]

    const finalColor: [number, number, number] = [
      mixChannel(withAccent[0], board.fossilArt.damage[0], damage * 0.8),
      mixChannel(withAccent[1], board.fossilArt.damage[1], damage * 0.8),
      mixChannel(withAccent[2], board.fossilArt.damage[2], damage * 0.8),
    ]

    setPixel(image.data, offset, finalColor)
  }

  context.putImageData(image, 0, 0)
}

export const renderRockLayer = (
  context: CanvasRenderingContext2D,
  board: BoardDefinition,
  state: ExcavationState,
): void => {
  const image = context.createImageData(board.width, board.height)

  for (let index = 0; index < state.rockDepth.length; index += 1) {
    const depth = state.rockDepth[index]
    if (depth <= 0) {
      continue
    }

    const x = index % board.width
    const y = Math.floor(index / board.width)
    const offset = index * 4
    const noise = pseudoNoise(x, y)
    const depthRatio = Math.min(1, depth / board.initialRockDepth)
    const material = board.materialMap[index] as MaterialType
    const cracked = state.crackedCrustMask[index] === 1

    let base: [number, number, number]
    switch (material) {
      case MaterialType.Soft:
        base = [132, 118, 99]
        break
      case MaterialType.Hard:
        base = [90, 84, 78]
        break
      case MaterialType.DarkCrust:
        base = cracked ? [70, 67, 63] : [38, 38, 42]
        break
      default:
        base = [112, 101, 89]
        break
    }

    const brightness = 0.28 + noise * 0.22 + (1 - depthRatio) * 0.24
    const color: [number, number, number] = [
      mixChannel(base[0], 196, brightness * 0.4),
      mixChannel(base[1], 183, brightness * 0.35),
      mixChannel(base[2], 164, brightness * 0.28),
    ]
    const alpha = Math.round(120 + depthRatio * 135)

    if (material === MaterialType.DarkCrust && cracked && (x + y) % 9 < 2) {
      setPixel(image.data, offset, [155, 134, 108], alpha)
    } else {
      setPixel(image.data, offset, color, alpha)
    }
  }

  context.putImageData(image, 0, 0)
}

export const renderEffectsLayer = (
  context: CanvasRenderingContext2D,
  board: BoardDefinition,
  state: ExcavationState,
): void => {
  context.clearRect(0, 0, board.width, board.height)

  for (const impact of state.impacts) {
    context.save()
    context.beginPath()
    context.arc(impact.x, impact.y, impact.radius * (1.15 - impact.life * 0.3), 0, Math.PI * 2)
    context.strokeStyle = impact.hitFossil
      ? `rgba(228, 107, 87, ${impact.life * 0.65})`
      : `rgba(244, 222, 176, ${impact.life * 0.45})`
    context.lineWidth = impact.kind === 'hammer' ? 1.4 : 0.8
    context.stroke()
    context.restore()
  }

  if (state.dustAmount > 0.01) {
    context.save()
    context.fillStyle = `rgba(231, 217, 191, ${Math.min(0.42, state.dustAmount * 0.38)})`
    context.fillRect(0, 0, board.width, board.height)
    context.restore()
  }

  if (state.status === 'revealing' && state.revealProgress < 1) {
    const sweepX = board.width * (state.revealProgress * 1.1)
    const gradient = context.createLinearGradient(sweepX - 60, 0, sweepX + 40, 0)
    gradient.addColorStop(0, 'rgba(69, 164, 171, 0)')
    gradient.addColorStop(0.5, 'rgba(69, 164, 171, 0.28)')
    gradient.addColorStop(1, 'rgba(69, 164, 171, 0)')
    context.save()
    context.fillStyle = gradient
    context.fillRect(0, 0, board.width, board.height)
    context.restore()
  }
}
