import { devices } from '@controlup/data'
import { PulseBadge, Table, TableTypes, TextButton } from '@cu/ui-kit'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Code, Page, Section } from '../story-ui'

interface Row {
  id: string
  name: string
  online: boolean
}

const ROWS: Row[] = devices.map((device) => ({ id: device.id, name: device.name, online: device.online }))

// A cell is a function that gets a cell id and reads the value with Table.Hooks.useCell.
function NameCell(cellId: string) {
  const name: string | undefined = Table.Hooks.useCell(cellId)
  return name ? (
    <TextButton underline variant="neutral" weight="normal">
      {name}
    </TextButton>
  ) : null
}

function StatusCell(cellId: string) {
  const online: boolean | undefined = Table.Hooks.useCell(cellId)
  if (online === undefined) return null
  return (
    <PulseBadge size="small" variant={online ? 'success-secondary' : 'neutral-secondary'}>
      {online ? 'Online' : 'Offline'}
    </PulseBadge>
  )
}

const COLUMNS = [
  { key: 'name', name: 'Device', accessorFn: (row: Row) => row.name, cell: NameCell, isSortable: true, minWidth: 220 },
  { key: 'status', name: 'Status', accessorFn: (row: Row) => row.online, cell: StatusCell, width: 160 },
]
const PAGE_SIZES = [5, 10, 20]
const PAGE_CONFIG = { initialPageSize: 5 }
const rowId = (row: Row) => row.id

function TableExample() {
  const [direction, setDirection] = useState<'asc' | 'desc'>('asc')
  const rows = [...ROWS].sort((a, b) => (direction === 'asc' ? 1 : -1) * a.name.localeCompare(b.name))
  return (
    <Page
      title="Table"
      lead="Rows of data with sorting and paging. The full example in the product is src/screens/library/ScriptsTable.tsx; this is the smallest one that works."
    >
      <Section
        title="Table.Component"
        note={
          <>
            data is your rows, columns says what each column shows. Sorting does not reorder the rows for you: <Code>SortListenerPlugin</Code> tells you
            what was clicked and you sort the data. Paging is a plugin inside a <Code>Table.TableBar</Code>.
          </>
        }
      >
        <div style={{ height: 360 }}>
          <Table.Component
            aria-label="Devices"
            columns={COLUMNS}
            data={rows}
            initialState={{ sort: { columnKey: 'name', direction: 'asc' } }}
            rowIdentifierFunc={rowId}
            stretching={TableTypes.StretchingStrategy.SMART}
          >
            <Table.Plugins.SortListenerPlugin onChangeSort={(sort: { direction: 'asc' | 'desc' } | null) => setDirection(sort?.direction ?? 'asc')} />
            <Table.TableBar position="bar-bottom-left">
              <Table.Plugins.PulsePaginationPlugin pageSizes={PAGE_SIZES} paginationConfiguration={PAGE_CONFIG} showSummaryWhenUnpaginated />
            </Table.TableBar>
          </Table.Component>
        </div>
      </Section>
      <Section title="Column options">
        <table className="sb-table">
          <thead>
            <tr>
              <th>Field</th>
              <th>What it does</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>key, name</td>
              <td>The column’s id and its header text.</td>
            </tr>
            <tr>
              <td>accessorFn</td>
              <td>Picks the value for the cell out of a row. Return the whole row when the cell needs several fields.</td>
            </tr>
            <tr>
              <td>cell</td>
              <td>A function that draws the cell. It gets a cell id; read the value with Table.Hooks.useCell(id).</td>
            </tr>
            <tr>
              <td>width, minWidth</td>
              <td>In pixels. With stretching SMART, columns without a width share the space that is left.</td>
            </tr>
            <tr>
              <td>isSortable</td>
              <td>Shows the sort arrow in the header.</td>
            </tr>
          </tbody>
        </table>
      </Section>
    </Page>
  )
}

const meta = { title: 'Pulse components/Table' } satisfies Meta
export default meta

export const Basic: StoryObj = { render: () => <TableExample /> }
