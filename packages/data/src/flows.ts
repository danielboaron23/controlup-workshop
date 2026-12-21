// Workflows → Flows: the flows, the device groups a flow runs on, the runs, and the people
// who can switch a flow on. All of it is made up for the workshop.
//
// A flow is a start (by hand, or on a schedule) and then steps in order. A step runs a
// script from the library on a device group, or it is a gate: a condition or an approval.

/** Devices a step runs on. A 'rule' group is matched again at every run; a 'list' is fixed. */
export interface DeviceGroup {
  id: string
  name: string
  kind: 'rule' | 'list'
  /** The rule in plain words, or what the list is. */
  rule: string
  /** How many devices the group has today. */
  devices: number
  /** How many of them are offline right now. */
  offline: number
  /** The start of a device name in this group, for example FIN-LT. */
  prefix: string
}

export const deviceGroups: DeviceGroup[] = [
  { id: 'finance-laptops', name: 'Finance laptops', kind: 'rule', rule: 'Department is Finance, type is Laptop', devices: 412, offline: 38, prefix: 'FIN-LT' },
  { id: 'sales-laptops', name: 'Sales laptops', kind: 'rule', rule: 'Department is Sales, type is Laptop', devices: 186, offline: 21, prefix: 'SALES-LT' },
  { id: 'support-desktops', name: 'Support desktops', kind: 'rule', rule: 'Department is Support, type is Desktop', devices: 96, offline: 4, prefix: 'SUP-DT' },
  { id: 'all-windows-11', name: 'All Windows 11 devices', kind: 'rule', rule: 'Operating system is Windows 11', devices: 2860, offline: 214, prefix: 'W11' },
  { id: 'print-servers', name: 'Print servers', kind: 'list', rule: 'A fixed list of 14 devices', devices: 14, offline: 0, prefix: 'PRN-SRV' },
  { id: 'lab-workstations', name: 'Lab workstations', kind: 'rule', rule: 'Site is Lab, type is Workstation', devices: 9, offline: 9, prefix: 'LAB-WS' },
]

export const findDeviceGroup = (id: string | undefined) => deviceGroups.find((group) => group.id === id) ?? null

/** What starts a flow. */
export type FlowTrigger =
  | { kind: 'manual' }
  | {
      kind: 'schedule'
      /** For example "Every Monday at 07:00". */
      label: string
      /** When it runs next, if the flow is on. */
      next: string
    }

/** The schedules the Start step offers. */
export const scheduleOptions: { id: string; label: string; next: string }[] = [
  { id: 'daily-0200', label: 'Every day at 02:00', next: 'Tomorrow, 02:00' },
  { id: 'daily-0630', label: 'Every day at 06:30', next: 'Tomorrow, 06:30' },
  { id: 'daily-2200', label: 'Every day at 22:00', next: 'Today, 22:00' },
  { id: 'monday-0300', label: 'Every Monday at 03:00', next: 'Mon, Dec 28 at 03:00' },
  { id: 'monday-0700', label: 'Every Monday at 07:00', next: 'Mon, Dec 28 at 07:00' },
  { id: 'friday-1900', label: 'Every Friday at 19:00', next: 'Fri, Dec 25 at 19:00' },
]

export type FlowStepKind = 'script' | 'condition' | 'approval'

export type FlowStep =
  | {
      id: string
      kind: 'script'
      /** A script from Library → Scripts. Missing while the step is not finished. */
      scriptId?: string
      /** The device group it runs on. Missing while the step is not finished. */
      groupId?: string
    }
  | {
      id: string
      kind: 'condition'
      /** Go on only if the step before ended this way. Otherwise the flow stops and notifies. */
      when: 'succeeded' | 'failed'
    }
  | {
      id: string
      kind: 'approval'
      /** Who has to approve. If they reject, the flow stops and notifies. */
      approverId?: string
    }

/** The step types the builder offers. Actions and flow control are listed apart. */
export const stepTypes: { kind: FlowStepKind; group: 'Action' | 'Flow control'; label: string; hint: string }[] = [
  { kind: 'script', group: 'Action', label: 'Run a script', hint: 'A script from the library, on a device group' },
  { kind: 'condition', group: 'Flow control', label: 'Condition', hint: 'Go on only if the step before succeeded, or failed' },
  { kind: 'approval', group: 'Flow control', label: 'Approval', hint: 'Wait for a person before going on' },
]

export interface Flow {
  id: string
  name: string
  description: string
  /** Switched on: it runs by its trigger. */
  active: boolean
  trigger: FlowTrigger
  steps: FlowStep[]
  /** Who changed it last, and when. */
  updated: string
  /** The newest run, if it ever ran. */
  lastRunId?: string
}

export const flows: Flow[] = [
  {
    id: 'FLW-1042',
    name: 'Clear Teams cache every Monday',
    description: 'Clears the Teams cache on Finance laptops before the week starts.',
    active: true,
    trigger: { kind: 'schedule', label: 'Every Monday at 07:00', next: 'Mon, Dec 28 at 07:00' },
    steps: [{ id: 's1', kind: 'script', scriptId: 'GSL-100231', groupId: 'finance-laptops' }],
    updated: 'Joe Smith · Dec 3',
    lastRunId: 'RUN-88231',
  },
  {
    id: 'FLW-1017',
    name: 'Windows 11 readiness report',
    description: 'Checks every night which devices are ready for Windows 11.',
    active: true,
    trigger: { kind: 'schedule', label: 'Every day at 02:00', next: 'Tomorrow, 02:00' },
    steps: [{ id: 's1', kind: 'script', scriptId: 'GSL-100245', groupId: 'all-windows-11' }],
    updated: 'Dana Levi · Nov 12',
    lastRunId: 'RUN-88204',
  },
  {
    id: 'FLW-1031',
    name: 'Map department drives every morning',
    description: 'Maps the Sales shared drives before people sign in.',
    active: true,
    trigger: { kind: 'schedule', label: 'Every day at 06:30', next: 'Tomorrow, 06:30' },
    steps: [{ id: 's1', kind: 'script', scriptId: 'GSL-ORG-2033', groupId: 'sales-laptops' }],
    updated: 'Marcus Chen · Dec 17',
    lastRunId: 'RUN-88219',
  },
  {
    id: 'FLW-1009',
    name: 'Rotate local admin passwords',
    description: 'Rotates the local admin password on Sales laptops, after an approval.',
    active: true,
    trigger: { kind: 'schedule', label: 'Every Monday at 03:00', next: 'Mon, Dec 28 at 03:00' },
    steps: [
      { id: 's1', kind: 'approval', approverId: 'dana-levi' },
      { id: 's2', kind: 'script', scriptId: 'GSL-ORG-2041', groupId: 'sales-laptops' },
    ],
    updated: 'Dana Levi · Oct 29',
    lastRunId: 'RUN-88177',
  },
  {
    id: 'FLW-1063',
    name: 'Restart print spooler',
    description: 'Restarts the print spooler on the print servers when printing is stuck.',
    active: true,
    trigger: { kind: 'manual' },
    steps: [{ id: 's1', kind: 'script', scriptId: 'GSL-100112', groupId: 'print-servers' }],
    updated: 'Joe Smith · Dec 9',
    lastRunId: 'RUN-88190',
  },
  {
    id: 'FLW-1080',
    name: 'Clean up and restart Sales laptops',
    description: 'Clears temp files, and restarts the laptop only if the cleanup worked.',
    active: false,
    trigger: { kind: 'schedule', label: 'Every Friday at 19:00', next: 'Fri, Dec 25 at 19:00' },
    steps: [
      { id: 's1', kind: 'script', scriptId: 'GSL-100067', groupId: 'sales-laptops' },
      { id: 's2', kind: 'condition', when: 'succeeded' },
      { id: 's3', kind: 'script', scriptId: 'GSL-ORG-2060' },
    ],
    updated: 'Joe Smith · Today',
  },
  {
    id: 'FLW-1071',
    name: 'Reset network adapters after hours',
    description: 'Resets the network adapter on Support desktops at night, after an approval.',
    active: false,
    trigger: { kind: 'schedule', label: 'Every day at 22:00', next: 'Today, 22:00' },
    steps: [
      { id: 's1', kind: 'approval', approverId: 'priya-nair' },
      { id: 's2', kind: 'script', scriptId: 'GSL-100190', groupId: 'support-desktops' },
    ],
    updated: 'Joe Smith · Dec 18',
  },
  {
    id: 'FLW-1055',
    name: 'Flush DNS on Support desktops',
    description: 'Flushes the DNS cache when the help desk asks for it.',
    active: false,
    trigger: { kind: 'manual' },
    steps: [{ id: 's1', kind: 'script', scriptId: 'GSL-100054', groupId: 'support-desktops' }],
    updated: 'Joe Smith · Dec 15',
  },
  {
    id: 'FLW-1077',
    name: 'Clear temp files on Finance laptops',
    description: 'Frees disk space on Finance laptops at the end of the week.',
    active: false,
    trigger: { kind: 'schedule', label: 'Every Friday at 19:00', next: 'Fri, Dec 25 at 19:00' },
    steps: [{ id: 's1', kind: 'script', scriptId: 'GSL-100067', groupId: 'finance-laptops' }],
    updated: 'Joe Smith · Today',
  },
]

/** The steps of a flow as one text. Two flows with the same steps in the same order match. */
export const stepsKey = (steps: FlowStep[]) => JSON.stringify(steps)

/**
 * A try of a flow on one device, before it is switched on for the rest. It counts for the
 * flow as it was tried: when the steps change, the try no longer says anything about them.
 */
export interface FlowTrial {
  flowId: string
  /** The one device it ran on. */
  device: string
  when: string
  outcome: 'succeeded' | 'failed'
  /** What happened on the device. */
  detail: string
  duration: string
  /** The steps that were tried, as `stepsKey` gives them. */
  tried: string
}

const stepsOf = (flowId: string) => stepsKey(flows.find((flow) => flow.id === flowId)?.steps ?? [])

export const flowTrials: FlowTrial[] = [
  // A flow that is on was tried before it was switched on.
  ...flows
    .filter((flow) => flow.active)
    .map((flow): FlowTrial => {
      const first = flow.steps.find((step) => step.kind === 'script')
      const prefix = (first?.kind === 'script' ? findDeviceGroup(first.groupId)?.prefix : undefined) ?? 'DEV'
      return { flowId: flow.id, device: `${prefix}-0012`, when: 'Dec 2, 09:20', outcome: 'succeeded', detail: 'Ran every step', duration: '14 sec', tried: stepsKey(flow.steps) }
    }),
  { flowId: 'FLW-1055', device: 'SUP-DT-0012', when: 'Today, 10:42', outcome: 'succeeded', detail: 'Ran every step', duration: '9 sec', tried: stepsOf('FLW-1055') },
  {
    flowId: 'FLW-1077',
    device: 'FIN-LT-0027',
    when: 'Today, 11:15',
    outcome: 'failed',
    detail: 'Access denied to C:\\Windows\\Temp',
    duration: '21 sec',
    tried: stepsOf('FLW-1077'),
  },
]

/** A few devices of a group that are online now, to try a flow on. */
export function trialDevices(group: DeviceGroup): string[] {
  const online = group.devices - group.offline
  return [12, 27, 41, 58, 73, 96]
    .filter((number) => number <= online)
    .concat(online > 0 && online < 12 ? [1] : [])
    .map((number) => `${group.prefix}-${String(number).padStart(4, '0')}`)
}

/** What a new flow starts with: a Start step set to "by hand", and no steps. */
export const newFlowDefaults: Omit<Flow, 'id'> = {
  name: 'Untitled flow',
  description: '',
  active: false,
  trigger: { kind: 'manual' },
  steps: [],
  updated: 'Joe Smith · Today',
}

/** People who can switch a flow on, each up to their own risk level. */
export interface FlowApprover {
  id: string
  name: string
  role: string
  ceiling: number
}

export const flowApprovers: FlowApprover[] = [
  { id: 'dana-levi', name: 'Dana Levi', role: 'IT security lead', ceiling: 5 },
  { id: 'marcus-chen', name: 'Marcus Chen', role: 'Endpoint team lead', ceiling: 4 },
  { id: 'priya-nair', name: 'Priya Nair', role: 'Senior IT admin', ceiling: 3 },
]

export const findApprover = (id: string | undefined) => flowApprovers.find((person) => person.id === id) ?? null

// --- Runs ---------------------------------------------------------------------------------

/** How one device ended in a run. Offline is not a failure: the script never reached it. */
export type DeviceOutcome = 'succeeded' | 'failed' | 'offline' | 'running' | 'waiting'

export type RunCounts = Record<DeviceOutcome, number>

/** partial: it worked on some devices and failed on others. */
export type RunStatus = 'succeeded' | 'partial' | 'failed' | 'running' | 'waiting'

export type RunStepStatus = 'succeeded' | 'partial' | 'failed' | 'running' | 'waiting' | 'not-reached'

export interface FlowRun {
  id: string
  flowId: string
  started: string
  /** How long it took, or how long it has been going. */
  duration: string
  /** 'Schedule', or the person who pressed Run now. */
  startedBy: string
  status: RunStatus
  /** How many devices the flow's groups matched when this run started. */
  inScope: number
  counts: RunCounts
  /** How each step ended, in the flow's order. */
  steps: { stepId: string; status: RunStepStatus; note: string }[]
  /** Why devices failed, most common first. */
  failureReasons: string[]
  /** Set when this run was a try on one device, before the flow was switched on. */
  trial?: { device: string }
}

const counts = (part: Partial<RunCounts>): RunCounts => ({ succeeded: 0, failed: 0, offline: 0, running: 0, waiting: 0, ...part })

export const flowRuns: FlowRun[] = [
  // Clear Teams cache every Monday: a partly failed run, then two earlier ones.
  {
    id: 'RUN-88231',
    flowId: 'FLW-1042',
    started: 'Today, 07:00',
    duration: '6 min',
    startedBy: 'Schedule',
    status: 'partial',
    inScope: 412,
    counts: counts({ succeeded: 366, failed: 8, offline: 38 }),
    steps: [{ stepId: 's1', status: 'partial', note: 'Failed on 8 of 374 online devices' }],
    failureReasons: ['Access denied to %LOCALAPPDATA%\\Microsoft\\Teams', 'Teams was running and could not be closed', 'Timed out after 60 sec'],
  },
  {
    id: 'RUN-87990',
    flowId: 'FLW-1042',
    started: 'Mon, Dec 14 at 07:00',
    duration: '5 min',
    startedBy: 'Schedule',
    status: 'succeeded',
    inScope: 409,
    counts: counts({ succeeded: 398, offline: 11 }),
    steps: [{ stepId: 's1', status: 'succeeded', note: 'Succeeded on all 398 online devices' }],
    failureReasons: [],
  },
  {
    id: 'RUN-87702',
    flowId: 'FLW-1042',
    started: 'Mon, Dec 7 at 07:00',
    duration: '7 min',
    startedBy: 'Schedule',
    status: 'partial',
    inScope: 408,
    counts: counts({ succeeded: 398, failed: 2, offline: 8 }),
    steps: [{ stepId: 's1', status: 'partial', note: 'Failed on 2 of 400 online devices' }],
    failureReasons: ['Timed out after 60 sec'],
  },
  // Windows 11 readiness report: worked on every device it reached.
  {
    id: 'RUN-88204',
    flowId: 'FLW-1017',
    started: 'Today, 02:00',
    duration: '14 min',
    startedBy: 'Schedule',
    status: 'succeeded',
    inScope: 2860,
    counts: counts({ succeeded: 2646, offline: 214 }),
    steps: [{ stepId: 's1', status: 'succeeded', note: 'Succeeded on all 2,646 online devices' }],
    failureReasons: [],
  },
  // Map department drives: failed on every device it reached.
  {
    id: 'RUN-88219',
    flowId: 'FLW-1031',
    started: 'Today, 06:30',
    duration: '2 min',
    startedBy: 'Schedule',
    status: 'failed',
    inScope: 186,
    counts: counts({ failed: 165, offline: 21 }),
    steps: [{ stepId: 's1', status: 'failed', note: 'Failed on all 165 online devices' }],
    failureReasons: ['The mapping file was not found: \\\\corp\\maps\\sales.csv'],
  },
  // Rotate local admin passwords: stopped at the approval step.
  {
    id: 'RUN-88177',
    flowId: 'FLW-1009',
    started: 'Today, 03:00',
    duration: 'Waiting for 7 h',
    startedBy: 'Schedule',
    status: 'waiting',
    inScope: 186,
    counts: counts({ waiting: 186 }),
    steps: [
      { stepId: 's1', status: 'waiting', note: 'Waiting for Dana Levi since 03:00' },
      { stepId: 's2', status: 'not-reached', note: 'Runs after the approval' },
    ],
    failureReasons: [],
  },
  // Restart print spooler: started by hand.
  {
    id: 'RUN-88190',
    flowId: 'FLW-1063',
    started: 'Fri, Dec 18 at 16:12',
    duration: '1 min',
    startedBy: 'Joe Smith',
    status: 'succeeded',
    inScope: 14,
    counts: counts({ succeeded: 14 }),
    steps: [{ stepId: 's1', status: 'succeeded', note: 'Succeeded on all 14 devices' }],
    failureReasons: [],
  },
]

export const findFlowRun = (id: string | undefined) => flowRuns.find((run) => run.id === id) ?? null
export const runsOfFlow = (flowId: string) => flowRuns.filter((run) => run.flowId === flowId)

/** One row of a run's device table. */
export interface RunDevice {
  id: string
  name: string
  outcome: DeviceOutcome
  /** What happened, or what happens next. */
  detail: string
  /** How long the script took on this device. Empty when it never ran. */
  duration: string
}

const OUTCOME_ORDER: DeviceOutcome[] = ['failed', 'waiting', 'running', 'offline', 'succeeded']

/**
 * The devices of a run, one row each. The names and the spread are generated from the
 * run's counts, the same way every time, so a run always shows the same devices.
 */
export function runDevices(run: FlowRun, group: DeviceGroup | null, nextRun: string | null): RunDevice[] {
  const total = run.inScope
  const prefix = group?.prefix ?? 'DEV'
  // Walk the device numbers in a scattered but repeatable order, so failed and offline
  // devices are not all at the start of the list.
  const stride = [389, 211, 97, 53, 31, 17, 7, 3, 1].find((step) => step < total && gcd(step, total) === 1) ?? 1
  const rows: RunDevice[] = new Array<RunDevice>(total)
  let position = 0
  for (const outcome of OUTCOME_ORDER) {
    for (let done = 0; done < run.counts[outcome]; done += 1) {
      const index = (position * stride) % total
      position += 1
      const name = `${prefix}-${String(index + 1).padStart(4, '0')}`
      rows[index] = { id: name, name, outcome, ...describeDevice(run, outcome, done, nextRun) }
    }
  }
  return rows.filter(Boolean)
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

function describeDevice(run: FlowRun, outcome: DeviceOutcome, index: number, nextRun: string | null): { detail: string; duration: string } {
  switch (outcome) {
    case 'succeeded':
      return { detail: 'Ran every step', duration: `${8 + ((index * 7) % 34)} sec` }
    case 'failed':
      return { detail: run.failureReasons[index % Math.max(1, run.failureReasons.length)] ?? 'The script ended with an error', duration: `${12 + ((index * 11) % 49)} sec` }
    case 'offline':
      return { detail: nextRun ? `Not reached. The next run tries again: ${nextRun}` : 'Not reached. Run again when it is back online', duration: '' }
    case 'running':
      return { detail: 'Running now', duration: '' }
    case 'waiting':
      return { detail: 'Nothing ran yet. Waiting for the approval', duration: '' }
  }
}
