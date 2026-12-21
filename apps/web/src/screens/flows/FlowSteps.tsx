// The flow as ordered steps on one line: the Start step first, then each step, with a "+"
// between them and at the end. Clicking a step opens its settings beside the flow.
import { type Flow, type FlowStep, type FlowStepKind, stepTypes } from '@controlup/data'
import { Icons, Menu, PulseBadge, PulseIconButton } from '@cu/ui-kit'
import { StepCard, StepList } from '../../components/StepCard'
import type { FlowSummary } from './flow-model'
import { START, STEP_ICON } from './step-kinds'

const NotFinished = () => (
  <PulseBadge prefixIcon={Icons.TriangleAlertLucide} size="medium" variant="neutral-outline">
    Not finished
  </PulseBadge>
)

/** The step types, actions first and flow control after a divider. */
function StepTypeItems({ idPrefix, onAdd }: { idPrefix: string; onAdd: (kind: FlowStepKind) => void }) {
  const actions = stepTypes.filter((type) => type.group === 'Action')
  const control = stepTypes.filter((type) => type.group === 'Flow control')
  const item = (type: (typeof stepTypes)[number]) => (
    <Menu.Item id={`${idPrefix}-${type.kind}`} key={type.kind} label={type.label} onClick={() => onAdd(type.kind)} prefixIcon={STEP_ICON[type.kind]} />
  )
  return (
    <>
      {actions.map(item)}
      <Menu.Divider />
      {control.map(item)}
    </>
  )
}

export function FlowSteps({
  flow,
  summary,
  readOnly = false,
  hideStart = false,
  selected,
  onSelect,
  onAdd,
  onMove,
  onRemove,
}: {
  flow: Flow
  summary: FlowSummary
  /** Shows the steps with nothing to change: no Edit, no menu and no "Add step". */
  readOnly?: boolean
  /** Leaves the Start step out, for a builder that asks what starts the flow somewhere else. */
  hideStart?: boolean
  /** The id of the open step, START for the Start step, or null. */
  selected: string | null
  onSelect: (stepId: string) => void
  /** Adds a step of this kind at this position in the list. */
  onAdd: (kind: FlowStepKind, at: number) => void
  onMove: (step: FlowStep, by: -1 | 1) => void
  onRemove: (step: FlowStep) => void
}) {
  const scheduled = flow.trigger.kind === 'schedule'
  const last = summary.steps.length - 1

  return (
    <StepList label="Steps of this flow">
      {!hideStart && (
        <StepCard
          marker={scheduled ? <Icons.Clock /> : <Icons.PlayLucide />}
          icon={scheduled ? Icons.Clock : Icons.PlayLucide}
          title={flow.trigger.kind === 'schedule' ? `Start: ${flow.trigger.label.charAt(0).toLowerCase()}${flow.trigger.label.slice(1)}` : 'Start: by hand'}
          detail={flow.trigger.kind === 'schedule' ? `Runs by itself. Next: ${flow.trigger.next}` : 'Runs when someone presses Run now'}
          selected={!readOnly && selected === START}
          onOpen={readOnly ? undefined : () => onSelect(START)}
          actions={readOnly ? undefined : <PulseIconButton aria-label="Edit the Start step" icon={Icons.Pencil} onClick={() => onSelect(START)} size="small" variant="standard-ghost" />}
        />
      )}

      {summary.steps.map((view, index) => {
        const name = `step ${view.number}`
        return (
          <StepCard
            key={view.step.id}
            marker={view.number}
            icon={STEP_ICON[view.step.kind]}
            title={view.title}
            detail={view.detail}
            risk={view.script?.risk}
            badge={view.missing ? <NotFinished /> : undefined}
            selected={!readOnly && selected === view.step.id}
            onOpen={readOnly ? undefined : () => onSelect(view.step.id)}
            actions={
              readOnly ? undefined : <>
                <PulseIconButton aria-label={`Edit ${name}`} icon={Icons.Pencil} onClick={() => onSelect(view.step.id)} size="small" variant="standard-ghost" />
                <Menu.Root>
                  <Menu.IconButtonTrigger aria-label={`More actions for ${name}`} icon={Icons.Ellipsis} size="small" variant="standard-ghost" />
                  <Menu.Popover placement="bottom-end">
                    <Menu.List aria-label={`More actions for ${name}`}>
                      {index > 0 && <Menu.Item id={`up-${view.step.id}`} label="Move up" onClick={() => onMove(view.step, -1)} prefixIcon={Icons.ArrowUpLucide} />}
                      {index < last && <Menu.Item id={`down-${view.step.id}`} label="Move down" onClick={() => onMove(view.step, 1)} prefixIcon={Icons.ArrowDownLucide} />}
                      <Menu.Item id={`remove-${view.step.id}`} label="Remove step" onClick={() => onRemove(view.step)} prefixIcon={Icons.Trash2} variant="destructive" />
                    </Menu.List>
                  </Menu.Popover>
                </Menu.Root>
              </>
            }
          />
        )
      })}

      {!readOnly && <li className="step step-add">
        <span aria-hidden className="step-marker">
          <Icons.Plus />
        </span>
        <Menu.Root>
          <Menu.ButtonTrigger leftIcon={Icons.Plus} rightIcon={Icons.ChevronDown} variant="standard-secondary">
            Add step
          </Menu.ButtonTrigger>
          <Menu.Popover placement="bottom-start">
            <Menu.List aria-label="Add step">
              <StepTypeItems idPrefix="add-end" onAdd={(kind) => onAdd(kind, flow.steps.length)} />
            </Menu.List>
          </Menu.Popover>
        </Menu.Root>
      </li>}
    </StepList>
  )
}
