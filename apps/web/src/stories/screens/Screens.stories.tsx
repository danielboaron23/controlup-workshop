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
