import { Icons, PulseButton, PulseIconButton, TextButton } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Example, Page, Row, Section } from '../story-ui'

const BUTTON_VARIANTS = [
  'standard-primary',
  'standard-secondary',
  'standard-ghost',
  'destructive-primary',
  'destructive-secondary',
  'destructive-ghost',
  'transparent-primary',
  'transparent-secondary',
  'transparent-ghost',
  'ai-primary',
  'ai-secondary',
]
const BUTTON_SIZES = ['tiny', 'small', 'medium', 'large']

const meta = {
  title: 'Pulse components/Buttons',
  component: PulseButton,
  args: { children: 'Add script', variant: 'standard-primary', size: 'medium', disabled: false },
  argTypes: {
    variant: { control: 'select', options: [...BUTTON_VARIANTS, 'inverse-primary', 'inverse-secondary'] },
    size: { control: 'inline-radio', options: BUTTON_SIZES },
    disabled: { control: 'boolean' },
    children: { control: 'text' },
  },
} satisfies Meta<typeof PulseButton>
export default meta

type Story = StoryObj<typeof meta>

/** Change the props in the Controls panel below. */
export const Playground: Story = {}

export const Button: Story = {
  name: 'PulseButton',
  render: () => (
    <Page
      title="PulseButton"
      lead="A button with a label. One primary button per view; secondary for the alternative; ghost for low-emphasis actions such as the top bar. Destructive is for actions that delete."
    >
      <Section title="Variants" note="variant is a color family plus an emphasis.">
        <Row>
          {BUTTON_VARIANTS.map((variant) => (
            <Example key={variant} label={variant}>
              <PulseButton variant={variant}>Run script</PulseButton>
            </Example>
          ))}
        </Row>
      </Section>
      <Section title="Sizes" note="medium is the default. The top bar uses large.">
        <Row>
          {BUTTON_SIZES.map((size) => (
            <Example key={size} label={size}>
              <PulseButton size={size} variant="standard-secondary">
                Export
              </PulseButton>
            </Example>
          ))}
        </Row>
      </Section>
      <Section title="With icons, and disabled" note="Pass the icon itself: leftIcon={Icons.Plus}.">
        <Row>
          <PulseButton leftIcon={Icons.Plus}>Add script</PulseButton>
          <PulseButton leftIcon={Icons.Download} variant="standard-secondary">
            Export
          </PulseButton>
          <PulseButton rightIcon={Icons.ChevronDown} variant="standard-secondary">
            More
          </PulseButton>
          <PulseButton disabled>Run</PulseButton>
          <PulseButton disabled variant="standard-secondary">
            Cancel
          </PulseButton>
        </Row>
      </Section>
    </Page>
  ),
}

export const IconButton: Story = {
  name: 'PulseIconButton',
  render: () => (
    <Page title="PulseIconButton" lead="A button that is only an icon. It always needs an aria-label, because there is no text to read.">
      <Section title="Variants">
        <Row>
          {['standard-primary', 'standard-secondary', 'standard-ghost', 'destructive-ghost', 'transparent-ghost'].map((variant) => (
            <Example key={variant} label={variant}>
              <PulseIconButton aria-label="Delete" icon={Icons.Trash2} variant={variant} />
            </Example>
          ))}
        </Row>
      </Section>
      <Section title="Sizes">
        <Row>
          {['xtiny', 'tiny', 'small', 'medium', 'large'].map((size) => (
            <Example key={size} label={size}>
              <PulseIconButton aria-label="More actions" icon={Icons.Ellipsis} size={size} variant="standard-ghost" />
            </Example>
          ))}
        </Row>
      </Section>
    </Page>
  ),
}

export const Text: Story = {
  name: 'TextButton',
  render: () => (
    <Page title="TextButton" lead="A button that looks like text or a link. Used for the Run action in a table row, for links inside cells, and for small actions above a list.">
      <Section title="Variants">
        <Row>
          {['standard', 'neutral', 'destructive'].map((variant) => (
            <Example key={variant} label={variant}>
              <TextButton variant={variant}>9 succeeded</TextButton>
            </Example>
          ))}
        </Row>
      </Section>
      <Section title="Weight, underline, icons" note="underline={false} removes the line; weight is normal or bold.">
        <Row>
          <TextButton underline variant="neutral" weight="normal">
            Clear Teams cache
          </TextButton>
          <TextButton leftIcon={Icons.PlayLucide} underline={false} variant="standard" weight="bold">
            Run
          </TextButton>
          <TextButton leftIcon={Icons.Plus} underline={false} variant="standard" weight="bold">
            Add parameter
          </TextButton>
          <TextButton rightIcon={Icons.ChevronDown} underline={false} variant="neutral" weight="bold">
            Ralph Lauren
          </TextButton>
          <TextButton disabled leftIcon={Icons.PlayLucide} underline={false} variant="standard" weight="bold">
            Run
          </TextButton>
        </Row>
      </Section>
      <Section title="Sizes">
        <Row>
          {['small', 'medium', 'large'].map((size) => (
            <Example key={size} label={size}>
              <TextButton size={size}>Open events</TextButton>
            </Example>
          ))}
        </Row>
      </Section>
    </Page>
  ),
}
