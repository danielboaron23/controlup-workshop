import { Icons, PulseInput, PulseTextarea, SearchInput } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Example, Page, Row, Section } from '../story-ui'

function TextFields() {
  const [name, setName] = useState('Clear Teams cache')
  const [empty, setEmpty] = useState('')
  const [timeout, setTimeoutValue] = useState('300')
  const [description, setDescription] = useState('Closes Teams and clears old cache files for the signed-on user.')
  const [search, setSearch] = useState('')
  return (
    <Page
      title="Text fields"
      lead="PulseInput for one line, PulseTextarea for several, SearchInput for the collapsed search at the start of a toolbar. A field has no label of its own: put a <label> above it, or give it an aria-label."
    >
      <Section title="PulseInput" note="value and onValueChange. onValueChange gets the new text, not an event.">
        <Row>
          <div className="sb-field">
            <Example label="value">
              <PulseInput aria-label="Script name" value={name} onValueChange={setName} />
            </Example>
          </div>
          <div className="sb-field">
            <Example label="placeholder + prefixIcon">
              <PulseInput aria-label="Search" placeholder="Search scripts by name" prefixIcon={Icons.Search} value={empty} onValueChange={setEmpty} />
            </Example>
          </div>
          <div className="sb-field">
            <Example label='type="number"'>
              <PulseInput aria-label="Timeout" type="number" value={timeout} onValueChange={setTimeoutValue} />
            </Example>
          </div>
          <div className="sb-field">
            <Example label="disabled">
              <PulseInput aria-label="Disabled" disabled value="Read only" onValueChange={() => {}} />
            </Example>
          </div>
        </Row>
      </Section>
      <Section title="Sizes">
        <Row>
          {['small', 'medium', 'large'].map((size) => (
            <div className="sb-field" key={size}>
              <Example label={size}>
                <PulseInput aria-label={size} size={size} value={name} onValueChange={setName} />
              </Example>
            </div>
          ))}
        </Row>
      </Section>
      <Section title="PulseTextarea">
        <div style={{ width: 480 }}>
          <PulseTextarea aria-label="Description" minRows={3} placeholder="What does this script do?" value={description} onValueChange={setDescription} />
        </div>
      </Section>
      <Section title="SearchInput" note="A search icon that opens into a field. Type and press Enter: the text becomes a chip. Typed so far: the value below.">
        <Row>
          <SearchInput chipAriaLabel="Search scripts" clearDraftAriaLabel="Clear search" value={search} onChange={setSearch} />
          <span className="sb-label">value: “{search}”</span>
        </Row>
      </Section>
    </Page>
  )
}

const meta = { title: 'Pulse components/Text fields' } satisfies Meta
export default meta

export const All: StoryObj = { render: () => <TextFields /> }
