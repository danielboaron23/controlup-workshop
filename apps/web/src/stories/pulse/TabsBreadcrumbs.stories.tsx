import { Breadcrumbs, PulseTabs } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Page, Section } from '../story-ui'

function TabsAndBreadcrumbs() {
  const [tab, setTab] = useState('Scripts')
  return (
    <Page title="Tabs and breadcrumbs" lead="Where am I, and what else is at this level. Every page in the product starts with these two (see Product → Components → PageHeader).">
      <Section title="PulseTabs" note="Root holds the selected value; each Tab has a value. The tabs do not show content themselves: you render the content for the selected tab.">
        <PulseTabs.Root value={tab} onValueChange={setTab}>
          <PulseTabs.List>
            {['App Catalog', 'Scripts', 'Bundles (future)'].map((label) => (
              <PulseTabs.Tab key={label} value={label}>
                {label}
              </PulseTabs.Tab>
            ))}
          </PulseTabs.List>
        </PulseTabs.Root>
        <span className="sb-label">Selected: {tab}</span>
      </Section>
      <Section title="Breadcrumbs" note="An Item with onClick is a link. The last one is marked current.">
        <Breadcrumbs.Root aria-label="Breadcrumb">
          <Breadcrumbs.Item onClick={() => {}}>Operations</Breadcrumbs.Item>
          <Breadcrumbs.Separator />
          <Breadcrumbs.Item onClick={() => {}}>Library</Breadcrumbs.Item>
          <Breadcrumbs.Separator />
          <Breadcrumbs.Item onClick={() => {}}>Scripts</Breadcrumbs.Item>
          <Breadcrumbs.Separator />
          <Breadcrumbs.Item current>New script</Breadcrumbs.Item>
        </Breadcrumbs.Root>
      </Section>
    </Page>
  )
}

const meta = { title: 'Pulse components/Tabs and breadcrumbs' } satisfies Meta
export default meta

export const All: StoryObj = { render: () => <TabsAndBreadcrumbs /> }
