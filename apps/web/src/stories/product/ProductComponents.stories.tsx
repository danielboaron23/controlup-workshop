import { findPage, sampleCode } from '@controlup/data'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { CodeView } from '../../components/CodeView'
import { PageHeader } from '../../components/PageHeader'
import { RiskBadge } from '../../components/RiskBadge'
import { TagOverflow } from '../../components/TagOverflow'
import '../../screens/new-script/new-script.css'
import { PlaceholderPage } from '../../screens/PlaceholderPage'
import { Example, Page, Row, Section } from '../story-ui'

function Risk() {
  return (
    <Page title="RiskBadge" lead="A script’s risk level, L0 to L5. The color follows the level: neutral for L0 and L1, then warning, urgent, and destructive for L4 and L5. The levels are defined in packages/data/src/risk.ts.">
      <Section title="All levels">
        <Row>
          {[0, 1, 2, 3, 4, 5].map((level) => (
            <RiskBadge key={level} level={level} />
          ))}
        </Row>
      </Section>
    </Page>
  )
}

function Tags() {
  return (
    <Page title="TagOverflow" lead="When a row has more tags than fit, the rest collapse into “+N”. Clicking it opens a popover with the rest.">
      <Section title="Example">
        <Row>
          <TagOverflow tags={['Citrix', 'VDI', 'Troubleshooting']} />
        </Row>
      </Section>
    </Page>
  )
}

function Source() {
  return (
    <Page title="CodeView" lead="Read-only script source with line numbers and syntax colors. Used in the New script form and in the Import dialog’s preview.">
      <Section title="Languages">
        <Example label='language="powershell"' wide>
          <CodeView className="ns-code sb-card" label="PowerShell sample" language="powershell" lines={sampleCode.powershell.slice(0, 12)} />
        </Example>
        <Example label='language="cmd"' wide>
          <CodeView className="ns-code sb-card" label="cmd sample" language="cmd" lines={sampleCode.cmd} />
        </Example>
      </Section>
    </Page>
  )
}

function Header() {
  const [pageId, setPageId] = useState('library')
  const page = findPage(pageId)!
  const [tab, setTab] = useState('Scripts')
  const shownTab = page.tabs.includes(tab) ? tab : (page.tabs[0] ?? '')
  return (
    <Page title="PageHeader" lead="The top of every page: a breadcrumb with a switcher to the sibling pages, the title, and the page’s tabs. It reads the page from packages/data/src/nav.ts.">
      <Section title="Example" note="Use the small arrow next to the breadcrumb to switch page.">
        <div className="sb-card sb-pad sb-stack sb-stretch">
          <PageHeader onPageChange={setPageId} onTabChange={setTab} page={page} tab={shownTab} />
        </div>
      </Section>
    </Page>
  )
}

function Placeholder() {
  return (
    <Page title="PlaceholderPage" lead="What a page shows until it is designed. Every page in the side menu except Library → Scripts shows this.">
      <Section title="Example">
        <PlaceholderPage />
      </Section>
    </Page>
  )
}

const meta = { title: 'Product/Components' } satisfies Meta
export default meta

export const RiskBadgeStory: StoryObj = { name: 'RiskBadge', render: () => <Risk /> }
export const TagOverflowStory: StoryObj = { name: 'TagOverflow', render: () => <Tags /> }
export const CodeViewStory: StoryObj = { name: 'CodeView', render: () => <Source /> }
export const PageHeaderStory: StoryObj = { name: 'PageHeader', render: () => <Header /> }
export const PlaceholderStory: StoryObj = { name: 'PlaceholderPage', render: () => <Placeholder /> }
