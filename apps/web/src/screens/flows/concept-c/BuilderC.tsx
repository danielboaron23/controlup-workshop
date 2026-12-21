// Concept C · "Prove it small": the builder of one flow.
//
// It is the open builder with one gate added. A flow can't be switched on until it ran on
// one device and the builder saw the result. The try is about the steps that ran: change
// the steps, and the flow has to be tried again before it can be switched on.
//
// So a flow has a state between "off" and "on": tried on one device. The row under the
// summary shows where the flow is on that way, and the Try button takes the place of
// Run now for as long as the flow is off.
import { type DeviceGroup, stepsKey, trialDevices } from '@controlup/data'
import { Alert, Banner, Icons, PulseButton, PulseDefaultSelect, PulseModal, Stepper } from '@cu/ui-kit'
import { type ReactNode, useState } from 'react'
import { type FlowsRoute, href, navigate } from '../../../router'
import { WithReason } from '../BuilderParts'
import { count, devicesWord, type FlowSummary, RUN_TRY, trialState } from '../flow-model'
import { recordTrial, useTrials } from '../flows-store'
import { type Gate, OpenBuilder } from '../OpenBuilder'
import type { FlowDraft } from '../useFlowDraft'

export function BuilderC({ flowsRoute, ceiling }: { flowsRoute: FlowsRoute; ceiling: number }) {
  return <OpenBuilder ceiling={ceiling} flowsRoute={flowsRoute} useGate={useTryGate} />
}

/** The gate: a flow is switched on only after its steps, as they are, worked on one device. */
function useTryGate(flow: FlowDraft, flowsRoute: FlowsRoute): Gate {
  const { concept, draft, saved, summary, problem, dirty, locked, save } = flow
  const trial = useTrials()[draft.id] ?? null
  const [open, setOpen] = useState(flowsRoute.tryOpen)

  const tried = trialState(draft.steps, trial)
  // A flow that is on with these very steps has shown that it works, on all of its devices.
  const runsAsIs = !!saved?.active && stepsKey(saved.steps) === stepsKey(draft.steps)
  const proven = tried === 'worked' || runsAsIs
  const group = summary.groups[0] ?? null
  const others = Math.max(0, summary.devices - 1)

  const runTry = (device: string) => {
    const target = dirty ? save() : draft
    // Made-up data has no real devices behind it: steps that failed fail again until they change.
    const again = tried === 'failed' && trial ? trial : null
    recordTrial({
      flowId: target.id,
      device,
      when: 'Just now',
      outcome: again ? 'failed' : 'succeeded',
      detail: again ? again.detail : 'Ran every step',
      duration: again ? again.duration : '11 sec',
      tried: stepsKey(target.steps),
    })
    navigate(href.flows(concept, { flowId: target.id, runId: RUN_TRY }), { force: true })
  }

  const cannotTry = problem ? `${problem.title}.` : null
  const tryLabel = trial ? 'Try again on one device' : 'Try on one device'

  let banner: ReactNode = null
  if (draft.active) {
    if (!proven) {
      banner = (
        <Banner variant="partial">
          <Banner.Title>This flow is on, and you changed its steps</Banner.Title>
          <Banner.SubTitle>Changed steps have to work on one device before they run on {devicesWord(summary.devices)}. Switch the flow off to save them, then try it.</Banner.SubTitle>
        </Banner>
      )
    }
  } else if (tried === 'not-tried') {
    banner = (
      <Banner variant="informal">
        <Banner.Title>Try it on one device first</Banner.Title>
        <Banner.SubTitle>A flow is switched on only after it ran on one device and you saw the result.</Banner.SubTitle>
        <Banner.Button onClick={() => setOpen(true)}>Try on one device</Banner.Button>
      </Banner>
    )
  } else if (tried === 'failed' && trial) {
    banner = (
      <Banner variant="notification">
        <Banner.Title>The try failed on {trial.device}</Banner.Title>
        <Banner.SubTitle>
          {trial.detail}. {trial.when}. The flow stays off: change it and try again.
        </Banner.SubTitle>
        <Banner.Button onClick={() => navigate(href.flows(concept, { flowId: draft.id, runId: RUN_TRY }))}>See the try</Banner.Button>
      </Banner>
    )
  } else if (tried === 'changed' && trial) {
    banner = (
      <Banner variant="partial">
        <Banner.Title>You changed the flow since the try</Banner.Title>
        <Banner.SubTitle>The try on {trial.device} was for the steps as they were. Try it again before switching on.</Banner.SubTitle>
        <Banner.Button onClick={() => setOpen(true)}>Try again</Banner.Button>
      </Banner>
    )
  } else if (trial) {
    banner = (
      <Banner variant="success">
        <Banner.Title>It worked on {trial.device}</Banner.Title>
        <Banner.SubTitle>
          {trial.when}. It can now be switched on for the other {devicesWord(others)}.
        </Banner.SubTitle>
        <Banner.Button onClick={() => save({ active: true })}>Switch on for {devicesWord(summary.devices)}</Banner.Button>
      </Banner>
    )
  }

  // Where the flow is on its way to being on: built, tried on one device, on for all.
  const finished = !summary.problems.some((item) => item.kind === 'not-finished')
  const at = !finished ? 0 : !proven ? 1 : !draft.active ? 2 : 3
  const triedLabel =
    tried === 'worked' && trial
      ? `Worked on ${trial.device}`
      : tried === 'failed' && trial
        ? `Failed on ${trial.device}`
        : tried === 'changed'
          ? 'Changed since the try'
          : proven
            ? 'Tried on one device'
            : 'Try on one device'

  return {
    blocksSwitchOn: proven
      ? null
      : tried === 'failed' && trial
        ? `The try on ${trial.device} failed. Change the flow and try again.`
        : tried === 'changed'
          ? 'The flow changed since it was tried. Try it again on one device.'
          : 'Try it on one device first.',
    blocksSave: proven ? null : 'This flow is on, and its steps changed. Switch it off to save: new steps have to work on one device first.',
    banner,
    progress: (
      <div aria-label={`Step ${Math.min(at + 1, 3)} of 3 on the way to switching this flow on`} className="fc-progress" role="group">
        <Stepper.Wrapper current={at}>
          <Stepper.BaseStep index={0} label={finished ? 'Built' : 'Build the flow'} />
          <Stepper.BaseStep index={1} label={triedLabel} />
          <Stepper.BaseStep index={2} label={summary.devices ? `On for ${devicesWord(summary.devices)}` : 'On for all devices'} />
        </Stepper.Wrapper>
      </div>
    ),
    action:
      draft.active || locked ? null : (
        <WithReason reason={cannotTry}>
          <PulseButton disabled={!!cannotTry} leftIcon={Icons.PlayLucide} onClick={() => setOpen(true)} variant={!proven && !dirty ? 'standard-primary' : 'standard-secondary'}>
            {tryLabel}
          </PulseButton>
        </WithReason>
      ),
    overlays: <TryDialog flowName={draft.name} group={group} isOpen={open && !cannotTry && !draft.active} onClose={() => setOpen(false)} onRun={runTry} summary={summary} />,
  }
}

interface SelectOption {
  value: string
  label: string
}

/** Which one device to try the flow on. */
function TryDialog({
  flowName,
  summary,
  group,
  isOpen,
  onClose,
  onRun,
}: {
  flowName: string
  summary: FlowSummary
  group: DeviceGroup | null
  isOpen: boolean
  onClose: () => void
  onRun: (device: string) => void
}) {
  const options: SelectOption[] = (group ? trialDevices(group) : []).map((device) => ({ value: device, label: device }))
  const [picked, setPicked] = useState<SelectOption | null>(null)
  const device = picked ?? options[0] ?? null
  const hasApproval = summary.steps.some((view) => view.step.kind === 'approval')

  return (
    <PulseModal isOpen={isOpen} onClose={onClose}>
      <PulseModal.Header title="Try on one device" />
      <PulseModal.Body>
        <div className="fask">
          <p className="fask-text">
            Runs “{flowName || 'Untitled flow'}” now, from start to end, on one device{group ? ` from ${group.name}` : ''}. The other {count(Math.max(0, summary.devices - 1))} are not touched, and the flow stays off.
          </p>
          <dl aria-label="What will run" className="fask-summary">
            <div>
              <dt>Runs</dt>
              <dd>{summary.scripts.map((script) => `${script.name} (L${script.risk})`).join(', ')}</dd>
            </div>
            <div>
              <dt>On</dt>
              <dd>1 device, now</dd>
            </div>
          </dl>
          <div className="fset-field">
            <span className="fset-label" id="ftry-device-label">
              Device
            </span>
            <PulseDefaultSelect aria-labelledby="ftry-device-label" options={options} selectedOption={device} setSelectedOption={setPicked} />
            <span className="fset-hint">Only devices that are online now are listed.</span>
          </div>
          {hasApproval && (
            <Alert variant="informal" title="The approval step is skipped in a try" subTitle="You are running it yourself, on one device you chose. Every real run still waits for the approval." />
          )}
        </div>
      </PulseModal.Body>
      <PulseModal.Footer>
        <PulseButton onClick={onClose} variant="standard-secondary">
          Cancel
        </PulseButton>
        <PulseButton disabled={!device} leftIcon={Icons.PlayLucide} onClick={() => device && onRun(device.value)} variant="standard-primary">
          {device ? `Run on ${device.label}` : 'No device is online'}
        </PulseButton>
      </PulseModal.Footer>
    </PulseModal>
  )
}
