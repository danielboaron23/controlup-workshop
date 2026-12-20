import { findPage } from '@controlup/data'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { MainNav } from '../../shell/MainNav'
import { Code, Page, Section } from '../story-ui'

function SideNavExample() {
  const [selected, setSelected] = useState('library')
  const [open, setOpen] = useState(true)
  return (
    <Page
      title="Side navigation"
      lead={
        <>
          Pulse’s <Code>SideNav</Code>, filled with the product’s menu. The menu items come from <Code>packages/data/src/nav.ts</Code>; the component that
          draws them is <Code>src/shell/MainNav.tsx</Code>. Click Settings to see a drill-down view, and the round button to collapse it.
        </>
      }
    >
      <Section title="MainNav" note={`Selected page: ${findPage(selected)?.label ?? selected}`}>
        <div style={{ height: 640, display: 'flex' }}>
          <MainNav onNavigate={setSelected} onOpenChange={setOpen} open={open} selectedPageId={selected} />
        </div>
      </Section>
    </Page>
  )
}

const meta = { title: 'Pulse components/Side navigation' } satisfies Meta
export default meta

export const ProductMenu: StoryObj = { name: 'Product menu', render: () => <SideNavExample /> }
