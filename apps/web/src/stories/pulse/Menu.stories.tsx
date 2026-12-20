import { Icons, Menu } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Example, Page, Row, Section } from '../story-ui'

const noop = () => {}

function Menus() {
  return (
    <Page
      title="Menu"
      lead="A list of actions behind a button. Menu.Root wraps a trigger and a Popover; the Popover holds a List of Items. Click the buttons to open them."
    >
      <Section title="Triggers" note="ButtonTrigger takes the same props as PulseButton, IconButtonTrigger the same as PulseIconButton.">
        <Row>
          <Example label="Menu.ButtonTrigger">
            <Menu.Root>
              <Menu.ButtonTrigger leftIcon={Icons.Plus} rightIcon={Icons.ChevronDown} variant="standard-primary">
                Add script
              </Menu.ButtonTrigger>
              <Menu.Popover placement="bottom-start">
                <Menu.List aria-label="Add script">
                  <Menu.Item id="sb-create" label="Create new script" onClick={noop} prefixIcon={Icons.FilePen} />
                  <Menu.Item id="sb-import" label="Import from ControlUp library" onClick={noop} prefixIcon={Icons.BookOpen} />
                </Menu.List>
              </Menu.Popover>
            </Menu.Root>
          </Example>
          <Example label="Menu.IconButtonTrigger">
            <Menu.Root>
              <Menu.IconButtonTrigger aria-label="More actions" icon={Icons.Ellipsis} size="small" variant="standard-ghost" />
              <Menu.Popover placement="bottom-start">
                <Menu.List aria-label="More actions">
                  <Menu.Item id="sb-copy-link" label="Copy link" onClick={noop} prefixIcon={Icons.Link} />
                  <Menu.Item id="sb-copy-id" label="Copy script ID" onClick={noop} prefixIcon={Icons.Copy} />
                  <Menu.Item id="sb-download" label="Download script" onClick={noop} prefixIcon={Icons.Download} suffixIcon={Icons.ExternalLink} />
                  <Menu.Divider />
                  <Menu.Item id="sb-delete" label="Delete script" onClick={noop} prefixIcon={Icons.Trash2} variant="destructive" />
                </Menu.List>
              </Menu.Popover>
            </Menu.Root>
          </Example>
        </Row>
      </Section>
      <Section title="Item options">
        <table className="sb-table">
          <thead>
            <tr>
              <th>Prop</th>
              <th>What it does</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>id, label, onClick</td>
              <td>Every item needs all three.</td>
            </tr>
            <tr>
              <td>prefixIcon, suffixIcon</td>
              <td>An icon before or after the label.</td>
            </tr>
            <tr>
              <td>variant="destructive"</td>
              <td>Red, for delete and log out. Put a Menu.Divider above it.</td>
            </tr>
            <tr>
              <td>closeOnClick={'{false}'}</td>
              <td>Keeps the menu open after a click, as “Copy link” does to show “Copied!”.</td>
            </tr>
          </tbody>
        </table>
      </Section>
    </Page>
  )
}

const meta = { title: 'Pulse components/Menu' } satisfies Meta
export default meta

export const All: StoryObj = { render: () => <Menus /> }
