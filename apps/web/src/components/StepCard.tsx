// One step of a flow, on the line that joins the steps: a number on the line, and a Pulse
// Card beside it. The builder uses it with a menu and a click that opens the step's
// settings. A run result uses the same card, read-only, with the step's status.
//
// The card itself is Pulse's Card. What is added here is the numbered line (see
// step-card.css) and the way a step is opened.
import { Card, type Icons } from '@cu/ui-kit'
import type { ReactNode } from 'react'
import { RiskBadge } from './RiskBadge'
import './step-card.css'

type Icon = (typeof Icons)[keyof typeof Icons]

/** The list the steps sit in. It draws the line between them. */
export function StepList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ol aria-label={label} className="steps">
      {children}
    </ol>
  )
}

export function StepCard({
  marker,
  icon,
  title,
  detail,
  risk,
  badge,
  actions,
  selected = false,
  onOpen,
  children,
}: {
  /** What stands on the line: the step's number, or an icon for the Start step. */
  marker: ReactNode
  icon: Icon
  title: string
  /** The second line: where it runs, or what happens if it does not pass. */
  detail?: string
  /** The script's risk level, for a step that runs a script. */
  risk?: number
  /** A status badge: "Not finished" in the builder, the step's result in a run. */
  badge?: ReactNode
  /** Buttons at the end of the card, for example the step's menu. */
  actions?: ReactNode
  selected?: boolean
  /** Opens the step's settings. Clicking the card does the same as its Edit button. */
  onOpen?: () => void
  children?: ReactNode
}) {
  return (
    <li className={`step${selected ? ' is-selected' : ''}`} aria-current={selected ? 'step' : undefined}>
      <span aria-hidden className="step-marker">
        {marker}
      </span>
      {/* The click on the card is a shortcut for the mouse. The Edit button in `actions` is the control. */}
      <div className={`step-card${onOpen ? ' is-clickable' : ''}`} onClick={onOpen}>
        <Card
          prefixIcon={icon}
          titleText={title}
          titleTag="h3"
          truncateTitle
          subtitleText={detail}
          titleSuffix={
            (risk !== undefined || badge) && (
              <span className="step-badges">
                {risk !== undefined && <RiskBadge level={risk} />}
                {badge}
              </span>
            )
          }
          suffixContent={actions && <span className="step-actions" onClick={(event) => event.stopPropagation()}>{actions}</span>}
        >
          {children}
        </Card>
      </div>
    </li>
  )
}
