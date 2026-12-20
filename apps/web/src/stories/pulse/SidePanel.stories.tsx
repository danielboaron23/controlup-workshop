import type { Meta, StoryObj } from '@storybook/react-vite'
import { SidePanels } from './overlay-examples'

const meta = { title: 'Pulse components/Side panel' } satisfies Meta
export default meta

export const All: StoryObj = { render: () => <SidePanels /> }
