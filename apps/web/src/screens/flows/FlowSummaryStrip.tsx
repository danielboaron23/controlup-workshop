// The flow's summary: what it runs, on how many devices today, how many are offline now, its
// highest risk level and when it starts. It is worked out again after every change, and it
// marks what the last change did ("was 412 devices"), so a change in the flow is seen where
// it matters and not only on the step that was edited.
import { riskLevels } from '@controlup/data'
import { Icons, PulseBadge } from '@cu/ui-kit'
import { type ReactNode, useState } from 'react'
import { RiskBadge } from '../../components/RiskBadge'
import { count, devicesWord, type FlowSummary } from './flow-model'

interface Fact {
  key: string
  label: string
  /** The value as text: what is compared to find a change, and what "was …" shows. */
  text: string
  /** The value as it is drawn, when it is more than text. */
  value?: ReactNode
  note: string
  /** The fact has something that needs the builder's attention. */
  warn?: boolean
}

function facts(summary: FlowSummary, ceiling: number, active: boolean): Fact[] {
  const { scripts, groups, devices, offline, risk, riskStep, next } = summary
  const unsetSteps = summary.steps.filter((view) => view.step.kind === 'script' && !view.group)
  return [
    {
      key: 'runs',
      label: 'Runs',
      text: scripts.length ? `${scripts.length} ${scripts.length === 1 ? 'script' : 'scripts'}` : 'No script yet',
      note: scripts.length ? scripts.map((script) => script.name).join(', ') : 'Add a step that runs a script',
      warn: !scripts.length,
    },
    {
      key: 'devices',
      label: 'On',
      text: groups.length ? `${devicesWord(devices)} today` : 'No devices yet',
      note: unsetSteps.length
        ? `Not chosen in step ${unsetSteps.map((view) => view.number).join(', ')}`
        : groups.length === 1
          ? `${groups[0].name}. ${groups[0].kind === 'rule' ? 'Matched again at every run' : 'A fixed list'}`
          : groups.length
            ? `${groups.length} groups: ${groups.map((group) => group.name).join(', ')}`
            : 'Choose devices in a script step',
      warn: !groups.length || unsetSteps.length > 0,
    },
    {
      key: 'offline',
      label: 'Offline now',
      text: groups.length ? (offline === devices && devices > 0 ? `All ${count(offline)}` : count(offline)) : '—',
      note: !groups.length ? 'Known once devices are chosen' : offline ? 'A run does not reach them. They are counted apart from failures' : 'Every device is online',
      warn: devices > 0 && offline === devices,
    },
    {
      key: 'risk',
      label: 'Highest risk',
      text: risk === null ? '—' : `L${risk} ${riskLevels[risk].label}`,
      value:
        risk === null ? undefined : (
          <span className="fsum-risk">
            <RiskBadge level={risk} />
            {riskLevels[risk].label}
          </span>
        ),
      note: risk === null ? 'Set by the riskiest script' : summary.aboveCeiling ? `Above your level (L${ceiling}). Step ${riskStep?.number}: ${riskStep?.script?.name}` : `Step ${riskStep?.number}: ${riskStep?.script?.name}`,
      warn: summary.aboveCeiling,
    },
    {
      key: 'starts',
      label: 'Starts',
      text: summary.starts,
      note: next ? (active ? `Next run: ${next}` : `First run after switching on: ${next}`) : 'When someone presses Run now',
    },
  ]
}

const signature = (list: Fact[]) => list.map((fact) => fact.text).join('|')

export function FlowSummaryStrip({ summary, ceiling, active }: { summary: FlowSummary; ceiling: number; active: boolean }) {
  const list = facts(summary, ceiling, active)

  // Remember the values from before the last change, to mark what that change did.
  const [seen, setSeen] = useState(list)
  const [was, setWas] = useState<Record<string, string>>({})
  if (signature(list) !== signature(seen)) {
    const changed: Record<string, string> = {}
    list.forEach((fact, index) => {
      if (fact.text !== seen[index].text) changed[fact.key] = seen[index].text
    })
    setWas(changed)
    setSeen(list)
  }

  const changedFacts = list.filter((fact) => fact.key in was)
  const announcement = changedFacts.length ? `Summary updated. ${changedFacts.map((fact) => `${fact.label}: ${fact.text}, was ${was[fact.key]}`).join('. ')}.` : ''

  return (
    <section aria-label="What this flow does" className="fsum">
      <dl className="fsum-facts">
        {list.map((fact) => (
          <div className={`fsum-fact${fact.key in was ? ' is-changed' : ''}`} key={fact.key}>
            <dt className="fsum-label">
              {fact.warn && <Icons.TriangleAlertLucide aria-label="Needs attention" className="fsum-warn" role="img" />}
              {fact.label}
            </dt>
            <dd className="fsum-value">
              <span className="fsum-number">{fact.value ?? fact.text}</span>
              {fact.key in was && (
                <span className="fsum-was">
                  <PulseBadge size="tiny" variant="standard-primary">
                    Changed
                  </PulseBadge>
                  was {was[fact.key]}
                </span>
              )}
              <span className="fsum-note">{fact.note}</span>
            </dd>
          </div>
        ))}
      </dl>
      <span aria-live="polite" className="fsum-live">
        {announcement}
      </span>
    </section>
  )
}
