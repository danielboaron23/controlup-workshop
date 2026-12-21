// The settings of one step, shown beside the flow: what starts the flow (the Start step),
// which script and devices (a script step), which outcome lets the flow go on (a
// condition), or who has to approve (an approval).
import { deviceGroups, type Flow, flowApprovers, type FlowStep, riskLevels, scheduleOptions, scripts } from '@controlup/data'
import { Alert, Icons, PulseButton, PulseDefaultSelect, PulseIconButton, PulseRadioInput, RadioGroup } from '@cu/ui-kit'
import type { ReactNode } from 'react'
import { RiskBadge } from '../../components/RiskBadge'
import { count, devicesWord, type StepView } from './flow-model'

interface SelectOption {
  value: string
  label: string
}

const SCRIPT_OPTIONS: SelectOption[] = scripts.map((script) => ({ value: script.id, label: script.name }))
const GROUP_OPTIONS: SelectOption[] = deviceGroups.map((group) => ({ value: group.id, label: `${group.name} · ${count(group.devices)}` }))
const APPROVER_OPTIONS: SelectOption[] = flowApprovers.map((person) => ({ value: person.id, label: `${person.name} · ${person.role}` }))
const SCHEDULE_OPTIONS: SelectOption[] = scheduleOptions.map((option) => ({ value: option.id, label: option.label }))

const scriptRisk = (option: SelectOption) => <RiskBadge level={scripts.find((script) => script.id === option.value)?.risk ?? 0} />
const pick = (options: SelectOption[], value: string | undefined) => options.find((option) => option.value === value) ?? null

function Field({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div className="fset-field">
      <span className="fset-label" id={id}>
        {label}
      </span>
      {children}
    </div>
  )
}

/** The Start step: by hand, or on a schedule. */
export function StartSettings({ flow, onChange }: { flow: Flow; onChange: (trigger: Flow['trigger']) => void }) {
  const scheduled = flow.trigger.kind === 'schedule'
  const label = flow.trigger.kind === 'schedule' ? flow.trigger.label : null
  const current = scheduleOptions.find((option) => option.label === label) ?? scheduleOptions[0]
  const setSchedule = (id: string) => {
    const option = scheduleOptions.find((item) => item.id === id) ?? scheduleOptions[0]
    onChange({ kind: 'schedule', label: option.label, next: option.next })
  }
  return (
    <>
      <Field id="fset-start-label" label="What starts this flow">
        <div className="fset-radios">
          <RadioGroup aria-labelledby="fset-start-label" value={flow.trigger.kind} onChange={(kind: string) => (kind === 'schedule' ? setSchedule(current.id) : onChange({ kind: 'manual' }))}>
            <label className="fset-radio" htmlFor="fset-start-manual">
              <PulseRadioInput aria-label="By hand" id="fset-start-manual" value="manual" />
              <span>
                By hand
                <span className="fset-hint">It runs when someone presses Run now.</span>
              </span>
            </label>
            <label className="fset-radio" htmlFor="fset-start-schedule">
              <PulseRadioInput aria-label="On a schedule" id="fset-start-schedule" value="schedule" />
              <span>
                On a schedule
                <span className="fset-hint">It runs by itself, with nobody watching.</span>
              </span>
            </label>
          </RadioGroup>
        </div>
      </Field>
      {scheduled && (
        <Field id="fset-when-label" label="When">
          <PulseDefaultSelect
            aria-labelledby="fset-when-label"
            options={SCHEDULE_OPTIONS}
            selectedOption={pick(SCHEDULE_OPTIONS, current.id)}
            setSelectedOption={(option: SelectOption | null) => option && setSchedule(option.value)}
          />
          <span className="fset-hint">Next: {current.next}</span>
        </Field>
      )}
    </>
  )
}

/** One step after Start. */
export function StepSettings({
  view,
  ceiling,
  onChange,
  hideDevices = false,
}: {
  view: StepView
  ceiling: number
  onChange: (step: FlowStep) => void
  /** Leaves the devices out, for a builder where the whole flow runs on one device group. */
  hideDevices?: boolean
}) {
  const { step } = view

  if (step.kind === 'script') {
    const { script, group } = view
    return (
      <>
        <Field id="fset-script-label" label="Script">
          <PulseDefaultSelect
            aria-labelledby="fset-script-label"
            getPrefix={scriptRisk}
            options={SCRIPT_OPTIONS}
            placeholder="Choose a script"
            selectedOption={pick(SCRIPT_OPTIONS, step.scriptId)}
            setSelectedOption={(option: SelectOption | null) => onChange({ ...step, scriptId: option?.value })}
          />
          {script && (
            <span className="fset-hint">
              L{script.risk} · {riskLevels[script.risk].label}. {script.description}
            </span>
          )}
        </Field>
        {script && script.risk > ceiling && (
          <Alert variant="informal" title={`Above your risk level (L${ceiling})`} subTitle="Someone allowed has to switch the flow on." />
        )}
        {hideDevices && group && (
          <span className="fset-hint">
            Runs on {group.name}: {devicesWord(group.devices)} today. The devices are set for the whole flow, in the Devices step.
          </span>
        )}
        {!hideDevices && <Field id="fset-group-label" label="Devices">
          <PulseDefaultSelect
            aria-labelledby="fset-group-label"
            options={GROUP_OPTIONS}
            placeholder="Choose a device group"
            selectedOption={pick(GROUP_OPTIONS, step.groupId)}
            setSelectedOption={(option: SelectOption | null) => onChange({ ...step, groupId: option?.value })}
          />
          {group && (
            <div className="fset-group">
              <span className="fset-group-count">
                {devicesWord(group.devices)} today
                {group.offline > 0 && <span className="fset-hint"> · {count(group.offline)} offline now</span>}
              </span>
              <span className="fset-hint">{group.kind === 'rule' ? `${group.rule}. The group is matched again at every run, so the number can change.` : `${group.rule}. It does not change by itself.`}</span>
            </div>
          )}
        </Field>}
      </>
    )
  }

  if (step.kind === 'condition') {
    const before = view.number === 1 ? 'the start' : `step ${view.number - 1}`
    return (
      <Field id="fset-when-label" label={`Go on only if ${before}`}>
        <div className="fset-radios">
          <RadioGroup aria-labelledby="fset-when-label" value={step.when} onChange={(when: 'succeeded' | 'failed') => onChange({ ...step, when })}>
            <label className="fset-radio" htmlFor="fset-when-succeeded">
              <PulseRadioInput aria-label="Succeeded" id="fset-when-succeeded" value="succeeded" />
              <span>Succeeded</span>
            </label>
            <label className="fset-radio" htmlFor="fset-when-failed">
              <PulseRadioInput aria-label="Failed" id="fset-when-failed" value="failed" />
              <span>Failed</span>
            </label>
          </RadioGroup>
        </div>
        <span className="fset-hint">If not, the flow stops here and notifies its owner. It is checked on each device by itself.</span>
      </Field>
    )
  }

  return (
    <Field id="fset-approver-label" label="Who approves">
      <PulseDefaultSelect
        aria-labelledby="fset-approver-label"
        options={APPROVER_OPTIONS}
        placeholder="Choose a person"
        selectedOption={pick(APPROVER_OPTIONS, step.approverId)}
        setSelectedOption={(option: SelectOption | null) => onChange({ ...step, approverId: option?.value })}
      />
      <span className="fset-hint">The run waits here until they answer. If they reject, the flow stops and notifies its owner.</span>
    </Field>
  )
}

/** The frame of the settings: a title, the fields, and the actions at the bottom. */
export function SettingsPanel({
  title,
  onClose,
  onRemove,
  children,
}: {
  title: string
  onClose: () => void
  /** Missing for the Start step, which cannot be removed. */
  onRemove?: () => void
  children: ReactNode
}) {
  return (
    <aside aria-label={title} className="fset">
      <header className="fset-head">
        <h2 className="fset-title">{title}</h2>
        <PulseIconButton aria-label="Close step settings" icon={Icons.X} onClick={onClose} size="small" variant="standard-ghost" />
      </header>
      <div className="fset-body">{children}</div>
      <footer className="fset-foot">
        {onRemove && (
          <PulseButton leftIcon={Icons.Trash2} onClick={onRemove} variant="destructive-ghost">
            Remove step
          </PulseButton>
        )}
        <span className="fset-spacer" />
        <PulseButton onClick={onClose} variant="standard-secondary">
          Done
        </PulseButton>
      </footer>
    </aside>
  )
}
