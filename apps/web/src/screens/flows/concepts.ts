// The three concepts for the Flows tab. Each is a page set of its own, at its own address.
import type { FlowsConcept } from '../../router'

/** What each concept is called. The names come from the design research. */
export const CONCEPT_NAME: Record<FlowsConcept, string> = {
  a: 'Always in view',
  b: 'Devices first',
  c: 'Prove it small',
}

/** Concepts that are built. The others show a note until they are. */
const BUILT: FlowsConcept[] = ['a', 'b', 'c']

export const isBuilt = (concept: FlowsConcept) => BUILT.includes(concept)
