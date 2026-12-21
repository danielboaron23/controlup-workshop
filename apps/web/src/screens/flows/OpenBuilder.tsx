// The open builder: the flow's summary is part of the page, a strip under the top bar that
// is worked out again after every change. Under it, one message at a time says what stands
// in the way; then the steps on one line, with a step's settings beside them.
//
// Concept A uses it as it is: switching on is one action, the Active switch. Concept C adds
// a gate to it: something the flow has to pass before the switch works (see `Gate`).
//
// The frame follows the published ControlUp builder: the Start step first; the name on the
// left of the top bar; Active, Save and Run now on the right; a Workflow / Run history switch.
import { findApprover, type FlowStep, type FlowStepKind } from '@controlup/data'
import { Banner, Icons, PulseButton, PulseSwitch } from '@cu/ui-kit'
import { type ReactNode, useState } from 'react'
import { type FlowsRoute, href, navigate } from '../../router'
import { AskDialog } from './AskDialog'
import { BuilderTop, FlowNotFound, LeaveDialog, WithReason } from './BuilderParts'
import { RUN_NOW } from './flow-model'
import { askToSwitchOn, useSwitchOnRequests } from './flows-store'
import { FlowSteps } from './FlowSteps'
import { FlowSummaryStrip } from './FlowSummaryStrip'
import { RunHistory } from './RunHistory'
import { START } from './step-kinds'
import { SettingsPanel, StartSettings, StepSettings } from './StepSettings'
import { type FlowDraft, useFlowDraft, useSavedFlow } from './useFlowDraft'
import './flows.css'

/** What a concept adds between "the flow is finished" and "the flow is on". */
export interface Gate {
  /** Why the switch can't be turned on yet. Null when the gate is passed. */
  blocksSwitchOn: string | null
  /** Why changes can't be saved. Null when they can. */
  blocksSave: string | null
  /** The gate's message. Shown when nothing more urgent has to be said. */
  banner: ReactNode
  /** Where the flow is on its way to being on. Drawn under the summary. */
  progress: ReactNode
  /** The gate's own button, before Run now. */
  action: ReactNode
  /** Dialogs. */
  overlays: ReactNode
}

/** A concept's gate, worked out from the open flow. It is a hook: it may keep state. */
export type UseGate = (flow: FlowDraft, flowsRoute: FlowsRoute) => Gate

const NO_GATE: Gate = { blocksSwitchOn: null, blocksSave: null, banner: null, progress: null, action: null, overlays: null }
const useNoGate: UseGate = () => NO_GATE

export function OpenBuilder({ flowsRoute, ceiling, useGate = useNoGate }: { flowsRoute: FlowsRoute; ceiling: number; useGate?: UseGate }) {
  const { saved, missing } = useSavedFlow(flowsRoute)
  if (missing) return <FlowNotFound concept={flowsRoute.concept} />
  // A different flow starts a builder of its own, with nothing left over from the last one.
  const opened = `${flowsRoute.flowId}/${flowsRoute.step ?? ''}/${flowsRoute.history}/${flowsRoute.ask}/${flowsRoute.tryOpen}`
  return <Builder key={opened} ceiling={ceiling} flowsRoute={flowsRoute} saved={saved} useGate={useGate} />
}

function Builder({ flowsRoute, ceiling, saved, useGate }: { flowsRoute: FlowsRoute; ceiling: number; saved: FlowDraft['saved']; useGate: UseGate }) {
  const flow = useFlowDraft(flowsRoute, saved, ceiling)
  const { concept, draft, summary, lastRun, problem, dirty, locked, update, save } = flow
  const gate = useGate(flow, flowsRoute)
  const requests = useSwitchOnRequests()

  const [selected, setSelected] = useState<string | null>(flowsRoute.step ?? (saved ? null : START))
  const [view, setView] = useState<'workflow' | 'history'>(flowsRoute.history ? 'history' : 'workflow')
  const [askOpen, setAskOpen] = useState(flowsRoute.ask)

  const asked = findApprover(requests[draft.id])
  // A flow that is on can't be saved in a shape it couldn't be switched on in.
  const cannotSave = draft.active && !locked ? (problem ? `This flow is on. ${problem.title}: fix it, or switch the flow off first.` : gate.blocksSave) : null

  const openStep = (stepId: string | undefined) => {
    setView('workflow')
    setSelected(stepId ?? START)
  }
  const addStep = (kind: FlowStepKind, at: number) => setSelected(flow.addStep(kind, at))
  const removeStep = (step: FlowStep) => {
    flow.removeStep(step)
    if (selected === step.id) setSelected(null)
  }
  const selectedView = summary.steps.find((item) => item.step.id === selected) ?? null

  // --- the Active switch ---
  const cannotSwitchOn = draft.active ? null : problem ? `${problem.title}. ${problem.text}` : gate.blocksSwitchOn
  const switchHint = cannotSwitchOn ?? (draft.active && summary.aboveCeiling ? 'You can switch this flow off. You can’t switch it back on: it is above your risk level.' : null)

  // --- Run now ---
  const cannotRun = problem ? `${problem.title}.` : !draft.active ? 'This flow is off. Switch it on to run it.' : dirty ? 'Save your changes first.' : null

  // --- the one message under the summary ---
  let banner: ReactNode = null
  if (locked && problem) {
    banner = (
      <Banner variant="informal">
        <Banner.Title>This flow is on, and above your risk level</Banner.Title>
        <Banner.SubTitle>{problem.text} You can look at it and switch it off, but not change it or run it.</Banner.SubTitle>
      </Banner>
    )
  } else if (problem && (draft.active || problem.kind !== 'above-ceiling')) {
    banner = (
      <Banner variant="partial">
        <Banner.Title>{problem.title}</Banner.Title>
        <Banner.SubTitle>
          {problem.text} {draft.active ? 'It can’t be saved like this while it is on.' : 'The flow can’t be switched on until this is fixed.'}
        </Banner.SubTitle>
        {problem.stepId && <Banner.Button onClick={() => openStep(problem.stepId)}>{problem.stepNumber ? `Go to step ${problem.stepNumber}` : 'Change devices'}</Banner.Button>}
      </Banner>
    )
  } else if (problem?.kind === 'above-ceiling') {
    banner = asked ? (
      <Banner variant="informal">
        <Banner.Title>You asked {asked.name} to switch this flow on</Banner.Title>
        <Banner.SubTitle>They got its summary as it is now. You’ll be notified when they answer.</Banner.SubTitle>
        <Banner.Button onClick={() => askToSwitchOn(draft.id, null)}>Take the request back</Banner.Button>
      </Banner>
    ) : (
      <Banner variant="informal">
        <Banner.Title>{problem.title}</Banner.Title>
        <Banner.SubTitle>{problem.text}</Banner.SubTitle>
        <Banner.Button onClick={() => setAskOpen(true)}>Ask someone to switch it on</Banner.Button>
      </Banner>
    )
  } else if (gate.banner) {
    banner = gate.banner
  } else if (draft.active && lastRun && (lastRun.status === 'partial' || lastRun.status === 'failed' || lastRun.status === 'waiting')) {
    const openRun = () => navigate(href.flows(concept, { flowId: draft.id, runId: lastRun.id }))
    banner =
      lastRun.status === 'waiting' ? (
        <Banner variant="partial">
          <Banner.Title>The run from {lastRun.started.toLowerCase()} is waiting for an approval</Banner.Title>
          <Banner.SubTitle>{lastRun.steps.find((step) => step.status === 'waiting')?.note}. Nothing has run on a device yet.</Banner.SubTitle>
          <Banner.Button onClick={openRun}>Open the run</Banner.Button>
        </Banner>
      ) : (
        <Banner variant="notification">
          <Banner.Title>
            The last run failed on {lastRun.status === 'failed' ? 'every device it reached' : `${lastRun.counts.failed} of ${lastRun.inScope - lastRun.counts.offline} devices`}
          </Banner.Title>
          <Banner.SubTitle>{lastRun.started}. The flow is still on and will run again as scheduled.</Banner.SubTitle>
          <Banner.Button onClick={openRun}>See the failed devices</Banner.Button>
        </Banner>
      )
  }

  return (
    <>
      <main className="content content--flush">
        <div className="fb">
          <BuilderTop flow={flow} view={view} onView={setView}>
            <WithReason reason={switchHint}>
              <label className="fb-active">
                <PulseSwitch
                  aria-label={draft.active ? 'Active. Switch this flow off' : 'Off. Switch this flow on'}
                  checked={draft.active}
                  disabled={!!cannotSwitchOn}
                  onChange={(on: boolean) => save({ active: on === true })}
                />
                <span>{draft.active ? 'Active' : 'Off'}</span>
              </label>
            </WithReason>
            <WithReason reason={dirty ? cannotSave : null}>
              <PulseButton disabled={!dirty || locked || !!cannotSave} onClick={() => save()} variant="standard-primary">
                Save
              </PulseButton>
            </WithReason>
            {gate.action}
            {(draft.active || !gate.action) && (
              <WithReason reason={cannotRun}>
                <PulseButton disabled={!!cannotRun} leftIcon={Icons.PlayLucide} onClick={() => navigate(href.flows(concept, { flowId: draft.id, runId: RUN_NOW }))} variant="standard-secondary">
                  Run now
                </PulseButton>
              </WithReason>
            )}
          </BuilderTop>

          <FlowSummaryStrip active={draft.active} ceiling={ceiling} summary={summary} />
          {gate.progress}
          {banner && <div className="fb-banner">{banner}</div>}

          {view === 'history' ? (
            <div className="fb-history">
              <RunHistory concept={concept} flow={draft} />
            </div>
          ) : (
            <div className={`fb-body${selected && !locked ? ' has-panel' : ''}`}>
              <div className="fb-canvas">
                <div className="fb-steps">
                  <FlowSteps flow={draft} summary={summary} readOnly={locked} selected={selected} onSelect={setSelected} onAdd={addStep} onMove={flow.moveStep} onRemove={removeStep} />
                </div>
              </div>
              {!locked && selected === START && (
                <SettingsPanel onClose={() => setSelected(null)} title="Start">
                  <StartSettings flow={draft} onChange={(trigger) => update({ trigger })} />
                </SettingsPanel>
              )}
              {!locked && selectedView && (
                <SettingsPanel onClose={() => setSelected(null)} onRemove={() => removeStep(selectedView.step)} title={`Step ${selectedView.number}`}>
                  <StepSettings ceiling={ceiling} onChange={flow.changeStep} view={selectedView} />
                </SettingsPanel>
              )}
            </div>
          )}
        </div>
      </main>

      <AskDialog
        ceiling={ceiling}
        flow={draft}
        isOpen={askOpen}
        onClose={() => setAskOpen(false)}
        onSend={(approverId) => {
          const sent = dirty ? save() : draft
          askToSwitchOn(sent.id, approverId)
          setAskOpen(false)
        }}
        summary={summary}
      />
      {gate.overlays}
      <LeaveDialog flow={flow} />
    </>
  )
}
