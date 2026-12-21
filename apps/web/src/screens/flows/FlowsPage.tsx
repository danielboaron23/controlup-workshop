// Workflows → Flows. The address says which concept, and which of its three screens: the
// list, the builder of one flow, or the result of one run (see src/router.ts).
//
// The list and the run result are shared by the concepts. Each concept has its own builder.
import type { FlowsRoute } from '../../router'
import { CONCEPT_NAME, isBuilt } from './concepts'
import { BuilderA } from './concept-a/BuilderA'
import { BuilderB } from './concept-b/BuilderB'
import { BuilderC } from './concept-c/BuilderC'
import { FlowsList } from './FlowsList'
import { RunResult } from './RunResult'
import './flows.css'

/** The list, inside the page's header and tabs. */
export function FlowsTab({ flowsRoute, ceiling }: { flowsRoute: FlowsRoute; ceiling: number }) {
  if (!isBuilt(flowsRoute.concept)) {
    return (
      <div className="flw-notbuilt">
        <strong>
          Concept {flowsRoute.concept.toUpperCase()} · {CONCEPT_NAME[flowsRoute.concept]}
        </strong>
        <span>This concept is not built yet.</span>
      </div>
    )
  }
  return <FlowsList flowsRoute={flowsRoute} ceiling={ceiling} />
}

/** The builder of one flow, or the result of one run: a full page, without the tabs. */
export function FlowsFullPage({ flowsRoute, ceiling }: { flowsRoute: FlowsRoute; ceiling: number }) {
  if (!isBuilt(flowsRoute.concept)) {
    return (
      <main className="content">
        <FlowsTab ceiling={ceiling} flowsRoute={flowsRoute} />
      </main>
    )
  }
  // A different run starts a page of its own, so its filter and search start over.
  if (flowsRoute.screen === 'run') return <RunResult ceiling={ceiling} flowsRoute={flowsRoute} key={`${flowsRoute.flowId}/${flowsRoute.runId}`} />
  if (flowsRoute.concept === 'b') return <BuilderB ceiling={ceiling} flowsRoute={flowsRoute} />
  if (flowsRoute.concept === 'c') return <BuilderC ceiling={ceiling} flowsRoute={flowsRoute} />
  return <BuilderA ceiling={ceiling} flowsRoute={flowsRoute} />
}
