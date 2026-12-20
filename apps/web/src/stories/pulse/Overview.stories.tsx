import catalogue from '@cu/ui-kit/props.json'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Code, Page, Section } from '../story-ui'

// The app's own source, as text, to see which Pulse components it already uses.
const appSource = Object.values(
  import.meta.glob(['../../shell/*.tsx', '../../screens/**/*.tsx', '../../components/*.tsx', '../../App.tsx'], { query: '?raw', import: 'default', eager: true }),
).join('\n')

const props = catalogue.props as Record<string, { name: string; default?: unknown }[]>
/** Top-level components only: "Menu", not "Menu.Item". */
const components = [...new Set(Object.keys(props).map((name) => name.split('.')[0]))].sort((a, b) => a.localeCompare(b))
const isUsed = (name: string) => new RegExp(`<${name}[\\s.>/]`).test(appSource)
const partsOf = (name: string) =>
  Object.keys(props)
    .filter((key) => key.startsWith(`${name}.`))
    .map((key) => key.slice(name.length))

function Rows({ names }: { names: string[] }) {
  return (
    <table className="sb-table">
      <thead>
        <tr>
          <th style={{ width: 280 }}>Component</th>
          <th style={{ width: 320 }}>Parts</th>
          <th>Prop names found in the compiled code</th>
        </tr>
      </thead>
      <tbody>
        {names.map((name) => (
          <tr key={name}>
            <td>
              <Code>{name}</Code>
            </td>
            <td>
              <Code>{partsOf(name).join(' ')}</Code>
            </td>
            <td>
              <Code>{(props[name] ?? []).map((prop) => prop.name).join(', ')}</Code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Overview() {
  const used = components.filter(isUsed)
  const unused = components.filter((name) => !isUsed(name))
  return (
    <Page
      title="Everything in Pulse"
      lead={
        <>
          Pulse is ControlUp’s design system, imported as <Code>@cu/ui-kit</Code>. It has {components.length} components and {catalogue.icons.length}{' '}
          icons. The pages in this section show the ones the product uses, with examples. This page lists all of them.
        </>
      }
    >
      <Section
        title="How much is known about each one"
        note="This repo has the compiled kit, not its source or its documentation. Component names, their parts and the icons are complete. The prop names are read out of the compiled code and are partial: a component can accept props that are not listed here (variant and size are often missing). When a component is not on one of the example pages, try it in a story before relying on it."
      >
        <span />
      </Section>
      <Section title={`Used in the product (${used.length})`} note="Start here. There is a working example of each of these in src/.">
        <Rows names={used} />
      </Section>
      <Section title={`Also in Pulse (${unused.length})`} note="Available, not used yet. Charts, widgets, steppers, alerts, file upload, filters and more.">
        <Rows names={unused} />
      </Section>
    </Page>
  )
}

const meta = { title: 'Pulse components/Overview' } satisfies Meta
export default meta

export const Everything: StoryObj = { name: 'Everything in Pulse', render: () => <Overview /> }
