// What the flow screens share about steps: the icon of each kind, and the id of the Start step.
import { Icons } from '@cu/ui-kit'

export const STEP_ICON = {
  script: Icons.SquareTerminal,
  condition: Icons.GitBranch,
  approval: Icons.UserLucide,
} as const

/** The id of the Start step, which is not in `flow.steps`. */
export const START = 'start'
