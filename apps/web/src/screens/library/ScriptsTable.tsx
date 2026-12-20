// The scripts table: its columns, and what each cell shows.
//
// Pulse's Table takes a list of columns. Each column has a `cell` function that gets a cell
// id and reads its value with Table.Hooks.useCell(id). Here every column reads the whole row
// (`accessorFn: (row) => row`) except Risk, which reads the level so the column can sort.
import { riskLevels } from '@controlup/data'
import { HoverTooltip, Icons, Menu, PulseBadge, Table, TableTypes, TextButton } from '@cu/ui-kit'
import type { ReactNode, Ref } from 'react'
import { RiskBadge } from '../../components/RiskBadge'
import { TagOverflow } from '../../components/TagOverflow'
import { INITIAL_SORT, type ScriptRow, type Sort } from './table-model'

const useRow = (cellId: string): ScriptRow | undefined => Table.Hooks.useCell(cellId)
const Cell = ({ className = '', children }: { className?: string; children: ReactNode }) => <div className={`scr-cell ${className}`}>{children}</div>
const Dash = () => <span className="scr-muted">—</span>

/** How many tags a row shows before the rest collapse into "+N". */
const VISIBLE_TAGS = 2

function NameCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  return (
    <Cell>
      <TextButton underline variant="neutral" weight="normal">
        {row.script.name}
      </TextButton>
    </Cell>
  )
}

function TagsCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  const { tags } = row.script
  if (!tags.length) {
    return (
      <Cell>
        <Dash />
      </Cell>
    )
  }
  const rest = tags.slice(VISIBLE_TAGS)
  return (
    <Cell>
      <span className="scr-tags">
        {tags.slice(0, VISIBLE_TAGS).map((tag) => (
          <PulseBadge key={tag} size="small" variant="neutral-secondary">
            {tag}
          </PulseBadge>
        ))}
      </span>
      {rest.length > 0 && <TagOverflow tags={rest} />}
    </Cell>
  )
}

function TypeCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  return (
    <Cell>
      <span>{row.script.type === 'builtin' ? 'Built-in' : 'Organization'}</span>
    </Cell>
  )
}

function RiskCell(cellId: string) {
  const level: number | undefined | null = Table.Hooks.useCell(cellId)
  if (level === undefined || level === null) return null
  const risk = riskLevels[level]
  return (
    <Cell>
      <HoverTooltip content={`Risk level ${level} of 5: ${risk.description}`} placement="top">
        {(ref: Ref<HTMLSpanElement>) => (
          <span ref={ref} className="scr-risk">
            <RiskBadge level={level} />
            <span>{risk.label}</span>
          </span>
        )}
      </HoverTooltip>
    </Cell>
  )
}

function ResultsCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  const { succeeded, failed } = row.script.runs
  if (!succeeded && !failed) {
    return (
      <Cell>
        <Dash />
      </Cell>
    )
  }
  const link = (count: number, word: string, hint: string) => (
    <TextButton aria-label={`${count} ${word}. ${hint}`} onClick={row.onOpenRuns} size="medium" underline variant="standard" weight="normal">
      {count} {word}
    </TextButton>
  )
  return (
    <Cell className="scr-res">
      {succeeded > 0 && (
        <span className="scr-res-part">
          {link(succeeded, 'succeeded', 'Open the Events page to see the successful runs')}
          {failed > 0 && ','}
        </span>
      )}
      {failed > 0 && link(failed, 'failed', 'Open the Events page to see the failed runs')}
    </Cell>
  )
}

function UpdatedCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  return (
    <Cell>
      <span className="scr-muted">
        {row.script.author} · {row.script.lastUpdated}
      </span>
    </Cell>
  )
}

function LastRunCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  const { lastRun } = row.script
  // A time that does not end in "ago" is a scheduled run, shown with a clock.
  const isScheduled = !!lastRun && !/ago$/.test(lastRun)
  return (
    <Cell>
      {isScheduled ? (
        <>
          <Icons.Clock aria-hidden className="scr-ic" />
          <span>{lastRun}</span>
        </>
      ) : (
        <span className={lastRun ? '' : 'scr-muted'}>{lastRun || '—'}</span>
      )}
    </Cell>
  )
}

function ActionsCell(cellId: string) {
  const row = useRow(cellId)
  if (!row) return null
  const { script } = row
  const moreLabel = `More actions for ${script.name}`
  const runButton = (
    <TextButton
      aria-label={row.canRun ? `Run ${script.name}` : 'Run is not available for your risk level'}
      className="scr-run"
      disabled={!row.canRun}
      onClick={row.onRun}
      leftIcon={Icons.PlayLucide}
      size="medium"
      underline={false}
      variant="standard"
      weight="bold"
    >
      Run
    </TextButton>
  )
  return (
    <Cell className="is-end">
      <div className="scr-actions">
        {row.canRun ? (
          runButton
        ) : (
          <HoverTooltip content={`Run isn’t available for your risk level. You can run up to L${row.runCeiling}.`} placement="top">
            {(ref: Ref<HTMLSpanElement>) => (
              <span ref={ref} className="scr-run-wrap">
                {runButton}
              </span>
            )}
          </HoverTooltip>
        )}
        <Menu.Root>
          <Menu.IconButtonTrigger aria-label={moreLabel} icon={Icons.Ellipsis} size="small" variant="standard-ghost" />
          <Menu.Popover placement="bottom-end">
            <Menu.List aria-label={moreLabel}>
              <Menu.Item
                id={`copy-link-${script.id}`}
                label={row.copied === 'link' ? 'Copied!' : 'Copy link'}
                onClick={row.onCopyLink}
                closeOnClick={false}
                prefixIcon={row.copied === 'link' ? Icons.Check : Icons.Link}
              />
              <Menu.Item
                id={`copy-id-${script.id}`}
                label={row.copied === 'id' ? 'Copied!' : 'Copy script ID'}
                onClick={row.onCopyId}
                closeOnClick={false}
                prefixIcon={row.copied === 'id' ? Icons.Check : Icons.Copy}
              />
              <Menu.Item id={`download-${script.id}`} label="Download script" onClick={row.onDownload} prefixIcon={Icons.Download} />
              <Menu.Divider />
              <Menu.Item id={`delete-${script.id}`} label="Delete script" onClick={row.onDelete} prefixIcon={Icons.Trash2} variant="destructive" />
            </Menu.List>
          </Menu.Popover>
        </Menu.Root>
      </div>
    </Cell>
  )
}

const wholeRow = (row: ScriptRow) => row

const COLUMNS = [
  { key: 'name', name: 'Name', accessorFn: wholeRow, cell: NameCell, minWidth: 220 },
  { key: 'tags', name: 'Tags', accessorFn: wholeRow, cell: TagsCell, width: 240, minWidth: 160 },
  { key: 'type', name: 'Type', accessorFn: wholeRow, cell: TypeCell, width: 150, minWidth: 120 },
  { key: 'risk', name: 'Risk', accessorFn: (row: ScriptRow) => row.script.risk, isSortable: true, cell: RiskCell, width: 230, minWidth: 200 },
  { key: 'results', name: 'Results', accessorFn: wholeRow, cell: ResultsCell, width: 200, minWidth: 180 },
  { key: 'updated', name: 'Last updated', accessorFn: wholeRow, cell: UpdatedCell, width: 180, minWidth: 140 },
  { key: 'activity', name: 'Last run', accessorFn: wholeRow, cell: LastRunCell, width: 160, minWidth: 120 },
  { key: 'actions', name: '', accessorFn: wholeRow, cell: ActionsCell, width: 140, minWidth: 140 },
]

const INITIAL_STATE = { sort: INITIAL_SORT }
const PAGE_SIZES = [20, 50, 100]
const PAGE_CONFIG = { initialPageSize: 20 }
const rowId = (row: ScriptRow) => row.script.id

export function ScriptsTable({ rows, onSortChange }: { rows: ScriptRow[]; onSortChange: (sort: Sort) => void }) {
  return (
    <div className="scr-table">
      <Table.Component
        aria-label="Scripts"
        data={rows}
        columns={COLUMNS}
        initialState={INITIAL_STATE}
        rowIdentifierFunc={rowId}
        stretching={TableTypes.StretchingStrategy.SMART}
      >
        <Table.Plugins.SortListenerPlugin onChangeSort={(sort: Sort) => onSortChange(sort || null)} />
        <Table.TableBar position="bar-bottom-left">
          <Table.Plugins.PulsePaginationPlugin showSummaryWhenUnpaginated pageSizes={PAGE_SIZES} paginationConfiguration={PAGE_CONFIG} />
        </Table.TableBar>
      </Table.Component>
    </div>
  )
}

function NoScripts() {
  return (
    <div className="scr-nodata">
      <div className="scr-nodata-box">
        <Icons.SquareTerminal className="scr-nodata-icon" aria-hidden />
        <div className="scr-nodata-text">
          <span className="scr-nodata-title">No scripts yet</span>
          <span className="scr-nodata-desc">Add your first script to run it on your devices.</span>
        </div>
      </div>
    </div>
  )
}

const NO_ROWS: ScriptRow[] = []

/** The table for a tenant with no scripts: the headers, and a message where the rows would be. */
export function EmptyScriptsTable() {
  return (
    <div className="scr-table">
      <Table.Component
        aria-label="Scripts"
        data={NO_ROWS}
        columns={COLUMNS}
        noDataComponent={NoScripts}
        rowIdentifierFunc={rowId}
        stretching={TableTypes.StretchingStrategy.SMART}
      />
    </div>
  )
}
