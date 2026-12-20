import { DatePicker } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Page, Row, Section } from '../story-ui'

function DatePickerExample() {
  const [now] = useState(() => new Date())
  const [period, setPeriod] = useState({ startDate: new Date(now.getTime() - 7 * 86400000), endDate: now })
  const [preset, setPreset] = useState('7d')
  return (
    <Page title="Date picker" lead="A date range, with ready-made ranges such as “Last 7 days”. It sits at the end of a toolbar and sets the period a table’s numbers cover.">
      <Section title="DatePicker" note="You keep two things: the period (start and end date) and which ready-made range is selected.">
        <Row>
          <DatePicker
            maxDate={now}
            onChangePeriod={setPeriod}
            onChangePredefinedPeriod={setPreset}
            period={period}
            popoverAriaLabel="Time range"
            selectedPredefinedPeriod={preset}
          />
        </Row>
        <span className="sb-label">
          {period.startDate.toLocaleDateString('en-US')} to {period.endDate.toLocaleDateString('en-US')} · range: {preset}
        </span>
      </Section>
    </Page>
  )
}

const meta = { title: 'Pulse components/Date picker' } satisfies Meta
export default meta

export const Basic: StoryObj = { render: () => <DatePickerExample /> }
