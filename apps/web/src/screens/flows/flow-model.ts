// What the Flows screens work out from a flow: its summary (scripts, devices, offline,
// highest risk, next run), what stops it from being switched on, and what its last run
// means for the list. Nothing here draws anything.
import {
  type DeviceGroup,
  findApprover,
  findDeviceGroup,
  findFlowRun,
  type Flow,
  type FlowRun,
  type FlowStep,
  type FlowTrial,
  riskLevels,
  stepsKey,
  type Script,
  scripts,
} from '@controlup/data'

export const findScript = (id: string | undefined): Script | null => scripts.find((script) => script.id === id) ?? null

/** 1,234 */
export const count = (value: number) => value.toLocaleString('en-US')
export const devicesWord = (value: number) => `${count(value)} ${value === 1 ? 'device' : 'devices'}`

/** A step, with what it points at looked up, and what is still missing in it. */
export interface StepView {
  step: FlowStep
  /** 1 for the first step after Start. */
  number: number
  title: string
  detail: string
  script: Script | null
  group: DeviceGroup | null
  /** Set while the step is not finished. */
  missing: string | null
}

export function viewSteps(flow: Flow): StepView[] {
  return flow.steps.map((step, index) => {
    const number = index + 1
    if (step.kind === 'script') {
      const script = findScript(step.scriptId)
      const group = findDeviceGroup(step.groupId)
      const missing = !script ? 'No script chosen' : !group ? 'No devices chosen' : null
      return {
        step,
        number,
        title: script ? script.name : 'Run a script',
        detail: group ? `${group.name} · ${devicesWord(group.devices)} today${group.offline ? ` · ${count(group.offline)} offline now` : ''}` : missing ?? '',
        script,
        group,
        missing,
      }
    }
    if (step.kind === 'condition') {
      const before = index === 0 ? 'the start' : `step ${index}`
      return {
        step,
        number,
        title: `Go on only if ${before} ${step.when === 'succeeded' ? 'succeeded' : 'failed'}`,
        detail: 'If not, the flow stops here and notifies its owner',
        script: null,
        group: null,
        missing: index === 0 ? 'A condition needs a step before it' : null,
      }
    }
    const approver = findApprover(step.approverId)
    return {
      step,
      number,
      title: approver ? `Wait for ${approver.name} to approve` : 'Wait for an approval',
      detail: approver ? 'If rejected, the flow stops here and notifies its owner' : 'No approver chosen',
      script: null,
      group: null,
      missing: approver ? null : 'No approver chosen',
    }
  })
}

/** Why a flow cannot be switched on. `stepId` is where to fix it. */
export interface FlowProblem {
  kind: 'not-finished' | 'none-online' | 'above-ceiling'
  title: string
  text: string
  stepId?: string
  stepNumber?: number
}

export interface FlowSummary {
  steps: StepView[]
  scripts: Script[]
  groups: DeviceGroup[]
  /** Devices in the flow's groups today. A device group counts once. */
  devices: number
  offline: number
  /** The highest risk level of the flow's scripts. Null when it has no script yet. */
  risk: number | null
  /** The step that sets the highest risk. */
  riskStep: StepView | null
  /** What starts it, in words. */
  starts: string
  /** When it runs next if it is on. Null for a flow that is started by hand. */
  next: string | null
  /** Empty when the flow can be switched on. The first one is the one to show. */
  problems: FlowProblem[]
  aboveCeiling: boolean
}

export function summarize(flow: Flow, ceiling: number): FlowSummary {
  const steps = viewSteps(flow)
  const scriptSteps = steps.filter((view) => view.script)
  const groups = [...new Map(steps.filter((view) => view.group).map((view) => [view.group!.id, view.group!])).values()]
  const devices = groups.reduce((sum, group) => sum + group.devices, 0)
  const offline = groups.reduce((sum, group) => sum + group.offline, 0)
  const riskStep = scriptSteps.reduce<StepView | null>((top, view) => (!top || view.script!.risk > top.script!.risk ? view : top), null)
  const risk = riskStep ? riskStep.script!.risk : null
  const aboveCeiling = risk !== null && risk > ceiling

  const problems: FlowProblem[] = []
  if (!flow.steps.some((step) => step.kind === 'script')) {
    problems.push({ kind: 'not-finished', title: 'This flow has no script yet', text: 'Add a step that runs a script.' })
  }
  for (const view of steps) {
    if (view.missing) {
      problems.push({
        kind: 'not-finished',
        title: `Step ${view.number} is not finished`,
        text: `${view.missing}.`,
        stepId: view.step.id,
        stepNumber: view.number,
      })
    }
  }
  if (!problems.length && devices > 0 && offline === devices) {
    problems.push({
      kind: 'none-online',
      title: 'None of its devices is online',
      text: `All ${devicesWord(devices)} are offline now, so a run would reach nothing.`,
      stepId: steps.find((view) => view.group)?.step.id,
    })
  }
  if (aboveCeiling && riskStep) {
    problems.push({
      kind: 'above-ceiling',
      title: 'This flow is above your risk level',
      text: `Step ${riskStep.number} runs “${riskStep.script!.name}” at L${risk} (${riskLevels[risk!].label}). You can switch on and run flows up to L${ceiling}.`,
      stepId: riskStep.step.id,
      stepNumber: riskStep.number,
    })
  }

  return {
    steps,
    scripts: scriptSteps.map((view) => view.script!),
    groups,
    devices,
    offline,
    risk,
    riskStep,
    starts: flow.trigger.kind === 'schedule' ? flow.trigger.label : 'By hand',
    next: flow.trigger.kind === 'schedule' ? flow.trigger.next : null,
    problems,
    aboveCeiling,
  }
}

/** What a flow is, for the list and the builder's badge. */
export type FlowState = 'not-finished' | 'off' | 'active' | 'waiting'

export function flowState(flow: Flow, summary: FlowSummary, lastRun: FlowRun | null): FlowState {
  if (summary.problems.some((problem) => problem.kind === 'not-finished')) return 'not-finished'
  if (!flow.active) return 'off'
  return lastRun?.status === 'waiting' ? 'waiting' : 'active'
}

export const FLOW_STATE_LABEL: Record<FlowState, string> = {
  'not-finished': 'Not finished',
  off: 'Off',
  active: 'Active',
  waiting: 'Waiting for approval',
}

export const lastRunOf = (flow: Flow): FlowRun | null => findFlowRun(flow.lastRunId)

/** Why a flow needs someone to look at it. Null when it does not. */
export function attention(state: FlowState, summary: FlowSummary, lastRun: FlowRun | null): string | null {
  if (state === 'not-finished') return summary.problems[0]?.title ?? 'Not finished'
  if (state === 'waiting') return lastRun?.steps.find((step) => step.status === 'waiting')?.note ?? 'Waiting for an approval'
  if (!lastRun) return null
  if (lastRun.status === 'failed') return `The last run failed on all ${devicesWord(lastRun.counts.failed)} it reached`
  if (lastRun.status === 'partial') return `The last run failed on ${devicesWord(lastRun.counts.failed)}`
  return null
}

/** How many devices a run reached: every device that was not offline. */
export const reached = (run: FlowRun) => run.inScope - run.counts.offline

export const RUN_STATUS_LABEL: Record<FlowRun['status'], string> = {
  succeeded: 'Succeeded',
  partial: 'Failed on some devices',
  failed: 'Failed',
  running: 'Running',
  waiting: 'Waiting for approval',
}

/** The id of a run that was just started with Run now. It is worked out from the flow. */
export const RUN_NOW = 'now'

/**
 * What a run looks like a moment after Run now: most devices done, some still going, the
 * offline ones not reached. A flow that starts with an approval is waiting instead.
 */
export function runStartedNow(flow: Flow, summary: FlowSummary): FlowRun {
  const online = summary.devices - summary.offline
  const firstGate = summary.steps.findIndex((view) => view.step.kind === 'approval')
  const firstScript = summary.steps.findIndex((view) => view.step.kind === 'script')
  const waits = firstGate !== -1 && (firstScript === -1 || firstGate < firstScript)
  const done = waits ? 0 : Math.floor(online * 0.64)
  const none = { succeeded: 0, failed: 0, offline: 0, running: 0, waiting: 0 }
  let reachedRunning = false
  return {
    id: RUN_NOW,
    flowId: flow.id,
    started: 'Just now',
    duration: waits ? 'Waiting for 10 sec' : 'Running for 20 sec',
    startedBy: 'Joe Smith',
    status: waits ? 'waiting' : 'running',
    inScope: summary.devices,
    counts: waits ? { ...none, waiting: summary.devices } : { ...none, succeeded: done, running: online - done, offline: summary.offline },
    steps: summary.steps.map((view) => {
      if (reachedRunning) return { stepId: view.step.id, status: 'not-reached' as const, note: 'Not reached yet' }
      if (view.step.kind === 'approval') {
        reachedRunning = true
        return { stepId: view.step.id, status: 'waiting' as const, note: `Waiting for ${findApprover(view.step.approverId)?.name ?? 'an approver'}` }
      }
      if (view.step.kind === 'script') {
        reachedRunning = true
        return { stepId: view.step.id, status: 'running' as const, note: `Done on ${count(done)} of ${devicesWord(online)}` }
      }
      return { stepId: view.step.id, status: 'succeeded' as const, note: 'Passed' }
    }),
    failureReasons: [],
  }
}

const RETRY = 'retry-'
export const retryId = (run: FlowRun) => `${RETRY}${run.id}`

/** A run that was just started again on the devices where `run` failed, and only on those. */
export function retryOf(run: FlowRun): FlowRun {
  const total = run.counts.failed
  const done = Math.floor(total / 2)
  return {
    ...run,
    id: retryId(run),
    started: 'Just now',
    duration: 'Running for 10 sec',
    startedBy: 'Joe Smith',
    status: 'running',
    inScope: total,
    counts: { succeeded: done, failed: 0, offline: 0, running: total - done, waiting: 0 },
    steps: run.steps.map((step) => (step.status === 'partial' || step.status === 'failed' ? { ...step, status: 'running' as const, note: `Done on ${count(done)} of ${devicesWord(total)}` } : step)),
    failureReasons: [],
  }
}

/** What a flow's try on one device says about its steps as they are now. */
export type TrialState = 'not-tried' | 'failed' | 'changed' | 'worked'

export function trialState(steps: FlowStep[], trial: FlowTrial | null): TrialState {
  if (!trial) return 'not-tried'
  // A try is about the steps that ran. Change them and it says nothing about the new ones.
  if (trial.tried !== stepsKey(steps)) return 'changed'
  return trial.outcome === 'succeeded' ? 'worked' : 'failed'
}

/** The id of a flow's try on one device. */
export const RUN_TRY = 'try'

/** A try on one device, as a run: one device in scope, and it either worked or it did not. */
export function trialRun(flow: Flow, summary: FlowSummary, trial: FlowTrial): FlowRun {
  const ok = trial.outcome === 'succeeded'
  const none = { succeeded: 0, failed: 0, offline: 0, running: 0, waiting: 0 }
  let stopped = false
  return {
    id: RUN_TRY,
    flowId: flow.id,
    started: trial.when,
    duration: trial.duration,
    startedBy: 'Joe Smith',
    status: ok ? 'succeeded' : 'failed',
    inScope: 1,
    counts: ok ? { ...none, succeeded: 1 } : { ...none, failed: 1 },
    steps: summary.steps.map((view) => {
      const stepId = view.step.id
      if (stopped) return { stepId, status: 'not-reached' as const, note: 'Not reached' }
      // A try is one device, run by a person who may run these scripts by hand.
      if (view.step.kind === 'approval') return { stepId, status: 'not-reached' as const, note: 'Not asked in a try' }
      if (view.step.kind === 'condition') return { stepId, status: 'succeeded' as const, note: 'Passed' }
      if (!ok) {
        stopped = true
        return { stepId, status: 'failed' as const, note: trial.detail }
      }
      return { stepId, status: 'succeeded' as const, note: `Ran on ${trial.device}` }
    }),
    failureReasons: ok ? [] : [trial.detail],
    trial: { device: trial.device },
  }
}

/** Finds the run an address points at: a saved one, one just started, a run-again, or a try. */
export function resolveRun(runId: string | undefined, flow: Flow, summary: FlowSummary, trial: FlowTrial | null = null): FlowRun | null {
  if (!runId) return null
  if (runId === RUN_TRY) return trial ? trialRun(flow, summary, trial) : null
  if (runId === RUN_NOW) return runStartedNow(flow, summary)
  if (runId.startsWith(RETRY)) {
    const original = findFlowRun(runId.slice(RETRY.length))
    return original && original.flowId === flow.id ? retryOf(original) : null
  }
  const run = findFlowRun(runId)
  return run && run.flowId === flow.id ? run : null
}
