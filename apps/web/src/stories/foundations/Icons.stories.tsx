import { Icons, type PulseIconName, PulseInput } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Code, Page, Section } from '../story-ui'

const NAMES = Object.keys(Icons).sort() as PulseIconName[]

function IconGallery() {
  const [search, setSearch] = useState('')
  const [copied, setCopied] = useState('')
  const query = search.trim().toLowerCase()
  const shown = NAMES.filter((name) => name.toLowerCase().includes(query))

  const copy = (name: string) => {
    navigator.clipboard?.writeText(`Icons.${name}`).catch(() => {})
    setCopied(name)
  }

  return (
    <Page
      title="Icons"
      lead={
        <>
          The {NAMES.length} icons that come with Pulse. An icon is passed as a value, not as an element: <Code>{'leftIcon={Icons.Plus}'}</Code>. To draw
          one yourself, render it: <Code>{'<Icons.Plus aria-hidden />'}</Code>. Click an icon to copy its name.
        </>
      }
    >
      <Section title={query ? `${shown.length} of ${NAMES.length}` : `All ${NAMES.length}`} note={copied ? `Copied Icons.${copied}` : undefined}>
        <div className="sb-field">
          <PulseInput aria-label="Search icons" placeholder="Search icons" prefixIcon={Icons.Search} value={search} onValueChange={setSearch} />
        </div>
        <div className="sb-icons">
          {shown.map((name) => {
            const Icon = Icons[name]
            return (
              <button className="sb-icon" key={name} onClick={() => copy(name)} type="button">
                <Icon aria-hidden />
                <span>{name}</span>
              </button>
            )
          })}
        </div>
      </Section>
    </Page>
  )
}

const meta = { title: 'Foundations/Icons' } satisfies Meta
export default meta

export const AllIcons: StoryObj = { name: 'All icons', render: () => <IconGallery /> }
