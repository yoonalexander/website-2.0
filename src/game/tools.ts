import type { ToolKind, ToolSpec } from './types'

export const TOOL_LIBRARY: Record<ToolKind, ToolSpec> = {
  hammer: {
    kind: 'hammer',
    label: 'Hammer',
    subtitle: 'Large crater, fast crust removal, high fossil risk.',
    radius: 11,
    removalPower: 1.45,
    damagePower: 0.07,
    damageThreshold: 0.55,
    dustRate: 0.02,
    inputMode: 'tap',
  },
  drill: {
    kind: 'drill',
    label: 'Drill',
    subtitle: 'Slow cleanup with low damage and rising dust.',
    radius: 4,
    removalPower: 0.18,
    damagePower: 0.018,
    damageThreshold: 0.12,
    dustRate: 0.06,
    inputMode: 'drag',
  },
}
