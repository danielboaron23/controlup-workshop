// The product's screens, each in one of the states the design shows.
// A screen is the whole app opened at an address, so these stories set the address first.
import type { Meta, StoryObj } from '@storybook/react-vite'
import App from '../../App'

const at = (hash: string): StoryObj => ({
  loaders: [
    () => {
      window.location.hash = hash
    },
  ],
  render: () => (
    <div className="sb-screen">
      <App />
    </div>
  ),
})

const meta = {
  title: 'Product/Screens',
  parameters: { layout: 'fullscreen' },
} satisfies Meta
export default meta

/** Operations → Library → Scripts. Design status: ready for dev. */
export const Scripts: StoryObj = { ...at('#/library/scripts'), name: 'Library: scripts' }

/** A tenant with no scripts yet. Design status: ready for dev. */
export const Empty: StoryObj = { ...at('#/library/scripts?data=empty'), name: 'Library: no scripts yet' }

/** Row menu → Delete script. Design status: ready for dev. */
export const DeleteConfirmation: StoryObj = { ...at('#/library/scripts?delete=GSL-100231'), name: 'Library: delete confirmation' }

/** Add script → Import from ControlUp library. Design status: ready for dev. */
export const ImportFromLibrary: StoryObj = { ...at('#/library/scripts?import=1'), name: 'Library: import from library' }

/** Run on a row. Design status: not final. */
export const RunPanel: StoryObj = { ...at('#/library/scripts?run=GSL-100231'), name: 'Library: run panel' }

/** A user who may run every risk level: no Run button is disabled. */
export const HighRiskCeiling: StoryObj = { ...at('#/library/scripts?ceiling=5'), name: 'Library: user allowed up to L5' }

/** Add script → Create new script. Design status: not final. */
export const NewScript: StoryObj = { ...at('#/library/scripts/new'), name: 'New script' }

/** Any page that is not designed yet. */
export const Placeholder: StoryObj = { ...at('#/devices'), name: 'A page that is not designed yet' }

// --- Workflows → Flows, concept A · Always in view ---

/** The list of flows: state, risk, devices today, last run counted in devices. */
export const Flows: StoryObj = { ...at('#/workflows/flows/a'), name: 'Flows: list' }

/** A tenant with no flows yet. */
export const FlowsEmpty: StoryObj = { ...at('#/workflows/flows/a?data=empty'), name: 'Flows: no flows yet' }

/** While the list loads. */
export const FlowsLoading: StoryObj = { ...at('#/workflows/flows/a?data=loading'), name: 'Flows: loading' }

/** The list could not be loaded. */
export const FlowsError: StoryObj = { ...at('#/workflows/flows/a?data=error'), name: 'Flows: could not load' }

/** The builder: the summary is always in view, above the steps. */
export const FlowBuilder: StoryObj = { ...at('#/workflows/flows/a/FLW-1042'), name: 'Flows A: builder, flow that is on' }

/** A step's settings open beside the flow. */
export const FlowBuilderStep: StoryObj = { ...at('#/workflows/flows/a/FLW-1042?step=s1'), name: 'Flows A: builder, step settings' }

/** A step has no devices: the switch is disabled and the banner says why. */
export const FlowBuilderNotFinished: StoryObj = { ...at('#/workflows/flows/a/FLW-1080'), name: 'Flows A: builder, not finished' }

/** The flow runs a script above the user's risk level: they can ask someone to switch it on. */
export const FlowBuilderAboveLevel: StoryObj = { ...at('#/workflows/flows/a/FLW-1071'), name: 'Flows A: builder, above the user’s level' }

/** The dialog that asks someone allowed to switch the flow on. */
export const FlowBuilderAsk: StoryObj = { ...at('#/workflows/flows/a/FLW-1071?ask=1'), name: 'Flows A: builder, ask someone to switch it on' }

/** The same flow for a user who may run every level: one switch, no dialog. */
export const FlowBuilderAllowed: StoryObj = { ...at('#/workflows/flows/a/FLW-1071?ceiling=5'), name: 'Flows A: builder, user allowed up to L5' }

/** A flow that is on and above the user's level: read-only, and it can be switched off. */
export const FlowBuilderLocked: StoryObj = { ...at('#/workflows/flows/a/FLW-1009'), name: 'Flows A: builder, on and above the user’s level' }

/** A new flow, before anything is chosen. */
export const FlowBuilderNew: StoryObj = { ...at('#/workflows/flows/a/new'), name: 'Flows A: builder, new flow' }

/** The runs of one flow. */
export const FlowRunHistory: StoryObj = { ...at('#/workflows/flows/a/FLW-1042?view=history'), name: 'Flows A: run history' }

/** A run that worked on most devices and failed on some, with offline devices apart. */
export const FlowRunPartial: StoryObj = { ...at('#/workflows/flows/a/FLW-1042/runs/RUN-88231'), name: 'Flow run: failed on some devices' }

/** A run that succeeded on every device it reached. */
export const FlowRunSucceeded: StoryObj = { ...at('#/workflows/flows/a/FLW-1017/runs/RUN-88204'), name: 'Flow run: succeeded' }

/** A run that failed on every device it reached. */
export const FlowRunFailed: StoryObj = { ...at('#/workflows/flows/a/FLW-1031/runs/RUN-88219'), name: 'Flow run: failed' }

/** A run that is waiting for a person to approve. Nothing has run yet. */
export const FlowRunWaiting: StoryObj = { ...at('#/workflows/flows/a/FLW-1009/runs/RUN-88177'), name: 'Flow run: waiting for approval' }

/** A run that was just started with Run now, with a way to stop it. */
export const FlowRunRunning: StoryObj = { ...at('#/workflows/flows/a/FLW-1063/runs/now'), name: 'Flow run: running' }

// --- Workflows → Flows, concept B · Devices first ---

/** A new flow starts with the question that decides how far a mistake reaches. */
export const FlowsBDevices: StoryObj = { ...at('#/workflows/flows/b/new'), name: 'Flows B: 1 devices, new flow' }

/** The devices of a flow that has them. The steps of the builder carry what was chosen. */
export const FlowsBDevicesChosen: StoryObj = { ...at('#/workflows/flows/b/FLW-1055?step=devices'), name: 'Flows B: 1 devices, chosen' }

/** A flow built in another builder, where a step has no devices yet. */
export const FlowsBDevicesUneven: StoryObj = { ...at('#/workflows/flows/b/FLW-1080'), name: 'Flows B: 1 devices, a step without devices' }

/** What runs on the devices. A step has no devices of its own here. */
export const FlowsBWhatRuns: StoryObj = { ...at('#/workflows/flows/b/FLW-1055?step=steps'), name: 'Flows B: 2 what runs' }

/** By hand, or on a schedule. */
export const FlowsBStart: StoryObj = { ...at('#/workflows/flows/b/FLW-1077?step=start'), name: 'Flows B: 3 start' }

/** The review: the only place a flow is switched on. The button says what it does. */
export const FlowsBReview: StoryObj = { ...at('#/workflows/flows/b/FLW-1077?step=review'), name: 'Flows B: 4 review' }

/** More at stake, more asked: at L3 or above, or 1,000 devices or more, the number is typed. */
export const FlowsBReviewType: StoryObj = { ...at('#/workflows/flows/b/FLW-1071?step=review&ceiling=5'), name: 'Flows B: 4 review, type the number' }

/** A flow above the user's level: the review's button asks someone who is allowed. */
export const FlowsBReviewAboveLevel: StoryObj = { ...at('#/workflows/flows/b/FLW-1071?step=review'), name: 'Flows B: 4 review, above the user’s level' }

/** The request to someone who is allowed. */
export const FlowsBReviewAsk: StoryObj = { ...at('#/workflows/flows/b/FLW-1071?step=review&ask=1'), name: 'Flows B: 4 review, ask someone' }

/** A flow that is on opens at its review. A change goes through the review again. */
export const FlowsBOn: StoryObj = { ...at('#/workflows/flows/b/FLW-1042'), name: 'Flows B: flow that is on' }

/** On, and above the user's level: read-only, with a way to switch it off. */
export const FlowsBLocked: StoryObj = { ...at('#/workflows/flows/b/FLW-1009'), name: 'Flows B: on and above the user’s level' }

// --- Workflows → Flows, concept C · Prove it small ---

/** A finished flow that was never tried: the switch is off until it ran on one device. */
export const FlowsCNotTried: StoryObj = { ...at('#/workflows/flows/c/FLW-1071?ceiling=5'), name: 'Flows C: builder, not tried yet' }

/** Choosing the one device. An approval step is skipped in a try, and the dialog says so. */
export const FlowsCTry: StoryObj = { ...at('#/workflows/flows/c/FLW-1071?try=1&ceiling=5'), name: 'Flows C: try on one device' }

/** The try worked: the flow can be switched on for the rest. */
export const FlowsCWorked: StoryObj = { ...at('#/workflows/flows/c/FLW-1055'), name: 'Flows C: builder, the try worked' }

/** The try failed: the flow stays off. */
export const FlowsCFailed: StoryObj = { ...at('#/workflows/flows/c/FLW-1077'), name: 'Flows C: builder, the try failed' }

/** Not finished yet: there is nothing to try. */
export const FlowsCNotFinished: StoryObj = { ...at('#/workflows/flows/c/FLW-1080'), name: 'Flows C: builder, not finished' }

/** Above the user's level: they can't try it, and ask someone who is allowed. */
export const FlowsCAboveLevel: StoryObj = { ...at('#/workflows/flows/c/FLW-1071'), name: 'Flows C: builder, above the user’s level' }

/** A flow that is on. Changing its steps means trying them again. */
export const FlowsCOn: StoryObj = { ...at('#/workflows/flows/c/FLW-1042'), name: 'Flows C: builder, flow that is on' }

/** A new flow. */
export const FlowsCNew: StoryObj = { ...at('#/workflows/flows/c/new'), name: 'Flows C: builder, new flow' }

/** The result of a try that worked, with the way to switch on for the rest. */
export const FlowTryWorked: StoryObj = { ...at('#/workflows/flows/c/FLW-1055/runs/try'), name: 'Flow try: worked on one device' }

/** The result of a try that failed. */
export const FlowTryFailed: StoryObj = { ...at('#/workflows/flows/c/FLW-1077/runs/try'), name: 'Flow try: failed on one device' }
