// "Ask someone to switch it on": the way forward for a user whose risk level is below the
// flow's. They pick a person who is allowed, and that person gets the flow's summary.
import { type Flow, flowApprovers, riskLevels } from '@controlup/data'
import { PulseButton, PulseDefaultSelect, PulseModal, PulseTextarea } from '@cu/ui-kit'
import { useState } from 'react'
import { RiskBadge } from '../../components/RiskBadge'
import { devicesWord, type FlowSummary } from './flow-model'

interface SelectOption {
  value: string
  label: string
}

export function AskDialog({
  flow,
  summary,
  ceiling,
  isOpen,
  onClose,
  onSend,
}: {
  flow: Flow
  summary: FlowSummary
  ceiling: number
  isOpen: boolean
  onClose: () => void
  onSend: (approverId: string) => void
}) {
  const risk = summary.risk ?? 0
  // Only people who may run this flow's highest level can switch it on.
  const options: SelectOption[] = flowApprovers.filter((person) => person.ceiling >= risk).map((person) => ({ value: person.id, label: `${person.name} · ${person.role} · up to L${person.ceiling}` }))
  const [picked, setPicked] = useState<SelectOption | null>(null)
  const [note, setNote] = useState('')
  const person = picked ?? options[0] ?? null

  return (
    <PulseModal isOpen={isOpen} onClose={onClose}>
      <PulseModal.Header title="Ask someone to switch it on" />
      <PulseModal.Body>
        <div className="fask">
          <p className="fask-text">
            “{flow.name}” runs a script at L{risk}. You can switch on flows up to L{ceiling}, so someone who is allowed has to do it.
          </p>
          <dl className="fask-summary" aria-label="What they will get">
            <div>
              <dt>Runs</dt>
              <dd>{summary.scripts.map((script) => script.name).join(', ')}</dd>
            </div>
            <div>
              <dt>On</dt>
              <dd>
                {devicesWord(summary.devices)} today · {summary.groups.map((group) => group.name).join(', ')}
              </dd>
            </div>
            <div>
              <dt>Highest risk</dt>
              <dd className="fask-risk">
                <RiskBadge level={risk} />
                {riskLevels[risk].label}
              </dd>
            </div>
            <div>
              <dt>Starts</dt>
              <dd>{summary.starts}</dd>
            </div>
          </dl>
          <div className="fset-field">
            <span className="fset-label" id="fask-who-label">
              Who to ask
            </span>
            <PulseDefaultSelect aria-labelledby="fask-who-label" options={options} selectedOption={person} setSelectedOption={setPicked} />
          </div>
          <div className="fset-field">
            <label className="fset-label" htmlFor="fask-note">
              Note (optional)
            </label>
            <PulseTextarea aria-label="Note" id="fask-note" minRows={2} onValueChange={setNote} placeholder="Why this flow is needed" value={note} />
          </div>
        </div>
      </PulseModal.Body>
      <PulseModal.Footer>
        <PulseButton onClick={onClose} variant="standard-secondary">
          Cancel
        </PulseButton>
        <PulseButton disabled={!person} onClick={() => person && onSend(person.value)} variant="standard-primary">
          Send request
        </PulseButton>
      </PulseModal.Footer>
    </PulseModal>
  )
}
