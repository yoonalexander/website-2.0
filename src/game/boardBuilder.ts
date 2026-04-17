import type {
  AuthoredBoardDefinition,
  BoardDefinition,
  PreparedUnlockZone,
  RasterShape,
} from './types'
import { MaterialType } from './types'

const isInsideShape = (x: number, y: number, shape: RasterShape): boolean => {
  if (shape.kind === 'ellipse') {
    const dx = (x - shape.x) / shape.radiusX
    const dy = (y - shape.y) / shape.radiusY
    return dx * dx + dy * dy <= 1
  }

  const left = shape.x - shape.width / 2
  const right = shape.x + shape.width / 2
  const top = shape.y - shape.height / 2
  const bottom = shape.y + shape.height / 2
  const radius = Math.max(0, shape.radius ?? 0)

  if (radius === 0) {
    return x >= left && x <= right && y >= top && y <= bottom
  }

  const innerLeft = left + radius
  const innerRight = right - radius
  const innerTop = top + radius
  const innerBottom = bottom - radius

  if (x >= innerLeft && x <= innerRight && y >= top && y <= bottom) {
    return true
  }

  if (y >= innerTop && y <= innerBottom && x >= left && x <= right) {
    return true
  }

  const corners = [
    { x: innerLeft, y: innerTop },
    { x: innerRight, y: innerTop },
    { x: innerLeft, y: innerBottom },
    { x: innerRight, y: innerBottom },
  ]

  return corners.some((corner) => {
    const dx = x - corner.x
    const dy = y - corner.y
    return dx * dx + dy * dy <= radius * radius
  })
}

export const buildBoardDefinition = (authored: AuthoredBoardDefinition): BoardDefinition => {
  const { width, height } = authored
  const fossilMask = new Uint8Array(width * height)
  const materialMap = new Uint8Array(width * height).fill(MaterialType.Normal)

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x
      if (authored.fossilShapes.some((shape) => isInsideShape(x, y, shape))) {
        fossilMask[index] = 1
      }
    }
  }

  for (const zone of authored.materialZones) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const index = y * width + x
        if (zone.shapes.some((shape) => isInsideShape(x, y, shape))) {
          materialMap[index] = zone.material
        }
      }
    }
  }

  const totalFossilCells = fossilMask.reduce((total, value) => total + value, 0)

  const unlockZones: PreparedUnlockZone[] = authored.unlockZones.map((zone) => {
    const indices: number[] = []

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const index = y * width + x
        if (fossilMask[index] === 1 && isInsideShape(x, y, zone.shape)) {
          indices.push(index)
        }
      }
    }

    return {
      ...zone,
      indices: Uint32Array.from(indices),
      fossilCellCount: indices.length,
    }
  })

  return {
    width,
    height,
    fossilArt: authored.fossilArt,
    fossilMask,
    materialMap,
    unlockZones,
    totalFossilCells,
    requiredExposeRatio: authored.requiredExposeRatio,
    softDamageCap: authored.softDamageCap,
    revealDurationMs: authored.revealDurationMs ?? 1800,
    initialRockDepth: authored.initialRockDepth ?? 3,
    toolOverrides: authored.toolOverrides,
  }
}
