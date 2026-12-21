// Pulse parts that were tried for the Flows tab: card, banner, alert, segmented bar,
// skeleton, spinner, stepper. What worked here is written down in
// packages/ui-kit/COMPONENTS.md.
import { Alert, Banner, BaseCard, Card, Icons, PulseBadge, PulseButton, PulseSegmentedBar, PulseSkeleton, Spinner, Stepper } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Example, Page, Row, Section, Stack } from '../story-ui'

const meta = { title: 'Pulse components/Parts tried for Flows' } satisfies Meta
export default meta

const SEGMENTS = [
  { label: 'Succeeded', value: 366, count: 366, color: '--color-fill-success-primary' },
  { label: 'Failed', value: 8, count: 8, color: '--color-fill-destructive-primary' },
  { label: 'Offline', value: 38, count: 38, color: '--color-fill-neutral-primary' },
]

const BANNER_VARIANTS = ['informal', 'success', 'warning', 'partial', 'notification', 'interactive']
const ALERT_VARIANTS = ['informal', 'success', 'warning', 'partial', 'investigation', 'notification', 'interactive']

function StepperExample() {
  const [current, setCurrent] = useState(1)
  return (
    <Stepper.Wrapper current={current} onChange={setCurrent}>
      <Stepper.BaseStep index={0} label="Devices" />
      <Stepper.BaseStep index={1} label="Scripts" />
      <Stepper.BaseStep index={2} label="When" />
      <Stepper.BaseStep index={3} label="Review" />
    </Stepper.Wrapper>
  )
}

export const All: StoryObj = {
  render: () => (
    <Page title="Parts tried for Flows" lead="Pulse components that were not in COMPONENTS.md, tried with the props read from the compiled kit.">
      <Section title="BaseCard" note="An empty card frame: Root, Header, Body, Footer. Root takes onClick and tabIndex.">
        <Row>
          <Example label="BaseCard.Root + Header + Body + Footer">
            <BaseCard.Root onClick={() => {}} tabIndex={0}>
              <BaseCard.Header>Header</BaseCard.Header>
              <BaseCard.Body>Body</BaseCard.Body>
              <BaseCard.Footer>Footer</BaseCard.Footer>
            </BaseCard.Root>
          </Example>
          <Example label="BaseCard.Root with plain children">
            <BaseCard.Root>Plain children</BaseCard.Root>
          </Example>
        </Row>
      </Section>

      <Section title="Card" note="A card with a title row: titleText, subtitleText, prefixIcon, titleSuffix, suffixContent, footerContent.">
        <Row>
          <Example label="Card titleText subtitleText prefixIcon titleSuffix suffixContent footerContent">
            <Card
              titleText="Clear Teams cache"
              subtitleText="Finance laptops · 412 devices today"
              prefixIcon={Icons.SquareTerminal}
              titleSuffix={<PulseBadge variant="neutral-secondary">L1</PulseBadge>}
              suffixContent={<PulseButton variant="standard-ghost">Edit</PulseButton>}
              footerContent={<span>Footer content</span>}
            >
              Card children
            </Card>
          </Example>
          <Example label="Card loading">
            <Card titleText="Loading" loading>
              Card children
            </Card>
          </Example>
        </Row>
      </Section>

      <Section title="Banner" note="A message across the top of a page: Banner.Title, Banner.SubTitle, Banner.Button, Banner.Link.">
        <Stack>
          {BANNER_VARIANTS.map((variant) => (
            <Example key={variant} label={`Banner variant="${variant}"`} wide>
              <Banner variant={variant}>
                <Banner.Title>This flow can’t be switched on yet</Banner.Title>
                <Banner.SubTitle>Step 2 has no devices.</Banner.SubTitle>
                <Banner.Button onClick={() => {}}>Go to step 2</Banner.Button>
              </Banner>
            </Example>
          ))}
        </Stack>
      </Section>

      <Section title="Alert" note="A message inside a page: title, subTitle, variant, size (lg or sm), horizontal.">
        <Stack>
          {ALERT_VARIANTS.map((variant) => (
            <Example key={variant} label={`Alert variant="${variant}"`} wide>
              <Alert variant={variant} title="38 devices are offline now" subTitle="They are skipped in this run and picked up by the next one." />
            </Example>
          ))}
          <Example label='Alert size="sm" horizontal' wide>
            <Alert variant="warning" size="sm" horizontal title="Above your risk level" subTitle="You can run up to L2." />
          </Example>
        </Stack>
      </Section>

      <Section title="PulseSegmentedBar" note="One bar split by value. A segment is { label, value, count, color }; color is a token name.">
        <Stack>
          <Example label="PulseSegmentedBar segments showLegend showLegendValues" wide>
            <PulseSegmentedBar segments={SEGMENTS} showLegend showLegendValues />
          </Example>
          <Example label="PulseSegmentedBar segments" wide>
            <PulseSegmentedBar segments={SEGMENTS} />
          </Example>
        </Stack>
      </Section>

      <Section title="PulseSkeleton and Spinner" note="Loading: a skeleton for a block that is on its way, a spinner for one action.">
        <Row>
          <Example label="PulseSkeleton width height">
            <PulseSkeleton width={240} height={16} />
          </Example>
          <Example label="Spinner">
            <Spinner />
          </Example>
        </Row>
      </Section>

      <Section
        title="Stepper"
        note="Steps of a fixed order: Stepper.Wrapper (current, onChange) and Stepper.BaseStep (index, label). A step before `current` is drawn as done. With no onChange the steps can't be clicked or reached with the keyboard: it shows a state."
      >
        <Example label="Stepper.Wrapper current onChange + Stepper.BaseStep index label" wide>
          <StepperExample />
        </Example>
        <Example label="Labels that carry what was chosen (concept B)" wide>
          <Stepper.Wrapper current={3} onChange={() => {}}>
            <Stepper.BaseStep index={0} label="Devices · 412" />
            <Stepper.BaseStep index={1} label="What runs · 1 script" />
            <Stepper.BaseStep index={2} label="Start · Every Friday at 19:00" />
            <Stepper.BaseStep index={3} label="Review" />
          </Stepper.Wrapper>
        </Example>
        <Example label="No onChange: a state, not a control (concept C). current past the last step marks all as done" wide>
          <Stack>
            <Stepper.Wrapper current={1}>
              <Stepper.BaseStep index={0} label="Built" />
              <Stepper.BaseStep index={1} label="Try on one device" />
              <Stepper.BaseStep index={2} label="On for 96 devices" />
            </Stepper.Wrapper>
            <Stepper.Wrapper current={3}>
              <Stepper.BaseStep index={0} label="Built" />
              <Stepper.BaseStep index={1} label="Worked on SUP-DT-0012" />
              <Stepper.BaseStep index={2} label="On for 96 devices" />
            </Stepper.Wrapper>
          </Stack>
        </Example>
      </Section>
    </Page>
  ),
}
