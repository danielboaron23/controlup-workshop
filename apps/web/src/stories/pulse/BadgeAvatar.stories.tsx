import { Icons, PulseAvatar, PulseBadge } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Example, Page, Row, Section } from '../story-ui'

const FAMILIES = ['standard', 'neutral', 'success', 'warning', 'urgent', 'destructive']
const EMPHASES = ['primary', 'secondary', 'outline', 'ghost']

const meta = {
  title: 'Pulse components/Badge and avatar',
  component: PulseBadge,
  args: { children: 'L2', variant: 'warning-secondary', size: 'medium', rounded: false },
  argTypes: {
    variant: { control: 'select', options: FAMILIES.flatMap((family) => EMPHASES.map((emphasis) => `${family}-${emphasis}`)) },
    size: { control: 'inline-radio', options: ['tiny', 'small', 'medium'] },
    rounded: { control: 'boolean' },
    children: { control: 'text' },
  },
} satisfies Meta<typeof PulseBadge>
export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Badge: Story = {
  name: 'PulseBadge',
  render: () => (
    <Page
      title="PulseBadge"
      lead="A small label: a tag, a status, a count, a risk level. The color family carries the meaning, the emphasis says how loud it is. Tags in tables use neutral-secondary, small."
    >
      <Section title="Variants" note="Six color families, four emphases each.">
        <div className="sb-matrix" style={{ gridTemplateColumns: `repeat(${EMPHASES.length + 1}, max-content)` }}>
          <span />
          {EMPHASES.map((emphasis) => (
            <span className="sb-label" key={emphasis}>
              {emphasis}
            </span>
          ))}
          {FAMILIES.map((family) => [
            <span className="sb-label" key={family}>
              {family}
            </span>,
            ...EMPHASES.map((emphasis) => (
              <PulseBadge key={`${family}-${emphasis}`} variant={`${family}-${emphasis}`}>
                {family}-{emphasis}
              </PulseBadge>
            )),
          ])}
        </div>
      </Section>
      <Section title="Sizes, rounded, icons, clickable" note="Give a badge an onClick and it becomes a button, as in the “+2” tag overflow.">
        <Row>
          {['tiny', 'small', 'medium'].map((size) => (
            <Example key={size} label={size}>
              <PulseBadge size={size} variant="neutral-secondary">
                Compliance
              </PulseBadge>
            </Example>
          ))}
          <Example label="rounded">
            <PulseBadge rounded variant="standard-secondary">
              12
            </PulseBadge>
          </Example>
          <Example label="prefixIcon">
            <PulseBadge prefixIcon={Icons.Check} variant="success-secondary">
              Succeeded
            </PulseBadge>
          </Example>
          <Example label="suffixIcon + onClick">
            <PulseBadge onClick={() => {}} size="small" suffixIcon={Icons.ChevronDown} variant="neutral-secondary">
              +2
            </PulseBadge>
          </Example>
        </Row>
      </Section>
    </Page>
  ),
}

export const Avatar: Story = {
  name: 'PulseAvatar',
  render: () => (
    <Page title="PulseAvatar" lead="A person or an organization, shown as initials.">
      <Section title="Sizes">
        <Row>
          {['tiny', 'small', 'medium', 'large', 'xLarge'].map((size) => (
            <Example key={size} label={size}>
              <PulseAvatar initials="JS" size={size} />
            </Example>
          ))}
        </Row>
      </Section>
    </Page>
  ),
}
