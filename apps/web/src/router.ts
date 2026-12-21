// A tiny hash router: enough for a demo app, no dependency.
//
//   #/library/scripts                    a page and one of its tabs
//   #/library/scripts/new                the New script form
//   #/library/scripts?run=GSL-100231     …with the Run panel open for a script
//   #/library/scripts?delete=GSL-100231  …with the delete confirmation open
//   #/library/scripts?import=1           …with the Import from ControlUp library dialog open
//   #/library/scripts?data=empty         …as a tenant that has no scripts yet
//   #/library/scripts?ceiling=5          …as a user allowed to run up to risk level 5
//   #/workflows/flows/a                  Workflows → Flows, concept A: the list of flows
//   #/workflows/flows/a/FLW-1042         …one flow, in the builder ("new" for a new flow)
//   #/workflows/flows/a/FLW-1042/runs/RUN-88231   …the result of one run
import { dataState, defaultPageId, defaultTabByPage, findPage, runCeiling } from '@controlup/data'
import { useSyncExternalStore } from 'react'

/** The three concepts of Workflows → Flows. Each is a set of pages of its own. */
export type FlowsConcept = 'a' | 'b' | 'c'
const FLOWS_CONCEPTS: FlowsConcept[] = ['a', 'b', 'c']
/** Concept 1, which the Flows tab opens. */
export const DEFAULT_FLOWS_CONCEPT: FlowsConcept = 'a'

/** Where in Workflows → Flows the address points. */
export interface FlowsRoute {
  concept: FlowsConcept
  /** The list of flows, the builder of one flow, or the result of one run. */
  screen: 'list' | 'builder' | 'run'
  /** The flow in the builder or behind the run. 'new' is a flow that is not saved yet. */
  flowId?: string
  runId?: string
  /** Builder: the Run history view is open instead of the workflow. */
  history: boolean
  /** Builder: the step whose settings are open. 'start' is the Start step. */
  step?: string
  /** Builder: the "Ask someone to switch it on" dialog is open. */
  ask: boolean
  /** Builder, concept C: the "Try on one device" dialog is open. */
  tryOpen: boolean
  /** Run result: the outcome the device table is filtered by. */
  outcome?: string
  /** List, for checking: no flows yet, still loading, or failed to load. */
  data: 'flows' | 'empty' | 'loading' | 'error'
}

export interface Route {
  /** The page selected in the side menu (see packages/data/src/nav.ts). */
  pageId: string
  /** The selected tab's label. Empty when the page has no tabs. */
  tab: string
  /** 'new-script' is the New script form, which sits under Library → Scripts. */
  view: 'page' | 'new-script'
  /** The id of the script whose Run panel is open. */
  run?: string
  /** The id of the script waiting for a delete confirmation. */
  deleteId?: string
  importOpen: boolean
  dataState: 'scripts' | 'empty'
  runCeiling: number
  /** Set on Workflows → Flows only. */
  flows?: FlowsRoute
}

export const slug = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

export function parseRoute(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?')
  const [, pageSegment, tabSegment, viewSegment] = path.split('/')
  const params = new URLSearchParams(query)

  const page = findPage(pageSegment ?? '') ?? findPage(defaultPageId)!
  const wantedTab = tabSegment ?? slug(defaultTabByPage[page.id] ?? '')
  const tab = page.tabs.find((label) => slug(label) === wantedTab) ?? page.tabs[0] ?? ''

  const ceiling = Number(params.get('ceiling'))
  const [, , , conceptSegment, flowSegment, runsSegment, runSegment] = path.split('/')
  const data = params.get('data')
  const flows: FlowsRoute | undefined =
    page.id === 'workflows' && tab === 'Flows'
      ? {
          concept: FLOWS_CONCEPTS.includes(conceptSegment as FlowsConcept) ? (conceptSegment as FlowsConcept) : DEFAULT_FLOWS_CONCEPT,
          screen: flowSegment && runsSegment === 'runs' && runSegment ? 'run' : flowSegment ? 'builder' : 'list',
          flowId: flowSegment || undefined,
          runId: runsSegment === 'runs' ? runSegment || undefined : undefined,
          history: params.get('view') === 'history',
          step: params.get('step') ?? undefined,
          ask: params.has('ask'),
          tryOpen: params.has('try'),
          outcome: params.get('outcome') ?? undefined,
          data: data === 'empty' || data === 'loading' || data === 'error' ? data : 'flows',
        }
      : undefined
  return {
    pageId: page.id,
    tab,
    view: page.id === 'library' && tab === 'Scripts' && viewSegment === 'new' ? 'new-script' : 'page',
    run: params.get('run') ?? undefined,
    deleteId: params.get('delete') ?? undefined,
    importOpen: params.has('import'),
    dataState: params.get('data') === 'empty' ? 'empty' : params.get('data') === 'scripts' ? 'scripts' : dataState,
    runCeiling: params.has('ceiling') && ceiling >= 0 && ceiling <= 5 ? ceiling : runCeiling,
    flows,
  }
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return parseRoute(hash)
}

type Overlay = { run?: string; deleteId?: string; importOpen?: boolean }

export const href = {
  page: (pageId: string, tab?: string) => `#/${pageId}${tab ? `/${slug(tab)}` : ''}`,
  /** Library → Scripts. Keeps the workshop's ?data= and ?ceiling= overrides when they are set. */
  scripts: (overlay: Overlay = {}) => {
    const params = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
    for (const name of ['run', 'delete', 'import']) params.delete(name)
    if (overlay.run) params.set('run', overlay.run)
    if (overlay.deleteId) params.set('delete', overlay.deleteId)
    if (overlay.importOpen) params.set('import', '1')
    const query = params.toString()
    return `#/library/scripts${query ? `?${query}` : ''}`
  },
  newScript: () => '#/library/scripts/new',
  /**
   * Workflows → Flows. With no flow it is the list; with a flow, the builder; with a run,
   * that run's result. Keeps the workshop's ?ceiling= override when it is set.
   */
  flows: (concept: FlowsConcept, target: { flowId?: string; runId?: string; history?: boolean; step?: string; ask?: boolean; outcome?: string } = {}) => {
    const current = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
    const params = new URLSearchParams()
    if (current.has('ceiling')) params.set('ceiling', current.get('ceiling')!)
    if (target.history) params.set('view', 'history')
    if (target.step) params.set('step', target.step)
    if (target.ask) params.set('ask', '1')
    if (target.outcome) params.set('outcome', target.outcome)
    const path = ['#/workflows/flows', concept, target.flowId, target.runId && 'runs', target.runId].filter(Boolean).join('/')
    const query = params.toString()
    return `${path}${query ? `?${query}` : ''}`
  },
}

// A page with unsaved changes can ask to be warned before the user leaves it.
type LeaveGuard = (to: string) => boolean
let leaveGuard: LeaveGuard | null = null

/** While a guard is set, navigate() asks it first. Return false from it to stay. */
export function setLeaveGuard(guard: LeaveGuard | null) {
  leaveGuard = guard
}

export function navigate(to: string, options: { force?: boolean } = {}) {
  if (!options.force && leaveGuard && !leaveGuard(to)) return
  window.location.hash = to
}
