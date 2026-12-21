// The result of one run of a flow, counted in devices: how many it worked on, how many it
// failed on, and how many were offline and never reached. Then the steps in order, and one
// row per device. "Run again" runs the flow on the failed devices only.
//
// Shared by the three concepts.
import { type DeviceOutcome, type FlowRun, type RunDevice, runDevices } from '@controlup/data'
import { Alert, Banner, Breadcrumbs, ConfirmationModal, HoverTooltip, Icons, PulseButton, PulseSegmentedBar, SearchInput, SegmentedControl, Table, TableTypes } from '@cu/ui-kit'
import { type ReactNode, type Ref, useMemo, useState } from 'react'
import { RiskBadge } from '../../components/RiskBadge'
import { StepCard, StepList } from '../../components/StepCard'
import { type FlowsRoute, href, navigate } from '../../router'
import '../library/scripts.css'
import { count, devicesWord, reached, resolveRun, retryId, summarize, trialState } from './flow-model'
import { OutcomeBadge } from './flow-ui'
import { setFlowActive, useFlows, useTrials } from './flows-store'
import { STEP_ICON } from './step-kinds'
import './flows.css'

const OUTCOMES: { id: DeviceOutcome; label: string; color: string }[] = [
  { id: 'succeeded', label: 'Succeeded', color: '--color-fill-success-primary' },
  { id: 'failed', label: 'Failed', color: '--color-fill-destructive-primary' },
  { id: 'running', label: 'Running', color: '--color-fill-standard-primary' },
  { id: 'waiting', label: 'Waiting', color: '--color-fill-warning-primary' },
  { id: 'offline', label: 'Offline', color: '--color-fill-neutral-primary' },
]

/** A device row. `stopped` marks a device the run was stopped on before it finished. */
type DeviceRow = RunDevice & { stopped?: boolean }

const useDevice = (cellId: string): DeviceRow | undefined => Table.Hooks.useCell(cellId)
const Cell = ({ children }: { children: ReactNode }) => <div className="scr-cell">{children}</div>

function DeviceCell(cellId: string) {
  const device = useDevice(cellId)
  return device ? <Cell>{device.name}</Cell> : null
}
function OutcomeCell(cellId: string) {
  const device = useDevice(cellId)
  return device ? (
    <Cell>
      {device.stopped ? <OutcomeBadge outcome="not-reached" label="Stopped" /> : <OutcomeBadge outcome={device.outcome} label={device.outcome === 'waiting' ? 'Waiting' : undefined} />}
    </Cell>
  ) : null
}
function DetailCell(cellId: string) {
  const device = useDevice(cellId)
  return device ? (
    <Cell>
      <span className="flw-clip">{device.detail}</span>
    </Cell>
  ) : null
}
function DurationCell(cellId: string) {
  const device = useDevice(cellId)
  return device ? <Cell>{device.duration || <span className="scr-muted">—</span>}</Cell> : null
}

const wholeRow = (device: DeviceRow) => device
const COLUMNS = [
  { key: 'device', name: 'Device', accessorFn: wholeRow, cell: DeviceCell, width: 220, minWidth: 180 },
  { key: 'outcome', name: 'Result', accessorFn: wholeRow, cell: OutcomeCell, width: 220, minWidth: 180 },
  { key: 'detail', name: 'What happened', accessorFn: wholeRow, cell: DetailCell, minWidth: 420 },
  { key: 'duration', name: 'Duration', accessorFn: wholeRow, cell: DurationCell, width: 140, minWidth: 120 },
]
const PAGE_SIZES = [20, 50, 100]
const PAGE_CONFIG = { initialPageSize: 20 }
const deviceId = (device: DeviceRow) => device.id

/** The result in one sentence. */
function headline(run: FlowRun, stopped: boolean): string {
  const { succeeded, failed, offline, running, waiting } = run.counts
  if (run.trial) return succeeded ? `It worked on ${run.trial.device}. Every step ran.` : `It failed on ${run.trial.device}. No other device was touched.`
  const got = reached(run)
  const offlineNote = offline ? ` ${devicesWord(offline)} ${offline === 1 ? 'was' : 'were'} offline and not reached.` : ''
  if (run.status === 'waiting') return `Nothing has run yet. ${devicesWord(waiting)} ${waiting === 1 ? 'is' : 'are'} waiting for the approval.`
  if (stopped) return `Stopped. It had finished on ${count(succeeded)} of ${devicesWord(got)}. ${count(running)} did not run.${offlineNote}`
  if (run.status === 'running') return `Done on ${count(succeeded)} of ${devicesWord(got)} so far. ${count(running)} still running.${offlineNote}`
  if (run.status === 'failed') return `Failed on all ${devicesWord(failed)} it reached.${offlineNote}`
  if (run.status === 'partial') return `Succeeded on ${count(succeeded)} of the ${devicesWord(got)} it reached. ${count(failed)} failed.${offlineNote}`
  return `Succeeded on all ${devicesWord(succeeded)} it reached.${offlineNote}`
}

export function RunResult({ flowsRoute, ceiling }: { flowsRoute: FlowsRoute; ceiling: number }) {
  const { concept } = flowsRoute
  const flow = useFlows().find((item) => item.id === flowsRoute.flowId) ?? null
  const summary = flow ? summarize(flow, ceiling) : null
  const trial = useTrials()[flowsRoute.flowId ?? ''] ?? null
  const run = flow && summary ? resolveRun(flowsRoute.runId, flow, summary, trial) : null

  const group = summary?.groups[0] ?? null
  const nextRun = flow?.active ? (summary?.next ?? null) : null
  const devices = useMemo(() => {
    if (!run) return []
    // A try ran on the one device that was chosen for it.
    if (run.trial && trial) return [{ id: trial.device, name: trial.device, outcome: trial.outcome, detail: trial.detail, duration: trial.duration }]
    return runDevices(run, group, nextRun)
  }, [run?.id, group?.id, nextRun, trial]) // eslint-disable-line react-hooks/exhaustive-deps

  const present = OUTCOMES.filter((outcome) => (run?.counts[outcome.id] ?? 0) > 0)
  const wanted = flowsRoute.outcome ?? (run && run.counts.failed > 0 ? 'failed' : 'all')
  const [filter, setFilter] = useState<string>(present.some((outcome) => outcome.id === wanted) ? wanted : 'all')
  const [search, setSearch] = useState('')
  const [confirmRetry, setConfirmRetry] = useState(false)
  const [confirmStop, setConfirmStop] = useState(false)
  // Stopping a run keeps what already finished, and marks the rest as stopped.
  const [stopped, setStopped] = useState(false)

  const toList = () => navigate(href.flows(concept))
  if (!flow || !summary || !run) {
    return (
      <main className="content">
        <div className="scr-empty">
          <span className="scr-empty-title">This run doesn’t exist</span>
          <span>The flow or the run may have been deleted.</span>
          <PulseButton onClick={toList} variant="standard-secondary">
            Back to flows
          </PulseButton>
        </div>
      </main>
    )
  }
  const toFlow = () => navigate(href.flows(concept, { flowId: flow.id }))

  const query = search.trim().toLowerCase()
  const rows: DeviceRow[] = devices
    .map((device) => (stopped && device.outcome === 'running' ? { ...device, stopped: true, detail: 'Stopped before it finished' } : device))
    .filter((device) => (filter === 'all' || device.outcome === filter) && (!query || device.name.toLowerCase().includes(query)))
  const labelOf = (outcome: (typeof OUTCOMES)[number]) => (stopped && outcome.id === 'running' ? 'Stopped' : outcome.label)
  const segments = present.map((outcome) => ({
    label: labelOf(outcome),
    value: run.counts[outcome.id],
    count: run.counts[outcome.id],
    color: stopped && outcome.id === 'running' ? '--color-fill-neutral-secondary' : outcome.color,
  }))

  const failed = run.counts.failed
  const retryBlocked = summary.aboveCeiling ? `Run again isn’t available for your risk level. You can run up to L${ceiling}.` : null
  const retryButton = (
    <PulseButton disabled={!!retryBlocked} leftIcon={Icons.RefreshCw} onClick={() => setConfirmRetry(true)} variant="standard-primary">
      Run again on {count(failed)} failed
    </PulseButton>
  )
  // --- a try on one device (concept C): what it means for switching the flow on ---
  let tryBanner: ReactNode = null
  if (run.trial) {
    const tried = trialState(flow.steps, trial)
    const others = Math.max(0, summary.devices - 1)
    if (tried === 'failed') {
      tryBanner = (
        <Banner variant="notification">
          <Banner.Title>The try failed, so the flow stays off</Banner.Title>
          <Banner.SubTitle>Nothing ran on the other {devicesWord(others)}. Change the flow and try it again.</Banner.SubTitle>
          <Banner.Button onClick={toFlow}>Open flow</Banner.Button>
        </Banner>
      )
    } else if (tried === 'changed') {
      tryBanner = (
        <Banner variant="partial">
          <Banner.Title>The flow changed since this try</Banner.Title>
          <Banner.SubTitle>This result is for the steps as they were. Try the flow again before switching it on.</Banner.SubTitle>
          <Banner.Button onClick={toFlow}>Open flow</Banner.Button>
        </Banner>
      )
    } else if (flow.active) {
      tryBanner = (
        <Banner variant="success">
          <Banner.Title>This try is why the flow could be switched on</Banner.Title>
          <Banner.SubTitle>It is on for {devicesWord(summary.devices)} now.</Banner.SubTitle>
        </Banner>
      )
    } else if (summary.problems.length) {
      tryBanner = (
        <Banner variant="partial">
          <Banner.Title>It worked, but the flow can’t be switched on yet</Banner.Title>
          <Banner.SubTitle>{summary.problems[0].text}</Banner.SubTitle>
          <Banner.Button onClick={toFlow}>Open flow</Banner.Button>
        </Banner>
      )
    } else {
      tryBanner = (
        <Banner variant="success">
          <Banner.Title>It worked on one device. The flow is still off</Banner.Title>
          <Banner.SubTitle>You can now switch it on for the other {devicesWord(others)}.</Banner.SubTitle>
          <Banner.Button
            onClick={() => {
              setFlowActive(flow.id, true)
              toFlow()
            }}
          >
            Switch on for {devicesWord(summary.devices)}
          </Banner.Button>
        </Banner>
      )
    }
  }

  const scriptNames = summary.scripts.map((script) => `“${script.name}” (L${script.risk})`).join(', ')

  return (
    <>
      <main className="content content--flush">
        <div className="frun">
          <div className="frun-col">
            <div className="breadcrumbs">
              <Breadcrumbs.Root aria-label="Breadcrumb">
                <Breadcrumbs.Item onClick={toList}>Workflows</Breadcrumbs.Item>
                <Breadcrumbs.Separator />
                <Breadcrumbs.Item onClick={toList}>Flows</Breadcrumbs.Item>
                <Breadcrumbs.Separator />
                <Breadcrumbs.Item onClick={toFlow}>{flow.name}</Breadcrumbs.Item>
                <Breadcrumbs.Separator />
                <Breadcrumbs.Item current>
                  {run.trial ? 'Try' : 'Run'} · {run.started}
                </Breadcrumbs.Item>
              </Breadcrumbs.Root>
            </div>

            <header className="frun-head">
              <div className="frun-title">
                <h1 className="page-title">{flow.name}</h1>
                {stopped ? <OutcomeBadge outcome="not-reached" label="Stopped" /> : <OutcomeBadge outcome={run.status} />}
                {summary.risk !== null && <RiskBadge level={summary.risk} />}
              </div>
              <div className="frun-actions">
                <PulseButton onClick={toFlow} variant="standard-secondary">
                  Open flow
                </PulseButton>
                {run.status === 'running' && !stopped && (
                  <PulseButton leftIcon={Icons.CircleStop} onClick={() => setConfirmStop(true)} variant="destructive-secondary">
                    Stop run
                  </PulseButton>
                )}
                {failed > 0 &&
                  !run.trial &&
                  (retryBlocked ? (
                    <HoverTooltip content={retryBlocked} placement="bottom">
                      {(ref: Ref<HTMLSpanElement>) => (
                        <span ref={ref} className="fb-why">
                          {retryButton}
                        </span>
                      )}
                    </HoverTooltip>
                  ) : (
                    retryButton
                  ))}
              </div>
            </header>
            <p className="frun-meta">
              Started {run.started.charAt(0).toLowerCase() + run.started.slice(1)} by {run.startedBy === 'Schedule' ? 'the schedule' : run.startedBy} · {stopped ? run.duration.replace('Running for', 'Stopped after') : run.duration} ·{' '}
              <strong>{run.trial ? `A try on one device: ${run.trial.device}` : `${devicesWord(run.inScope)} in scope at this run`}</strong>
            </p>
            {tryBanner}

            <section aria-label="Result" className="frun-result">
              <p aria-live="polite" className="frun-headline">
                {headline(run, stopped)}
              </p>
              <PulseSegmentedBar segments={segments} showLegend showLegendValues formatValue={count} />
              {stopped && (
                <Alert
                  size="sm"
                  variant="informal"
                  title="Stopping does not undo anything"
                  subTitle={`The script already ran on ${devicesWord(run.counts.succeeded)}. Run the flow again to reach the other ${count(run.counts.running)}.`}
                />
              )}
              {run.failureReasons.length > 0 && (
                <div className="frun-reasons">
                  <span className="fset-label">Why devices failed</span>
                  <ul>
                    {run.failureReasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </div>
              )}
              {run.counts.offline > 0 && run.status !== 'running' && (
                <Alert
                  size="sm"
                  variant="informal"
                  title={`${devicesWord(run.counts.offline)} ${run.counts.offline === 1 ? 'was' : 'were'} offline, and ${run.counts.offline === 1 ? 'is' : 'are'} not counted as failed`}
                  subTitle={nextRun ? `The next run tries them again: ${nextRun}.` : 'Run the flow again when they are back online.'}
                />
              )}
            </section>

            <section aria-labelledby="frun-steps-title" className="frun-section">
              <h2 className="frun-sub" id="frun-steps-title">
                Steps
              </h2>
              <StepList label="Steps of this run">
                {summary.steps.map((view) => {
                  const result = run.steps.find((step) => step.stepId === view.step.id)
                  return (
                    <StepCard
                      key={view.step.id}
                      marker={view.number}
                      icon={STEP_ICON[view.step.kind]}
                      title={view.title}
                      detail={result?.note ?? view.detail}
                      risk={view.script?.risk}
                      badge={!result ? undefined : stopped && result.status === 'running' ? <OutcomeBadge outcome="not-reached" label="Stopped" /> : <OutcomeBadge outcome={result.status} />}
                    />
                  )
                })}
              </StepList>
            </section>

            <section aria-labelledby="frun-devices-title" className="frun-section">
              <h2 className="frun-sub" id="frun-devices-title">
                Devices
              </h2>
              <div className="scr-toolbar frun-toolbar">
                <div className="scr-sw">
                  <SearchInput chipAriaLabel="Search devices" clearDraftAriaLabel="Clear search" value={search} onChange={setSearch} />
                </div>
                <SegmentedControl.Root aria-label="Which devices to show" layout="hug" value={filter} onValueChange={setFilter}>
                  <SegmentedControl.Item value="all">All ({count(run.inScope)})</SegmentedControl.Item>
                  {present.map((outcome) => (
                    <SegmentedControl.Item key={outcome.id} value={outcome.id}>
                      {labelOf(outcome)} ({count(run.counts[outcome.id])})
                    </SegmentedControl.Item>
                  ))}
                </SegmentedControl.Root>
              </div>
              {rows.length === 0 ? (
                <div className="scr-empty">
                  <span className="scr-empty-title">No matching devices</span>
                  <span>Try another search, or show all devices.</span>
                </div>
              ) : (
                <div className="scr-table frun-table">
                  <Table.Component aria-label="Devices of this run" columns={COLUMNS} data={rows} rowIdentifierFunc={deviceId} stretching={TableTypes.StretchingStrategy.SMART}>
                    <Table.TableBar position="bar-bottom-left">
                      <Table.Plugins.PulsePaginationPlugin showSummaryWhenUnpaginated pageSizes={PAGE_SIZES} paginationConfiguration={PAGE_CONFIG} />
                    </Table.TableBar>
                  </Table.Component>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <ConfirmationModal
        isOpen={confirmStop}
        title="Stop this run?"
        description={`It already finished on ${devicesWord(run.counts.succeeded)}, and stopping does not undo that. The ${devicesWord(run.counts.running)} still running will be stopped.`}
        confirmText="Stop run"
        cancelText="Keep running"
        variant="destructive"
        onConfirm={() => {
          setConfirmStop(false)
          setStopped(true)
        }}
        onCancel={() => setConfirmStop(false)}
        onClose={() => setConfirmStop(false)}
      />
      <ConfirmationModal
        isOpen={confirmRetry}
        title={`Run again on ${devicesWord(failed)}?`}
        description={`Runs ${scriptNames} again, only on the ${devicesWord(failed)} where this run failed.${run.counts.offline ? ` The ${devicesWord(run.counts.offline)} that were offline are not included.` : ''}`}
        confirmText={`Run on ${devicesWord(failed)}`}
        cancelText="Cancel"
        onConfirm={() => {
          setConfirmRetry(false)
          navigate(href.flows(concept, { flowId: flow.id, runId: retryId(run) }))
        }}
        onCancel={() => setConfirmRetry(false)}
        onClose={() => setConfirmRetry(false)}
      />
    </>
  )
}
