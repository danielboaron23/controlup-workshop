// Workflows → Flows: the list of flows. The toolbar (search, "Needs attention", filters,
// Create flow) and the table. Every row says what the flow runs on, how risky it is, and how
// its last run ended, counted in devices.
//
// The list is shared by the three concepts. `concept` only decides which builder a row opens.
import type { Flow, FlowRun } from '@controlup/data'
import {
  Alert,
  ButtonCheckboxMultiSelect,
  ConfirmationModal,
  HoverTooltip,
  Icons,
  Menu,
  PulseButton,
  PulseSkeleton,
  SearchInput,
  SegmentedControl,
  Table,
  TableTypes,
  TextButton,
} from '@cu/ui-kit'
import { type ReactNode, type Ref, useState } from 'react'
import { RiskBadge } from '../../components/RiskBadge'
import { type FlowsConcept, type FlowsRoute, href, navigate } from '../../router'
import '../library/scripts.css'
import {
  attention,
  count,
  type FlowState,
  flowState,
  type FlowSummary,
  lastRunOf,
  reached,
  RUN_NOW,
  summarize,
} from './flow-model'
import { AboveLevelLock, FlowStateBadge, OutcomeBadge } from './flow-ui'
import { deleteFlow, setFlowActive, useFlows } from './flows-store'
import './flows.css'

interface Option {
  id: string
  label: string
}

const STATE_OPTIONS: Option[] = [
  { id: 'active', label: 'Active' },
  { id: 'off', label: 'Off' },
  { id: 'waiting', label: 'Waiting for approval' },
  { id: 'not-finished', label: 'Not finished' },
]
const START_OPTIONS: Option[] = [
  { id: 'schedule', label: 'On a schedule' },
  { id: 'manual', label: 'By hand' },
]
const optionId = (option: Option) => option.id
const triggerLabel = (name: string) => (selected: Option[], total: number) => `${name}: ${total === 1 ? selected[0].label : total}`

/** One table row: a flow, what was worked out from it, and what the row's buttons do. */
interface FlowRow {
  flow: Flow
  summary: FlowSummary
  state: FlowState
  lastRun: FlowRun | null
  attention: string | null
  ceiling: number
  /** Why Run now is off for this row. Null when it can run. */
  cannotRun: string | null
  onOpen: () => void
  onOpenRun: () => void
  onOpenHistory: () => void
  onRun: () => void
  onSwitchOff: () => void
  onDelete: () => void
}

const useRow = (cellId: string): FlowRow | undefined => Table.Hooks.useCell(cellId)
const Cell = ({ className = '', children }: { className?: string; children: ReactNode }) => <div className={`scr-cell ${className}`}>{children}</div>
const Dash = () => <span className="scr-muted">—</span>

function NameCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  return (
    <Cell>
      <span className="flw-clip" title={row.flow.name}>
        <TextButton onClick={row.onOpen} underline variant="neutral" weight="normal">
          {row.flow.name}
        </TextButton>
      </span>
    </Cell>
  )
}

function StateCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  return (
    <Cell>
      {row.state === 'not-finished' && row.attention ? (
        <HoverTooltip content={`${row.attention}. Open the flow to finish it.`} placement="top">
          {(ref: Ref<HTMLSpanElement>) => (
            <span ref={ref} className="flw-badge">
              <FlowStateBadge state={row.state} />
            </span>
          )}
        </HoverTooltip>
      ) : (
        <FlowStateBadge state={row.state} />
      )}
    </Cell>
  )
}

function StartsCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  const scheduled = row.flow.trigger.kind === 'schedule'
  const Icon = scheduled ? Icons.Clock : Icons.PlayLucide
  // When it runs next, for a flow that is on and runs by itself.
  const next = row.flow.active && row.state !== 'not-finished' ? row.summary.next : null
  if (!next) {
    return (
      <Cell>
        <Icon aria-hidden className="scr-ic" />
        <span>{row.summary.starts}</span>
      </Cell>
    )
  }
  return (
    <Cell>
      <Icon aria-hidden className="scr-ic" />
      <HoverTooltip content={`Next run: ${next}`} placement="top">
        {(ref: Ref<HTMLSpanElement>) => (
          <span ref={ref}>
            {row.summary.starts}
            <span className="fsum-live">. Next run: {next}</span>
          </span>
        )}
      </HoverTooltip>
    </Cell>
  )
}

function RiskCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  if (row.summary.risk === null) {
    return (
      <Cell>
        <Dash />
      </Cell>
    )
  }
  return (
    <Cell>
      <RiskBadge level={row.summary.risk} />
      {row.summary.aboveCeiling && <AboveLevelLock ceiling={row.ceiling} />}
    </Cell>
  )
}

function DevicesCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  const { groups, devices } = row.summary
  if (!groups.length) {
    return (
      <Cell>
        <Dash />
      </Cell>
    )
  }
  return (
    <Cell>
      <span className="flw-clip">{groups.length === 1 ? groups[0].name : `${groups.length} groups`}</span>
      <span className="scr-muted">· {count(devices)}</span>
    </Cell>
  )
}

function LastRunCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  const run = row.lastRun
  if (!run) {
    return (
      <Cell>
        <span className="scr-muted">Never ran</span>
      </Cell>
    )
  }
  const link = (text: string) => (
    <TextButton aria-label={`${text} devices. Open the result of this run`} onClick={row.onOpenRun} size="medium" underline variant="standard" weight="normal">
      {text}
    </TextButton>
  )
  if (run.status === 'waiting') return <Cell>{link(`Waiting since ${run.started.replace('Today, ', '')}`)}</Cell>
  if (run.status === 'running') return <Cell>{link(`Running: ${count(run.counts.succeeded)} of ${count(reached(run))}`)}</Cell>
  return (
    <Cell>
      {link(`${count(run.counts.succeeded)} of ${count(reached(run))}`)}
      {run.counts.failed > 0 && <OutcomeBadge outcome="failed" label={`${count(run.counts.failed)} failed`} />}
      {run.counts.offline > 0 && <span className="scr-muted flw-clip">· {count(run.counts.offline)} offline</span>}
    </Cell>
  )
}

function ActionsCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  const { flow } = row
  const moreLabel = `More actions for ${flow.name}`
  const runButton = (
    <TextButton
      aria-label={row.cannotRun ? `Run now is not available. ${row.cannotRun}` : `Run ${flow.name} now`}
      className="scr-run"
      disabled={!!row.cannotRun}
      onClick={row.onRun}
      leftIcon={Icons.PlayLucide}
      size="medium"
      underline={false}
      variant="standard"
      weight="bold"
    >
      Run now
    </TextButton>
  )
  return (
    <Cell className="is-end">
      <div className="scr-actions">
        {row.cannotRun ? (
          <HoverTooltip content={row.cannotRun} placement="top">
            {(ref: Ref<HTMLSpanElement>) => (
              <span ref={ref} className="scr-run-wrap">
                {runButton}
              </span>
            )}
          </HoverTooltip>
        ) : (
          runButton
        )}
        <Menu.Root>
          <Menu.IconButtonTrigger aria-label={moreLabel} icon={Icons.Ellipsis} size="small" variant="standard-ghost" />
          <Menu.Popover placement="bottom-end">
            <Menu.List aria-label={moreLabel}>
              <Menu.Item id={`open-${flow.id}`} label="Open flow" onClick={row.onOpen} prefixIcon={Icons.Pencil} />
              <Menu.Item id={`history-${flow.id}`} label="Run history" onClick={row.onOpenHistory} prefixIcon={Icons.History} />
              {flow.active && <Menu.Item id={`off-${flow.id}`} label="Switch off" onClick={row.onSwitchOff} prefixIcon={Icons.PowerOff} />}
              <Menu.Divider />
              <Menu.Item id={`delete-${flow.id}`} label="Delete flow" onClick={row.onDelete} prefixIcon={Icons.Trash2} variant="destructive" />
            </Menu.List>
          </Menu.Popover>
        </Menu.Root>
      </div>
    </Cell>
  )
}

const wholeRow = (row: FlowRow) => row

// The widths add up to what fits beside the side menu on a 1600 wide screen, so "Run now"
// is in view without scrolling sideways. When a flow runs next is in the Starts tooltip.
const COLUMNS = [
  { key: 'name', name: 'Name', accessorFn: wholeRow, cell: NameCell, minWidth: 250 },
  { key: 'state', name: 'Status', accessorFn: wholeRow, cell: StateCell, width: 185, minWidth: 185 },
  { key: 'starts', name: 'Starts', accessorFn: wholeRow, cell: StartsCell, width: 180, minWidth: 180 },
  { key: 'risk', name: 'Risk', accessorFn: wholeRow, cell: RiskCell, width: 80, minWidth: 80 },
  { key: 'devices', name: 'Devices today', accessorFn: wholeRow, cell: DevicesCell, width: 170, minWidth: 170 },
  { key: 'last', name: 'Last run, in devices', accessorFn: wholeRow, cell: LastRunCell, width: 280, minWidth: 280 },
  { key: 'actions', name: '', accessorFn: wholeRow, cell: ActionsCell, width: 120, minWidth: 120 },
]
const PAGE_SIZES = [20, 50, 100]
const PAGE_CONFIG = { initialPageSize: 20 }
const rowId = (row: FlowRow) => row.flow.id
const NO_ROWS: FlowRow[] = []

function NoFlows() {
  return (
    <div className="scr-nodata">
      <div className="scr-nodata-box">
        <Icons.Route className="scr-nodata-icon" aria-hidden />
        <div className="scr-nodata-text">
          <span className="scr-nodata-title">No flows yet</span>
          <span className="scr-nodata-desc">A flow runs your scripts by itself: on a schedule, or when someone presses Run now.</span>
        </div>
      </div>
    </div>
  )
}

/** Rows that are on their way. The toolbar stays; no number is shown until the list is known. */
function LoadingRows() {
  return (
    <div className="flw-loading" role="status" aria-label="Loading flows">
      {[0, 1, 2, 3, 4, 5].map((row) => (
        <div className="flw-loading-row" key={row}>
          <PulseSkeleton height={16} width={260} />
          <PulseSkeleton height={16} width={120} />
          <PulseSkeleton height={16} width={180} />
          <PulseSkeleton height={16} width={220} />
        </div>
      ))}
    </div>
  )
}

export function FlowsList({ flowsRoute, ceiling }: { flowsRoute: FlowsRoute; ceiling: number }) {
  const { concept, data } = flowsRoute
  const allFlows = useFlows()
  const flows = data === 'flows' ? allFlows : []

  const [search, setSearch] = useState('')
  const [scope, setScope] = useState<'all' | 'attention'>('all')
  const [states, setStates] = useState<Option[]>([])
  const [starts, setStarts] = useState<Option[]>([])
  const [toDelete, setToDelete] = useState<Flow | null>(null)

  const open = (target: Parameters<typeof href.flows>[1]) => navigate(href.flows(concept as FlowsConcept, target))

  const allRows: FlowRow[] = flows.map((flow) => {
    const summary = summarize(flow, ceiling)
    const lastRun = lastRunOf(flow)
    const state = flowState(flow, summary, lastRun)
    const cannotRun =
      state === 'not-finished'
        ? 'This flow is not finished.'
        : summary.aboveCeiling
          ? `Run now isn’t available for your risk level. You can run up to L${ceiling}.`
          : !flow.active
            ? 'This flow is off. Switch it on to run it.'
            : null
    return {
      flow,
      summary,
      state,
      lastRun,
      attention: attention(state, summary, lastRun),
      ceiling,
      cannotRun,
      onOpen: () => open({ flowId: flow.id }),
      onOpenRun: () => open({ flowId: flow.id, runId: flow.lastRunId }),
      onOpenHistory: () => open({ flowId: flow.id, history: true }),
      onRun: () => open({ flowId: flow.id, runId: RUN_NOW }),
      onSwitchOff: () => setFlowActive(flow.id, false),
      onDelete: () => setToDelete(flow),
    }
  })

  const needAttention = allRows.filter((row) => row.attention).length
  const query = search.trim().toLowerCase()
  const picked = (selected: Option[]) => selected.map(optionId)
  const rows = allRows.filter((row) => {
    if (scope === 'attention' && !row.attention) return false
    if (states.length && !picked(states).includes(row.state)) return false
    if (starts.length && !picked(starts).includes(row.flow.trigger.kind)) return false
    if (query && !`${row.flow.name} ${row.flow.description} ${row.flow.id} ${row.summary.scripts.map((script) => script.name).join(' ')}`.toLowerCase().includes(query)) return false
    return true
  })

  const clearFilters = () => {
    setSearch('')
    setScope('all')
    setStates([])
    setStarts([])
  }

  const filter = (name: string, options: Option[], selected: Option[], onChange: (selected: Option[]) => void) => (
    <div className="scr-fw">
      <ButtonCheckboxMultiSelect
        aria-label={name}
        placeholder={name}
        placement="bottom-start"
        variant="standard-secondary"
        getId={optionId}
        clearable
        options={options}
        selectedOptions={selected}
        setSelectedOptions={onChange}
        getTriggerLabel={triggerLabel(name)}
      />
    </div>
  )

  return (
    <>
      <div className="scr-toolbar">
        <div className="scr-sw">
          <SearchInput chipAriaLabel="Search flows" clearDraftAriaLabel="Clear search" value={search} onChange={setSearch} />
        </div>
        {data === 'flows' && (
          <SegmentedControl.Root aria-label="Which flows to show" layout="hug" value={scope} onValueChange={(next: 'all' | 'attention') => setScope(next)}>
            <SegmentedControl.Item value="all">All ({allRows.length})</SegmentedControl.Item>
            <SegmentedControl.Item value="attention">Needs attention ({needAttention})</SegmentedControl.Item>
          </SegmentedControl.Root>
        )}
        {filter('Status', STATE_OPTIONS, states, setStates)}
        {filter('Starts', START_OPTIONS, starts, setStarts)}
        <span className="scr-toolbar-spacer" />
        <div className="scr-toolbar-actions">
          <PulseButton leftIcon={Icons.Plus} onClick={() => open({ flowId: 'new' })} variant="standard-primary">
            Create flow
          </PulseButton>
        </div>
      </div>

      {data === 'loading' ? (
        <LoadingRows />
      ) : data === 'error' ? (
        <div className="flw-error">
          <Alert variant="notification" title="The flows didn’t load" subTitle="Your flows are still running as they were. Only this list is missing." />
          <PulseButton leftIcon={Icons.RefreshCw} onClick={() => open({})} variant="standard-secondary">
            Try again
          </PulseButton>
        </div>
      ) : flows.length === 0 ? (
        <div className="scr-table">
          <Table.Component aria-label="Flows" data={NO_ROWS} columns={COLUMNS} noDataComponent={NoFlows} rowIdentifierFunc={rowId} stretching={TableTypes.StretchingStrategy.SMART} />
        </div>
      ) : rows.length === 0 ? (
        <div className="scr-empty">
          <span className="scr-empty-title">{scope === 'attention' && !query && !states.length && !starts.length ? 'Nothing needs attention' : 'No matching flows'}</span>
          <span>{scope === 'attention' && !query && !states.length && !starts.length ? 'Every flow is finished, and no last run failed or is waiting.' : 'Try another search, or clear the filters.'}</span>
          <PulseButton onClick={clearFilters} variant="standard-secondary">
            {scope === 'attention' && !query && !states.length && !starts.length ? 'Show all flows' : 'Clear filters'}
          </PulseButton>
        </div>
      ) : (
        <div className="scr-table">
          <Table.Component aria-label="Flows" data={rows} columns={COLUMNS} rowIdentifierFunc={rowId} stretching={TableTypes.StretchingStrategy.SMART}>
            <Table.TableBar position="bar-bottom-left">
              <Table.Plugins.PulsePaginationPlugin showSummaryWhenUnpaginated pageSizes={PAGE_SIZES} paginationConfiguration={PAGE_CONFIG} />
            </Table.TableBar>
          </Table.Component>
        </div>
      )}

      <ConfirmationModal
        isOpen={!!toDelete}
        title="Delete flow?"
        description={
          toDelete
            ? `“${toDelete.name}” will be permanently deleted${toDelete.active ? ', and it will stop running' : ''}. Its scripts stay in the library. This can’t be undone.`
            : ''
        }
        confirmText="Delete flow"
        cancelText="Cancel"
        variant="destructive"
        onConfirm={() => {
          if (toDelete) deleteFlow(toDelete.id)
          setToDelete(null)
        }}
        onCancel={() => setToDelete(null)}
        onClose={() => setToDelete(null)}
      />
    </>
  )
}
