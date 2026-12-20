// The L0–L5 badge. Its colour follows the level: neutral, warning, urgent, destructive.
import { riskBadgeVariant } from '@controlup/data'
import { PulseBadge } from '@cu/ui-kit'

export function RiskBadge({ level }: { level: number }) {
  return (
    <PulseBadge size="medium" variant={riskBadgeVariant(level)}>
      L{level}
    </PulseBadge>
  )
}
