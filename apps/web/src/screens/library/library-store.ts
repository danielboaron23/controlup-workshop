// The scripts the Library shows, for this visit. Deleting a script removes it here,
// so it stays gone while you move around the app, and comes back when you reload.
import { type Script, scripts as seedScripts } from '@controlup/data'
import { useSyncExternalStore } from 'react'

let deletedIds: string[] = []
let visible: Script[] = seedScripts
const listeners = new Set<() => void>()

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export function deleteScript(id: string) {
  deletedIds = [...deletedIds, id]
  visible = seedScripts.filter((script) => !deletedIds.includes(script.id))
  listeners.forEach((notify) => notify())
}

const NONE: Script[] = []

/** `dataState` 'empty' is a tenant with no scripts at all. */
export function useLibraryScripts(dataState: 'scripts' | 'empty'): Script[] {
  const scripts = useSyncExternalStore(subscribe, () => visible)
  return dataState === 'empty' ? NONE : scripts
}

/** Finds a script by id, deleted ones included (a dialog may still be showing it). */
export const findScript = (id: string | undefined) => seedScripts.find((script) => script.id === id) ?? null
