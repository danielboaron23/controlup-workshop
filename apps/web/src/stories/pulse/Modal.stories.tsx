import type { Meta, StoryObj } from '@storybook/react-vite'
import { Modals } from './overlay-examples'

const meta = { title: 'Pulse components/Modal' } satisfies Meta
export default meta

export const All: StoryObj = { render: () => <Modals /> }
