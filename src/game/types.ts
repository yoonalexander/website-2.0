export enum MaterialType {
  Normal = 0,
  Soft = 1,
  Hard = 2,
  DarkCrust = 3,
}

export type ToolKind = 'hammer' | 'drill'
export type ToolInputMode = 'tap' | 'drag'
export type ExcavationStatus = 'intro' | 'cleaning' | 'overtime' | 'revealing' | 'complete'

export interface ToolSpec {
  kind: ToolKind
  label: string
  subtitle: string
  radius: number
  removalPower: number
  damagePower: number
  damageThreshold: number
  dustRate: number
  inputMode: ToolInputMode
}

export interface FossilArtDefinition {
  base: [number, number, number]
  shadow: [number, number, number]
  accent: [number, number, number]
  highlight: [number, number, number]
  damage: [number, number, number]
}

export interface EllipseShape {
  kind: 'ellipse'
  x: number
  y: number
  radiusX: number
  radiusY: number
}

export interface RectShape {
  kind: 'rect'
  x: number
  y: number
  width: number
  height: number
  radius?: number
}

export type RasterShape = EllipseShape | RectShape

export interface UnlockZone {
  id: string
  label: string
  shape: RasterShape
  unlockRatio: number
}

export interface PreparedUnlockZone extends UnlockZone {
  indices: Uint32Array
  fossilCellCount: number
}

export interface BoardDefinition {
  width: number
  height: number
  fossilArt: FossilArtDefinition
  fossilMask: Uint8Array
  materialMap: Uint8Array
  unlockZones: PreparedUnlockZone[]
  totalFossilCells: number
  requiredExposeRatio: number
  softDamageCap: number
  revealDurationMs: number
  initialRockDepth: number
  toolOverrides?: Partial<Record<ToolKind, Partial<ToolSpec>>>
}

export interface PortfolioSection {
  id: string
  label: string
  summary: string
  content: string[]
  unlockZoneId: string
}

export interface ImpactMark {
  x: number
  y: number
  radius: number
  life: number
  maxLife: number
  kind: ToolKind
  hitFossil: boolean
}

export interface ExcavationState {
  rockDepth: Float32Array
  fossilDamage: Float32Array
  crackedCrustMask: Uint8Array
  dustAmount: number
  timerMs: number
  overtimeMs: number
  exposedRatio: number
  damageRatio: number
  score: number
  status: ExcavationStatus
  unlockedSectionIds: string[]
  unlockProgressById: Record<string, number>
  revealProgress: number
  impacts: ImpactMark[]
}

export interface ToolPoint {
  x: number
  y: number
}

export interface AuthoredMaterialZone {
  material: MaterialType
  shapes: RasterShape[]
}

export interface AuthoredBoardDefinition {
  width: number
  height: number
  fossilArt: FossilArtDefinition
  fossilShapes: RasterShape[]
  materialZones: AuthoredMaterialZone[]
  unlockZones: UnlockZone[]
  requiredExposeRatio: number
  softDamageCap: number
  revealDurationMs?: number
  initialRockDepth?: number
  toolOverrides?: Partial<Record<ToolKind, Partial<ToolSpec>>>
}
