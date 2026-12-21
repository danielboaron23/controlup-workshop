// Concept B · "Devices first": the builder of one flow.
//
// A fixed order, and it starts with the question that decides how far a mistake reaches:
// which devices. Then what runs on them, then what starts it, and at the end a review that
// can't be skipped: it is the only place a flow is switched on. A flow that is already on
// goes through the same review when it changes.
//
// The review asks for more when more is at stake: for a script at L3 or above, or 1,000
// devices or more, the number of devices has to be typed before the button works.
import { deviceGroups, findApprover, findDeviceGroup, type FlowStep, type FlowStepKind } from '@controlup/data'
import { Alert, Icons, PulseButton, PulseInput, PulseRadioInput, RadioGroup, Stepper } from '@cu/ui-kit'
import { useState } from 'react'
import { type FlowsRoute, href, navigate } from '../../../router'
import { AskDialog } from '../AskDialog'
import { BuilderTop, FlowNotFound, LeaveDialog, WithReason } from '../BuilderParts'
import { count, devicesWord, RUN_NOW } from '../flow-model'
import { askToSwitchOn, useSwitchOnRequests } from '../flows-store'
import { FlowSteps } from '../FlowSteps'
import { FlowSummaryStrip } from '../FlowSummaryStrip'
import { RunHistory } from '../RunHistory'
import { SettingsPanel, StartSettings, StepSettings } from '../StepSettings'
import { type FlowDraft, useFlowDraft, useSavedFlow } from '../useFlowDraft'
import '../flows.css'

const STAGES = ['devices', 'steps', 'start', 'review'] as const
type Stage = (typeof STAGES)[number]
const REVIEW = STAGES.indexOf('review')

/** From this risk level, or this many devices, the review asks for the number to be typed. */
const TYPE_FROM_RISK = 3
const TYPE_FROM_DEVICES = 1000

export function BuilderB({ flowsRoute, ceiling }: { flowsRoute: FlowsRoute; ceiling: number }) {
  const { saved, missing } = useSavedFlow(flowsRoute)
  if (missing) return <FlowNotFound concept={flowsRoute.concept} />
  const opened = `${flowsRoute.flowId}/${flowsRoute.step ?? ''}/${flowsRoute.history}/${flowsRoute.ask}`
  return <Builder key={opened} ceiling={ceiling} flowsRoute={flowsRoute} saved={saved} />
}

function Builder({ flowsRoute, ceiling, saved }: { flowsRoute: FlowsRoute; ceiling: number; saved: FlowDraft['saved'] }) {
  const flow = useFlowDraft(flowsRoute, saved, ceiling)
  const { concept, draft, summary, problem, dirty, locked, update, save } = flow
  const requests = useSwitchOnRequests()
  const asked = findApprover(requests[draft.id])

  // --- the flow's devices: one group, shared by every step that runs a script ---
  const scriptSteps = draft.steps.filter((step) => step.kind === 'script')
  const chosenGroups = [...new Set(scriptSteps.map((step) => step.groupId).filter(Boolean))]
  // Before the flow has a script step there is nowhere to keep the group, so it waits here.
  const [waitingGroup, setWaitingGroup] = useState<string | undefined>(undefined)
  const groupId = scriptSteps.length ? (chosenGroups.length === 1 ? chosenGroups[0] : undefined) : waitingGroup
  const group = findDeviceGroup(groupId)
  /** Some step runs somewhere else, or nowhere yet. Happens in a flow that was built in another builder. */
  const uneven = scriptSteps.some((step) => step.groupId !== groupId)
  const setGroup = (id: string) => {
    setWaitingGroup(id)
    update({ steps: draft.steps.map((step) => (step.kind === 'script' ? { ...step, groupId: id } : step)) })
  }

  // --- which stages are finished, and how far the builder may go ---
  const devicesDone = !!group && !uneven
  const unfinished = summary.steps.find((view) => view.missing && !(view.script && !view.group)) ?? null
  const stepsDone = scriptSteps.length > 0 && !unfinished
  const furthest = !devicesDone ? 0 : !stepsDone ? 1 : REVIEW

  const wanted = STAGES.indexOf(flowsRoute.step as Stage)
  const [at, setAt] = useState(locked ? REVIEW : wanted !== -1 ? Math.min(wanted, furthest) : saved ? furthest : 0)
  const stage = STAGES[locked ? REVIEW : Math.min(at, furthest)]
  const index = STAGES.indexOf(stage)
  const nextBlocked = stage === 'devices' && !devicesDone ? 'Choose the devices first.' : stage === 'steps' && !stepsDone ? (unfinished ? `Step ${unfinished.number} is not finished: ${unfinished.missing}.` : 'Add a step that runs a script.') : null

  const [view, setView] = useState<'workflow' | 'history'>(flowsRoute.history ? 'history' : 'workflow')
  const [selected, setSelected] = useState<string | null>(null)
  const [askOpen, setAskOpen] = useState(flowsRoute.ask)
  const [typed, setTyped] = useState('')

  const addStep = (kind: FlowStepKind, position: number) => setSelected(flow.addStep(kind, position, groupId))
  const removeStep = (step: FlowStep) => {
    flow.removeStep(step)
    if (selected === step.id) setSelected(null)
  }
  const selectedView = summary.steps.find((item) => item.step.id === selected) ?? null

  // --- the review ---
  const { devices, offline, risk } = summary
  const mustType = (risk ?? 0) >= TYPE_FROM_RISK || devices >= TYPE_FROM_DEVICES
  const typedRight = typed.replace(/\D/g, '') === String(devices)
  const scriptsText = summary.steps
    .filter((item) => item.script)
    .map((item) => `“${item.script!.name}” (L${item.script!.risk})`)
    .join(', then ')
  const where = `${devicesWord(devices)} in ${summary.groups.map((item) => item.name).join(' and ')}`
  const sentence = `${draft.trigger.kind === 'schedule' ? `${draft.trigger.label}, with nobody watching,` : 'When someone presses Run now,'} this flow runs ${scriptsText} on ${where}.${
    offline ? ` ${count(offline)} of them are offline now and would be skipped.` : ''
  }`
  const reviewing = !draft.active || dirty
  const cannotConfirm = problem ? `${problem.title}.` : mustType && !typedRight ? `Type ${count(devices)} to confirm.` : null
  const confirm = () => {
    save({ active: true }, { step: 'review' })
    setTyped('')
  }

  // --- the top bar ---
  const cannotSaveDraft = draft.active && dirty ? 'This flow is on. Its changes are saved from the Review step.' : null
  const cannotRun = problem ? `${problem.title}.` : !draft.active ? 'This flow is off. It is switched on from the Review step.' : dirty ? 'Review and save your changes first.' : null

  return (
    <>
      <main className="content content--flush">
        <div className="fb fw">
          <BuilderTop flow={flow} view={view} onView={setView}>
            {draft.active && (
              <PulseButton leftIcon={Icons.PowerOff} onClick={() => save({ active: false })} variant="standard-secondary">
                Switch off
              </PulseButton>
            )}
            <WithReason reason={cannotSaveDraft}>
              <PulseButton disabled={!dirty || locked || draft.active} onClick={() => save()} variant="standard-secondary">
                Save draft
              </PulseButton>
            </WithReason>
            <WithReason reason={cannotRun}>
              <PulseButton disabled={!!cannotRun} leftIcon={Icons.PlayLucide} onClick={() => navigate(href.flows(concept, { flowId: draft.id, runId: RUN_NOW }))} variant="standard-secondary">
                Run now
              </PulseButton>
            </WithReason>
          </BuilderTop>

          {view === 'history' ? (
            <div className="fb-history">
              <RunHistory concept={concept} flow={draft} />
            </div>
          ) : (
            <>
              {!locked && (
                <nav aria-label="Steps of building this flow" className="fw-stepper">
                  {/* A stage opens only when the ones before it are finished. */}
                  <Stepper.Wrapper current={index} onChange={(next: number) => next <= furthest && setAt(next)}>
                    <Stepper.BaseStep index={0} label={group && devicesDone ? `Devices · ${count(group.devices)}` : 'Devices'} />
                    <Stepper.BaseStep index={1} label={summary.scripts.length ? `What runs · ${summary.scripts.length} ${summary.scripts.length === 1 ? 'script' : 'scripts'}` : 'What runs'} />
                    <Stepper.BaseStep index={2} label={`Start · ${summary.starts}`} />
                    <Stepper.BaseStep index={3} label="Review" />
                  </Stepper.Wrapper>
                </nav>
              )}

              {stage === 'devices' && (
                <div className="fw-scroll">
                  <section aria-labelledby="fw-devices-title" className="fw-pane">
                    <h2 className="fw-title" id="fw-devices-title">
                      Which devices does this flow run on?
                    </h2>
                    <p className="fw-lead">This comes first because it decides how far a mistake reaches. Every step of the flow runs on these devices.</p>
                    {uneven && (
                      <Alert
                        variant="partial"
                        title={group ? `Not every step of this flow runs on ${group.name}` : 'The steps of this flow run on different device groups'}
                        subTitle="In this builder a flow runs on one device group. Choosing a group here sets it for every step."
                      />
                    )}
                    {uneven && group && (
                      <div>
                        <PulseButton onClick={() => setGroup(group.id)} variant="standard-secondary">
                          Use {group.name} for every step
                        </PulseButton>
                      </div>
                    )}
                    <div className="fw-groups">
                      <RadioGroup aria-labelledby="fw-devices-title" value={groupId ?? ''} onChange={setGroup}>
                        {deviceGroups.map((item) => (
                          <label className="fw-group" htmlFor={`fw-group-${item.id}`} key={item.id}>
                            <PulseRadioInput aria-label={item.name} id={`fw-group-${item.id}`} value={item.id} />
                            <span className="fw-group-main">
                              <span className="fw-group-name">{item.name}</span>
                              <span className="fset-hint">{item.rule}</span>
                            </span>
                            <span className="fw-group-count">{devicesWord(item.devices)} today</span>
                            <span className="fset-hint fw-group-off">{item.offline === item.devices ? 'All offline now' : item.offline ? `${count(item.offline)} offline now` : 'All online'}</span>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>
                    {group && !uneven && (
                      <Alert
                        variant={group.offline === group.devices ? 'partial' : 'informal'}
                        title={group.offline === group.devices ? 'None of these devices is online now' : `${devicesWord(group.devices)} today`}
                        subTitle={
                          group.offline === group.devices
                            ? 'A run would reach nothing. Choose another group, or come back when they are online.'
                            : group.kind === 'rule'
                              ? `${group.rule}. The group is matched again at every run, so the number can change.`
                              : `${group.rule}. It does not change by itself.`
                        }
                      />
                    )}
                  </section>
                </div>
              )}

              {stage === 'steps' && (
                <div className={`fb-body${selected ? ' has-panel' : ''}`}>
                  <div className="fb-canvas">
                    <div className="fb-steps fw-what">
                      <h2 className="fw-title">What runs on {group ? `the ${devicesWord(group.devices)} in ${group.name}` : 'these devices'}?</h2>
                      <FlowSteps flow={draft} summary={summary} hideStart selected={selected} onSelect={setSelected} onAdd={addStep} onMove={flow.moveStep} onRemove={removeStep} />
                    </div>
                  </div>
                  {selectedView && (
                    <SettingsPanel onClose={() => setSelected(null)} onRemove={() => removeStep(selectedView.step)} title={`Step ${selectedView.number}`}>
                      <StepSettings ceiling={ceiling} hideDevices onChange={flow.changeStep} view={selectedView} />
                    </SettingsPanel>
                  )}
                </div>
              )}

              {stage === 'start' && (
                <div className="fw-scroll">
                  <section aria-labelledby="fw-start-title" className="fw-pane">
                    <h2 className="fw-title" id="fw-start-title">
                      What starts it?
                    </h2>
                    <p className="fw-lead">A flow on a schedule runs by itself. Nobody is there to stop it, so the next step is a review.</p>
                    <div className="fw-card">
                      <StartSettings flow={draft} onChange={(trigger) => update({ trigger })} />
                    </div>
                  </section>
                </div>
              )}

              {stage === 'review' && (
                <div className="fw-scroll">
                  <section aria-labelledby="fw-review-title" className="fw-pane fw-pane--wide">
                    <h2 className="fw-title" id="fw-review-title">
                      {!draft.active ? 'Review before it is switched on' : dirty ? 'Review your changes' : 'This flow is on'}
                    </h2>
                    <p className="fw-sentence">{sentence}</p>
                    <FlowSummaryStrip active={draft.active} ceiling={ceiling} summary={summary} />

                    {locked && problem ? (
                      <Alert variant="informal" title="This flow is on, and above your risk level" subTitle={`${problem.text} You can look at it and switch it off, but not change it or run it.`} />
                    ) : problem?.kind === 'above-ceiling' && asked ? (
                      <Alert variant="informal" title={`You asked ${asked.name} to switch this flow on`} subTitle="They got this review as it is now. You’ll be notified when they answer." />
                    ) : problem ? (
                      <Alert variant={problem.kind === 'above-ceiling' ? 'informal' : 'partial'} title={problem.title} subTitle={problem.text} />
                    ) : null}

                    {!reviewing && !problem && !locked && (
                      <Alert
                        variant="success"
                        title={`On for ${devicesWord(devices)}`}
                        subTitle={`${summary.next ? `Next run: ${summary.next}.` : 'It runs when someone presses Run now.'} To change it, go back to a step: the change is reviewed here before it is saved.`}
                      />
                    )}

                    {reviewing && !problem && mustType && (
                      <div className="fw-confirm">
                        <label className="fset-label" htmlFor="fw-typed">
                          Type the number of devices, {count(devices)}, to confirm
                        </label>
                        <span className="fset-hint">
                          Asked because {(risk ?? 0) >= TYPE_FROM_RISK ? `this flow runs a script at L${risk}` : `this flow reaches ${count(TYPE_FROM_DEVICES)} devices or more`}.
                        </span>
                        <div className="fw-typed">
                          <PulseInput aria-label={`Type ${count(devices)} to confirm`} id="fw-typed" onValueChange={setTyped} placeholder="Number of devices" value={typed} />
                        </div>
                      </div>
                    )}

                    <FlowSteps flow={draft} summary={summary} readOnly selected={null} onSelect={() => {}} onAdd={() => {}} onMove={() => {}} onRemove={() => {}} />

                  </section>
                </div>
              )}

              {!locked && (
                <footer className="fw-foot">
                  {index > 0 && (
                    <PulseButton leftIcon={Icons.ArrowLeftLucide} onClick={() => setAt(index - 1)} variant="standard-secondary">
                      Back
                    </PulseButton>
                  )}
                  <span className="fb-spacer" />
                  {stage !== 'review' ? (
                    <WithReason reason={nextBlocked}>
                      <PulseButton disabled={!!nextBlocked} onClick={() => setAt(index + 1)} variant="standard-primary">
                        {stage === 'devices' ? 'Next: what runs' : stage === 'steps' ? 'Next: what starts it' : 'Next: review'}
                      </PulseButton>
                    </WithReason>
                  ) : reviewing && problem?.kind === 'above-ceiling' ? (
                    asked ? (
                      <PulseButton onClick={() => askToSwitchOn(draft.id, null)} variant="standard-secondary">
                        Take the request back
                      </PulseButton>
                    ) : (
                      <PulseButton leftIcon={Icons.Send} onClick={() => setAskOpen(true)} variant="standard-primary">
                        Ask someone to switch it on
                      </PulseButton>
                    )
                  ) : reviewing ? (
                    <WithReason reason={cannotConfirm}>
                      <PulseButton disabled={!!cannotConfirm} onClick={confirm} variant="standard-primary">
                        {draft.active ? `Save changes · stays on for ${devicesWord(devices)}` : `Switch on for ${devicesWord(devices)}`}
                      </PulseButton>
                    </WithReason>
                  ) : null}
                </footer>
              )}
            </>
          )}
        </div>
      </main>

      <AskDialog
        ceiling={ceiling}
        flow={draft}
        isOpen={askOpen}
        onClose={() => setAskOpen(false)}
        onSend={(approverId) => {
          const sent = dirty ? save({}, { step: 'review' }) : draft
          askToSwitchOn(sent.id, approverId)
          setAskOpen(false)
        }}
        summary={summary}
      />
      <LeaveDialog flow={flow} />
    </>
  )
}
