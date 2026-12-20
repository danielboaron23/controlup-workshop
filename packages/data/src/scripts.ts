// The organization's script library: the rows of Operations → Library → Scripts.
// Mock data from the design export. Edit freely: the app and Storybook read from here.
import type { RiskLevel } from './risk'

export type ScriptType = 'builtin' | 'organization'
export type ScriptLanguage = 'PowerShell' | 'cmd'
export type ParameterType = 'text' | 'number' | 'switch'

export interface ScriptParameter {
  name: string
  type: ParameterType
  /** Text and number parameters keep their default as a string; switches as a boolean. */
  default: string | boolean
  required: boolean
}

export interface Script {
  /** Global Script Library id, shown by "Copy script ID". */
  id: string
  name: string
  description: string
  /** Built-in scripts come from ControlUp; organization scripts were added by this tenant. */
  type: ScriptType
  language: ScriptLanguage
  risk: RiskLevel
  tags: string[]
  /** Who last updated the script. */
  author: string
  /** Relative time, as shown in the "Last updated" column. */
  lastUpdated: string
  /** Relative time, as shown in the "Last run" column. Empty when it never ran. */
  lastRun: string
  /** Device runs in the last 7 days. */
  runs: { running: number; succeeded: number; failed: number; queued: number }
  parameters: ScriptParameter[]
}

export const scripts: Script[] = [
  {
    id: 'GSL-100231',
    name: 'Clear Teams cache',
    description: 'Stops Microsoft Teams (classic and new client) and clears its cache folders to fix sign-in loops, blank windows and high memory use.',
    type: 'builtin',
    language: 'PowerShell',
    risk: 1,
    tags: ['Teams', 'Troubleshooting', 'VDI'],
    author: 'ControlUp',
    lastUpdated: '3w ago',
    lastRun: '2h ago',
    runs: { running: 2, succeeded: 9, failed: 1, queued: 0 },
    parameters: [
      { name: 'ProfilePath', type: 'text', default: '%LOCALAPPDATA%\\Microsoft\\Teams', required: true },
      { name: 'MaxAgeDays', type: 'number', default: '7', required: false },
      { name: 'Force', type: 'switch', default: true, required: false },
    ],
  },
  {
    id: 'GSL-100245',
    name: 'Windows 11 readiness',
    description: 'Checks TPM 2.0, Secure Boot, CPU, RAM and disk against Windows 11 requirements and returns a JSON verdict per device.',
    type: 'builtin',
    language: 'PowerShell',
    risk: 0,
    tags: ['Compliance', 'Migration'],
    author: 'ControlUp',
    lastUpdated: '2mo ago',
    lastRun: '2h ago',
    runs: { running: 0, succeeded: 5, failed: 0, queued: 0 },
    parameters: [],
  },
  {
    id: 'GSL-100112',
    name: 'Restart print spooler',
    description: 'Restarts the Print Spooler service and optionally removes stuck spool files.',
    type: 'builtin',
    language: 'PowerShell',
    risk: 2,
    tags: ['Printing', 'Troubleshooting'],
    author: 'ControlUp',
    lastUpdated: '5d ago',
    lastRun: '2h ago',
    runs: { running: 0, succeeded: 8, failed: 0, queued: 0 },
    parameters: [
      { name: 'RemoveSpoolFiles', type: 'switch', default: false, required: false },
    ],
  },
  {
    id: 'GSL-100078',
    name: 'Collect installed apps',
    description: 'Inventories 64-bit, 32-bit and per-user installed applications and writes them to the installed_apps data index.',
    type: 'builtin',
    language: 'PowerShell',
    risk: 0,
    tags: ['Inventory'],
    author: 'ControlUp',
    lastUpdated: '6w ago',
    lastRun: '2h ago',
    runs: { running: 0, succeeded: 5, failed: 5, queued: 0 },
    parameters: [],
  },
  {
    id: 'GSL-100190',
    name: 'Reset network adapter',
    description: 'Disables and re-enables a network adapter and optionally flushes DNS. The device briefly goes offline.',
    type: 'builtin',
    language: 'PowerShell',
    risk: 3,
    tags: ['Network', 'Troubleshooting'],
    author: 'ControlUp',
    lastUpdated: '11d ago',
    lastRun: '3h ago',
    runs: { running: 0, succeeded: 1, failed: 1, queued: 0 },
    parameters: [
      { name: 'AdapterName', type: 'text', default: 'Ethernet', required: true },
      { name: 'FlushDns', type: 'switch', default: true, required: false },
    ],
  },
  {
    id: 'GSL-100054',
    name: 'Flush DNS cache',
    description: 'Clears the resolver cache and re-registers the device in DNS.',
    type: 'builtin',
    language: 'cmd',
    risk: 1,
    tags: ['Network'],
    author: 'ControlUp',
    lastUpdated: '3w ago',
    lastRun: '30m ago',
    runs: { running: 0, succeeded: 9, failed: 0, queued: 0 },
    parameters: [],
  },
  {
    id: 'GSL-100067',
    name: 'Clear temp files',
    description: 'Removes temp files older than N days, the Windows Update download cache and the recycle bin.',
    type: 'builtin',
    language: 'PowerShell',
    risk: 2,
    tags: ['Storage', 'Cleanup'],
    author: 'ControlUp',
    lastUpdated: '8d ago',
    lastRun: '3d ago',
    runs: { running: 0, succeeded: 3, failed: 1, queued: 0 },
    parameters: [
      { name: 'OlderThanDays', type: 'number', default: '7', required: false },
      { name: 'IncludeRecycleBin', type: 'switch', default: true, required: false },
    ],
  },
  {
    id: 'GSL-100301',
    name: 'Check BitLocker status',
    description: 'Reports BitLocker protection, encryption method and key protectors for every fixed volume.',
    type: 'builtin',
    language: 'PowerShell',
    risk: 0,
    tags: ['Security', 'Compliance'],
    author: 'ControlUp',
    lastUpdated: '4d ago',
    lastRun: '5d ago',
    runs: { running: 0, succeeded: 9, failed: 0, queued: 0 },
    parameters: [],
  },
  {
    id: 'GSL-100155',
    name: 'Gather Citrix Workspace logs',
    description: 'Zips recent Citrix Workspace app logs and copies them to a support share.',
    type: 'builtin',
    language: 'PowerShell',
    risk: 1,
    tags: ['VDI', 'Citrix', 'Diagnostics'],
    author: 'ControlUp',
    lastUpdated: '2w ago',
    lastRun: '6h ago',
    runs: { running: 0, succeeded: 6, failed: 0, queued: 0 },
    parameters: [
      { name: 'DestinationShare', type: 'text', default: '\\\\support\\logs', required: true },
      { name: 'Days', type: 'number', default: '3', required: false },
    ],
  },
  {
    id: 'GSL-ORG-2041',
    name: 'Rotate local admin password',
    description: 'Generates a new local admin password and escrows it to the corporate vault. Uses a vault token secret.',
    type: 'organization',
    language: 'PowerShell',
    risk: 5,
    tags: ['Security'],
    author: 'Dana Cohen',
    lastUpdated: '2d ago',
    lastRun: '30m ago',
    runs: { running: 0, succeeded: 6, failed: 0, queued: 0 },
    parameters: [
      { name: 'VaultTokenSecret', type: 'text', default: '', required: true },
    ],
  },
  {
    id: 'GSL-ORG-2033',
    name: 'Map department drives',
    description: 'Maps H:, S: and P: drives for the signed-in user based on department.',
    type: 'organization',
    language: 'cmd',
    risk: 1,
    tags: [],
    author: 'Avi Peretz',
    lastUpdated: '48d ago',
    lastRun: '8d ago',
    runs: { running: 0, succeeded: 8, failed: 4, queued: 0 },
    parameters: [],
  },
  {
    id: 'GSL-ORG-2052',
    name: 'Force group policy update',
    description: 'Runs gpupdate /force for the chosen target and prints applied GPOs.',
    type: 'organization',
    language: 'cmd',
    risk: 2,
    tags: ['Compliance'],
    author: 'Benjamin Skoda',
    lastUpdated: '6d ago',
    lastRun: '10h ago',
    runs: { running: 0, succeeded: 3, failed: 0, queued: 0 },
    parameters: [
      { name: 'Target', type: 'text', default: 'Computer', required: false },
    ],
  },
  {
    id: 'GSL-ORG-2060',
    name: 'Restart device with user warning',
    description: 'Warns the signed-in user and restarts the device after a delay.',
    type: 'organization',
    language: 'PowerShell',
    risk: 4,
    tags: ['Maintenance'],
    author: 'Maya Chen',
    lastUpdated: '18h ago',
    lastRun: '2d ago',
    runs: { running: 4, succeeded: 0, failed: 1, queued: 0 },
    parameters: [
      { name: 'DelayMinutes', type: 'number', default: '10', required: false },
      { name: 'Message', type: 'text', default: 'Your device will restart soon.', required: false },
    ],
  },
]
