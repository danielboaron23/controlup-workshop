// What the scripts table is given: its rows, and how it is sorted.
import type { Script } from '@controlup/data'

/** One table row: a script, plus what the row's buttons do. */
export interface ScriptRow {
  script: Script
  /** False when the script's risk is above what this user may run. */
  canRun: boolean
  runCeiling: number
  /** Set for a second after "Copy link" or "Copy script ID", to show "Copied!". */
  copied: 'link' | 'id' | null
  onRun: () => void
  onOpenRuns: () => void
  onCopyLink: () => void
  onCopyId: () => void
  onDownload: () => void
  onDelete: () => void
}

export type Sort = { columnKey: string; direction: 'asc' | 'desc' } | null

/** The table opens sorted by risk, lowest first. */
export const INITIAL_SORT: Sort = { columnKey: 'risk', direction: 'asc' }
