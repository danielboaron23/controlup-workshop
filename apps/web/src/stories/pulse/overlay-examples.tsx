// The examples behind three story pages: Tooltip and popover, Modal, Side panel.
import { ConfirmationModal, HoverTooltip, Icons, PulseBadge, PulseButton, PulseIconButton, PulseModal, PulsePopover, PulseSidePanel } from '@cu/ui-kit'
import { type Ref, useRef, useState } from 'react'
import { Example, Page, Row, Section } from '../story-ui'

export function TooltipAndPopover() {
  const [open, setOpen] = useState(false)
  const anchor = useRef(null)
  return (
    <Page title="Tooltip and popover" lead="A tooltip explains on hover and holds only text. A popover opens on click and can hold anything.">
      <Section
        title="HoverTooltip"
        note="Its child is a function. It gets a ref, and you put that ref on the element the tooltip belongs to. Hover the examples."
      >
        <Row>
          {['top', 'right', 'bottom', 'left'].map((placement) => (
            <HoverTooltip content="Risk level 2 of 5: Service restarts and cleanup" key={placement} placement={placement}>
              {(ref: Ref<HTMLSpanElement>) => (
                <span ref={ref}>
                  <PulseBadge variant="warning-secondary">{placement}</PulseBadge>
                </span>
              )}
            </HoverTooltip>
          ))}
        </Row>
      </Section>
      <Section title="PulsePopover" note="You keep the open state. reference is a ref to the element it opens next to.">
        <Row>
          <PulseBadge aria-expanded={open} onClick={() => setOpen(!open)} reference={anchor} size="small" suffixIcon={Icons.ChevronDown} variant="neutral-secondary">
            +3
          </PulseBadge>
          <PulsePopover onClose={() => setOpen(false)} opened={open} placement="bottom-start" reference={anchor}>
            <div className="sb-stack sb-stretch" role="dialog" aria-label="Additional values" style={{ minWidth: 240 }}>
              <div className="sb-row" style={{ justifyContent: 'space-between' }}>
                <strong>Additional values (3)</strong>
                <PulseIconButton aria-label="Close" icon={Icons.X} onClick={() => setOpen(false)} size="small" variant="standard-ghost" />
              </div>
              <Row>
                {['Citrix', 'VDI', 'Troubleshooting'].map((tag) => (
                  <PulseBadge key={tag} size="small" variant="neutral-secondary">
                    {tag}
                  </PulseBadge>
                ))}
              </Row>
            </div>
          </PulsePopover>
        </Row>
      </Section>
    </Page>
  )
}

export function Modals() {
  const [open, setOpen] = useState<'modal' | 'confirm' | 'destructive' | null>(null)
  const close = () => setOpen(null)
  return (
    <Page title="Modal" lead="A dialog over the page. ConfirmationModal is the ready-made yes/no; PulseModal is the empty frame for anything bigger.">
      <Section title="ConfirmationModal" note='A question, a short consequence, two buttons. variant="destructive" makes the confirm button red: use it when the action deletes.'>
        <Row>
          <Example label="default">
            <PulseButton onClick={() => setOpen('confirm')} variant="standard-secondary">
              Open confirmation
            </PulseButton>
          </Example>
          <Example label='variant="destructive"'>
            <PulseButton onClick={() => setOpen('destructive')} variant="destructive-secondary">
              Open delete confirmation
            </PulseButton>
          </Example>
        </Row>
      </Section>
      <Section title="PulseModal" note="Header, Body and Footer. Give it a className to set its size.">
        <Row>
          <PulseButton onClick={() => setOpen('modal')} variant="standard-secondary">
            Open modal
          </PulseButton>
        </Row>
      </Section>

      <ConfirmationModal
        cancelText="Keep editing"
        confirmText="Leave"
        description="Your changes to this script will be lost."
        isOpen={open === 'confirm'}
        onCancel={close}
        onClose={close}
        onConfirm={close}
        title="Leave without saving?"
      />
      <ConfirmationModal
        cancelText="Cancel"
        confirmText="Delete script"
        description="“Clear Teams cache” will be permanently deleted. This can’t be undone."
        isOpen={open === 'destructive'}
        onCancel={close}
        onClose={close}
        onConfirm={close}
        title="Delete script?"
        variant="destructive"
      />
      <PulseModal isOpen={open === 'modal'} onClose={close}>
        <PulseModal.Header title="Import from ControlUp library" />
        <PulseModal.Body>
          <p className="sb-note">Anything can go in the body. See Product → Screens → Library: import from library for a full example.</p>
        </PulseModal.Body>
        <PulseModal.Footer>
          <PulseButton onClick={close} variant="standard-secondary">
            Cancel
          </PulseButton>
          <PulseButton onClick={close} variant="standard-primary">
            Import script
          </PulseButton>
        </PulseModal.Footer>
      </PulseModal>
    </Page>
  )
}

export function SidePanels() {
  const [open, setOpen] = useState(false)
  return (
    <Page title="Side panel" lead="A panel that slides in from the right and keeps the page behind it visible. Use it for a task that belongs to one item in a list, such as running one script.">
      <Section title="PulseSidePanel" note="Header, Body and Footer. overlay dims the page behind it.">
        <Row>
          <PulseButton onClick={() => setOpen(true)} variant="standard-secondary">
            Open side panel
          </PulseButton>
        </Row>
      </Section>
      <PulseSidePanel isOpen={open} onClose={() => setOpen(false)} overlay>
        <PulseSidePanel.Header title="Run Clear Teams cache" />
        <PulseSidePanel.Body>
          <p className="sb-note">Anything can go in the body. See Product → Screens → Library: run panel for a full example.</p>
        </PulseSidePanel.Body>
        <PulseSidePanel.Footer>
          <div className="sb-row" style={{ justifyContent: 'flex-end' }}>
            <PulseButton onClick={() => setOpen(false)} variant="standard-secondary">
              Cancel
            </PulseButton>
            <PulseButton onClick={() => setOpen(false)} variant="standard-primary">
              Run
            </PulseButton>
          </div>
        </PulseSidePanel.Footer>
      </PulseSidePanel>
    </Page>
  )
}

