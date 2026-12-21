// Concept A · "Always in view": the builder of one flow.
//
// It is the open builder with nothing added: the flow's summary is always on the page, so
// nothing is asked before switching on. One switch, no dialog. When something is wrong the
// switch is off, a banner under the summary says why, and its button leads to the step to fix.
import type { FlowsRoute } from '../../../router'
import { OpenBuilder } from '../OpenBuilder'

export function BuilderA({ flowsRoute, ceiling }: { flowsRoute: FlowsRoute; ceiling: number }) {
  return <OpenBuilder ceiling={ceiling} flowsRoute={flowsRoute} />
}
