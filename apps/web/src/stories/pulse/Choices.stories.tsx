import { Icons, PulseCheckbox, PulseRadioInput, PulseSwitch, RadioGroup, SegmentedControl } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Example, Page, Row, Section } from '../story-ui'

function Choices() {
  const [checked, setChecked] = useState(true)
  const [on, setOn] = useState(true)
  const [runAs, setRunAs] = useState('user')
  const [language, setLanguage] = useState('powershell')
  const [mode, setMode] = useState('light')
  return (
    <Page title="Checkbox, radio, switch" lead="Controls for choosing. None of them draws its own label: wrap the control and its text in a <label>, as below.">
      <Section title="PulseCheckbox" note="value is true or false; onChange gets the new value.">
        <Row>
          <label className="sb-row">
            <PulseCheckbox aria-label="Required" value={checked} onChange={(next: boolean) => setChecked(next === true)} />
            <span>Required</span>
          </label>
          <label className="sb-row">
            <PulseCheckbox aria-label="Disabled" disabled value={false} onChange={() => {}} />
            <span>Disabled</span>
          </label>
        </Row>
      </Section>
      <Section title="RadioGroup + PulseRadioInput" note="The group holds the value. Each radio needs an id, so its <label> can point at it.">
        <RadioGroup aria-label="Run as" value={runAs} onChange={setRunAs}>
          <Row>
            <label className="sb-row" htmlFor="sb-run-system">
              <PulseRadioInput aria-label="System" id="sb-run-system" value="system" />
              <span>System</span>
            </label>
            <label className="sb-row" htmlFor="sb-run-user">
              <PulseRadioInput aria-label="Logged-on user" id="sb-run-user" value="user" />
              <span>Logged-on user</span>
            </label>
          </Row>
        </RadioGroup>
      </Section>
      <Section title="PulseSwitch" note="For a setting that takes effect immediately.">
        <Row>
          <label className="sb-row">
            <PulseSwitch aria-label="Force" checked={on} onChange={(next: boolean) => setOn(next === true)} />
            <span>Force</span>
          </label>
          <label className="sb-row">
            <PulseSwitch aria-label="Disabled" checked={false} disabled onChange={() => {}} />
            <span>Disabled</span>
          </label>
        </Row>
      </Section>
      <Section title="SegmentedControl" note="Two to four options where one is always selected. layout is hug (as wide as its labels) or fill (as wide as its container).">
        <Row>
          <Example label='layout="hug"'>
            <SegmentedControl.Root aria-label="Script language" layout="hug" value={language} onValueChange={setLanguage}>
              <SegmentedControl.Item value="powershell">PowerShell</SegmentedControl.Item>
              <SegmentedControl.Item value="cmd">cmd</SegmentedControl.Item>
            </SegmentedControl.Root>
          </Example>
          <div style={{ width: 240 }}>
            <Example label='layout="fill" size="small" + prefixIcon'>
              <SegmentedControl.Root ariaLabel="Color mode" layout="fill" size="small" value={mode} onValueChange={setMode}>
                <SegmentedControl.Item prefixIcon={Icons.Sun} value="light">
                  Light
                </SegmentedControl.Item>
                <SegmentedControl.Item prefixIcon={Icons.Moon} value="dark">
                  Dark
                </SegmentedControl.Item>
              </SegmentedControl.Root>
            </Example>
          </div>
        </Row>
      </Section>
    </Page>
  )
}

const meta = { title: 'Pulse components/Checkbox, radio, switch' } satisfies Meta
export default meta

export const All: StoryObj = { render: () => <Choices /> }
