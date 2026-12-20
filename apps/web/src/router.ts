// A tiny hash router: enough for a demo app, no dependency.
//
//   #/library/scripts                    a page and one of its tabs
//   #/library/scripts/new                the New script form
//   #/library/scripts?run=GSL-100231     …with the Run panel open for a script
//   #/library/scripts?delete=GSL-100231  …with the delete confirmation open
//   #/library/scripts?import=1           …with the Import from ControlUp library dialog open
//   #/library/scripts?data=empty         …as a tenant that has no scripts yet
//   #/library/scripts?ceiling=5          …as a user allowed to run up to risk level 5
import { dataState, defaultPageId, defaultTabByPage, findPage, runCeiling } from '@controlup/data'
import { useSyncExternalStore } from 'react'

export interface Route {
  /** The page selected in the side menu (see packages/data/src/nav.ts). */
  pageId: string
  /** The selected tab's label. Empty when the page has no tabs. */
  tab: string
  /** 'new-script' is the New script form, which sits under Library → Scripts. */
  view: 'page' | 'new-script'
  /** The id of the script whose Run panel is open. */
  run?: string
  /** The id of the script waiting for a delete confirmation. */
  deleteId?: string
  importOpen: boolean
  dataState: 'scripts' | 'empty'
  runCeiling: number
}

export const slug = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

export function parseRoute(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?')
  const [, pageSegment, tabSegment, viewSegment] = path.split('/')
  const params = new URLSearchParams(query)

  const page = findPage(pageSegment ?? '') ?? findPage(defaultPageId)!
  const wantedTab = tabSegment ?? slug(defaultTabByPage[page.id] ?? '')
  const tab = page.tabs.find((label) => slug(label) === wantedTab) ?? page.tabs[0] ?? ''

  const ceiling = Number(params.get('ceiling'))
  return {
    pageId: page.id,
    tab,
    view: page.id === 'library' && tab === 'Scripts' && viewSegment === 'new' ? 'new-script' : 'page',
    run: params.get('run') ?? undefined,
    deleteId: params.get('delete') ?? undefined,
    importOpen: params.has('import'),
    dataState: params.get('data') === 'empty' ? 'empty' : params.get('data') === 'scripts' ? 'scripts' : dataState,
    runCeiling: params.has('ceiling') && ceiling >= 0 && ceiling <= 5 ? ceiling : runCeiling,
  }
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return parseRoute(hash)
}

type Overlay = { run?: string; deleteId?: string; importOpen?: boolean }

export const href = {
  page: (pageId: string, tab?: string) => `#/${pageId}${tab ? `/${slug(tab)}` : ''}`,
  /** Library → Scripts. Keeps the workshop's ?data= and ?ceiling= overrides when they are set. */
  scripts: (overlay: Overlay = {}) => {
    const params = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
    for (const name of ['run', 'delete', 'import']) params.delete(name)
    if (overlay.run) params.set('run', overlay.run)
    if (overlay.deleteId) params.set('delete', overlay.deleteId)
    if (overlay.importOpen) params.set('import', '1')
    const query = params.toString()
    return `#/library/scripts${query ? `?${query}` : ''}`
  },
  newScript: () => '#/library/scripts/new',
}

// A page with unsaved changes can ask to be warned before the user leaves it.
type LeaveGuard = (to: string) => boolean
let leaveGuard: LeaveGuard | null = null

/** While a guard is set, navigate() asks it first. Return false from it to stay. */
export function setLeaveGuard(guard: LeaveGuard | null) {
  leaveGuard = guard
}

export function navigate(to: string, options: { force?: boolean } = {}) {
  if (!options.force && leaveGuard && !leaveGuard(to)) return
  window.location.hash = to
}
