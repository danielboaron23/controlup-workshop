// The product's navigation: the side menu, and the tabs each page has.
// `icon` is the name of a Pulse icon (see Icons in @cu/ui-kit).

export interface NavPage {
  id: string
  label: string
  /** Tab labels, in order. A page with no tabs has none. */
  tabs?: string[]
}

export interface NavGroup extends NavPage {
  icon?: string
  /** A group with items opens a sub-menu. Without items it is a page itself. */
  items?: NavPage[]
}

/** The top part of the side menu. */
export const mainNav: NavGroup[] = [
  { icon: 'House', id: 'home', label: 'Home' },
  {
    icon: 'BrainCircuit',
    id: 'intelligence',
    label: 'Intelligence',
    items: [{ id: 'dashboards', label: 'Dashboards', tabs: ['My Dashboards', 'Shared Dashboards', 'Dashboards Gallery'] }],
  },
  { icon: 'MonitorLucide', id: 'devices', label: 'Devices', tabs: ['Overview', 'Details', 'Reports'] },
  { icon: 'GitCompare', id: 'workflows', label: 'Workflows', tabs: ['Overview', 'Flows', 'Templates', 'Forms', 'Scripts (Future)'] },
]

/** The bottom part of the side menu. */
export const footerNav: NavGroup[] = [
  {
    icon: 'ListChecks',
    id: 'operations',
    label: 'Operations',
    items: [
      { id: 'connections', label: 'Integrations', tabs: ['Library', 'Connections', 'Custom Integrations'] },
      { id: 'agents', label: 'Agents', tabs: ['Overview', 'Deployments'] },
      { id: 'policies', label: 'Policies', tabs: ['Patch & Vulnerabilities', 'Software', 'Configurations'] },
      { id: 'library', label: 'Library', tabs: ['App Catalog', 'Scripts', 'Bundles (future)'] },
      { id: 'events', label: 'Events', tabs: ['Overview', 'Details', 'Alert Rules', 'Anomalies', 'Insights'] },
      { id: 'audit-log', label: 'Audit logs' },
    ],
  },
  { icon: 'SettingsLucide', id: 'settings', label: 'Settings' },
]

/** What the side menu shows after clicking Settings. */
export const settingsNav: NavGroup[] = [
  {
    id: 'general-setting',
    label: 'General Setting',
    items: [
      { id: 'user-settings', label: 'User Settings' },
      { id: 'roles', label: 'Roles' },
      { id: 'subscription', label: 'Subscription' },
      { id: 'saml-sso', label: 'SAML Single Sign-On' },
      { id: 'settings-integrations', label: 'Integrations' },
      { id: 'session-timeout', label: 'Session Timeout' },
      { id: 'security', label: 'Security' },
      { id: 'tags-management', label: 'Tags Management' },
    ],
  },
  {
    id: 'product-setting',
    label: 'Product Setting',
    items: [
      { id: 'connect', label: 'Connect' },
      { id: 'settings-workflows', label: 'Workflows' },
      { id: 'settings-employees', label: 'Employees' },
      { id: 'enrich', label: 'Enrich' },
      { id: 'settings-applications', label: 'Applications' },
      { id: 'settings-devices', label: 'Devices' },
      { id: 'settings-daas-iq', label: 'DaaS IQ' },
      { id: 'virtual-expert', label: 'Virtual Expert' },
      { id: 'settings-vdi', label: 'VDI' },
    ],
  },
]

/** The page the app opens on. */
export const defaultPageId = 'library'
export const defaultTabByPage: Record<string, string> = { library: 'Scripts' }

export interface PageInfo {
  id: string
  label: string
  /** The menu group the page sits under, for the breadcrumb. */
  group: string
  tabs: string[]
  /** The other pages in the same group, for the breadcrumb's page switcher. */
  siblings: NavPage[]
  /** True for a top-level page with no group above it, such as Home. */
  standalone: boolean
}

const pages = new Map<string, PageInfo>()
for (const group of [...mainNav, ...footerNav]) {
  if (group.items) {
    for (const item of group.items) {
      pages.set(item.id, { id: item.id, label: item.label, group: group.label, tabs: item.tabs ?? [], siblings: group.items, standalone: false })
    }
  } else if (group.id !== 'settings') {
    pages.set(group.id, { id: group.id, label: group.label, group: group.label, tabs: group.tabs ?? [], siblings: [], standalone: true })
  }
}
for (const group of settingsNav) {
  for (const item of group.items ?? []) {
    pages.set(item.id, { id: item.id, label: item.label, group: 'Settings', tabs: [], siblings: group.items ?? [], standalone: false })
  }
}

/** Every page the side menu can open, by id. */
export function findPage(id: string): PageInfo | undefined {
  return pages.get(id)
}
