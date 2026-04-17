import { TOOL_LIBRARY } from './tools'
import { MaterialType } from './types'
import type {
  BoardDefinition,
  ExcavationState,
  ToolKind,
  ToolPoint,
  ToolSpec,
} from './types'

const PAR_TIME_MS = 90_000
const FRAME_MS = 16
const EXPOSED_EPSILON = 0.04
const DUST_DECAY_PER_SECOND = 0.14
const IMPACT_DECAY_PER_SECOND = 1.7

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value))

const resolveTool = (board: BoardDefinition, kind: ToolKind): ToolSpec => {
  const base = TOOL_LIBRARY[kind]
  return {
    ...base,
    ...(board.toolOverrides?.[kind] ?? {}),
  }
}

const materialRemovalModifier = (
  material: MaterialType,
  tool: ToolSpec,
  crackedCrust: boolean,
): number => {
  switch (material) {
    case MaterialType.Soft:
      return 1.28
    case MaterialType.Hard:
      return tool.kind === 'hammer' ? 0.82 : 0.66
    case MaterialType.DarkCrust:
      if (!crackedCrust && tool.kind === 'drill') {
        return 0
      }
      return tool.kind === 'hammer' ? 0.9 : 0.76
    default:
      return 1
  }
}

const measureState = (state: ExcavationState, board: BoardDefinition): void => {
  let exposedCount = 0
  let damageTotal = 0

  for (let index = 0; index < board.fossilMask.length; index += 1) {
    if (board.fossilMask[index] !== 1) {
      continue
    }

    if (state.rockDepth[index] <= EXPOSED_EPSILON) {
      exposedCount += 1
    }

    damageTotal += clamp(state.fossilDamage[index], 0, 1)
  }

  const unlockProgressById: Record<string, number> = {}
  const unlocked = new Set(state.unlockedSectionIds)

  for (const zone of board.unlockZones) {
    let exposedInZone = 0

    for (const index of zone.indices) {
      if (state.rockDepth[index] <= EXPOSED_EPSILON) {
        exposedInZone += 1
      }
    }

    const progress = zone.fossilCellCount === 0 ? 0 : exposedInZone / zone.fossilCellCount
    unlockProgressById[zone.id] = progress

    if (progress >= zone.unlockRatio) {
      unlocked.add(zone.id)
    }
  }

  state.exposedRatio = board.totalFossilCells === 0 ? 0 : exposedCount / board.totalFossilCells
  state.damageRatio = board.totalFossilCells === 0 ? 0 : damageTotal / board.totalFossilCells
  state.score = clamp(Math.round(100 * state.exposedRatio - 78 * state.damageRatio), 0, 100)
  state.unlockedSectionIds = board.unlockZones
    .map((zone) => zone.id)
    .filter((zoneId) => unlocked.has(zoneId))
  state.unlockProgressById = unlockProgressById
}

const addImpact = (
  state: ExcavationState,
  point: ToolPoint,
  tool: ToolSpec,
  hitFossil: boolean,
): void => {
  state.impacts = [
    {
      x: point.x,
      y: point.y,
      radius: tool.radius,
      life: 1,
      maxLife: 1,
      kind: tool.kind,
      hitFossil,
    },
    ...state.impacts.slice(0, 8),
  ]
}

const applyToolStamp = (
  state: ExcavationState,
  board: BoardDefinition,
  tool: ToolSpec,
  point: ToolPoint,
): boolean => {
  const minX = Math.max(0, Math.floor(point.x - tool.radius - 1))
  const maxX = Math.min(board.width - 1, Math.ceil(point.x + tool.radius + 1))
  const minY = Math.max(0, Math.floor(point.y - tool.radius - 1))
  const maxY = Math.min(board.height - 1, Math.ceil(point.y + tool.radius + 1))
  const radiusSquared = tool.radius * tool.radius

  let changed = false
  let hitFossil = false

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - point.x
      const dy = y - point.y
      const distanceSquared = dx * dx + dy * dy

      if (distanceSquared > radiusSquared) {
        continue
      }

      const falloff = 1 - distanceSquared / radiusSquared
      const index = y * board.width + x
      const material = board.materialMap[index] as MaterialType
      const crackedCrust = state.crackedCrustMask[index] === 1

      if (
        material === MaterialType.DarkCrust &&
        !crackedCrust &&
        tool.kind === 'hammer' &&
        falloff > 0.25
      ) {
        state.crackedCrustMask[index] = 1
        changed = true
      }

      if (state.rockDepth[index] > 0) {
        const removalMultiplier = materialRemovalModifier(material, tool, crackedCrust)
        if (removalMultiplier > 0) {
          const removal = tool.removalPower * falloff * removalMultiplier
          const nextDepth = Math.max(0, state.rockDepth[index] - removal)
          if (nextDepth !== state.rockDepth[index]) {
            state.rockDepth[index] = nextDepth
            changed = true
          }
        }
      }

      if (board.fossilMask[index] === 1 && state.rockDepth[index] <= tool.damageThreshold) {
        const damageDelta = tool.damagePower * falloff
        const nextDamage = clamp(state.fossilDamage[index] + damageDelta, 0, 1)
        if (nextDamage !== state.fossilDamage[index]) {
          state.fossilDamage[index] = nextDamage
          hitFossil = true
          changed = true
        }
      }
    }
  }

  state.dustAmount = clamp(state.dustAmount + tool.dustRate, 0, 1)
  addImpact(state, point, tool, hitFossil)

  if (changed) {
    measureState(state, board)
  }

  return changed
}

const interpolateStroke = (from: ToolPoint, to: ToolPoint, spacing: number): ToolPoint[] => {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const distance = Math.hypot(dx, dy)

  if (distance <= spacing) {
    return [to]
  }

  const steps = Math.ceil(distance / spacing)

  return Array.from({ length: steps }, (_, index) => {
    const progress = (index + 1) / steps
    return {
      x: from.x + dx * progress,
      y: from.y + dy * progress,
    }
  })
}

const advanceReveal = (state: ExcavationState, board: BoardDefinition, deltaMs: number): boolean => {
  const previousProgress = state.revealProgress
  state.revealProgress = clamp(
    state.revealProgress + deltaMs / Math.max(1, board.revealDurationMs),
    0,
    1,
  )

  let changed = state.revealProgress !== previousProgress
  const sweepFront = state.revealProgress * 1.9 - 0.2

  for (let y = 0; y < board.height; y += 1) {
    for (let x = 0; x < board.width; x += 1) {
      const index = y * board.width + x
      const wavePosition = (x / board.width) * 0.62 + (y / board.height) * 0.38
      const waveDelta = sweepFront - wavePosition

      if (waveDelta <= 0 || state.rockDepth[index] <= 0) {
        continue
      }

      const revealStrength = Math.max(0.22, waveDelta * 1.4) * (deltaMs / FRAME_MS)
      const nextDepth = Math.max(0, state.rockDepth[index] - revealStrength)
      if (nextDepth !== state.rockDepth[index]) {
        state.rockDepth[index] = nextDepth
        changed = true
      }
    }
  }

  if (state.revealProgress >= 1) {
    state.rockDepth.fill(0)
    state.unlockedSectionIds = board.unlockZones.map((zone) => zone.id)
    state.status = 'complete'
    state.dustAmount = 0.06
    changed = true
  }

  if (changed) {
    measureState(state, board)
  }

  return changed
}

export const createExcavationState = (board: BoardDefinition): ExcavationState => {
  const state: ExcavationState = {
    rockDepth: new Float32Array(board.fossilMask.length).fill(board.initialRockDepth),
    fossilDamage: new Float32Array(board.fossilMask.length),
    crackedCrustMask: new Uint8Array(board.fossilMask.length),
    dustAmount: 0,
    timerMs: PAR_TIME_MS,
    overtimeMs: 0,
    exposedRatio: 0,
    damageRatio: 0,
    score: 0,
    status: 'intro',
    unlockedSectionIds: [],
    unlockProgressById: {},
    revealProgress: 0,
    impacts: [],
  }

  measureState(state, board)
  return state
}

export const beginCleaning = (state: ExcavationState): void => {
  if (state.status === 'intro') {
    state.status = 'cleaning'
  }
}

export const resetExcavation = (board: BoardDefinition): ExcavationState => createExcavationState(board)

export const triggerReveal = (state: ExcavationState): void => {
  if (state.status === 'complete' || state.status === 'revealing') {
    return
  }

  state.status = 'revealing'
  state.revealProgress = 0
}

export const applyHammerTap = (
  state: ExcavationState,
  board: BoardDefinition,
  point: ToolPoint,
): boolean => {
  if (state.status !== 'cleaning' && state.status !== 'overtime') {
    return false
  }

  return applyToolStamp(state, board, resolveTool(board, 'hammer'), point)
}

export const applyDrillStroke = (
  state: ExcavationState,
  board: BoardDefinition,
  from: ToolPoint,
  to: ToolPoint,
): boolean => {
  if (state.status !== 'cleaning' && state.status !== 'overtime') {
    return false
  }

  const tool = resolveTool(board, 'drill')
  const points = interpolateStroke(from, to, Math.max(1.5, tool.radius * 0.7))

  let changed = false
  for (const point of points) {
    changed = applyToolStamp(state, board, tool, point) || changed
  }

  return changed
}

export const tickExcavation = (
  state: ExcavationState,
  board: BoardDefinition,
  deltaMs: number,
): boolean => {
  if (deltaMs <= 0) {
    return false
  }

  let changed = false
  const deltaSeconds = deltaMs / 1000

  if (state.dustAmount > 0) {
    const nextDust = clamp(state.dustAmount - DUST_DECAY_PER_SECOND * deltaSeconds, 0, 1)
    if (nextDust !== state.dustAmount) {
      state.dustAmount = nextDust
      changed = true
    }
  }

  if (state.impacts.length > 0) {
    const remainingImpacts = state.impacts
      .map((impact) => ({
        ...impact,
        life: Math.max(0, impact.life - IMPACT_DECAY_PER_SECOND * deltaSeconds),
      }))
      .filter((impact) => impact.life > 0)

    if (remainingImpacts.length !== state.impacts.length) {
      state.impacts = remainingImpacts
      changed = true
    } else if (remainingImpacts.some((impact, index) => impact.life !== state.impacts[index]?.life)) {
      state.impacts = remainingImpacts
      changed = true
    }
  }

  if (state.status === 'cleaning') {
    const nextTimer = Math.max(0, state.timerMs - deltaMs)
    if (nextTimer !== state.timerMs) {
      state.timerMs = nextTimer
      changed = true
    }

    if (state.timerMs === 0) {
      state.status = 'overtime'
      changed = true
    }
  } else if (state.status === 'overtime') {
    state.overtimeMs += deltaMs
    changed = true
  } else if (state.status === 'revealing') {
    changed = advanceReveal(state, board, deltaMs) || changed
  }

  return changed
}
