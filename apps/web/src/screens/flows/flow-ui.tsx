// Small pieces the Flows screens share: the badge for a flow's state, the badge for how a
// run or a device ended, and the "above your level" lock. Each one is a Pulse badge or icon
// with a word, so color is never the only signal.
import type { DeviceOutcome, FlowRun, RunStepStatus } from '@controlup/data'
import { HoverTooltip, Icons, PulseBadge } from '@cu/ui-kit'
import type { Ref } from 'react'
import { FLOW_STATE_LABEL, type FlowState, RUN_STATUS_LABEL } from './flow-model'

const STATE_BADGE: Record<FlowState, { variant: string; icon: (typeof Icons)[keyof typeof Icons] }> = {
  active: { variant: 'success-secondary', icon: Icons.CheckLucide },
  off: { variant: 'neutral-secondary', icon: Icons.PowerOff },
  'not-finished': { variant: 'neutral-outline', icon: Icons.TriangleAlertLucide },
  waiting: { variant: 'warning-secondary', icon: Icons.Hourglass },
}

export function FlowStateBadge({ state }: { state: FlowState }) {
  const { variant, icon } = STATE_BADGE[state]
  return (
    <PulseBadge prefixIcon={icon} size="medium" variant={variant}>
      {FLOW_STATE_LABEL[state]}
    </PulseBadge>
  )
}

type Outcome = DeviceOutcome | RunStepStatus | FlowRun['status']

const OUTCOME_BADGE: Record<Outcome, { variant: string; icon: (typeof Icons)[keyof typeof Icons]; label: string }> = {
  succeeded: { variant: 'success-secondary', icon: Icons.CheckLucide, label: 'Succeeded' },
  partial: { variant: 'destructive-secondary', icon: Icons.TriangleAlertLucide, label: RUN_STATUS_LABEL.partial },
  failed: { variant: 'destructive-secondary', icon: Icons.X, label: 'Failed' },
  offline: { variant: 'neutral-secondary', icon: Icons.PowerOff, label: 'Offline' },
  running: { variant: 'standard-secondary', icon: Icons.LoaderCircle, label: 'Running' },
  waiting: { variant: 'warning-secondary', icon: Icons.Hourglass, label: 'Waiting for approval' },
  'not-reached': { variant: 'neutral-outline', icon: Icons.Minus, label: 'Not reached' },
}

/** How a run, a step of a run, or one device ended. */
export function OutcomeBadge({ outcome, label }: { outcome: Outcome; label?: string }) {
  const badge = OUTCOME_BADGE[outcome]
  return (
    <PulseBadge prefixIcon={badge.icon} size="medium" variant={badge.variant}>
      {label ?? badge.label}
    </PulseBadge>
  )
}

/** A lock with the reason, next to a risk level the signed-in user may not run. */
export function AboveLevelLock({ ceiling }: { ceiling: number }) {
  const reason = `Above your risk level. You can switch on and run flows up to L${ceiling}.`
  return (
    <HoverTooltip content={reason} placement="top">
      {(ref: Ref<HTMLSpanElement>) => (
        <span ref={ref} className="flw-lock" role="img" aria-label={reason}>
          <Icons.LockKeyhole aria-hidden />
        </span>
      )}
    </HoverTooltip>
  )
}
