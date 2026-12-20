import type { Decorator, Preview } from '@storybook/react-vite'
// The same three stylesheets, in the same order, as the app (see src/main.tsx).
import '@cu/ui-kit/styles.css'
import '@cu/ui-kit/tokens.css'
import '../src/index.css'
import '../src/stories/stories.css'
import type { Theme } from '../src/shell/theme'
import { ThemeFrame } from '../src/stories/ThemeFrame'

const withTheme: Decorator = (Story, context) => (
  <ThemeFrame theme={context.globals.theme as Theme}>
    <Story />
  </ThemeFrame>
)

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: 'Pulse theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'Light' },
          { value: 'pulse-light', title: 'Light, Pulse colors' },
          { value: 'dark', title: 'Dark' },
          { value: 'pulse-dark', title: 'Dark, Pulse colors' },
        ],
      },
    },
  },
  initialGlobals: { theme: 'light' },
  parameters: {
    layout: 'padded',
    options: {
      storySort: {
        order: [
          'Introduction',
          'How to work with the system',
          'Foundations',
          ['Colors', 'Typography', 'Spacing', 'Radius and borders', 'Shadows', 'Icons'],
          'Pulse components',
          ['Overview', 'Buttons', 'Badge and avatar', 'Text fields', 'Checkbox, radio, switch', 'Selects', 'Tabs and breadcrumbs', 'Menu', 'Tooltip and popover', 'Modal', 'Side panel', 'Table', 'Date picker', 'Side navigation'],
          'Product',
          ['Components', 'Screens'],
        ],
      },
    },
    controls: { expanded: true },
  },
}

export default preview
