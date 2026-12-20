// Small layout helpers for the Storybook pages. Not used by the app.
import type { ReactNode } from 'react'

/** A story page: a title, one or two sentences of guidance, then sections. */
export function Page({ title, lead, children }: { title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <div className="sb-page">
      <header className="sb-intro">
        <h1 className="sb-title">{title}</h1>
        {lead && <p className="sb-lead">{lead}</p>}
      </header>
      {children}
    </div>
  )
}

export function Section({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="sb-section">
      <h2 className="sb-section-title">{title}</h2>
      {note && <p className="sb-note">{note}</p>}
      {children}
    </section>
  )
}

export const Row = ({ children }: { children: ReactNode }) => <div className="sb-row">{children}</div>
export const Stack = ({ children }: { children: ReactNode }) => <div className="sb-stack">{children}</div>
export const Code = ({ children }: { children: ReactNode }) => <code className="sb-code">{children}</code>

/** One labelled example. */
export function Example({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`sb-stack${wide ? ' sb-stretch' : ''}`}>
      {children}
      <Code>{label}</Code>
    </div>
  )
}
