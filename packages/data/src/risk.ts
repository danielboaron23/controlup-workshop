// The risk ladder: how much a script can change on a device, from L0 to L5.
// A user can only run scripts up to their own risk ceiling (see current-state.ts).

export type RiskLevel = 0 | 1 | 2 | 3 | 4 | 5

export interface Risk {
  level: RiskLevel
  /** Short name, shown next to the badge. */
  label: string
  /** One line for tooltips. */
  description: string
}

export const riskLevels: Risk[] = [
  { level: 0, label: 'Inspects only', description: 'Read-only collection' },
  { level: 1, label: 'User context', description: 'User-context changes (caches, profiles)' },
  { level: 2, label: 'Service restart', description: 'Service restarts and cleanup' },
  { level: 3, label: 'Disruptive', description: 'Network or disruptive changes' },
  { level: 4, label: 'Device restart', description: 'Device restart / user-visible disruption' },
  { level: 5, label: 'Security-sensitive', description: 'Security-sensitive (credentials, policy)' },
]

/** The Pulse badge variant for a risk level: neutral for L0–L1, then warning, urgent, destructive. */
export type RiskBadgeVariant = 'neutral-secondary' | 'warning-secondary' | 'urgent-secondary' | 'destructive-secondary'

export function riskBadgeVariant(level: number): RiskBadgeVariant {
  if (level >= 4) return 'destructive-secondary'
  if (level >= 3) return 'urgent-secondary'
  if (level >= 2) return 'warning-secondary'
  return 'neutral-secondary'
}
