import { riskLevels } from '@controlup/data'
import { ButtonCheckboxMultiSelect, PulseDefaultSelect, TagsInputCheckboxMultiSelect } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { RiskBadge } from '../../components/RiskBadge'
import { Example, Page, Row, Section } from '../story-ui'

interface Option {
  id: string
  label: string
}
interface ValueOption {
  value: string
  label: string
}

const TYPES: ValueOption[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'switch', label: 'Switch' },
]
const RISKS: ValueOption[] = riskLevels.map((risk) => ({ value: String(risk.level), label: risk.label }))
const TAGS: Option[] = ['Cache', 'Citrix', 'Cleanup', 'Compliance', 'Network', 'Security', 'Teams'].map((tag) => ({ id: tag, label: tag }))
const optionId = (option: Option) => option.id

function Selects() {
  const [type, setType] = useState(TYPES[0])
  const [risk, setRisk] = useState(RISKS[1])
  const [filter, setFilter] = useState<Option[]>([])
  const [tags, setTags] = useState<Option[]>([TAGS[6], TAGS[0]])
  const [tagSearch, setTagSearch] = useState('')
  const shownTags = TAGS.filter((tag) => tag.label.toLowerCase().includes(tagSearch.trim().toLowerCase()))
  return (
    <Page title="Selects" lead="Three ways to pick from a list. Options are objects; you tell the select which field is the id.">
      <Section title="PulseDefaultSelect" note="Pick one. Options are { value, label }. getPrefix draws something before each label, here the risk badge.">
        <Row>
          <div className="sb-field">
            <Example label="options, selectedOption, setSelectedOption">
              <PulseDefaultSelect aria-label="Parameter type" options={TYPES} selectedOption={type} setSelectedOption={setType} />
            </Example>
          </div>
          <div className="sb-field">
            <Example label="getPrefix">
              <PulseDefaultSelect
                aria-label="Risk"
                getPrefix={(option: ValueOption) => <RiskBadge level={Number(option.value)} />}
                options={RISKS}
                selectedOption={risk}
                setSelectedOption={setRisk}
              />
            </Example>
          </div>
        </Row>
      </Section>
      <Section title="ButtonCheckboxMultiSelect" note="A filter button: pick several, and the button shows what is picked. This is the Type, Language, Tag and Status filter above the scripts table.">
        <Row>
          <ButtonCheckboxMultiSelect
            aria-label="Tag"
            clearable
            getId={optionId}
            getTriggerLabel={(selected: Option[], count: number) => `Tag: ${count === 1 ? selected[0].label : count}`}
            options={TAGS}
            placeholder="Tag"
            placement="bottom-start"
            selectedOptions={filter}
            setSelectedOptions={setFilter}
            variant="standard-secondary"
          />
        </Row>
      </Section>
      <Section title="TagsInputCheckboxMultiSelect" note="Pick several and see them as tags inside the field. Typing filters the list: you keep the search text and filter the options yourself.">
        <div style={{ width: 480 }}>
          <TagsInputCheckboxMultiSelect
            aria-label="Tags"
            getId={optionId}
            onSearchChange={setTagSearch}
            options={shownTags}
            placeholder="Add tag"
            search={tagSearch}
            selectedOptions={tags}
            setSelectedOptions={(next: Option[] | null) => setTags(next ?? [])}
            size="medium"
          />
        </div>
      </Section>
    </Page>
  )
}

const meta = { title: 'Pulse components/Selects' } satisfies Meta
export default meta

export const All: StoryObj = { render: () => <Selects /> }
