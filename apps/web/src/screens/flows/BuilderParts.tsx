// What every concept's builder has around its own part: the top bar with the flow's name
// and state, the "this flow doesn't exist" page, the warning before leaving with unsaved
// changes, and a control that says why it is disabled.
import { Breadcrumbs, ConfirmationModal, HoverTooltip, PulseButton, PulseInput, SegmentedControl } from '@cu/ui-kit'
import type { ReactNode, Ref } from 'react'
import { type FlowsConcept, href, navigate } from '../../router'
import { FlowStateBadge } from './flow-ui'
import type { FlowDraft } from './useFlowDraft'

/** A control with the reason it is disabled in a tooltip. With no reason it is drawn as is. */
export function WithReason({ reason, children }: { reason: string | null; children: ReactNode }) {
  if (!reason) return <>{children}</>
  return (
    <HoverTooltip content={reason} placement="bottom">
      {(ref: Ref<HTMLSpanElement>) => (
        <span ref={ref} className="fb-why">
          {children}
        </span>
      )}
    </HoverTooltip>
  )
}

export function FlowNotFound({ concept }: { concept: FlowsConcept }) {
  return (
    <main className="content">
      <div className="scr-empty">
        <span className="scr-empty-title">This flow doesn’t exist</span>
        <span>It may have been deleted.</span>
        <PulseButton onClick={() => navigate(href.flows(concept))} variant="standard-secondary">
          Back to flows
        </PulseButton>
      </div>
    </main>
  )
}

/** Breadcrumbs, the name, the state, the Workflow / Run history switch, and the builder's own actions. */
export function BuilderTop({ flow, view, onView, children }: { flow: FlowDraft; view: 'workflow' | 'history'; onView: (view: 'workflow' | 'history') => void; children: ReactNode }) {
  const { draft, concept, locked, state, update } = flow
  const toList = () => navigate(href.flows(concept))
  return (
    <header className="fb-top">
      <div className="breadcrumbs">
        <Breadcrumbs.Root aria-label="Breadcrumb">
          <Breadcrumbs.Item onClick={toList}>Workflows</Breadcrumbs.Item>
          <Breadcrumbs.Separator />
          <Breadcrumbs.Item onClick={toList}>Flows</Breadcrumbs.Item>
          <Breadcrumbs.Separator />
          <Breadcrumbs.Item current>{draft.name || 'Untitled flow'}</Breadcrumbs.Item>
        </Breadcrumbs.Root>
      </div>
      <div className="fb-bar">
        <div className="fb-name">
          <PulseInput aria-label="Flow name" disabled={locked} onValueChange={(name: string) => update({ name })} size="large" value={draft.name} />
        </div>
        <FlowStateBadge state={state} />
        <span className="fb-spacer" />
        <SegmentedControl.Root aria-label="What to show" layout="hug" value={view} onValueChange={onView}>
          <SegmentedControl.Item value="workflow">Workflow</SegmentedControl.Item>
          <SegmentedControl.Item value="history">Run history</SegmentedControl.Item>
        </SegmentedControl.Root>
        <span aria-hidden className="fb-divider" />
        {children}
      </div>
    </header>
  )
}

/** Asked before leaving a builder with changes that are not saved. */
export function LeaveDialog({ flow }: { flow: FlowDraft }) {
  const { leavingTo, setLeavingTo, concept } = flow
  return (
    <ConfirmationModal
      isOpen={leavingTo !== null}
      title="Leave without saving?"
      description="Your changes to this flow will be lost."
      confirmText="Discard changes"
      cancelText="Keep editing"
      variant="destructive"
      onConfirm={() => {
        const to = leavingTo ?? href.flows(concept)
        setLeavingTo(null)
        navigate(to, { force: true })
      }}
      onCancel={() => setLeavingTo(null)}
      onClose={() => setLeavingTo(null)}
    />
  )
}
