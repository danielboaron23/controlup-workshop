// The flows the Flows tab shows, for this visit. Saving, switching on or off, and deleting
// change them here, so the list and the builder agree while you move around the app. A
// reload brings the made-up starting data back.
import { type Flow, type FlowTrial, flows as seedFlows, flowTrials as seedTrials } from '@controlup/data'
import { useSyncExternalStore } from 'react'

interface State {
  flows: Flow[]
  /** Flow id → the person who was asked to switch it on. */
  requests: Record<string, string>
  /** Flow id → its newest try on one device. */
  trials: Record<string, FlowTrial>
}

let state: State = { flows: seedFlows, requests: {}, trials: Object.fromEntries(seedTrials.map((trial) => [trial.flowId, trial])) }
const listeners = new Set<() => void>()

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

function set(next: State) {
  state = next
  listeners.forEach((notify) => notify())
}

/** Saves a flow. A flow whose id is not in the list yet is added at the top. */
export function saveFlow(flow: Flow) {
  const exists = state.flows.some((item) => item.id === flow.id)
  set({ ...state, flows: exists ? state.flows.map((item) => (item.id === flow.id ? flow : item)) : [flow, ...state.flows] })
}

export function setFlowActive(id: string, active: boolean) {
  set({ ...state, flows: state.flows.map((flow) => (flow.id === id ? { ...flow, active } : flow)) })
}

export function deleteFlow(id: string) {
  set({ ...state, flows: state.flows.filter((flow) => flow.id !== id) })
}

/** Records that someone was asked to switch a flow on. Pass null to take the request back. */
export function askToSwitchOn(flowId: string, approverId: string | null) {
  const requests = { ...state.requests }
  if (approverId) requests[flowId] = approverId
  else delete requests[flowId]
  set({ ...state, requests })
}

/** Records a try of a flow on one device. It takes the place of the flow's earlier try. */
export function recordTrial(trial: FlowTrial) {
  set({ ...state, trials: { ...state.trials, [trial.flowId]: trial } })
}

/** The id a new flow gets when it is saved for the first time. */
export const nextFlowId = () => `FLW-${1081 + state.flows.filter((flow) => !seedFlows.includes(flow) && !seedFlows.some((seed) => seed.id === flow.id)).length}`

export const useFlows = (): Flow[] => useSyncExternalStore(subscribe, () => state.flows)
export const useSwitchOnRequests = (): Record<string, string> => useSyncExternalStore(subscribe, () => state.requests)
export const useTrials = (): Record<string, FlowTrial> => useSyncExternalStore(subscribe, () => state.trials)
