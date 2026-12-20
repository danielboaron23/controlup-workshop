import type { Meta, StoryObj } from '@storybook/react-vite'
import { TooltipAndPopover } from './overlay-examples'

const meta = { title: 'Pulse components/Tooltip and popover' } satisfies Meta
export default meta

export const All: StoryObj = { render: () => <TooltipAndPopover /> }
