import { buildBoardDefinition } from '../game/boardBuilder'
import { MaterialType } from '../game/types'

export const portfolioBoard = buildBoardDefinition({
  width: 256,
  height: 192,
  fossilArt: {
    base: [214, 186, 132],
    shadow: [114, 76, 45],
    accent: [72, 162, 166],
    highlight: [248, 231, 186],
    damage: [196, 88, 72],
  },
  fossilShapes: [
    { kind: 'ellipse', x: 128, y: 86, radiusX: 72, radiusY: 48 },
    { kind: 'rect', x: 128, y: 129, width: 58, height: 38, radius: 14 },
    { kind: 'ellipse', x: 74, y: 72, radiusX: 23, radiusY: 25 },
    { kind: 'ellipse', x: 182, y: 72, radiusX: 23, radiusY: 25 },
    { kind: 'ellipse', x: 82, y: 139, radiusX: 31, radiusY: 22 },
    { kind: 'ellipse', x: 174, y: 139, radiusX: 31, radiusY: 22 },
    { kind: 'rect', x: 128, y: 48, width: 30, height: 24, radius: 8 },
  ],
  materialZones: [
    {
      material: MaterialType.DarkCrust,
      shapes: [
        { kind: 'ellipse', x: 128, y: 62, radiusX: 86, radiusY: 30 },
        { kind: 'ellipse', x: 74, y: 76, radiusX: 26, radiusY: 22 },
        { kind: 'ellipse', x: 182, y: 76, radiusX: 26, radiusY: 22 },
      ],
    },
    {
      material: MaterialType.Hard,
      shapes: [{ kind: 'rect', x: 128, y: 111, width: 48, height: 48, radius: 14 }],
    },
    {
      material: MaterialType.Soft,
      shapes: [
        { kind: 'ellipse', x: 84, y: 138, radiusX: 34, radiusY: 26 },
        { kind: 'ellipse', x: 172, y: 138, radiusX: 34, radiusY: 26 },
      ],
    },
  ],
  unlockZones: [
    {
      id: 'about',
      label: 'Name / About',
      shape: { kind: 'ellipse', x: 82, y: 78, radiusX: 28, radiusY: 28 },
      unlockRatio: 0.46,
    },
    {
      id: 'experience',
      label: 'Experience',
      shape: { kind: 'ellipse', x: 174, y: 78, radiusX: 28, radiusY: 28 },
      unlockRatio: 0.46,
    },
    {
      id: 'projects',
      label: 'Projects',
      shape: { kind: 'ellipse', x: 90, y: 138, radiusX: 32, radiusY: 24 },
      unlockRatio: 0.42,
    },
    {
      id: 'contact',
      label: 'Contact',
      shape: { kind: 'ellipse', x: 166, y: 138, radiusX: 32, radiusY: 24 },
      unlockRatio: 0.42,
    },
  ],
  requiredExposeRatio: 0.72,
  softDamageCap: 0.28,
  revealDurationMs: 1900,
})
