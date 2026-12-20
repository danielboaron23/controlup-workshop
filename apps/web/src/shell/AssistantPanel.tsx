// The AI Assistant panel.
//
// This is the one part of the app that is not readable source: it runs the compiled panel
// from the design export (see scripts/build-vendor.mjs for why). To change how it looks,
// override its .ai-* classes in assistant-panel.css. To change what it does, it would have
// to be rewritten first.
import { Icons } from '@cu/ui-kit'
import { type ComponentProps, useLayoutEffect } from 'react'
import './vendor/assistant-panel.css'
import './assistant-panel.css'
import InnerPageProto from './vendor/assistant-panel.js'

/** The settings the design uses for the panel (the canvas calls these "glow" props). */
const DESIGN = {
  glow: 'fixed-bottom',
  glowCursorSize: 90,
  glowCursorTrail: 3,
  historyView: true,
  panelView: 'chat',
  sendAnimation: 'today',
}

/** Flags and variables the panel's stylesheet reads from <body>. */
const BODY_DATA = { aiSnake: 'false', aiNudge: 'false', aiSendLift: 'false', aiCState: 'auto' }
const BODY_VARS = { '--g-w': 47, '--g-h': 58, '--g-x': 65, '--g-y': 62, '--g-soft': 82, '--g-rot': 7, '--g-lobe2': 0, '--g-top': 100 }

export function AssistantPanel({ onClose, onPositionChange }: { onClose: () => void; onPositionChange: (position: string) => void }) {
  useLayoutEffect(() => {
    for (const [name, value] of Object.entries(BODY_DATA)) document.body.dataset[name] = value
    for (const [name, value] of Object.entries(BODY_VARS)) document.body.style.setProperty(name, String(value))
    return () => {
      for (const name of Object.keys(BODY_DATA)) delete document.body.dataset[name]
      for (const name of Object.keys(BODY_VARS)) document.body.style.removeProperty(name)
    }
  }, [])
  return <InnerPageProto.AssistantPanel {...DESIGN} onClose={onClose} onPos={onPositionChange} />
}

/** The assistant's sparkle icon, filled with the brand gradient that AiGradient defines. */
export function SparkIcon(props: ComponentProps<'svg'>) {
  return <Icons.Sparks {...props} className={`${props.className ?? ''} ai-sparkle`} />
}

const GRADIENT_STOPS: [offset: string, color: string][] = [
  ['5.51%', 'var(--color-fill-brand-pink)'],
  ['13.64%', '#e80a5e'],
  ['21.77%', '#ee1e59'],
  ['29.89%', '#f63251'],
  ['38.02%', '#fe4847'],
  ['46.15%', '#ff5f3b'],
  ['54.27%', 'var(--color-fill-brand-orange)'],
  ['62.4%', '#ff8a21'],
  ['70.53%', '#ff9c14'],
  ['78.65%', '#ffab07'],
  ['86.78%', '#ffb501'],
  ['94.9%', 'var(--color-fill-brand-gold)'],
]

/** Invisible. Defines the pink-to-gold gradient the sparkle icon is painted with. */
export function AiGradient() {
  return (
    <svg aria-hidden height="0" width="0" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="pulse-ai-gradient" x1="0.1" x2="0.9" y1="0.2" y2="0.8">
          {GRADIENT_STOPS.map(([offset, color]) => (
            <stop key={offset} offset={offset} style={{ stopColor: color }} />
          ))}
        </linearGradient>
      </defs>
    </svg>
  )
}
