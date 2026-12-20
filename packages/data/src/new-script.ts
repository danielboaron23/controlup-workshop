// What the New script form starts with.
import type { ParameterType } from './scripts'

export interface NewScriptParameter {
  id: number
  name: string
  type: ParameterType
  default: string
  required: boolean
}

export const parameterTypes: { value: ParameterType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'switch', label: 'Switch' },
]

/** The tags the Tags field offers. */
export const scriptTagOptions: string[] = [
  'Cache', 'Citrix', 'Cleanup', 'Compliance', 'Diagnostics', 'Inventory', 'Maintenance', 'Migration',
  'Network', 'Printing', 'Security', 'Storage', 'Teams', 'Troubleshooting', 'VDI',
]

export type NewScriptLanguage = 'powershell' | 'cmd'

/** The sample source shown in the editor, per language. One string per line. */
export const sampleCode: Record<NewScriptLanguage, string[]> = {
  powershell: [
    'param(',
    '    [switch]$IncludeClassic,',
    '    [int]$MaxAgeDays = 7',
    ')',
    '',
    "$ErrorActionPreference = 'Stop'",
    '$cutoff = (Get-Date).AddDays(-$MaxAgeDays)',
    '$cleared = 0',
    '',
    '# Close Teams so the cache files are not locked',
    "Get-Process -Name 'ms-teams', 'Teams' -ErrorAction SilentlyContinue |",
    '    Stop-Process -Force',
    '',
    '$paths = @(',
    '    "$env:LOCALAPPDATA\\Packages\\MSTeams_8wekyb3d8bbwe\\LocalCache\\Microsoft\\MSTeams"',
    ')',
    'if ($IncludeClassic) {',
    '    $paths += "$env:APPDATA\\Microsoft\\Teams"',
    '}',
    '',
    'foreach ($path in $paths) {',
    '    if (Test-Path $path) {',
    '        Get-ChildItem -Path $path -Recurse -File -Force -ErrorAction SilentlyContinue |',
    '            Where-Object { $_.LastWriteTime -lt $cutoff } |',
    '            ForEach-Object {',
    '                Remove-Item -LiteralPath $_.FullName -Force -ErrorAction SilentlyContinue',
    '                $cleared++',
    '            }',
    '    }',
    '}',
    '',
    'Write-Output "Cleared $cleared files"',
  ],
  cmd: [
    '@echo off',
    'setlocal',
    'REM Close Teams so the cache files are not locked',
    'taskkill /F /IM ms-teams.exe /IM Teams.exe >nul 2>&1',
    '',
    'set "CACHE=%LOCALAPPDATA%\\Packages\\MSTeams_8wekyb3d8bbwe\\LocalCache\\Microsoft\\MSTeams"',
    'if exist "%CACHE%" rd /S /Q "%CACHE%"',
    '',
    'if /I "%~1"=="classic" if exist "%APPDATA%\\Microsoft\\Teams" rd /S /Q "%APPDATA%\\Microsoft\\Teams"',
    '',
    'endlocal',
  ],
}

/** The values the form is filled with when it opens. */
export const newScriptDefaults = {
  name: 'Clear Teams cache',
  description: 'Closes Teams and clears old new and classic Teams cache files for the signed-on user.',
  tags: ['Teams', 'Cache'],
  language: 'powershell' as NewScriptLanguage,
  runAs: 'user' as 'system' | 'user',
  timeoutSeconds: '300',
  risk: 1,
  parameters: [
    { id: 1, name: 'IncludeClassic', type: 'switch', default: '', required: false },
    { id: 2, name: 'MaxAgeDays', type: 'number', default: '7', required: false },
  ] as NewScriptParameter[],
}
