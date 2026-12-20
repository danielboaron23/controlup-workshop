import type { ComponentType } from 'react'

/** The compiled app-shell prototype from the design export. Only AssistantPanel is used. */
declare const InnerPageProto: {
  AssistantPanel: ComponentType<{
    glow?: string
    glowCursorSize?: number
    glowCursorTrail?: number
    historyView?: boolean
    panelView?: string
    sendAnimation?: string
    onClose?: () => void
    onPos?: (position: string) => void
  }>
  [name: string]: unknown
}
export default InnerPageProto
