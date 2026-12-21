// The pieces built for the Flows tab, each from Pulse parts: the step card on its line, the
// flow's summary, and the badges for a flow's state and for how a run ended.
import { deviceGroups, type Flow, flows } from '@controlup/data'
import { Icons, PulseBadge, PulseButton, PulseIconButton } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { StepCard, StepList } from '../../components/StepCard'
import { FLOW_STATE_LABEL, type FlowState, summarize } from '../../screens/flows/flow-model'
import { AboveLevelLock, FlowStateBadge, OutcomeBadge } from '../../screens/flows/flow-ui'
import { FlowSummaryStrip } from '../../screens/flows/FlowSummaryStrip'
import '../../screens/flows/flows.css'
import { STEP_ICON } from '../../screens/flows/step-kinds'
import { Example, Page, Row, Section, Stack } from '../story-ui'

const flow = (id: string): Flow => flows.find((item) => item.id === id) ?? flows[0]

function Steps() {
  const [selected, setSelected] = useState('2')
  const edit = (name: string, id: string) => <PulseIconButton aria-label={`Edit ${name}`} icon={Icons.Pencil} onClick={() => setSelected(id)} size="small" variant="standard-ghost" />
  return (
    <Page
      title="StepCard"
      lead="One step of a flow, on the line that joins the steps. It is Pulse’s Card with a numbered marker in front of it. StepList is the ordered list around the steps. Used in the flow builder and, read-only, in a run’s result."
    >
      <Section title="In the builder" note="A step opens with its Edit button. Clicking the card does the same for the mouse. The open step has an outline and aria-current.">
        <Example label="Start, a script, a step that is not finished, a condition and an approval" wide>
          <StepList label="Steps of this flow">
            <StepCard marker={<Icons.Clock />} icon={Icons.Clock} title="Start: every Monday at 07:00" detail="Runs by itself. Next: Mon, Dec 28 at 07:00" selected={selected === '0'} onOpen={() => setSelected('0')} actions={edit('the Start step', '0')} />
            <StepCard marker={1} icon={STEP_ICON.script} title="Clear temp files" detail="Sales laptops · 186 devices today · 21 offline now" risk={2} selected={selected === '1'} onOpen={() => setSelected('1')} actions={edit('step 1', '1')} />
            <StepCard
              marker={2}
              icon={STEP_ICON.script}
              title="Restart device with user warning"
              detail="No devices chosen"
              risk={4}
              badge={
                <PulseBadge prefixIcon={Icons.TriangleAlertLucide} size="medium" variant="neutral-outline">
                  Not finished
                </PulseBadge>
              }
              selected={selected === '2'}
              onOpen={() => setSelected('2')}
              actions={edit('step 2', '2')}
            />
            <StepCard marker={3} icon={STEP_ICON.condition} title="Go on only if step 2 succeeded" detail="If not, the flow stops here and notifies its owner" selected={selected === '3'} onOpen={() => setSelected('3')} actions={edit('step 3', '3')} />
            <StepCard marker={4} icon={STEP_ICON.approval} title="Wait for Dana Levi to approve" detail="If rejected, the flow stops here and notifies its owner" selected={selected === '4'} onOpen={() => setSelected('4')} actions={edit('step 4', '4')} />
          </StepList>
        </Example>
      </Section>
      <Section title="In a run’s result" note="Read-only: no actions, and the badge says how the step ended.">
        <Example label="Succeeded, failed on some devices, waiting, not reached" wide>
          <StepList label="Steps of this run">
            <StepCard marker={1} icon={STEP_ICON.script} title="Clear temp files" detail="Succeeded on 165 of 165 online devices" risk={2} badge={<OutcomeBadge outcome="succeeded" />} />
            <StepCard marker={2} icon={STEP_ICON.script} title="Clear Teams cache" detail="Failed on 8 of 374 online devices" risk={1} badge={<OutcomeBadge outcome="partial" />} />
            <StepCard marker={3} icon={STEP_ICON.approval} title="Wait for Dana Levi to approve" detail="Waiting for Dana Levi since 03:00" badge={<OutcomeBadge outcome="waiting" />} />
            <StepCard marker={4} icon={STEP_ICON.script} title="Rotate local admin password" detail="Runs after the approval" risk={5} badge={<OutcomeBadge outcome="not-reached" />} />
          </StepList>
        </Example>
      </Section>
    </Page>
  )
}

function Summary() {
  // Changing the devices of the flow's first script step shows what the summary does on a change.
  const [groupId, setGroupId] = useState('finance-laptops')
  const base = flow('FLW-1042')
  const edited: Flow = { ...base, steps: base.steps.map((step) => (step.kind === 'script' ? { ...step, groupId } : step)) }
  return (
    <Page
      title="FlowSummaryStrip"
      lead="What a flow will do, always in view on the builder: what it runs, on how many devices today, how many are offline now, its highest risk level and when it starts. It is worked out again after every change."
    >
      <Section title="It marks what the last change did" note="Pick another device group. The facts that changed get a “Changed” badge with the value they had, and the change is announced to screen readers.">
        <Stack>
          <Row>
            {deviceGroups.slice(0, 4).map((group) => (
              <PulseButton key={group.id} onClick={() => setGroupId(group.id)} variant={group.id === groupId ? 'standard-primary' : 'standard-secondary'}>
                {group.name}
              </PulseButton>
            ))}
          </Row>
          <FlowSummaryStrip active={edited.active} ceiling={2} summary={summarize(edited, 2)} />
        </Stack>
      </Section>
      <Section title="States">
        <Stack>
          <Example label="A flow that is off and ready" wide>
            <FlowSummaryStrip active={false} ceiling={2} summary={summarize(flow('FLW-1055'), 2)} />
          </Example>
          <Example label="Not finished: a step has no devices" wide>
            <FlowSummaryStrip active={false} ceiling={2} summary={summarize(flow('FLW-1080'), 2)} />
          </Example>
          <Example label="Above the user’s risk level (the user may run up to L2)" wide>
            <FlowSummaryStrip active={false} ceiling={2} summary={summarize(flow('FLW-1071'), 2)} />
          </Example>
          <Example label="The same flow for a user who may run up to L5" wide>
            <FlowSummaryStrip active={false} ceiling={5} summary={summarize(flow('FLW-1071'), 5)} />
          </Example>
          <Example label="A new flow, with nothing chosen yet" wide>
            <FlowSummaryStrip active={false} ceiling={2} summary={summarize({ ...flow('FLW-1055'), steps: [] }, 2)} />
          </Example>
        </Stack>
      </Section>
    </Page>
  )
}

const STATES = Object.keys(FLOW_STATE_LABEL) as FlowState[]

function Badges() {
  return (
    <Page title="Flow badges" lead="Pulse badges with a fixed icon and word for each state, so color is never the only signal.">
      <Section title="FlowStateBadge" note="The state of a flow, in the list and on the builder.">
        <Row>
          {STATES.map((state) => (
            <FlowStateBadge key={state} state={state} />
          ))}
        </Row>
      </Section>
      <Section title="OutcomeBadge" note="How a run, one step of a run, or one device ended. Offline is its own outcome: a device that was not reached did not fail.">
        <Row>
          <OutcomeBadge outcome="succeeded" />
          <OutcomeBadge outcome="partial" />
          <OutcomeBadge outcome="failed" />
          <OutcomeBadge outcome="offline" />
          <OutcomeBadge outcome="running" />
          <OutcomeBadge outcome="waiting" />
          <OutcomeBadge outcome="not-reached" />
          <OutcomeBadge outcome="not-reached" label="Stopped" />
        </Row>
      </Section>
      <Section title="AboveLevelLock" note="Next to a risk level the signed-in user may not run. The reason is in its tooltip and its label.">
        <Row>
          <AboveLevelLock ceiling={2} />
        </Row>
      </Section>
    </Page>
  )
}

const meta = { title: 'Product/Flow components' } satisfies Meta
export default meta

export const StepCardStory: StoryObj = { name: 'StepCard', render: () => <Steps /> }
export const FlowSummaryStripStory: StoryObj = { name: 'FlowSummaryStrip', render: () => <Summary /> }
export const FlowBadgesStory: StoryObj = { name: 'Flow badges', render: () => <Badges /> }
