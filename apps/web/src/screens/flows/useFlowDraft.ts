// The flow that is open in a builder: the copy being edited, what it adds up to, and the
// changes a builder can make to it. Every concept's builder starts from this, so the three
// differ only in what they show and in what they ask for before a flow is switched on.
import { type Flow, type FlowStep, type FlowStepKind, newFlowDefaults } from '@controlup/data'
import { useEffect, useState } from 'react'
import { type FlowsRoute, href, navigate, setLeaveGuard } from '../../router'
import { flowState, lastRunOf, summarize } from './flow-model'
import { nextFlowId, saveFlow, useFlows } from './flows-store'

/** The flow id in the address of a flow that is not saved yet. */
export const NEW = 'new'

/** The saved flow the address points at. Null for a new flow, and for one that is gone. */
export function useSavedFlow(flowsRoute: FlowsRoute): { saved: Flow | null; missing: boolean } {
  const flows = useFlows()
  const isNew = flowsRoute.flowId === NEW
  const saved = isNew ? null : (flows.find((flow) => flow.id === flowsRoute.flowId) ?? null)
  return { saved, missing: !isNew && !saved }
}

export function useFlowDraft(flowsRoute: FlowsRoute, saved: Flow | null, ceiling: number) {
  const { concept } = flowsRoute
  const [draft, setDraft] = useState<Flow>(() => saved ?? { ...newFlowDefaults, id: NEW })
  const [leavingTo, setLeavingTo] = useState<string | null>(null)

  const summary = summarize(draft, ceiling)
  const lastRun = lastRunOf(draft)
  const state = flowState(draft, summary, lastRun)
  /** What stands in the way of switching it on, most urgent first. */
  const problem = summary.problems[0] ?? null
  const dirty = !saved || JSON.stringify(saved) !== JSON.stringify(draft)

  // A flow that is on can only be changed by someone who could switch it on: for anyone
  // else it is read-only, and the one thing they can do is switch it off.
  const locked = !!saved?.active && summarize(saved, ceiling).aboveCeiling

  // Warn before leaving with changes that are not saved.
  useEffect(() => {
    setLeaveGuard((to) => {
      if (!dirty) return true
      setLeavingTo(to)
      return false
    })
    return () => setLeaveGuard(null)
  }, [dirty])

  const update = (patch: Partial<Flow>) => setDraft((current) => ({ ...current, ...patch }))

  /** Saves the flow as it is drawn. A new flow gets its id here and opens at its own address. */
  const save = (patch: Partial<Flow> = {}, open: Parameters<typeof href.flows>[1] = {}) => {
    const flow = { ...draft, ...patch, updated: 'Joe Smith · Today', id: draft.id === NEW ? nextFlowId() : draft.id }
    saveFlow(flow)
    setDraft(flow)
    if (draft.id === NEW) navigate(href.flows(concept, { ...open, flowId: flow.id }), { force: true })
    return flow
  }

  /** Adds a step at a position and returns its id. `groupId` sets the devices of a script step. */
  const addStep = (kind: FlowStepKind, at: number, groupId?: string) => {
    const id = `s${Date.now().toString(36)}`
    const step: FlowStep = kind === 'script' ? { id, kind, groupId } : kind === 'condition' ? { id, kind, when: 'succeeded' } : { id, kind }
    update({ steps: [...draft.steps.slice(0, at), step, ...draft.steps.slice(at)] })
    return id
  }
  const changeStep = (step: FlowStep) => update({ steps: draft.steps.map((item) => (item.id === step.id ? step : item)) })
  const removeStep = (step: FlowStep) => update({ steps: draft.steps.filter((item) => item.id !== step.id) })
  const moveStep = (step: FlowStep, by: -1 | 1) => {
    const from = draft.steps.indexOf(step)
    const steps = [...draft.steps]
    steps.splice(from, 1)
    steps.splice(from + by, 0, step)
    update({ steps })
  }

  return { concept, ceiling, saved, draft, summary, lastRun, state, problem, dirty, locked, update, save, addStep, changeStep, removeStep, moveStep, leavingTo, setLeavingTo }
}

export type FlowDraft = ReturnType<typeof useFlowDraft>
