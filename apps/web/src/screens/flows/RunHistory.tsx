// The runs of one flow, newest first. Each row counts the result in devices and opens the
// run's result.
import { type Flow, type FlowRun, runsOfFlow } from '@controlup/data'
import { Table, TableTypes, TextButton } from '@cu/ui-kit'
import type { ReactNode } from 'react'
import { type FlowsConcept, href, navigate } from '../../router'
import '../library/scripts.css'
import { count, devicesWord, reached } from './flow-model'
import { OutcomeBadge } from './flow-ui'

interface RunRow {
  run: FlowRun
  onOpen: () => void
}

const useRow = (cellId: string): RunRow | undefined => Table.Hooks.useCell(cellId)
const Cell = ({ children }: { children: ReactNode }) => <div className="scr-cell">{children}</div>

function StartedCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  return (
    <Cell>
      <TextButton onClick={row.onOpen} underline variant="neutral" weight="normal">
        {row.run.started}
      </TextButton>
    </Cell>
  )
}

function ResultCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  const { run } = row
  return (
    <Cell>
      <OutcomeBadge outcome={run.status} />
      {(run.status === 'succeeded' || run.status === 'partial' || run.status === 'failed') && (
        <span>
          {count(run.counts.succeeded)} of {devicesWord(reached(run))}
          {run.counts.failed > 0 && ` · ${count(run.counts.failed)} failed`}
        </span>
      )}
      {run.counts.offline > 0 && <span className="scr-muted">· {count(run.counts.offline)} offline</span>}
    </Cell>
  )
}

const text = (pick: (run: FlowRun) => string) =>
  function TextCell(cellId: string) {
    const row = useRow(cellId)
    return row ? <Cell>{pick(row.run)}</Cell> : null
  }

const wholeRow = (row: RunRow) => row
const COLUMNS = [
  { key: 'started', name: 'Started', accessorFn: wholeRow, cell: StartedCell, width: 220, minWidth: 200 },
  { key: 'by', name: 'Started by', accessorFn: wholeRow, cell: text((run) => run.startedBy), width: 160, minWidth: 140 },
  { key: 'result', name: 'Result', accessorFn: wholeRow, cell: ResultCell, width: 520, minWidth: 480 },
  { key: 'scope', name: 'Devices in scope', accessorFn: wholeRow, cell: text((run) => count(run.inScope)), width: 170, minWidth: 150 },
  { key: 'duration', name: 'Duration', accessorFn: wholeRow, cell: text((run) => run.duration), minWidth: 150 },
]
const rowId = (row: RunRow) => row.run.id

export function RunHistory({ flow, concept }: { flow: Flow; concept: FlowsConcept }) {
  const rows: RunRow[] = runsOfFlow(flow.id).map((run) => ({ run, onOpen: () => navigate(href.flows(concept, { flowId: flow.id, runId: run.id })) }))
  if (!rows.length) {
    return (
      <div className="scr-empty">
        <span className="scr-empty-title">This flow has not run yet</span>
        <span>{flow.trigger.kind === 'schedule' ? 'Its first run shows here after it is switched on.' : 'Its first run shows here after someone presses Run now.'}</span>
      </div>
    )
  }
  return (
    <div className="scr-table">
      <Table.Component aria-label={`Runs of ${flow.name}`} columns={COLUMNS} data={rows} rowIdentifierFunc={rowId} stretching={TableTypes.StretchingStrategy.SMART} />
    </div>
  )
}
