// ===== data.js =====
// Unified Script Library App — Initial Seed Data (MVP + January Edge DX Fixtures)
(function (global) {
  'use strict';

  const RISK_LEVELS = Object.freeze([
    { level: 0, code: 'L0', key: 'read_only', label: 'Inspects only', desc: 'Reads device state; changes nothing.', badge: 'neutral-secondary' },
    { level: 1, code: 'L1', key: 'user_context', label: "Changes this user's profile", desc: "Only the signed-in user's own files or settings.", badge: 'neutral-secondary' },
    { level: 2, code: 'L2', key: 'service_restart', label: 'Restarts services', desc: 'Stops, starts or restarts Windows services.', badge: 'warning-secondary' },
    { level: 3, code: 'L3', key: 'disruptive', label: 'Changes device settings', desc: 'Registry, network, drivers or installed software.', badge: 'urgent-secondary' },
    { level: 4, code: 'L4', key: 'device_restart', label: 'Restarts the device', desc: 'Reboots or shuts down the device.', badge: 'destructive-secondary' },
    { level: 5, code: 'L5', key: 'security_controls', label: 'Changes security controls', desc: 'Firewall, Defender, local admins or credentials.', badge: 'destructive-secondary' }
  ]);
  const RISK_BY_LEVEL = Object.freeze(Object.fromEntries(RISK_LEVELS.map((r) => [r.level, r])));

  // Canonical AGE-212 9 execution states + JUP-755 aggregate predicates
  const EXECUTION_STATES = Object.freeze([
    { state: 'queued', label: 'Queued', badge: 'neutral-secondary', dot: 'is-queued', group: 'neutral', countsAsSuccess: false, countsAsFailure: false, active: true },
    { state: 'delivered', label: 'Delivered', badge: 'standard-secondary', dot: 'is-delivered', group: 'active', countsAsSuccess: false, countsAsFailure: false, active: true },
    { state: 'running', label: 'Running', badge: 'standard-secondary', dot: 'is-running', group: 'active', countsAsSuccess: false, countsAsFailure: false, active: true },
    { state: 'succeeded', label: 'Succeeded', badge: 'success-secondary', dot: 'is-succeeded', group: 'ok', countsAsSuccess: true, countsAsFailure: false, active: false },
    { state: 'failed', label: 'Failed', badge: 'destructive-secondary', dot: 'is-failed', group: 'fail', countsAsSuccess: false, countsAsFailure: true, active: false },
    { state: 'timed_out', label: 'Timed out', badge: 'destructive-secondary', dot: 'is-timed_out', group: 'fail', countsAsSuccess: false, countsAsFailure: true, active: false },
    { state: 'cancelled', label: 'Cancelled', badge: 'neutral-secondary', dot: 'is-cancelled', group: 'neutral', countsAsSuccess: false, countsAsFailure: false, active: false },
    { state: 'skipped', label: 'Skipped', badge: 'warning-secondary', dot: 'is-skipped', group: 'warn', countsAsSuccess: false, countsAsFailure: false, active: false },
    { state: 'expired', label: 'Expired', badge: 'warning-secondary', dot: 'is-expired', group: 'warn', countsAsSuccess: false, countsAsFailure: false, active: false }
  ]);
  const EXECUTION_STATE_BY_KEY = Object.freeze(Object.fromEntries(EXECUTION_STATES.map((s) => [s.state, s])));

  const SUGGESTED_TAGS = [
    'AVD', 'Cache', 'Citrix', 'Cleanup', 'Compliance', 'Diagnostics', 'Inventory',
    'Maintenance', 'Migration', 'Network', 'Printing', 'Security', 'Storage',
    'Teams', 'Troubleshooting', 'VDI', 'Windows Update', 'migrated-from-edgedx'
  ];

  const ALLOWED_ENUMS = Object.freeze({
    DayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    ActionPreference: ['SilentlyContinue', 'Stop', 'Continue', 'Inquire', 'Ignore']
  });

  // 54-device fleet covering Windows Agent ONE, offline, no-user, macOS (ineligible), Legacy (no Agent ONE)
  const BASE_DEVICES = [
    { id: 'LON-WIN11-042', name: 'LON-WIN11-042', os: 'Windows 11 Enterprise', platform: 'windows', agentOne: true, state: 'online', hasUser: true, user: 'CONTOSO\\jsmith', ip: '10.24.18.42' },
    { id: 'FIN-LT-0457', name: 'FIN-LT-0457', os: 'Windows 11 Pro', platform: 'windows', agentOne: true, state: 'online', hasUser: true, user: 'CONTOSO\\mchen', ip: '10.24.18.57' },
    { id: 'HR-LT-0201', name: 'HR-LT-0201', os: 'Windows 11 Enterprise', platform: 'windows', agentOne: true, state: 'online', hasUser: true, user: 'CONTOSO\\dcohen', ip: '10.24.18.61' },
    { id: 'SUP-DT-0098', name: 'SUP-DT-0098', os: 'Windows 10 Enterprise', platform: 'windows', agentOne: true, state: 'online', hasUser: true, user: 'CONTOSO\\aperetz', ip: '10.24.18.98' },
    { id: 'OPS-WS-0112', name: 'OPS-WS-0112', os: 'Windows 11 Enterprise', platform: 'windows', agentOne: true, state: 'online', hasUser: false, user: null, ip: '10.24.19.12' },
    { id: 'ENG-WS-0220', name: 'ENG-WS-0220', os: 'Windows 11 Pro', platform: 'windows', agentOne: true, state: 'offline', hasUser: false, user: null, ip: '10.24.19.20' },
    { id: 'SFO-MAC-004', name: 'SFO-MAC-004', os: 'macOS 15.1 Sequoia', platform: 'macos', agentOne: true, state: 'ineligible', reason: 'macOS (Windows only in MVP)', hasUser: true, user: 'jsmith', ip: '10.24.20.4' },
    { id: 'BER-WIN10-LEGACY', name: 'BER-WIN10-LEGACY', os: 'Windows 10 Pro', platform: 'windows', agentOne: false, state: 'ineligible', reason: 'No Agent ONE installed', hasUser: true, user: 'CONTOSO\\mweber', ip: '10.24.22.19' }
  ];
  const ALL_DEVICES = BASE_DEVICES.slice();
  for (let i = 1; i <= 46; i++) {
    const num = String(i).padStart(3, '0');
    ALL_DEVICES.push({
      id: 'CORP-PC-' + num,
      name: 'CORP-PC-' + num,
      os: i % 4 === 0 ? 'Windows 10 Enterprise' : 'Windows 11 Enterprise',
      platform: 'windows',
      agentOne: true,
      state: i % 8 === 0 ? 'offline' : 'online',
      hasUser: i % 6 !== 0,
      user: i % 6 !== 0 ? ('CONTOSO\\user' + num) : null,
      ip: '10.24.30.' + (10 + i)
    });
  }
  const DEVICE_BY_ID = Object.freeze(Object.fromEntries(ALL_DEVICES.map((d) => [d.id, d])));

  // ControlUp Built-in Script Catalog (read-only master catalog for "From ControlUp library")
  const CONTROLUP_CATALOG = [
    {
      id: 'GSL-100245', name: 'Windows 11 readiness check', pinnedVersion: 'v2.1',
      purpose: 'Checks TPM 2.0, Secure Boot, CPU, RAM, and disk against Windows 11 requirements and returns a JSON verdict.',
      language: 'powershell', runAs: 'system', timeout: 300, risk: 0, tags: ['Compliance', 'Migration'],
      sampleOutput: '{"TpmReady":true,"SecureBoot":true,"RamGb":16.0,"Cores":8,"Verdict":"Eligible"}',
      code: [
        '# Check Windows 11 hardware eligibility',
        '$tpm = Get-Tpm',
        '$os  = Get-CimInstance Win32_OperatingSystem',
        '$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1',
        '[pscustomobject]@{',
        '    TpmReady   = [bool]$tpm.TpmReady',
        '    SecureBoot = [bool](Confirm-SecureBootUEFI)',
        '    RamGb      = [math]::Round($os.TotalVisibleMemorySize / 1MB, 1)',
        '    Cores      = $cpu.NumberOfCores',
        '} | ConvertTo-Json -Compress'
      ].join('\n'),
      params: []
    },
    {
      id: 'GSL-100195', name: 'AVD Shortpath connectivity test', pinnedVersion: 'v1.4',
      purpose: 'Tests outbound UDP/STUN connectivity required by Azure Virtual Desktop RDP Shortpath on public networks.',
      language: 'powershell', runAs: 'system', timeout: 180, risk: 0, tags: ['AVD', 'Network', 'Troubleshooting'],
      sampleOutput: 'stun.azure.com : True\nturn.azure.com : True',
      code: [
        '# Validate connectivity to Azure STUN/TURN endpoints',
        "$endpoints = @('stun.azure.com', 'turn.azure.com')",
        'foreach ($endpoint in $endpoints) {',
        '    $res = Test-NetConnection -ComputerName $endpoint -Port 3478 -WarningAction SilentlyContinue',
        '    Write-Output "$endpoint : $($res.TcpTestSucceeded)"',
        '}'
      ].join('\n'),
      params: []
    },
    {
      id: 'GSL-100301', name: 'Check BitLocker status', pinnedVersion: 'v1.8',
      purpose: 'Reports BitLocker volume protection status, encryption method, and key protectors as JSON.',
      language: 'powershell', runAs: 'system', timeout: 120, risk: 0, tags: ['Security', 'Compliance'],
      sampleOutput: '[{"MountPoint":"C:","ProtectionStatus":"On","EncryptionMethod":"XtsAes256"}]',
      code: [
        'Get-BitLockerVolume |',
        '    Select-Object MountPoint, ProtectionStatus, EncryptionMethod, KeyProtector |',
        '    ConvertTo-Json -Compress'
      ].join('\n'),
      params: []
    },
    {
      id: 'GSL-100231', name: 'Clear Microsoft Teams cache', pinnedVersion: 'v3.0',
      purpose: 'Closes new and classic Microsoft Teams and removes stale cache files for the signed-in user.',
      language: 'powershell', runAs: 'user', timeout: 300, risk: 1, tags: ['Teams', 'Troubleshooting', 'VDI'],
      sampleOutput: 'Stopped ms-teams.exe (PID 14820)\nCleared 412 cached files (184.6 MB reclaimed).',
      code: [
        'param(',
        '    [string]$ProfilePath = "$env:LOCALAPPDATA\\Microsoft\\Teams",',
        '    [Parameter(Mandatory)][ValidateRange(1,90)][int]$MaxAgeDays = 7,',
        "    [ValidateSet('Standard','Full reset','Logs only')][string]$CleanupMode = 'Standard',",
        '    [switch]$IncludeClassic',
        ')',
        "Get-Process -Name 'ms-teams','Teams' -ErrorAction SilentlyContinue | Stop-Process -Force",
        '$cutoff = (Get-Date).AddDays(-$MaxAgeDays)',
        'Write-Output "Cleared Teams cache ($CleanupMode) older than $MaxAgeDays days at $ProfilePath"'
      ].join('\n'),
      params: [
        { name: 'ProfilePath', label: 'Teams cache path', kind: 'text', displayType: 'string', defaultValue: '"$env:LOCALAPPDATA\\Microsoft\\Teams"', isExpression: true, required: false },
        { name: 'MaxAgeDays', label: 'Older than (days)', kind: 'int', displayType: 'int', range: [1, 90], defaultValue: '7', isExpression: false, required: true },
        { name: 'CleanupMode', label: 'Cleanup scope', kind: 'enum', displayType: 'string', choices: ['Standard', 'Full reset', 'Logs only'], defaultValue: 'Standard', isExpression: false, required: false },
        { name: 'IncludeClassic', label: 'Include classic Teams cache', kind: 'bool', displayType: 'switch', defaultValue: false, isExpression: false, required: false }
      ]
    },
    {
      id: 'GSL-100067', name: 'Flush DNS & Winsock reset', pinnedVersion: 'v1.2',
      purpose: 'Flushes the Windows DNS resolver cache and optionally renews DHCP lease via cmd.',
      language: 'cmd', runAs: 'system', timeout: 90, risk: 2, tags: ['Network', 'Troubleshooting'],
      sampleOutput: 'Successfully flushed the DNS Resolver Cache.',
      code: [
        '@echo off',
        'ipconfig /flushdns',
        'if not "%~1"=="" ipconfig /renew "%~1"'
      ].join('\n'),
      params: [
        { id: 'arg-1', position: 1, name: '%1', label: 'Adapter name', kind: 'text', defaultValue: '', required: false }
      ]
    },
    {
      id: 'GSL-100112', name: 'Restart Windows Update service', pinnedVersion: 'v2.0',
      purpose: 'Stops wuauserv and BITS, clears SoftwareDistribution download queue, and restarts Windows Update.',
      language: 'powershell', runAs: 'system', timeout: 240, risk: 2, tags: ['Windows Update', 'Troubleshooting'],
      sampleOutput: 'Stopped wuauserv & BITS\nCleared pending download cache\nStarted wuauserv',
      code: [
        'param([switch]$ClearDownloadCache)',
        'Stop-Service -Name wuauserv, bits -Force -ErrorAction Stop',
        'if ($ClearDownloadCache) { Remove-Item "$env:SystemRoot\\SoftwareDistribution\\Download\\*" -Recurse -Force -ErrorAction SilentlyContinue }',
        'Start-Service -Name bits, wuauserv',
        'Write-Output "Windows Update services restarted"'
      ].join('\n'),
      params: [
        { name: 'ClearDownloadCache', label: 'Clear download cache', kind: 'bool', displayType: 'switch', defaultValue: false, isExpression: false, required: false }
      ]
    },
    {
      id: 'GSL-100415', name: 'Collect Top Memory Processes', pinnedVersion: 'v1.1',
      purpose: 'Returns top N processes ranked by Working Set memory in MB.',
      language: 'powershell', runAs: 'system', timeout: 60, risk: 0, tags: ['Diagnostics', 'Inventory'],
      sampleOutput: 'msedge: 642 MB\nms-teams: 488 MB\nOUTLOOK: 312 MB',
      code: [
        'param([ValidateRange(1,50)][int]$Top = 10)',
        'Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First $Top Name, @{N="MemMB";E={[math]::Round($_.WorkingSet64/1MB,1)}}'
      ].join('\n'),
      params: [
        { name: 'Top', label: 'Top process count', kind: 'int', displayType: 'int', range: [1, 50], defaultValue: '10', isExpression: false, required: false }
      ]
    },
    {
      id: 'GSL-100520', name: 'Restart Device with User Warning', pinnedVersion: 'v1.4',
      purpose: 'Notifies logged-on users and schedules a clean Windows restart after the configured delay.',
      language: 'powershell', runAs: 'system', timeout: 600, risk: 4, tags: ['Maintenance'],
      sampleOutput: 'Scheduled device restart in 5 minutes.',
      code: [
        'param(',
        '    [Parameter(Mandatory)][ValidateRange(1,60)][int]$DelayMinutes = 5,',
        '    [string]$Reason = "IT maintenance restart"',
        ')',
        'shutdown.exe /r /t ($DelayMinutes * 60) /c $Reason'
      ].join('\n'),
      params: [
        { name: 'DelayMinutes', label: 'Delay (minutes)', kind: 'int', displayType: 'int', range: [1, 60], defaultValue: '5', isExpression: false, required: true },
        { name: 'Reason', label: 'Notification message', kind: 'text', displayType: 'string', defaultValue: 'IT maintenance restart', isExpression: false, required: false }
      ]
    }
  ];

  // Initial org + imported ControlUp scripts (including 1 soft-deleted script ORG-100399 for retained history & deleted URL proof!)
  function createInitialScripts(sha256) {
    const spoolV1 = [
      'param([int]$StaleMinutes = 30)',
      'Stop-Service -Name Spooler -Force',
      'Start-Service -Name Spooler',
      'Write-Output "Print Spooler restarted"'
    ].join('\n');
    const spoolV2 = [
      'param(',
      '    [Parameter(Mandatory)][ValidateRange(1,30)][int]$StaleMinutes = 15,',
      '    [switch]$ClearSpoolFiles = $true',
      ')',
      'Stop-Service -Name Spooler -Force -ErrorAction Stop',
      'if ($ClearSpoolFiles) { Get-ChildItem "$env:SystemRoot\\System32\\spool\\PRINTERS" -File | Remove-Item -Force }',
      'Start-Service -Name Spooler',
      'Write-Output "Print Spooler restarted"'
    ].join('\n');
    const spoolV4 = [
      'param(',
      '    [Parameter(Mandatory)][ValidateRange(1,30)][int]$StaleMinutes = 15,',
      '    [switch]$ClearSpoolFiles = $true,',
      '    [string]$SpoolDir = "$env:SystemRoot\\System32\\spool\\PRINTERS"',
      ')',
      "$ErrorActionPreference = 'Stop'",
      'Stop-Service -Name Spooler -Force',
      '$removed = 0',
      'if ($ClearSpoolFiles -and (Test-Path $SpoolDir)) {',
      '    $cutoff = (Get-Date).AddMinutes(-$StaleMinutes)',
      '    Get-ChildItem -Path $SpoolDir -File | Where-Object { $_.LastWriteTime -lt $cutoff } | ForEach-Object {',
      '        Remove-Item -LiteralPath $_.FullName -Force',
      '        $removed++',
      '    }',
      '}',
      'Start-Service -Name Spooler',
      'Write-Output "Cleared $removed stale spool files; Print Spooler restarted"'
    ].join('\n');

    const dnsCode = [
      '@echo off',
      'setlocal',
      'REM Flush DNS and optionally renew DHCP lease on adapter %1',
      'ipconfig /flushdns',
      'if not "%~1"=="" ipconfig /renew "%~1"',
      'if /I "%~2"=="register" ipconfig /registerdns',
      'endlocal'
    ].join('\n');

    const setDnsCode = [
      'param(',
      '    [Parameter(Mandatory)][string]$PrimaryDns,',
      '    [switch]$FlushDns = $true',
      ')',
      '$nic = Get-NetAdapter | Where-Object Status -eq "Up" | Select-Object -First 1',
      'Set-DnsClientServerAddress -InterfaceIndex $nic.ifIndex -ServerAddresses @($PrimaryDns)',
      'if ($FlushDns) { Clear-DnsClientCache }',
      'Write-Output "Updated DNS on $($nic.Name) to $PrimaryDns"'
    ].join('\n');

    const fwCode = [
      'param([Parameter(Mandatory)][string]$RuleName)',
      'Set-NetFirewallRule -DisplayName $RuleName -Enabled True',
      'Write-Output "Enabled firewall rule $RuleName"'
    ].join('\n');

    const disabledCode = [
      '# Legacy compliance check disabled pending review',
      'Get-ItemProperty -Path "HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion" | Select-Object ProductName, CurrentBuild'
    ].join('\n');

    const deletedCode = [
      '# Legacy Citrix Receiver cleanup (retired)',
      'Write-Output "Cleaned Citrix Receiver registry entries"'
    ].join('\n');

    const mkBuiltin = (catId, addedAt) => {
      const c = CONTROLUP_CATALOG.find((x) => x.id === catId);
      const hash = sha256(c.code);
      return {
        id: c.id,
        originScriptId: c.id,
        name: c.name,
        source: 'builtin',
        pinnedVersion: c.pinnedVersion,
        currentVersion: 1,
        language: c.language,
        risk: c.risk,
        runAs: c.runAs,
        timeout: c.timeout,
        tags: c.tags.slice(),
        purpose: c.purpose,
        enabled: true,
        deleted: false,
        updatedBy: 'ControlUp',
        updatedAt: addedAt,
        updatedIso: '2026-11-18T10:00:00Z',
        code: c.code,
        sha256: hash,
        params: c.params.map((p) => Object.assign({}, p)),
        sampleOutput: c.sampleOutput,
        versions: []
      };
    };

    return [
      mkBuiltin('GSL-100301', 'Nov 18, 2026 · 10:00'),
      mkBuiltin('GSL-100231', 'Nov 14, 2026 · 09:15'),
      mkBuiltin('GSL-100520', 'Nov 16, 2026 · 14:40'),
      {
        id: 'ORG-100401', name: 'Reset Windows Print Spooler', source: 'org', currentVersion: 4,
        language: 'powershell', risk: 2, runAs: 'system', timeout: 180,
        tags: ['Printing', 'Troubleshooting', 'Maintenance'],
        purpose: 'Stops the Print Spooler service, removes stuck spool jobs older than the configured threshold, and restarts the service cleanly.',
        enabled: true, deleted: false,
        updatedBy: 'Benjamin Skoda', updatedAt: 'Nov 20, 2026 · 16:04', updatedIso: '2026-11-20T16:04:00Z',
        code: spoolV4, sha256: sha256(spoolV4),
        sampleOutput: 'Cleared 3 stale spool files; Print Spooler restarted',
        params: [
          { name: 'StaleMinutes', label: 'Stale job age (min)', kind: 'int', displayType: 'int', range: [1, 30], defaultValue: '15', isExpression: false, required: true },
          { name: 'ClearSpoolFiles', label: 'Clear stuck spool files', kind: 'bool', displayType: 'switch', defaultValue: true, isExpression: false, required: false },
          { name: 'SpoolDir', label: 'Spooler folder', kind: 'text', displayType: 'string', defaultValue: '"$env:SystemRoot\\System32\\spool\\PRINTERS"', isExpression: true, required: false }
        ],
        versions: [
          { num: 4, label: 'v4', author: 'Benjamin Skoda', at: 'Nov 20, 2026 · 16:04', risk: 2, runAs: 'system', timeout: 180, paramNames: ['$StaleMinutes', '$ClearSpoolFiles', '$SpoolDir'], sha256: sha256(spoolV4), code: spoolV4 },
          { num: 3, label: 'v3', author: 'Rotem Reshef', at: 'Nov 18, 2026 · 14:22', risk: 2, runAs: 'system', timeout: 180, paramNames: ['$StaleMinutes', '$ClearSpoolFiles'], sha256: sha256(spoolV2), code: spoolV2 },
          { num: 2, label: 'v2', author: 'Benjamin Skoda', at: 'Nov 15, 2026 · 09:45', risk: 3, runAs: 'system', timeout: 300, paramNames: ['$StaleMinutes', '$ClearSpoolFiles'], sha256: sha256(spoolV2), code: spoolV2 },
          { num: 1, label: 'v1', author: 'Vova Sergienko', at: 'Nov 11, 2026 · 17:10', risk: 2, runAs: 'system', timeout: 300, paramNames: ['$StaleMinutes'], sha256: sha256(spoolV1), code: spoolV1 }
        ]
      },
      {
        id: 'ORG-100410', name: 'Flush Windows DNS Cache', source: 'org', currentVersion: 1,
        language: 'cmd', risk: 0, runAs: 'system', timeout: 60,
        tags: ['Network', 'Diagnostics'],
        purpose: 'Flushes the local Windows DNS resolver cache and optionally renews DHCP or registers DNS.',
        enabled: true, deleted: false,
        updatedBy: 'Lilach Arviv', updatedAt: 'Nov 19, 2026 · 11:20', updatedIso: '2026-11-19T11:20:00Z',
        code: dnsCode, sha256: sha256(dnsCode),
        sampleOutput: 'Windows IP Configuration\nSuccessfully flushed the DNS Resolver Cache.',
        params: [
          { id: 'arg-1', position: 1, name: '%1', label: 'Adapter name', kind: 'text', defaultValue: '', required: false },
          { id: 'arg-2', position: 2, name: '%2', label: 'DNS registration mode', kind: 'text', defaultValue: 'register', required: false }
        ],
        versions: [
          { num: 1, label: 'v1', author: 'Lilach Arviv', at: 'Nov 19, 2026 · 11:20', risk: 0, runAs: 'system', timeout: 60, paramNames: ['%1', '%2'], sha256: sha256(dnsCode), code: dnsCode }
        ]
      },
      {
        id: 'ORG-100422', name: 'Set Corporate DNS Servers', source: 'org', currentVersion: 2,
        language: 'powershell', risk: 3, runAs: 'system', timeout: 120,
        tags: ['Network', 'Troubleshooting'],
        purpose: 'Updates primary DNS server on the active network adapter and flushes the resolver cache.',
        enabled: true, deleted: false,
        updatedBy: 'Avi Peretz', updatedAt: 'Nov 20, 2026 · 09:30', updatedIso: '2026-11-20T09:30:00Z',
        code: setDnsCode, sha256: sha256(setDnsCode),
        sampleOutput: 'Updated DNS on Ethernet0 to 10.0.0.53',
        params: [
          { name: 'PrimaryDns', label: 'Primary DNS server', kind: 'text', displayType: 'string', defaultValue: '', isExpression: false, required: true },
          { name: 'FlushDns', label: 'Flush DNS cache', kind: 'bool', displayType: 'switch', defaultValue: true, isExpression: false, required: false }
        ],
        versions: [
          { num: 2, label: 'v2', author: 'Avi Peretz', at: 'Nov 20, 2026 · 09:30', risk: 3, runAs: 'system', timeout: 120, paramNames: ['$PrimaryDns', '$FlushDns'], sha256: sha256(setDnsCode), code: setDnsCode },
          { num: 1, label: 'v1', author: 'Avi Peretz', at: 'Nov 12, 2026 · 15:10', risk: 3, runAs: 'system', timeout: 300, paramNames: ['$PrimaryDns'], sha256: sha256(setDnsCode), code: setDnsCode }
        ]
      },
      {
        id: 'ORG-100499', name: 'Enforce Endpoint Firewall Rule', source: 'org', currentVersion: 1,
        language: 'powershell', risk: 5, runAs: 'system', timeout: 90,
        tags: ['Security', 'Compliance'],
        purpose: 'Enables a required Windows Defender Firewall rule on managed endpoints.',
        enabled: true, deleted: false,
        updatedBy: 'Benjamin Skoda', updatedAt: 'Nov 21, 2026 · 08:15', updatedIso: '2026-11-21T08:15:00Z',
        code: fwCode, sha256: sha256(fwCode),
        sampleOutput: 'Enabled firewall rule Corporate-VPN-Inbound',
        params: [
          { name: 'RuleName', label: 'Firewall rule display name', kind: 'text', displayType: 'string', defaultValue: '', isExpression: false, required: true }
        ],
        versions: [
          { num: 1, label: 'v1', author: 'Benjamin Skoda', at: 'Nov 21, 2026 · 08:15', risk: 5, runAs: 'system', timeout: 90, paramNames: ['$RuleName'], sha256: sha256(fwCode), code: fwCode }
        ]
      },
      {
        id: 'ORG-100405', name: 'Deprecated OS Build Audit', source: 'org', currentVersion: 1,
        language: 'powershell', risk: 0, runAs: 'system', timeout: 60,
        tags: ['Compliance', 'Inventory'],
        purpose: 'Reads CurrentVersion registry values. Disabled pending migration to native telemetry.',
        enabled: false, deleted: false,
        updatedBy: 'Maya Chen', updatedAt: 'Nov 10, 2026 · 12:00', updatedIso: '2026-11-10T12:00:00Z',
        code: disabledCode, sha256: sha256(disabledCode),
        sampleOutput: 'Windows 11 Enterprise · 26100',
        params: [],
        versions: [
          { num: 1, label: 'v1', author: 'Maya Chen', at: 'Nov 10, 2026 · 12:00', risk: 0, runAs: 'system', timeout: 60, paramNames: [], sha256: sha256(disabledCode), code: disabledCode }
        ]
      },
      // Soft-deleted script (JUP-731): hidden from active library & device picker, name freed, retained history & URL works!
      {
        id: 'ORG-100399', name: 'Legacy Citrix Cleanup', source: 'org', currentVersion: 2,
        language: 'powershell', risk: 2, runAs: 'system', timeout: 180,
        tags: ['Citrix', 'Cleanup'],
        purpose: 'Legacy Citrix Receiver cleanup script replaced by Workspace App policy.',
        enabled: false, deleted: true,
        deletedBy: 'Benjamin Skoda', deletedAt: 'Nov 18, 2026 · 10:15',
        updatedBy: 'Vova Sergienko', updatedAt: 'Nov 09, 2026 · 14:00', updatedIso: '2026-11-09T14:00:00Z',
        code: deletedCode, sha256: sha256(deletedCode),
        sampleOutput: 'Cleaned Citrix Receiver registry entries',
        params: [],
        versions: [
          { num: 2, label: 'v2', author: 'Vova Sergienko', at: 'Nov 09, 2026 · 14:00', risk: 2, runAs: 'system', timeout: 180, paramNames: [], sha256: sha256(deletedCode), code: deletedCode }
        ]
      }
    ];
  }

  // Realistic Edge DX tenant scripts (edge-dx-api BaseScriptData format) for January MVP+1 Migration Workbench
  function createEdgeDxSourceScripts(sha256) {
    const win11Cat = CONTROLUP_CATALOG.find((c) => c.id === 'GSL-100245');
    const avdCat = CONTROLUP_CATALOG.find((c) => c.id === 'GSL-100195');
    const signedBody = [
      'param([int]$DaysOld = 14)',
      '$cutoff = (Get-Date).AddDays(-$DaysOld)',
      'Get-ChildItem "$env:TEMP" -File -ErrorAction SilentlyContinue | Where-Object LastWriteTime -lt $cutoff | Remove-Item -Force',
      'Write-Output "Cleaned temp files older than $DaysOld days"',
      '',
      '# SIG # Begin signature block',
      '# MIIFdwYJKoZIhvcNAQcCoIIFaDCCBWQCAQExCzAJBgUrDgMCGgUAMGkGCisGAQQB',
      '# gjcCAQSgWzBZMDQGCisGAQQBgjcCAR4wJgIDAQAABEwCAQAA',
      '# SIG # End signature block'
    ].join('\n');
    const readyPs = [
      '# Check pending Windows reboot flags',
      '$pending = Test-Path "HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Component Based Servicing\\RebootPending"',
      'Write-Output "RebootPending=$pending"'
    ].join('\n');
    const readyCmd = [
      '@echo off',
      'gpupdate /force /target:computer',
      'echo Group Policy refresh requested'
    ].join('\n');
    const lvl0Trap = [
      '# Edge DX legacy untagged Level 0 script with security + reboot commands',
      'Add-MpPreference -ExclusionPath "C:\\ProgramData\\LegacyERP"',
      'Restart-Computer -Force'
    ].join('\n');
    const argsEnvBody = [
      '# Uses Edge DX implicit $args[0] (UserSid) and EDGEDX.DEVICE.ID env var',
      '$userSid = $args[0]',
      '$logonHex = $args[1]',
      '$devId = [Environment]::GetEnvironmentVariable("EDGEDX.DEVICE.ID")',
      'Write-Output "UserSid=$userSid Logon=$logonHex Device=$devId"'
    ].join('\n');
    const sipManualBody = [
      '# Manual diagnostic Custom Action that also outputs SIP DATA block',
      '$batt = Get-CimInstance Win32_Battery | Select-Object EstimatedChargeRemaining, BatteryStatus',
      'Write-Output "### SIP DATA BEGINS ###"',
      '$batt | ConvertTo-Json -Compress',
      'Write-Output "### SIP DATA ENDS ###"'
    ].join('\n');
    const collisionBody = [
      '# Same name as existing Agent ONE script + >60m timeout + device_tags + alert link',
      'Stop-Service -Name Spooler -Force',
      'Start-Service -Name Spooler',
      'Write-Output "Spooler cycled from Edge DX script"'
    ].join('\n');
    const sipCollectorBody = [
      '# Scheduled Once-Per-Day Edge DX data collector -> Deferred to GA',
      'Write-Output "### SIP DATA BEGINS ###"',
      'Get-HotFix | Select-Object HotFixID, InstalledOn | ConvertTo-Json -Compress',
      'Write-Output "### SIP DATA ENDS ###"'
    ].join('\n');
    const macBash = '#!/bin/bash\nsystem_profiler SPHardwareDataType\n';
    const linuxPy = '#!/usr/bin/env python3\nimport os; print(os.uname())\n';
    const disabledBody = 'Get-Service | Where-Object Status -eq "Stopped"';

    return [
      // Auto-excluded Edge DX native built-ins
      { _id: 'edx-builtin-apps', name: 'builtin_installed_apps_win.ps1', builtin_script: true, cu_product: 1, platform: 1, language: 1, trigger: 101, manual_trigger: 0, timeout: 120000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: true, data_index: 'installed_apps', content: 'Write-Output "builtin"', hash_256: sha256('builtin') },
      { _id: 'edx-builtin-patch', name: 'builtin_missing_patches_win2.ps1', builtin_script: true, cu_product: 1, platform: 1, language: 1, trigger: 101, manual_trigger: 0, timeout: 300000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: true, data_index: 'missing_patches', content: 'Write-Output "builtin2"', hash_256: sha256('builtin2') },

      // Matched ControlUp Built-in (by exact hash_256)
      { _id: 'edx-cu-win11', name: 'Windows 11 Readiness Check (CU Library)', description: 'Imported earlier from ControlUp Edge DX GitHub catalog.', builtin_script: false, root_id: 'GSL-100245', cu_product: 1, platform: 1, language: 1, trigger: 9999, manual_trigger: 9999, timeout: 300000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: false, content: win11Cat.code, hash_256: sha256(win11Cat.code) },
      { _id: 'edx-cu-avd', name: 'AVD Shortpath Connectivity Test', description: 'Tests STUN/TURN UDP ports for AVD.', builtin_script: false, root_id: 'GSL-100195', cu_product: 1, platform: 1, language: 1, trigger: 9999, manual_trigger: 9999, timeout: 180000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: false, content: avdCat.code, hash_256: sha256(avdCat.code) },

      // Ready As-Is (Windows PS + cmd, clean)
      { _id: 'edx-ready-reboot-chk', name: 'Check Pending Windows Reboot', description: 'Inspects CBS RebootPending key without making changes.', builtin_script: false, cu_product: 1, platform: 1, language: 1, trigger: 9999, manual_trigger: 9999, timeout: 60000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: false, content: readyPs, hash_256: sha256(readyPs) },
      { _id: 'edx-ready-gpupdate', name: 'Force Computer Group Policy Update', description: 'Runs gpupdate /force for machine policy.', builtin_script: false, cu_product: 1, platform: 1, language: 7, trigger: 9999, manual_trigger: 9999, timeout: 120000, level: 'pr_run_level_1_script', is_enabled: true, sends_data: false, content: readyCmd, hash_256: sha256(readyCmd) },

      // Needs Review (5 rich real-world Edge DX cases!)
      { _id: 'edx-rev-lvl0', name: 'Add ERP Defender Exclusion & Reboot', description: 'Adds LegacyERP exclusion and restarts device (untagged Level 0 in Edge DX!).', builtin_script: false, cu_product: 1, platform: 1, language: 1, trigger: 9999, manual_trigger: 9999, timeout: 300000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: false, content: lvl0Trap, hash_256: sha256(lvl0Trap) },
      { _id: 'edx-rev-signed', name: 'Clean Stale User Temp Files', description: 'Deletes temp files older than N days (legacy Authenticode signed).', builtin_script: false, cu_product: 1, platform: 1, language: 1, trigger: 9998, manual_trigger: 9998, timeout: 180000, level: 'pr_run_level_1_script', is_enabled: true, sends_data: false, content: signedBody, hash_256: sha256(signedBody) },
      { _id: 'edx-rev-args', name: 'Audit Active User Session Context', description: 'Logs UserSid, LogonId, and Edge DX device ID.', builtin_script: false, cu_product: 1, platform: 1, language: 1, trigger: 1501, manual_trigger: 9998, timeout: 90000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: false, content: argsEnvBody, hash_256: sha256(argsEnvBody) },
      { _id: 'edx-rev-sip-manual', name: 'Battery Health Snapshot', description: 'On-demand laptop battery check emitting SIP DATA JSON.', builtin_script: false, cu_product: 1, platform: 1, language: 1, trigger: 9999, manual_trigger: 9999, timeout: 60000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: true, data_index: 'battery_custom', content: sipManualBody, hash_256: sha256(sipManualBody) },
      { _id: 'edx-rev-collision', name: 'Reset Windows Print Spooler', description: 'Legacy Edge DX spooler remediation wired to branch-office alert.', builtin_script: false, cu_product: 1, platform: 1, language: 1, trigger: 401, trigger_meta: 'spoolsv.exe', manual_trigger: 9999, timeout: 7200000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: false, device_tags: ['Finance-VDI', 'Branch-Offices'], alerts: [{ _id: 'al-1', name: 'Print Spooler Stopped' }], content: collisionBody, hash_256: sha256(collisionBody) },

      // Deferred to GA (macOS, Linux, and scheduled-only SIP data collector)
      { _id: 'edx-def-collector', name: 'Daily Installed Hotfix Collector', description: 'Scheduled once-per-day ES data collector.', builtin_script: false, cu_product: 1, platform: 1, language: 1, trigger: 101, manual_trigger: 0, timeout: 300000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: true, data_index: 'custom_hotfixes', content: sipCollectorBody, hash_256: sha256(sipCollectorBody) },
      { _id: 'edx-def-mac', name: 'macOS Hardware Inventory', description: 'Collects Apple Silicon hardware profile.', builtin_script: false, cu_product: 1, platform: 2, language: 5, trigger: 9999, manual_trigger: 9999, timeout: 120000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: false, content: macBash, hash_256: sha256(macBash) },
      { _id: 'edx-def-linux', name: 'Linux Kernel Version Check', description: 'Reports IGEL / Ubuntu uname output via Python 3.', builtin_script: false, cu_product: 1, platform: 3, language: 9, trigger: 9999, manual_trigger: 9999, timeout: 60000, level: 'pr_run_level_0_script', is_enabled: true, sends_data: false, content: linuxPy, hash_256: sha256(linuxPy) },

      // Disabled Edge DX script (hidden until "Include disabled" checked)
      { _id: 'edx-disabled-svc', name: 'List Stopped Windows Services (Disabled)', description: 'Archived diagnostic script.', builtin_script: false, cu_product: 1, platform: 1, language: 1, trigger: 0, manual_trigger: 9999, timeout: 60000, level: 'pr_run_level_0_script', is_enabled: false, sends_data: false, content: disabledBody, hash_256: sha256(disabledBody) }
    ];
  }

  // Initial unified execution history covering ALL 9 AGE-212 canonical states + clustered failures + deleted script history
  const ORG_TIMEZONE = 'America/New_York';

  function createInitialExecutions() {
    return [
      // Clustered failures on Clear Microsoft Teams cache (GSL-100231) -> drives Failed Runs + Run History + Device View!
      { id: 'EX-904102', runId: 'RUN-482910', scriptId: 'GSL-100231', scriptName: 'Clear Microsoft Teams cache', version: 'v3.0', device: 'HR-LT-0201', state: 'failed', exitCode: 1, runBy: 'Avi Peretz', source: 'Manual', acceptedAt: '2026-11-21T14:22:00Z', requestedDate: '2026-11-21', requested: 'Nov 21, 14:22', started: 'Nov 21, 14:22:02', finished: 'Nov 21, 14:22:05', durationSec: 2.8, failureReason: 'Access denied removing locked cache file', stdout: 'Stopped ms-teams.exe (PID 14820)', stderr: "Remove-Item : Access to 'Cache_Data\\data_1' is denied.\nAt line:9 char:62", outputState: 'full', daysAgo: 1 },
      { id: 'EX-904111', runId: 'RUN-482910', scriptId: 'GSL-100231', scriptName: 'Clear Microsoft Teams cache', version: 'v3.0', device: 'CORP-PC-004', state: 'failed', exitCode: 1, runBy: 'Avi Peretz', source: 'Manual', acceptedAt: '2026-11-21T14:22:00Z', requestedDate: '2026-11-21', requested: 'Nov 21, 14:22', started: 'Nov 21, 14:22:03', finished: 'Nov 21, 14:22:06', durationSec: 3.1, failureReason: 'Access denied removing locked cache file', stdout: 'Stopped ms-teams.exe (PID 8812)', stderr: "Remove-Item : Access to 'Cache_Data\\data_2' is denied.", outputState: 'truncated', daysAgo: 1 },
      { id: 'EX-904112', runId: 'RUN-482441', scriptId: 'GSL-100231', scriptName: 'Clear Microsoft Teams cache', version: 'v3.0', device: 'LON-WIN11-042', state: 'failed', exitCode: 1, runBy: 'Dana Cohen', source: 'Manual', acceptedAt: '2026-11-20T09:40:00Z', requestedDate: '2026-11-20', requested: 'Nov 20, 09:40', started: 'Nov 20, 09:40:02', finished: 'Nov 20, 09:40:04', durationSec: 2.2, failureReason: 'Access denied removing locked cache file', stdout: '', stderr: '', outputState: 'restricted', daysAgo: 2 },
      { id: 'EX-904103', runId: 'RUN-482910', scriptId: 'GSL-100231', scriptName: 'Clear Microsoft Teams cache', version: 'v3.0', device: 'SUP-DT-0098', state: 'timed_out', exitCode: null, runBy: 'Avi Peretz', source: 'Manual', acceptedAt: '2026-11-21T14:22:00Z', requestedDate: '2026-11-21', requested: 'Nov 21, 14:22', started: 'Nov 21, 14:22:04', finished: 'Nov 21, 14:27:04', durationSec: 300.0, failureReason: '300s limit · process terminated', stdout: 'Waiting for Teams process lock to release...\n'.repeat(12), stderr: 'Terminated by Agent ONE after 300s timeout.', outputState: 'truncated', daysAgo: 1 },
      { id: 'EX-904101', runId: 'RUN-482910', scriptId: 'GSL-100231', scriptName: 'Clear Microsoft Teams cache', version: 'v3.0', device: 'FIN-LT-0457', state: 'succeeded', exitCode: 0, runBy: 'Avi Peretz', source: 'Manual', acceptedAt: '2026-11-21T14:22:00Z', requestedDate: '2026-11-21', requested: 'Nov 21, 14:22', started: 'Nov 21, 14:22:01', finished: 'Nov 21, 14:22:02', durationSec: 1.4, failureReason: '', stdout: 'Stopped ms-teams.exe (PID 14820)\nCleared 412 cached files (184.6 MB reclaimed).', stderr: '', outputState: 'full', daysAgo: 1 },
      { id: 'EX-904107', runId: 'RUN-482910', scriptId: 'GSL-100231', scriptName: 'Clear Microsoft Teams cache', version: 'v3.0', device: 'OPS-WS-0112', state: 'skipped', exitCode: null, runBy: 'Avi Peretz', source: 'Manual', acceptedAt: '2026-11-21T14:22:00Z', requestedDate: '2026-11-21', requested: 'Nov 21, 14:22', started: null, finished: null, durationSec: null, failureReason: 'No signed-in user', stdout: '', stderr: '', outputState: 'none', daysAgo: 1 },
      { id: 'EX-904109', runId: 'RUN-480800', scriptId: 'GSL-100231', scriptName: 'Clear Microsoft Teams cache', version: 'v3.0', device: 'ENG-WS-0220', state: 'expired', exitCode: null, runBy: 'Dana Cohen', source: 'Manual', acceptedAt: '2026-11-17T11:30:00Z', requestedDate: '2026-11-17', requested: 'Nov 17, 11:30', started: null, finished: null, durationSec: null, failureReason: 'Device remained offline beyond 24h queue', stdout: '', stderr: '', outputState: 'none', daysAgo: 5 },

      // Reset Windows Print Spooler (ORG-100401) -> all 9 states across versions v3 & v4!
      { id: 'EX-94821', runId: 'RUN-4019', scriptId: 'ORG-100401', scriptName: 'Reset Windows Print Spooler', version: 'v4', device: 'LON-WIN11-042', state: 'failed', exitCode: 5, runBy: 'Benjamin Skoda', source: 'Manual', acceptedAt: '2026-11-21T14:32:00Z', requestedDate: '2026-11-21', requested: 'Nov 21, 14:32', started: 'Nov 21, 14:32:04', finished: 'Nov 21, 14:32:09', durationSec: 5.1, failureReason: 'Access denied stopping Spooler service (HRESULT 0x80070005)', stdout: 'Stopping Spooler service...', stderr: "Stop-Service : Cannot open Spooler service.\nExitCode: 5", outputState: 'full', daysAgo: 1 },
      { id: 'EX-94820', runId: 'RUN-4018', scriptId: 'ORG-100401', scriptName: 'Reset Windows Print Spooler', version: 'v3', device: 'LON-WIN11-042', state: 'succeeded', exitCode: 0, runBy: 'Rotem Reshef', source: 'Manual', acceptedAt: '2026-11-19T10:14:00Z', requestedDate: '2026-11-19', requested: 'Nov 19, 10:14', started: 'Nov 19, 10:14:02', finished: 'Nov 19, 10:14:06', durationSec: 3.8, failureReason: '', stdout: 'Cleared 4 stale spool files; Print Spooler restarted', stderr: '', outputState: 'full', daysAgo: 3 },
      { id: 'EX-94819', runId: 'RUN-4019', scriptId: 'ORG-100401', scriptName: 'Reset Windows Print Spooler', version: 'v4', device: 'FIN-LT-0457', state: 'succeeded', exitCode: 0, runBy: 'Benjamin Skoda', source: 'Manual', acceptedAt: '2026-11-21T14:32:00Z', requestedDate: '2026-11-21', requested: 'Nov 21, 14:32', started: 'Nov 21, 14:32:03', finished: 'Nov 21, 14:32:07', durationSec: 4.1, failureReason: '', stdout: 'Cleared 2 stale spool files; Print Spooler restarted', stderr: '', outputState: 'full', daysAgo: 1 },
      { id: 'EX-94817', runId: 'RUN-4020', scriptId: 'ORG-100401', scriptName: 'Reset Windows Print Spooler', version: 'v4', device: 'CORP-PC-001', state: 'running', exitCode: null, runBy: 'Benjamin Skoda', source: 'Manual', acceptedAt: '2026-11-22T11:19:00Z', requestedDate: '2026-11-22', requested: 'Nov 22, 11:19', started: 'Nov 22, 11:19:03', finished: null, durationSec: null, failureReason: '', stdout: 'Stopping Spooler service...', stderr: '', outputState: 'full', daysAgo: 0 },
      { id: 'EX-94816', runId: 'RUN-4020', scriptId: 'ORG-100401', scriptName: 'Reset Windows Print Spooler', version: 'v4', device: 'CORP-PC-002', state: 'delivered', exitCode: null, runBy: 'Benjamin Skoda', source: 'Manual', acceptedAt: '2026-11-22T11:19:00Z', requestedDate: '2026-11-22', requested: 'Nov 22, 11:19', started: null, finished: null, durationSec: null, failureReason: '', stdout: '', stderr: '', outputState: 'none', daysAgo: 0 },
      { id: 'EX-94815', runId: 'RUN-4020', scriptId: 'ORG-100401', scriptName: 'Reset Windows Print Spooler', version: 'v4', device: 'ENG-WS-0220', state: 'queued', exitCode: null, runBy: 'Benjamin Skoda', source: 'Manual', acceptedAt: '2026-11-22T11:19:00Z', requestedDate: '2026-11-22', requested: 'Nov 22, 11:19', started: null, finished: null, durationSec: null, failureReason: 'Offline · 24h queue', stdout: '', stderr: '', outputState: 'none', daysAgo: 0 },
      { id: 'EX-94813', runId: 'RUN-4017', scriptId: 'ORG-100401', scriptName: 'Reset Windows Print Spooler', version: 'v4', device: 'CORP-PC-003', state: 'cancelled', exitCode: null, runBy: 'Vova Sergienko', source: 'Manual', acceptedAt: '2026-11-20T11:05:00Z', requestedDate: '2026-11-20', requested: 'Nov 20, 11:05', started: null, finished: null, durationSec: null, failureReason: 'Cancelled before start', stdout: '', stderr: '', outputState: 'none', daysAgo: 2 },

      // BitLocker, Flush DNS, Set DNS, Firewall
      { id: 'EX-95001', runId: 'RUN-4101', scriptId: 'GSL-100301', scriptName: 'Check BitLocker status', version: 'v1.8', device: 'LON-WIN11-042', state: 'succeeded', exitCode: 0, runBy: 'Benjamin Skoda', source: 'Manual', acceptedAt: '2026-11-22T09:05:00Z', requestedDate: '2026-11-22', requested: 'Nov 22, 09:05', started: 'Nov 22, 09:05:01', finished: 'Nov 22, 09:05:02', durationSec: 1.2, failureReason: '', stdout: '[{"MountPoint":"C:","ProtectionStatus":"On","EncryptionMethod":"XtsAes256"}]', stderr: '', outputState: 'full', daysAgo: 0 },
      { id: 'EX-95002', runId: 'RUN-4101', scriptId: 'GSL-100301', scriptName: 'Check BitLocker status', version: 'v1.8', device: 'FIN-LT-0457', state: 'succeeded', exitCode: 0, runBy: 'Benjamin Skoda', source: 'Manual', acceptedAt: '2026-11-22T09:05:00Z', requestedDate: '2026-11-22', requested: 'Nov 22, 09:05', started: 'Nov 22, 09:05:01', finished: 'Nov 22, 09:05:03', durationSec: 1.5, failureReason: '', stdout: '[{"MountPoint":"C:","ProtectionStatus":"On","EncryptionMethod":"XtsAes256"}]', stderr: '', outputState: 'full', daysAgo: 0 },
      { id: 'EX-95010', runId: 'RUN-4105', scriptId: 'ORG-100410', scriptName: 'Flush Windows DNS Cache', version: 'v1', device: 'LON-WIN11-042', state: 'succeeded', exitCode: 0, runBy: 'Lilach Arviv', source: 'Manual', acceptedAt: '2026-11-21T16:40:00Z', requestedDate: '2026-11-21', requested: 'Nov 21, 16:40', started: 'Nov 21, 16:40:01', finished: 'Nov 21, 16:40:02', durationSec: 0.9, failureReason: '', stdout: 'Successfully flushed the DNS Resolver Cache.', stderr: '', outputState: 'full', daysAgo: 1 },
      { id: 'EX-95020', runId: 'RUN-4110', scriptId: 'ORG-100422', scriptName: 'Set Corporate DNS Servers', version: 'v2', device: 'HR-LT-0201', state: 'failed', exitCode: 2, runBy: 'Avi Peretz', source: 'Manual', acceptedAt: '2026-11-20T15:10:00Z', requestedDate: '2026-11-20', requested: 'Nov 20, 15:10', started: 'Nov 20, 15:10:02', finished: 'Nov 20, 15:10:04', durationSec: 2.1, failureReason: 'No active Ethernet adapter matched filter', stdout: '', stderr: 'Set-DnsClientServerAddress : Cannot validate argument on parameter InterfaceIndex.', outputState: 'full', daysAgo: 2 },
      { id: 'EX-95021', runId: 'RUN-4110', scriptId: 'ORG-100422', scriptName: 'Set Corporate DNS Servers', version: 'v2', device: 'LON-WIN11-042', state: 'succeeded', exitCode: 0, runBy: 'Avi Peretz', source: 'Manual', acceptedAt: '2026-11-20T15:10:00Z', requestedDate: '2026-11-20', requested: 'Nov 20, 15:10', started: 'Nov 20, 15:10:01', finished: 'Nov 20, 15:10:03', durationSec: 1.7, failureReason: '', stdout: 'Updated DNS on Ethernet0 to 10.0.0.53', stderr: '', outputState: 'full', daysAgo: 2 },

      // Retained history for soft-deleted script ORG-100399 (JUP-731 / JUP-826)
      { id: 'EX-94818', runId: 'RUN-4016', scriptId: 'ORG-100399', scriptName: 'Legacy Citrix Cleanup', version: 'v2', device: 'LON-WIN11-042', state: 'failed', exitCode: 2, runBy: 'Vova Sergienko', source: 'Manual', acceptedAt: '2026-11-18T09:42:00Z', requestedDate: '2026-11-18', requested: 'Nov 18, 09:42', started: 'Nov 18, 09:42:02', finished: 'Nov 18, 09:42:05', durationSec: 3.2, failureReason: 'Receiver registry key not found', stdout: '', stderr: 'Key HKLM:\\SOFTWARE\\Citrix not found.', outputState: 'full', daysAgo: 4 },
      { id: 'EX-94811', runId: 'RUN-4012', scriptId: 'ORG-100399', scriptName: 'Legacy Citrix Cleanup', version: 'v1', device: 'LON-WIN11-042', state: 'succeeded', exitCode: 0, runBy: 'Benjamin Skoda', source: 'Manual', acceptedAt: '2026-10-12T11:20:00Z', requestedDate: '2026-10-12', requested: 'Oct 12, 11:20', started: 'Oct 12, 11:20:02', finished: 'Oct 12, 11:20:06', durationSec: 4.0, failureReason: '', stdout: '', stderr: '', outputState: 'expired', daysAgo: 41 }
    ];
  }

  function createBulkPaginationScripts(sha256) {
    const templates = [
      ['Audit Chrome Extensions', 'powershell', 0, 'user', ['Inventory', 'Security']],
      ['Clear Edge Browser Cache', 'powershell', 1, 'user', ['Cache', 'Cleanup']],
      ['Verify CrowdStrike Sensor', 'powershell', 0, 'system', ['Security', 'Compliance']],
      ['Reset OneDrive Sync Client', 'cmd', 1, 'user', ['Troubleshooting']],
      ['Collect Event Log Errors', 'powershell', 0, 'system', ['Diagnostics']],
      ['Restart Audio Endpoint Service', 'powershell', 2, 'system', ['Maintenance', 'Troubleshooting']],
      ['Check Disk SMART Health', 'powershell', 0, 'system', ['Storage', 'Diagnostics']],
      ['Repair WMI Repository', 'cmd', 3, 'system', ['Maintenance']],
      ['Export Installed Drivers', 'powershell', 0, 'system', ['Inventory', 'Diagnostics']],
      ['Verify Intune Enrollment', 'powershell', 0, 'system', ['Compliance']],
      ['Clear Outlook OST Temp', 'powershell', 1, 'user', ['Cache', 'Cleanup']],
      ['Test Proxy PAC Resolution', 'powershell', 0, 'user', ['Network', 'Troubleshooting']],
      ['Restart Citrix Workspace', 'powershell', 2, 'system', ['Citrix', 'VDI']],
      ['Check Battery Wear Level', 'powershell', 0, 'system', ['Diagnostics', 'Inventory']],
      ['Verify TPM Attestation', 'powershell', 0, 'system', ['Security', 'Compliance']],
      ['Purge Windows Temp Folder', 'cmd', 3, 'system', ['Cleanup', 'Storage']],
      ['Inspect Active VPN Routes', 'powershell', 0, 'system', ['Network']],
      ['Collect Startup App Impact', 'powershell', 0, 'user', ['Diagnostics', 'Inventory']]
    ];
    return templates.map(([name, lang, risk, runAs, tags], idx) => {
      const code = lang === 'cmd'
        ? ('@echo off\necho Running ' + name)
        : ('# ' + name + '\nWrite-Output "' + name + ' completed"');
      const hash = sha256(code);
      const id = 'ORG-900' + String(idx + 10);
      return {
        id, name, source: 'org', currentVersion: 1, language: lang, risk, runAs, timeout: 180, tags,
        purpose: 'Operational endpoint script: ' + name + '.',
        enabled: true, deleted: false, updatedBy: 'Rotem Reshef', updatedAt: 'Nov 15, 2026 · 10:00', updatedIso: '2026-11-15T10:00:00Z',
        code, sha256: hash, params: [], sampleOutput: name + ' completed',
        versions: [{ num: 1, label: 'v1', author: 'Rotem Reshef', at: 'Nov 15, 2026 · 10:00', risk, runAs, timeout: 180, paramNames: [], sha256: hash, code }]
      };
    });
  }

  function createInitialAuditLog() {
    return [
      { id: 'AUD-1009', at: 'Nov 21, 2026 · 14:32', actor: 'Benjamin Skoda', activity: 'Script run submitted', targetId: 'ORG-100401', targetName: 'Reset Windows Print Spooler', details: 'RUN-4019 · v4 · 3 target devices' },
      { id: 'AUD-1008', at: 'Nov 21, 2026 · 08:15', actor: 'Benjamin Skoda', activity: 'Script created', targetId: 'ORG-100499', targetName: 'Enforce Endpoint Firewall Rule', details: 'Published v1 (PowerShell · System · L5)' },
      { id: 'AUD-1007', at: 'Nov 20, 2026 · 16:04', actor: 'Benjamin Skoda', activity: 'Script edited', targetId: 'ORG-100401', targetName: 'Reset Windows Print Spooler', details: 'Published v4 (code & parameters updated)' },
      { id: 'AUD-1006', at: 'Nov 19, 2026 · 11:20', actor: 'Lilach Arviv', activity: 'Script created', targetId: 'ORG-100410', targetName: 'Flush Windows DNS Cache', details: 'Published v1 (cmd · System · L0)' },
      { id: 'AUD-1005', at: 'Nov 18, 2026 · 14:22', actor: 'Rotem Reshef', activity: 'Script edited', targetId: 'ORG-100401', targetName: 'Reset Windows Print Spooler', details: 'Published v3 (Risk L3 → L2, Timeout 300s → 180s)' },
      { id: 'AUD-1004', at: 'Nov 18, 2026 · 10:15', actor: 'Benjamin Skoda', activity: 'Script deleted', targetId: 'ORG-100399', targetName: 'Legacy Citrix Cleanup', details: 'Soft-deleted org script (history retained)' },
      { id: 'AUD-1003', at: 'Nov 14, 2026 · 09:15', actor: 'Benjamin Skoda', activity: 'Script imported', targetId: 'GSL-100231', targetName: 'Clear Microsoft Teams cache', details: 'Imported from ControlUp library (v3.0)' }
    ];
  }

  const ROLE_PRESETS = Object.freeze([
    { id: 'admin', name: 'Admin (L5 + Manage)', perms: { view: true, manage: true, runEnabled: true, runCeiling: 5, viewAuditLog: true } },
    { id: 'operator', name: 'Operator (Run L3)', perms: { view: true, manage: false, runEnabled: true, runCeiling: 3, viewAuditLog: true } },
    { id: 'helpdesk', name: 'Helpdesk (Run L1)', perms: { view: true, manage: false, runEnabled: true, runCeiling: 1, viewAuditLog: true } },
    { id: 'author_only', name: 'Author (Manage, no Run)', perms: { view: true, manage: true, runEnabled: false, runCeiling: null, viewAuditLog: true } },
    { id: 'viewer', name: 'Viewer (View only)', perms: { view: true, manage: false, runEnabled: false, runCeiling: null, viewAuditLog: false } }
  ]);

  global.SLData = Object.freeze({
    RISK_LEVELS,
    RISK_BY_LEVEL,
    EXECUTION_STATES,
    EXECUTION_STATE_BY_KEY,
    SUGGESTED_TAGS,
    ALLOWED_ENUMS,
    ALL_DEVICES,
    DEVICE_BY_ID,
    CONTROLUP_CATALOG,
    ORG_TIMEZONE,
    ROLE_PRESETS,
    createInitialScripts,
    createBulkPaginationScripts,
    createEdgeDxSourceScripts,
    createInitialExecutions,
    createInitialAuditLog
  });
})(window);

// ===== models.js =====
// Unified Script Library App — Pure Domain Models (Zero React/DOM Dependency)
(function (global) {
  'use strict';

  const D = global.SLData;

  // Deterministic synchronous SHA-256 (FIPS 180-4) for real content_hash values
  const SHA_K = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ];
  function sha256Hex(str) {
    const bytes = typeof TextEncoder !== 'undefined'
      ? Array.from(new TextEncoder().encode(str || ''))
      : Array.from(unescape(encodeURIComponent(str || '')), (c) => c.charCodeAt(0));
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    const hi = Math.floor(bitLen / 0x100000000);
    const lo = bitLen >>> 0;
    bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
    bytes.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);
    const rrot = (x, n) => (x >>> n) | (x << (32 - n));

    for (let off = 0; off < bytes.length; off += 64) {
      for (let i = 0; i < 16; i++) {
        w[i] = ((bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3]) >>> 0;
      }
      for (let i = 16; i < 64; i++) {
        const s0 = rrot(w[i - 15], 7) ^ rrot(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rrot(w[i - 2], 17) ^ rrot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = rrot(e, 6) ^ rrot(e, 11) ^ rrot(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + SHA_K[i] + w[i]) >>> 0;
        const S0 = rrot(a, 2) ^ rrot(a, 13) ^ rrot(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map((v) => v.toString(16).padStart(8, '0')).join('');
  }

  function shortHash(hex) {
    if (!hex) return '';
    return hex.length > 14 ? (hex.slice(0, 8) + '…' + hex.slice(-4)) : hex;
  }

  function utf8ByteLength(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str || '').length;
    return unescape(encodeURIComponent(str || '')).length;
  }

  function stripSignatureBlock(code) {
    if (!code) return { code: '', stripped: false, removedRange: null };
    const lines = code.split('\n');
    const startIdx = lines.findIndex((l) => /^#\s*SIG\s*#\s*Begin signature block/i.test(l.trim()));
    if (startIdx < 0) return { code, stripped: false, removedRange: null };
    let endIdx = lines.findIndex((l, i) => i > startIdx && /^#\s*SIG\s*#\s*End signature block/i.test(l.trim()));
    if (endIdx < 0) endIdx = lines.length - 1;
    const kept = lines.slice(0, startIdx).concat(lines.slice(endIdx + 1));
    while (kept.length && !kept[kept.length - 1].trim()) kept.pop();
    return { code: kept.join('\n'), stripped: true, removedRange: [startIdx + 1, endIdx + 1] };
  }

  function decodeUploadedBytes(bytes) {
    if (!bytes || bytes.length === 0) return { ok: false, error: 'The uploaded file is empty.' };
    if (bytes.length > 1024 * 1024) return { ok: false, error: 'File exceeds the 1 MB upload limit.' };
    let text = '';
    try {
      if (bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE) {
        text = new TextDecoder('utf-16le', { fatal: true }).decode(bytes.subarray(2));
      } else if (bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF) {
        text = new TextDecoder('utf-16be', { fatal: true }).decode(bytes.subarray(2));
      } else {
        const start = (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) ? 3 : 0;
        text = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(start));
      }
    } catch (e) {
      return { ok: false, error: 'Unsupported encoding. Upload a UTF-8 or UTF-16 (BOM) text script.' };
    }
    if (text.indexOf('\u0000') !== -1) return { ok: false, error: 'File contains null bytes.' };
    if (!text.trim()) return { ok: false, error: 'The uploaded file is empty.' };
    if (utf8ByteLength(text) > 128 * 1024) return { ok: false, error: 'Decoded script exceeds the 128 KB limit.' };
    return { ok: true, text: text.replace(/\r\n/g, '\n') };
  }

  // PowerShell leading param() parser (JUP-785 / JUP-828)
  const INT_TYPES = new Set(['int', 'int32', 'int64', 'long', 'int16', 'short', 'byte', 'uint32', 'uint64']);
  const NUM_TYPES = new Set(['double', 'decimal', 'single', 'float']);
  const TEXT_TYPES = new Set(['string', 'datetime', 'guid', 'version', 'ipaddress']);
  const CRED_TYPES = new Set(['pscredential', 'system.management.automation.pscredential', 'securestring', 'system.security.securestring']);
  const UNSUP_TYPES = new Set(['hashtable', 'system.collections.hashtable', 'psobject', 'pscustomobject', 'scriptblock', 'object']);

  function splitTopLevelCommas(str) {
    const parts = [];
    let start = 0, paren = 0, bracket = 0, brace = 0, quote = null;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (quote) {
        if (quote === '"' && ch === '`') { i++; continue; }
        if (ch === quote) { if (str[i + 1] === quote) { i++; continue; } quote = null; }
        continue;
      }
      if (ch === '#') { while (i < str.length && str[i] !== '\n') i++; continue; }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if (ch === '(') paren++; else if (ch === ')') paren = Math.max(0, paren - 1);
      else if (ch === '[') bracket++; else if (ch === ']') bracket = Math.max(0, bracket - 1);
      else if (ch === '{') brace++; else if (ch === '}') brace = Math.max(0, brace - 1);
      else if (ch === ',' && paren === 0 && bracket === 0 && brace === 0) {
        parts.push({ text: str.slice(start, i), offset: start });
        start = i + 1;
      }
    }
    parts.push({ text: str.slice(start), offset: start });
    return parts;
  }

  function classifyDefaultExpression(raw, kind) {
    if (raw == null || raw === '') return { isExpression: false, value: kind === 'bool' ? false : '' };
    const t = raw.trim();
    if (kind === 'bool') {
      if (/^\$true$/i.test(t)) return { isExpression: false, value: true };
      if (/^\$false$/i.test(t)) return { isExpression: false, value: false };
      return { isExpression: true, value: t };
    }
    if (kind === 'int' || kind === 'num') {
      if (/^[+-]?\d+(\.\d+)?$/.test(t)) return { isExpression: false, value: t };
      return { isExpression: true, value: t };
    }
    if (/^'([^']|'')*'$/.test(t)) return { isExpression: false, value: t.slice(1, -1).replace(/''/g, "'") };
    if (/^"(?:[^"`$]|`.)*"$/.test(t)) return { isExpression: false, value: t.slice(1, -1) };
    return { isExpression: true, value: t };
  }

  function parsePowerShellParams(code) {
    const src = code || '';
    const hasSignatureBlock = /^#\s*SIG\s*#\s*Begin signature block/im.test(src);
    const hasDynamicParam = /(^|\n)\s*dynamicparam\b/i.test(src);

    // Find leading script-level param( skipping comments, using, and [CmdletBinding()]
    let idx = 0;
    const len = src.length;
    while (idx < len) {
      const rest = src.slice(idx);
      const ws = rest.match(/^\s+/);
      if (ws) { idx += ws[0].length; continue; }
      const lc = rest.match(/^#[^\n]*/);
      if (lc) { idx += lc[0].length; continue; }
      const bc = rest.match(/^<#[\s\S]*?#>/);
      if (bc) { idx += bc[0].length; continue; }
      const us = rest.match(/^using\s+[^\n]+/i);
      if (us) { idx += us[0].length; continue; }
      const attr = rest.match(/^\[CmdletBinding\b[^\]]*\]/i);
      if (attr) { idx += attr[0].length; continue; }
      break;
    }

    const pm = src.slice(idx).match(/^param\s*\(/i);
    if (!pm) return { hasParamBlock: false, incomplete: false, hasDynamicParam, hasSignatureBlock, params: [] };

    const openPos = idx + pm[0].length - 1;
    let depth = 0, quote = null, closePos = -1;
    for (let i = openPos; i < len; i++) {
      const ch = src[i];
      if (quote) {
        if (quote === '"' && ch === '`') { i++; continue; }
        if (ch === quote) { if (src[i + 1] === quote) { i++; continue; } quote = null; }
        continue;
      }
      if (ch === '#') { while (i < len && src[i] !== '\n') i++; continue; }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if (ch === '(') depth++;
      else if (ch === ')') { depth--; if (depth === 0) { closePos = i; break; } }
    }
    if (closePos < 0) return { hasParamBlock: true, incomplete: true, hasDynamicParam, hasSignatureBlock, params: [] };

    const inner = src.slice(openPos + 1, closePos);
    if (!inner.trim()) return { hasParamBlock: true, incomplete: false, hasDynamicParam, hasSignatureBlock, params: [] };

    const chunks = splitTopLevelCommas(inner);
    const params = [];
    for (const ch of chunks) {
      const seg = ch.text;
      if (!seg.trim()) continue;
      // Find $VarName outside attributes/strings
      const vm = seg.match(/\$([A-Za-z_]\w*)/);
      if (!vm) return { hasParamBlock: true, incomplete: true, hasDynamicParam, hasSignatureBlock, params: [] };
      const name = vm[1];
      const beforeVar = seg.slice(0, vm.index);
      const afterVar = seg.slice(vm.index + vm[0].length);

      // Extract attributes & type
      const attrs = [...beforeVar.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1].trim());
      let required = false, range = null, choices = null, rawType = null;
      for (const a of attrs) {
        if (/^Parameter\s*\(/i.test(a)) {
          if (/Mandatory\s*(?:=\s*\$true)?(?=[,\s)])/i.test(a)) required = true;
        } else if (/^ValidateRange\s*\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/i.test(a)) {
          const rm = a.match(/^ValidateRange\s*\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/i);
          range = [Number(rm[1]), Number(rm[2])];
        } else if (/^ValidateSet\s*\(([\s\S]+)\)/i.test(a)) {
          const sm = a.match(/^ValidateSet\s*\(([\s\S]+)\)/i);
          choices = splitTopLevelCommas(sm[1]).map((p) => p.text.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
        } else if (!/^(Validate|Alias|Allow)/i.test(a)) {
          rawType = a;
        }
      }

      let rawDefault = null;
      const eqMatch = afterVar.match(/^\s*=\s*([\s\S]+)$/);
      if (eqMatch) rawDefault = eqMatch[1].replace(/#[^\n]*$/m, '').trim();

      const lowType = (rawType || 'object').toLowerCase();
      const baseType = lowType.replace(/\[\]$/, '');
      const isArray = lowType.endsWith('[]');
      let kind = 'text', displayType = rawType || 'object', blockedError = '';

      if (CRED_TYPES.has(baseType)) {
        blockedError = "Credential parameters aren't supported";
      } else if (!rawType || lowType === 'object') {
        blockedError = 'Add a type to this parameter in code.';
      } else if (UNSUP_TYPES.has(baseType)) {
        blockedError = "This parameter type isn't supported";
      } else if (baseType === 'switch' || baseType === 'bool' || baseType === 'boolean') {
        kind = 'bool';
      } else if (choices && choices.length) {
        kind = 'enum';
      } else if (isArray) {
        kind = 'array';
      } else if (INT_TYPES.has(baseType)) {
        kind = 'int';
      } else if (NUM_TYPES.has(baseType)) {
        kind = 'num';
      } else if (TEXT_TYPES.has(baseType)) {
        kind = 'text';
      } else if (D.ALLOWED_ENUMS[rawType]) {
        kind = 'enum';
        choices = D.ALLOWED_ENUMS[rawType];
      } else {
        blockedError = "This parameter type isn't supported";
      }

      const defInfo = classifyDefaultExpression(rawDefault, kind);
      const valStart = eqMatch ? (openPos + 1 + ch.offset + vm.index + vm[0].length + afterVar.indexOf('=') + 1) : -1;
      const valEnd = eqMatch ? (openPos + 1 + ch.offset + seg.length) : (openPos + 1 + ch.offset + vm.index + vm[0].length);

      params.push({
        name,
        label: name,
        displayType,
        kind,
        range,
        choices,
        required,
        rawDefault,
        defaultValue: defInfo.value,
        isExpression: defInfo.isExpression,
        blockedError,
        hasDefault: !!eqMatch,
        valStart,
        valEnd
      });
    }
    return { hasParamBlock: true, incomplete: false, hasDynamicParam, hasSignatureBlock, params };
  }

  function rewriteParamDefault(code, param, nextVal, isExpression) {
    if (!param) return code;
    let formatted = '';
    if (isExpression) {
      formatted = String(nextVal || '').trim();
    } else if (param.kind === 'bool') {
      formatted = nextVal ? '$true' : '$false';
    } else if (param.kind === 'int' || param.kind === 'num') {
      formatted = String(nextVal == null ? '' : nextVal).trim();
    } else {
      const s = String(nextVal == null ? '' : nextVal);
      formatted = s ? ("'" + s.replace(/'/g, "''") + "'") : '';
    }
    if (!formatted) {
      if (!param.hasDefault) return code;
      const eqPos = code.lastIndexOf('=', param.valStart);
      return eqPos >= 0 ? (code.slice(0, eqPos).replace(/\s+$/, '') + code.slice(param.valEnd)) : code;
    }
    if (param.hasDefault) {
      return code.slice(0, param.valStart) + ' ' + formatted + code.slice(param.valEnd);
    }
    return code.slice(0, param.valEnd) + ' = ' + formatted + code.slice(param.valEnd);
  }

  function validateParamDefault(param, val, isExpression) {
    if (param.blockedError) return param.blockedError;
    if (isExpression) return '';
    if (param.kind === 'bool') return '';
    const s = String(val == null ? '' : val).trim();
    if (!s) return '';
    if (param.kind === 'int') {
      if (!/^[+-]?\d+$/.test(s)) return 'Enter a whole number.';
      const n = Number(s);
      if (param.range && (n < param.range[0] || n > param.range[1])) return 'Must be between ' + param.range[0] + ' and ' + param.range[1] + '.';
    } else if (param.kind === 'num') {
      if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return 'Enter a valid number.';
      const n = Number(s);
      if (param.range && (n < param.range[0] || n > param.range[1])) return 'Must be between ' + param.range[0] + ' and ' + param.range[1] + '.';
    } else if (param.kind === 'enum' && param.choices && !param.choices.includes(s)) {
      return 'Must be one of: ' + param.choices.join(', ');
    }
    return '';
  }

  // Hybrid AST Risk Floor + Static Hardcoded-Secret Scanner (JUP-828 locked 22 Nov 2026)
  function stripCommentsAndStringsForAst(code, language) {
    if (!code) return [];
    let masked = code;
    if (language === 'powershell') {
      masked = masked.replace(/<#[\s\S]*?#>/g, (m) => m.replace(/[^\n]/g, ' '));
    }
    return masked.split('\n').map((rawLine) => {
      if (language === 'cmd') {
        if (/^\s*(?:REM\b|::)/i.test(rawLine)) return '';
        return rawLine.replace(/"[^"]*"/g, '""');
      }
      let out = '', quote = null;
      for (let i = 0; i < rawLine.length; i++) {
        const ch = rawLine[i];
        if (quote) {
          if (quote === '"' && ch === '`') { out += '  '; i++; continue; }
          if (ch === quote) { if (rawLine[i + 1] === quote) { out += '  '; i++; continue; } quote = null; }
          out += ' ';
          continue;
        }
        if (ch === '#') break;
        if (ch === '"' || ch === "'") { quote = ch; out += ' '; continue; }
        out += ch;
      }
      return out;
    });
  }

  function analyzeCodeSafety(code, language) {
    const rawLines = (code || '').split('\n');
    const astLines = stripCommentsAndStringsForAst(code || '', language);
    const hardFloorFindings = [];
    const riskWarnings = [];
    const secretWarnings = [];

    const hardRules = [
      { level: 5, symbol: 'Set-MpPreference', re: /\bSet-MpPreference\b/i },
      { level: 5, symbol: 'Add-MpPreference -Exclusion*', re: /\bAdd-MpPreference\b(?=[^\n]*-Exclusion\w*)/i },
      { level: 5, symbol: 'Set-NetFirewall*', re: /\bSet-NetFirewall\w*\b/i },
      { level: 5, symbol: 'Disable-NetFirewallRule', re: /\bDisable-NetFirewallRule\b/i },
      { level: 5, symbol: 'Add-LocalGroupMember', re: /\bAdd-LocalGroupMember\b/i },
      { level: 5, symbol: 'net localgroup administrators', re: /\bnet\s+localgroup\s+administrators\b/i },
      { level: 5, symbol: 'bcdedit', re: /\bbcdedit(?:\.exe)?\b/i },
      { level: 5, symbol: 'vssadmin delete', re: /\bvssadmin(?:\.exe)?\s+delete\b/i },
      { level: 4, symbol: 'Restart-Computer', re: /\bRestart-Computer\b/i },
      { level: 4, symbol: 'Stop-Computer', re: /\bStop-Computer\b/i },
      { level: 4, symbol: 'shutdown /r|/s', re: /\bshutdown(?:\.exe)?\s+\/[rs]\b/i },
      { level: 4, symbol: 'Clear-Disk', re: /\bClear-Disk\b/i },
      { level: 4, symbol: 'Format-Volume', re: /\bFormat-Volume\b/i },
      { level: 2, symbol: 'Restart-Service', re: /\bRestart-Service\b/i },
      { level: 2, symbol: 'Stop-Service', re: /\bStop-Service\b/i }
    ];
    const softRules = [
      { suggestedLevel: 3, symbol: 'Invoke-Expression', re: /\b(?:Invoke-Expression|iex)\b/i },
      { suggestedLevel: 3, symbol: 'Remove-Item -Recurse', re: /\bRemove-Item\b(?=[^\n]*-Recurse\b)/i },
      { suggestedLevel: 3, symbol: 'Set-ItemProperty', re: /\bSet-ItemProperty\b/i },
      { suggestedLevel: 3, symbol: 'reg add/delete', re: /\breg(?:\.exe)?\s+(?:add|delete)\b/i }
    ];
    const secretRules = [
      { rule: 'AWS Access Key', re: /\bAKIA[0-9A-Z]{16}\b/ },
      { rule: 'Private Key', re: /-----BEGIN\s+(?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
      { rule: 'Plaintext SecureString', re: /ConvertTo-SecureString[^\n]*-AsPlainText\b/i },
      { rule: 'Bearer Token', re: /Authorization\s*[:=]\s*["']?Bearer\s+[A-Za-z0-9._\-]{10,}/i },
      { rule: 'Storage AccountKey', re: /AccountKey\s*=\s*[^\s;"']{8,}/i },
      { rule: 'GitHub Token', re: /\b(?:ghp_|github_pat_)[A-Za-z0-9_]{12,}\b/ }
    ];

    astLines.forEach((ln, idx) => {
      if (!ln.trim()) return;
      hardRules.forEach((r) => { if (r.re.test(ln)) hardFloorFindings.push({ level: r.level, line: idx + 1, symbol: r.symbol }); });
      softRules.forEach((r) => { if (r.re.test(ln)) riskWarnings.push({ suggestedLevel: r.suggestedLevel, line: idx + 1, symbol: r.symbol }); });
    });
    rawLines.forEach((ln, idx) => {
      secretRules.forEach((r) => { if (r.re.test(ln)) secretWarnings.push({ line: idx + 1, rule: r.rule }); });
    });
    const astRiskFloor = hardFloorFindings.length ? Math.max(...hardFloorFindings.map((f) => f.level)) : null;
    return { astRiskFloor, hardFloorFindings, riskWarnings, secretWarnings };
  }

  function validateScriptForm(state, ctx) {
    const errors = { name: '', duplicateScript: null, code: '', paramBlock: '', needsRedetect: false, paramLabels: {}, paramDefaults: {}, runAs: '', timeout: '', risk: '' };
    const trimmedName = (state.name || '').trim();
    if (!trimmedName) errors.name = 'Name is required.';
    else if (trimmedName.length > 100) errors.name = 'Name must be 100 characters or fewer.';
    else {
      const dup = (ctx.activeOrgScripts || []).find((s) => s.id !== state.editingId && s.name.trim().toLowerCase() === trimmedName.toLowerCase());
      if (dup) { errors.name = 'A script with this name already exists'; errors.duplicateScript = dup; }
    }

    const codeBytes = utf8ByteLength(state.code || '');
    if (!(state.code || '').trim()) errors.code = 'Script code is required.';
    else if (codeBytes > 128 * 1024) errors.code = 'Code exceeds the 128 KB limit.';

    let parsedPs = null;
    if (state.language === 'powershell') {
      parsedPs = parsePowerShellParams(state.code || '');
      if (parsedPs.hasDynamicParam) errors.code = 'This script declares dynamic parameters. The Add form cannot configure them.';
      if (parsedPs.incomplete) errors.paramBlock = 'Complete the param() block.';
      if (state.needsRedetect) errors.needsRedetect = true;
      const psList = parsedPs.incomplete ? (state.lastValidPsParams || []) : parsedPs.params;
      if (psList.length > 50) errors.paramBlock = 'Scripts can declare at most 50 parameters.';
      const seenLabels = new Map();
      for (const p of psList) {
        const lbl = ((state.psLabels && state.psLabels[p.name] != null) ? state.psLabels[p.name] : p.name).trim();
        if (!lbl) errors.paramLabels[p.name] = 'Label is required.';
        else if (lbl.length > 60) errors.paramLabels[p.name] = 'Max 60 characters.';
        else {
          const low = lbl.toLowerCase();
          if (seenLabels.has(low)) { errors.paramLabels[p.name] = 'Two parameters have the same label'; errors.paramLabels[seenLabels.get(low)] = 'Two parameters have the same label'; }
          else seenLabels.set(low, p.name);
        }
        const draftDef = state.psDefaultDrafts && state.psDefaultDrafts[p.name];
        const defErr = validateParamDefault(p, draftDef ? draftDef.value : p.defaultValue, draftDef ? draftDef.isExpression : p.isExpression);
        if (defErr) errors.paramDefaults[p.name] = defErr;
      }
    } else {
      const args = state.cmdArgs || [];
      if (args.length > 50) errors.paramBlock = 'Scripts can define at most 50 arguments.';
      const seenLabels = new Map();
      for (const a of args) {
        const lbl = (a.label || '').trim();
        if (!lbl) errors.paramLabels[a.id] = 'Label is required.';
        else if (lbl.length > 60) errors.paramLabels[a.id] = 'Max 60 characters.';
        else {
          const low = lbl.toLowerCase();
          if (seenLabels.has(low)) { errors.paramLabels[a.id] = 'Two parameters have the same label'; errors.paramLabels[seenLabels.get(low)] = 'Two parameters have the same label'; }
          else seenLabels.set(low, a.id);
        }
      }
    }

    const safety = analyzeCodeSafety(state.code || '', state.language);
    if (state.runAs !== 'system' && state.runAs !== 'user') errors.runAs = 'Select a run context.';
    const tStr = String(state.timeout == null ? '' : state.timeout).trim();
    if (!/^\d+$/.test(tStr) || Number(tStr) < 1 || Number(tStr) > 3600) errors.timeout = 'Enter a whole number from 1 to 3,600.';

    const floorHit = safety.hardFloorFindings.find((f) => f.level === safety.astRiskFloor) || null;
    if (safety.astRiskFloor != null && ctx.runCeiling != null && safety.astRiskFloor > ctx.runCeiling && state.initialRisk !== safety.astRiskFloor) {
      errors.risk = 'Code requires at least L' + safety.astRiskFloor + ', above your L' + ctx.runCeiling + ' limit.';
    } else if (state.risk == null || state.risk < 0 || state.risk > 5) {
      errors.risk = 'Select a risk level.';
    } else if (safety.astRiskFloor != null && state.risk < safety.astRiskFloor) {
      errors.risk = 'Code requires at least L' + safety.astRiskFloor + (floorHit ? (' (line ' + floorHit.line + ': ' + floorHit.symbol + ').') : '.');
    } else if (ctx.runCeiling != null && state.risk > ctx.runCeiling && state.risk !== state.initialRisk) {
      errors.risk = 'You can set up to L' + ctx.runCeiling + '.';
    }

    const hasParamErrors = Object.keys(errors.paramLabels).length > 0 || Object.keys(errors.paramDefaults).length > 0;
    const isValid = !errors.name && !errors.code && !errors.paramBlock && !errors.needsRedetect &&
                    !hasParamErrors && !errors.runAs && !errors.timeout && !errors.risk && !state.uploadError;

    let willBumpVersion = false, isDirty = false;
    if (state.mode === 'edit' && state.initialSnapshot) {
      const init = state.initialSnapshot;
      const versionedChanged = (state.code !== init.code) || (state.risk !== init.risk) ||
        (state.runAs !== init.runAs) || (String(state.timeout) !== String(init.timeout)) ||
        (JSON.stringify(state.psLabels || {}) !== JSON.stringify(init.psLabels || {})) ||
        (JSON.stringify(state.cmdArgs || []) !== JSON.stringify(init.cmdArgs || []));
      const metaChanged = (state.name !== init.name) || (state.description !== init.description) ||
        (state.language !== init.language) || (JSON.stringify(state.tags || []) !== JSON.stringify(init.tags || []));
      willBumpVersion = versionedChanged;
      isDirty = versionedChanged || metaChanged;
    } else {
      isDirty = !!state.dirty;
    }
    return { isValid, isDirty, willBumpVersion, codeBytes, parsedPs, safety, errors };
  }

  // Line diff & version delta (JUP-740 / JUP-808 / JUP-829)
  function computeLineDiff(fromText, toText) {
    const a = (fromText || '').split('\n'), b = (toText || '').split('\n');
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const out = [];
    let i = 0, j = 0, lnOld = 1, lnNew = 1;
    while (i < m && j < n) {
      if (a[i] === b[j]) { out.push({ type: 'same', lineNo: lnNew, text: b[j] }); i++; j++; lnOld++; lnNew++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ type: 'del', lineNo: '-' + lnOld, text: a[i] }); i++; lnOld++; }
      else { out.push({ type: 'add', lineNo: '+' + lnNew, text: b[j] }); j++; lnNew++; }
    }
    while (i < m) { out.push({ type: 'del', lineNo: '-' + lnOld, text: a[i++] }); lnOld++; }
    while (j < n) { out.push({ type: 'add', lineNo: '+' + lnNew, text: b[j++] }); lnNew++; }
    return out;
  }

  function computeVersionDelta(baseVer, targetVer) {
    if (!baseVer || !targetVer) return { diffLines: [], added: 0, removed: 0, codeChanged: false, settingDeltas: [] };
    const diffLines = computeLineDiff(baseVer.code, targetVer.code);
    let added = 0, removed = 0;
    diffLines.forEach((d) => { if (d.type === 'add') added++; else if (d.type === 'del') removed++; });
    const settingDeltas = [];
    if (baseVer.risk !== targetVer.risk) settingDeltas.push({ field: 'Risk', text: 'Risk: L' + baseVer.risk + ' → L' + targetVer.risk });
    if (baseVer.runAs !== targetVer.runAs) {
      const f = (v) => v === 'user' ? 'Logged-on user' : 'System';
      settingDeltas.push({ field: 'Run as', text: 'Run as: ' + f(baseVer.runAs) + ' → ' + f(targetVer.runAs) });
    }
    if (baseVer.timeout !== targetVer.timeout) settingDeltas.push({ field: 'Timeout', text: 'Timeout: ' + baseVer.timeout + 's → ' + targetVer.timeout + 's' });
    const bp = baseVer.paramNames || [], tp = targetVer.paramNames || [];
    const addP = tp.filter((p) => !bp.includes(p)), remP = bp.filter((p) => !tp.includes(p));
    if (addP.length || remP.length) {
      const parts = [];
      if (addP.length) parts.push('+' + addP.join(', '));
      if (remP.length) parts.push('-' + remP.join(', '));
      settingDeltas.push({ field: 'Parameters', text: 'Params: ' + parts.join(' · ') });
    }
    return { diffLines, added, removed, codeChanged: added > 0 || removed > 0, settingDeltas };
  }

  // Run Panel & Execution Summary Model (JUP-753 / JUP-755 / JUP-784 / AGE-216)
  const RunPanelModel = Object.freeze({
    MAX_DEVICES: 50,
    getDeviceReadiness(d, isUserContext) {
      if (!d || d.state === 'ineligible' || d.platform !== 'windows' || !d.agentOne) return 'ineligible';
      if (d.state === 'offline') return 'offline';
      if (isUserContext && !d.hasUser) return 'no_user';
      return 'online';
    },
    partitionTargets(selectedIds, isUserContext) {
      const devices = (selectedIds || []).map((id) => D.DEVICE_BY_ID[id]).filter(Boolean);
      const runNow = [], offline = [], noUser = [], ineligible = [], eligible = [];
      devices.forEach((d) => {
        const r = RunPanelModel.getDeviceReadiness(d, isUserContext);
        if (r === 'ineligible') ineligible.push(d);
        else {
          eligible.push(d);
          if (r === 'online') runNow.push(d);
          else if (r === 'offline') offline.push(d);
          else noUser.push(d);
        }
      });
      return {
        devices, eligible, runNow, offline, noUser, ineligible,
        runnableCount: eligible.length,
        allOnlineNoUser: eligible.length > 0 && runNow.length === 0 && offline.length === 0 && noUser.length === eligible.length
      };
    },
    parseHostnamePaste(text, currentIds, allDevices) {
      const tokens = String(text || '').split(/[\s,;]+/).map((t) => t.trim()).filter(Boolean);
      if (tokens.length < 2) return null;
      const byLower = Object.fromEntries(allDevices.map((d) => [d.name.toLowerCase(), d]));
      const next = (currentIds || []).slice();
      const set = new Set(next);
      let added = 0, skippedInel = 0, notFound = 0, capped = 0;
      tokens.forEach((tok) => {
        const dev = byLower[tok.toLowerCase()];
        if (!dev) { notFound++; return; }
        if (dev.state === 'ineligible') { skippedInel++; return; }
        if (set.has(dev.id)) return;
        if (next.length >= 50) { capped++; return; }
        set.add(dev.id); next.push(dev.id); added++;
      });
      const parts = [];
      if (added) parts.push('Added ' + added);
      if (skippedInel) parts.push(skippedInel + ' not eligible');
      if (notFound) parts.push(notFound + ' not found');
      if (capped) parts.push(capped + ' over 50 limit');
      return { nextIds: next, note: parts.join(' · ') || 'No new devices added' };
    },
    getSubmitLabel(script, runnableCount, submitting) {
      if (!script) return 'Run';
      if (submitting) return 'Submitting…';
      const suffix = runnableCount > 0 ? ' (' + runnableCount + ')' : '';
      if (script.risk >= 4) return 'Run L' + script.risk + ' script' + suffix;
      if (script.risk >= 2) return 'Confirm and run' + suffix;
      if (runnableCount === 1) return 'Run on 1 device';
      if (runnableCount > 1) return 'Run on ' + runnableCount + ' devices';
      return 'Run';
    },
    summarizeRunResults(rows) {
      const byState = {};
      D.EXECUTION_STATES.forEach((s) => { byState[s.state] = 0; });
      let aggregateSucceeded = 0, aggregateFailed = 0, activeCount = 0, warnCount = 0, neutralCount = 0;
      (rows || []).forEach((r) => {
        const meta = D.EXECUTION_STATE_BY_KEY[r.state];
        if (!meta) return;
        byState[r.state]++;
        if (meta.countsAsSuccess) aggregateSucceeded++;
        if (meta.countsAsFailure) aggregateFailed++;
        if (meta.active) activeCount++;
        if (meta.group === 'warn') warnCount++;
        if (meta.group === 'neutral') neutralCount++;
      });
      return {
        total: (rows || []).length, byState, aggregateSucceeded, aggregateFailed, activeCount, warnCount, neutralCount,
        allSkipped: (rows || []).length > 0 && byState.skipped === (rows || []).length
      };
    },
    cancelActiveExecutions(rows, targetId) {
      return (rows || []).map((r) => {
        if (targetId && r.id !== targetId) return r;
        const meta = D.EXECUTION_STATE_BY_KEY[r.state];
        if (!meta || !meta.active) return r;
        const wasRunning = r.state === 'running';
        return Object.assign({}, r, {
          state: 'cancelled',
          durationSec: wasRunning ? (r.durationSec || 1.2) : null,
          exitCode: null,
          failureReason: wasRunning ? 'Cancelled by operator' : 'Cancelled before start'
        });
      });
    }
  });

  // Failure clustering model shared between Run Results (XD-831) & Failed Runs (XD-812)
  const FailedRunsModel = Object.freeze({
    getFailureReasonKey(r) {
      const st = D.EXECUTION_STATE_BY_KEY[r.state];
      if (!st || !st.countsAsFailure) return null;
      const code = r.exitCode != null ? 'exit:' + r.exitCode : 'state:' + r.state;
      const firstLine = (r.failureReason || (r.stderr ? String(r.stderr).split(/\r?\n/)[0] : '') || st.label).trim();
      return code + '|' + firstLine;
    },
    groupFailureReasons(rows, exactState) {
      const map = new Map();
      (rows || []).forEach((r) => {
        if (exactState && r.state !== exactState) return;
        const key = FailedRunsModel.getFailureReasonKey(r);
        if (!key) return;
        const cur = map.get(key);
        if (cur) cur.count++;
        else {
          const hasExit = r.exitCode != null;
          const label = (r.failureReason || (r.stderr ? String(r.stderr).split(/\r?\n/)[0] : '') || D.EXECUTION_STATE_BY_KEY[r.state].label).trim();
          map.set(key, { key, codeLabel: hasExit ? 'Exit ' + r.exitCode : D.EXECUTION_STATE_BY_KEY[r.state].label, label, count: 1 });
        }
      });
      return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    }
  });

  // Edge DX Migration Preflight & AST Modernization Engine (JUP-874 / XD-835 locked 22 Nov 2026)
  const EdgeDxMigrationModel = Object.freeze({
    LANG_NAMES: { 1: 'PowerShell', 2: 'VBScript', 3: 'JScript', 4: 'Python', 5: 'Bash', 6: 'Swift', 7: 'cmd', 8: 'sh', 9: 'Python 3', 10: 'Z shell' },
    PLAT_NAMES: { 0: 'Cross-platform', 1: 'Windows', 2: 'macOS', 3: 'Linux' },
    TRIGGER_NAMES: { 0: 'Disabled', 1: 'Short Timer', 2: 'Long Timer', 101: 'Once Per Day', 201: 'Service Start', 301: 'Network Change', 401: 'Process Started', 501: 'Logon Complete', 1501: 'Logon (User)', 9998: 'Custom Action (User)', 9999: 'Custom Action (System)' },

    classifyAll(sourceScripts, existingOrgScripts, controlupCatalog, opts) {
      const includeDisabled = !!(opts && opts.includeDisabled);
      const activeOrg = (existingOrgScripts || []).filter((s) => !s.deleted);
      const importedByOrigin = new Map();
      activeOrg.forEach((s) => { if (s.externalOriginSource === 'edgedx' && s.externalOriginId) importedByOrigin.set(s.externalOriginId, s); });
      const activeNames = new Set(activeOrg.filter((s) => s.source === 'org').map((s) => s.name.trim().toLowerCase()));
      const catByHash = new Map();
      const catById = new Map();
      (controlupCatalog || []).forEach((c) => { catByHash.set(sha256Hex(c.code), c); catById.set(c.id, c); });

      const items = [];
      let excludedBuiltins = 0, hiddenDisabled = 0;

      for (const raw of (sourceScripts || [])) {
        if (raw.builtin_script) { excludedBuiltins++; continue; }
        const enabled = raw.trigger !== 0 && raw.is_enabled !== false;
        if (!enabled && !includeDisabled) { hiddenDisabled++; continue; }

        const already = importedByOrigin.get(raw._id) || null;
        const langName = EdgeDxMigrationModel.LANG_NAMES[raw.language] || ('Lang ' + raw.language);
        const platName = EdgeDxMigrationModel.PLAT_NAMES[raw.platform] || 'Unknown';
        const content = raw.content || '';
        const hash256 = raw.hash_256 || sha256Hex(content);
        const manualTrig = raw.manual_trigger != null ? raw.manual_trigger : ((raw.trigger === 9998 || raw.trigger === 9999) ? raw.trigger : 0);
        const isScheduled = raw.trigger > 0 && raw.trigger !== 9998 && raw.trigger !== 9999;
        const runAs = (manualTrig === 9998 || (manualTrig === 0 && raw.trigger >= 1000 && raw.trigger < 9000)) ? 'user' : 'system';
        const lvlMatch = String(raw.level || 'pr_run_level_0_script').match(/(\d)/);
        const sourceRisk = lvlMatch ? Number(lvlMatch[1]) : 0;

        // Already imported?
        if (already) {
          items.push({
            sourceId: raw._id, raw, bucket: 'imported', enabled, langName, platName, isScheduled,
            alreadyScript: already, updatedInEdgeDx: already.externalOriginHash !== hash256,
            findings: [], transforms: [], defaultChecked: false,
            proposed: { name: already.name, purpose: raw.description || '', language: already.language, runAs: already.runAs, timeout: already.timeout, risk: already.risk, astRiskFloor: null, code: content, tags: already.tags.slice() }
          });
          continue;
        }

        // Deferred to GA checks (non-Windows, non-PS/cmd, >1MB, OR scheduled-only sends_data collector per A3!)
        const deferReasons = [];
        if (raw.platform !== 1 && raw.platform !== 0) deferReasons.push(platName + ' — GA');
        if (raw.language !== 1 && raw.language !== 7) deferReasons.push(langName + ' — GA');
        if (utf8ByteLength(content) > 1000000) deferReasons.push('Exceeds 1 MB limit');
        if (manualTrig === 0 && raw.sends_data) deferReasons.push('Scheduled data collector — GA');

        if (deferReasons.length) {
          items.push({
            sourceId: raw._id, raw, bucket: 'deferred', enabled, langName, platName, isScheduled, deferReasons,
            findings: deferReasons.map((r) => ({ code: 'DEFERRED', severity: 'info', text: r })),
            transforms: [], defaultChecked: false,
            proposed: { name: raw.name, purpose: raw.description || '', language: raw.language === 7 ? 'cmd' : 'powershell', runAs, timeout: 300, risk: sourceRisk, astRiskFloor: null, code: content, tags: [] }
          });
          continue;
        }

        // ControlUp Built-in Match check
        const matchedCat = catByHash.get(hash256) || (raw.root_id ? catById.get(raw.root_id) : null);
        if (matchedCat) {
          const alreadyHasBuiltin = activeOrg.some((s) => s.source === 'builtin' && s.originScriptId === matchedCat.id);
          items.push({
            sourceId: raw._id, raw, bucket: 'builtin_match', enabled, langName, platName, isScheduled,
            matchedBuiltin: matchedCat, alreadyHasBuiltin,
            findings: [{ code: 'BUILTIN_MATCH', severity: 'ok', text: 'Matches ControlUp ' + matchedCat.id + ' (' + matchedCat.pinnedVersion + ')' }],
            transforms: [], defaultChecked: !alreadyHasBuiltin,
            proposed: { name: matchedCat.name, purpose: matchedCat.purpose, language: matchedCat.language, runAs: matchedCat.runAs, timeout: matchedCat.timeout, risk: matchedCat.risk, astRiskFloor: null, code: matchedCat.code, tags: matchedCat.tags.slice() }
          });
          continue;
        }

        // Eligible Windows PS/cmd -> run Hybrid AST Floor + Edge DX hook detectors
        const language = raw.language === 7 ? 'cmd' : 'powershell';
        const safety = analyzeCodeSafety(content, language);
        const findings = [];
        const transforms = [];
        let suggestedRisk = Math.max(sourceRisk, safety.astRiskFloor || 0);
        if (safety.astRiskFloor != null && safety.astRiskFloor > sourceRisk) {
          const hit = safety.hardFloorFindings.find((f) => f.level === safety.astRiskFloor);
          findings.push({ code: 'RISK_FLOOR', severity: 'err', text: 'L' + sourceRisk + ' → L' + safety.astRiskFloor + ' · line ' + hit.line + ' (' + hit.symbol + ')' });
        }
        if (safety.secretWarnings.length) {
          findings.push({ code: 'SECRET', severity: 'warn', text: 'Hardcoded secret · line ' + safety.secretWarnings[0].line });
        }

        // Signature block
        const sigInfo = language === 'powershell' ? stripSignatureBlock(content) : { stripped: false };
        if (sigInfo.stripped) {
          findings.push({ code: 'SIG_STRIP', severity: 'info', text: 'Legacy signature stripped' });
          transforms.push({ id: 'strip_sig', label: 'Strip legacy signature block', enabledByDefault: true });
        }

        // Implicit $args[0]/$args[1] or EDGEDX.* env vars
        const usesArgs = language === 'powershell' && /\$args\s*\[\s*[01]\s*\]/i.test(content) && !/\bparam\s*\(/i.test(content);
        const usesEdxEnv = /EDGEDX\./i.test(content);
        if (usesArgs) {
          findings.push({ code: 'IMPLICIT_ARGS', severity: 'warn', text: 'Uses Edge DX $args[0..1] (UserSid/LogonId)' });
          transforms.push({ id: 'convert_args', label: 'Add param($UserSid, $LogonId)', enabledByDefault: false });
        }
        if (usesEdxEnv) findings.push({ code: 'EDGEDX_ENV', severity: 'warn', text: 'References EDGEDX.* env var' });

        // Manual Custom Action using sends_data / ### SIP ... ### (unchecked by default per A3!)
        const hasSipMarkers = /###\s*SIP\s+(?:DATA|DEVICE DATA|EVENT)\s+BEGINS\s*###/i.test(content);
        const isManualSip = !!(raw.sends_data || hasSipMarkers);
        if (isManualSip) {
          findings.push({ code: 'SIP_HOOK', severity: 'warn', text: 'Returns raw stdout only · SIP hooks ignored in MVP' });
        }

        // Timeout ms -> s clamped 1..3600
        let timeoutS = (!raw.timeout || raw.timeout <= 0) ? 300 : Math.max(1, Math.round(raw.timeout / 1000));
        if (timeoutS > 3600) {
          findings.push({ code: 'TIMEOUT_CLAMP', severity: 'info', text: 'Timeout clamped (' + Math.round(timeoutS / 60) + 'm → 60m)' });
          timeoutS = 3600;
        }

        // Active Edge DX schedule / alert coexistence badge
        if (isScheduled) findings.push({ code: 'SCHEDULED', severity: 'info', text: 'Scheduled in Edge DX (' + (EdgeDxMigrationModel.TRIGGER_NAMES[raw.trigger] || raw.trigger) + ') — kept active there' });
        if (raw.alerts && raw.alerts.length) findings.push({ code: 'ALERTS', severity: 'warn', text: 'Linked to Edge DX alert: ' + raw.alerts.map((a) => a.name).join(', ') });

        // device_tags targeting warning
        if (raw.device_tags && raw.device_tags.length) {
          findings.push({ code: 'DEVICE_TAGS', severity: 'warn', text: 'Edge DX device-tag scope (' + raw.device_tags.join(', ') + ') not enforced on manual runs' });
        }

        // Case-insensitive name collision against active org scripts
        let proposedName = (raw.name || 'Untitled Edge DX script').trim().slice(0, 100);
        if (activeNames.has(proposedName.toLowerCase())) {
          findings.push({ code: 'NAME_COLLISION', severity: 'warn', text: 'Name exists — renamed to avoid conflict' });
          proposedName = (proposedName + ' (Edge DX)').slice(0, 100);
        }

        transforms.push({ id: 'add_migration_tag', label: 'Tag as migrated-from-edgedx', enabledByDefault: true });

        const bucket = findings.length === 0 ? 'ready' : 'needs_review';
        items.push({
          sourceId: raw._id, raw, bucket, enabled, langName, platName, isScheduled, isManualSip,
          sourceRisk, hash256,
          findings, transforms,
          defaultChecked: bucket === 'ready' || (bucket === 'needs_review' && !isManualSip),
          proposed: {
            name: proposedName,
            purpose: raw.description || '',
            language,
            runAs,
            timeout: timeoutS,
            risk: suggestedRisk,
            astRiskFloor: safety.astRiskFloor,
            floorHit: safety.hardFloorFindings.find((f) => f.level === safety.astRiskFloor) || null,
            code: content,
            tags: ['migrated-from-edgedx']
          }
        });
      }

      const summary = {
        ready: items.filter((i) => i.bucket === 'ready').length,
        needsReview: items.filter((i) => i.bucket === 'needs_review').length,
        matchedBuiltin: items.filter((i) => i.bucket === 'builtin_match').length,
        deferred: items.filter((i) => i.bucket === 'deferred').length,
        imported: items.filter((i) => i.bucket === 'imported').length,
        excludedBuiltins,
        hiddenDisabled
      };
      return { items, summary };
    },

    applyTransforms(rawCode, activeTransformIds) {
      let code = rawCode || '';
      const set = new Set(activeTransformIds || []);
      if (set.has('strip_sig')) code = stripSignatureBlock(code).code;
      if (set.has('convert_args')) {
        code = "param(\n    [string]$UserSid = '',\n    [string]$LogonId = ''\n)\n\n" +
          code.replace(/\$args\s*\[\s*0\s*\]/gi, '$UserSid').replace(/\$args\s*\[\s*1\s*\]/gi, '$LogonId');
      }
      return code;
    }
  });

  // Syntax highlighter (PowerShell + cmd)
  const TOKEN_RULES = {
    powershell: [
      ['com', /^#.*/],
      ['str', /^"(?:[^"`]|`.)*"|^'(?:[^']|'')*'/],
      ['type', /^\[[A-Za-z][\w.]*(?:\[\])?\]/],
      ['kw', /^(?:param|dynamicparam|if|elseif|else|foreach|for|while|switch|try|catch|finally|return|throw|function|using|enum)\b/i],
      ['var', /^\$[A-Za-z_][\w:]*/],
      ['par', /^-[A-Za-z][A-Za-z0-9]*/],
      ['cmd', /^[A-Z][a-z]+-[A-Z][A-Za-z0-9]+/],
      ['num', /^\b\d+(?:\.\d+)?\b/]
    ],
    cmd: [
      ['com', /^(?:REM\b.*|::.*)/i],
      ['str', /^"[^"]*"/],
      ['var', /^%[^%\s"]+%|^%~?[0-9]/],
      ['par', /^\/[A-Za-z0-9]+/],
      ['kw', /^(?:@?echo|setlocal|endlocal|set|if|else|not|exist|goto|exit)\b/i],
      ['cmd', /^(?:ipconfig|sc|net|taskkill|rd|del|gpupdate|shutdown)\b/i],
      ['num', /^\b\d+\b/]
    ]
  };
  function highlightLine(line, lang) {
    const rules = TOKEN_RULES[lang] || [];
    const out = [];
    let rest = line;
    while (rest.length) {
      let hit = null;
      for (const r of rules) { const m = rest.match(r[1]); if (m && m[0].length) { hit = [r[0], m[0]]; break; } }
      if (!hit) {
        const last = out[out.length - 1];
        if (last && last.cls === '') last.text += rest[0];
        else out.push({ cls: '', text: rest[0] });
        rest = rest.slice(1);
      } else {
        out.push({ cls: 'tk-' + hit[0], text: hit[1] });
        rest = rest.slice(hit[1].length);
      }
    }
    return out;
  }

  // Canonical Period Picker & half-open [from, to) UTC interval model (JUP-727 / JUP-755 / JUP-783)
  const PeriodModel = Object.freeze({
    PRESETS: Object.freeze([
      { id: '10m', label: 'Last 10 minutes', ms: 10 * 60 * 1000 },
      { id: '1h', label: 'Last hour', ms: 60 * 60 * 1000 },
      { id: '4h', label: 'Last 4 hours', ms: 4 * 60 * 60 * 1000 },
      { id: '24h', label: 'Last 24 hours', ms: 24 * 60 * 60 * 1000 },
      { id: 'today', label: 'Today', calendar: 'today' },
      { id: 'yesterday', label: 'Yesterday', calendar: 'yesterday' },
      { id: '7d', label: 'Last 7 days', ms: 7 * 24 * 60 * 60 * 1000 },
      { id: '30d', label: 'Last 30 days', ms: 30 * 24 * 60 * 60 * 1000 },
      { id: 'this_month', label: 'This month', calendar: 'this_month' },
      { id: 'last_month', label: 'Last month', calendar: 'last_month' },
      { id: 'last_year', label: 'Last year', ms: 365 * 24 * 60 * 60 * 1000 }
    ]),

    resolvePreset(presetId, nowDate) {
      const now = nowDate ? new Date(nowDate) : new Date();
      const nowMs = now.getTime();
      const preset = PeriodModel.PRESETS.find((p) => p.id === presetId) || PeriodModel.PRESETS.find((p) => p.id === '7d');
      let fromMs, toMs = nowMs;
      if (preset.ms) {
        fromMs = nowMs - preset.ms;
      } else if (preset.calendar === 'today') {
        const s = new Date(now); s.setHours(0, 0, 0, 0);
        fromMs = s.getTime();
      } else if (preset.calendar === 'yesterday') {
        const e = new Date(now); e.setHours(0, 0, 0, 0);
        const s = new Date(e.getTime() - 24 * 60 * 60 * 1000);
        fromMs = s.getTime(); toMs = e.getTime();
      } else if (preset.calendar === 'this_month') {
        const s = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        fromMs = s.getTime();
      } else if (preset.calendar === 'last_month') {
        const e = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        const s = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
        fromMs = s.getTime(); toMs = e.getTime();
      } else {
        fromMs = nowMs - 7 * 24 * 60 * 60 * 1000;
      }
      return {
        preset: preset.id,
        label: preset.label,
        from: new Date(fromMs).toISOString(),
        to: new Date(toMs).toISOString(),
        tz: D.ORG_TIMEZONE || 'UTC'
      };
    },

    resolveCustom(fromInput, toInput, nowDate) {
      const nowMs = (nowDate ? new Date(nowDate) : new Date()).getTime();
      let fMs = new Date(fromInput).getTime();
      let tMs = new Date(toInput).getTime();
      if (Number.isNaN(fMs) || Number.isNaN(tMs)) return null;
      if (tMs > nowMs) tMs = nowMs; // JUP-727: prevent future end times
      if (fMs >= tMs) fMs = tMs - 60 * 60 * 1000;
      return {
        preset: 'custom',
        label: PeriodModel.formatShortInterval(new Date(fMs).toISOString(), new Date(tMs).toISOString()),
        from: new Date(fMs).toISOString(),
        to: new Date(tMs).toISOString(),
        tz: D.ORG_TIMEZONE || 'UTC'
      };
    },

    stepPeriod(bounds, dir, nowDate) {
      const nowMs = (nowDate ? new Date(nowDate) : new Date()).getTime();
      const fMs = new Date(bounds.from).getTime();
      const tMs = new Date(bounds.to).getTime();
      const span = Math.max(60 * 1000, tMs - fMs);
      let nextF = fMs + dir * span;
      let nextT = tMs + dir * span;
      if (nextT > nowMs) {
        nextT = nowMs;
        nextF = Math.max(0, nextT - span);
      }
      return {
        preset: 'custom',
        label: PeriodModel.formatShortInterval(new Date(nextF).toISOString(), new Date(nextT).toISOString()),
        from: new Date(nextF).toISOString(),
        to: new Date(nextT).toISOString(),
        tz: bounds.tz || D.ORG_TIMEZONE || 'UTC'
      };
    },

    // Strict half-open interval membership: from <= accepted_at < to (JUP-755 / JUP-783)
    isInInterval(acceptedAtIso, fromIso, toIso) {
      if (!acceptedAtIso) return false;
      const t = new Date(acceptedAtIso).getTime();
      const f = fromIso ? new Date(fromIso).getTime() : -Infinity;
      const e = toIso ? new Date(toIso).getTime() : Infinity;
      if (Number.isNaN(t)) return false;
      return t >= f && t < e;
    },

    formatShortInterval(fromIso, toIso) {
      const fmt = (iso) => {
        const d = new Date(iso);
        const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
        return m + ' ' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      };
      return fmt(fromIso) + ' – ' + fmt(toIso);
    },

    toLocalDateTimeInput(iso) {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      const pad = (n) => String(n).padStart(2, '0');
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    }
  });

  // RFC-4180 Excel-safe CSV export with formula-injection protection (JUP-733)
  function csvCell(v) {
    let s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function triggerCsvDownload(filename, headers, rows) {
    const lines = [headers.map(csvCell).join(',')].concat(rows.map((r) => r.map(csvCell).join(',')));
    const csv = '\uFEFF' + lines.join('\r\n');
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {}
    return csv;
  }

  global.SLModels = Object.freeze({
    sha256Hex,
    shortHash,
    utf8ByteLength,
    stripSignatureBlock,
    decodeUploadedBytes,
    parsePowerShellParams,
    rewriteParamDefault,
    validateParamDefault,
    analyzeCodeSafety,
    validateScriptForm,
    computeLineDiff,
    computeVersionDelta,
    RunPanelModel,
    FailedRunsModel,
    EdgeDxMigrationModel,
    PeriodModel,
    highlightLine,
    triggerCsvDownload
  });
})(window);

// ===== components-run.js =====
// Unified Script Library App — Run Script, Run Results, Failed Runs & Execution Detail Side Panels
(function (global) {
  'use strict';

  const h = (...args) => React.createElement(...args);
  const K = new Proxy({}, { get: (_, k) => global.CuUiKit[k] });
  const I = new Proxy({}, { get: (_, k) => global.CuUiKit.Icons[k] });
  const D = global.SLData;
  const M = global.SLModels;

  function formatDuration(sec) {
    if (sec == null) return '—';
    return sec < 10 ? sec.toFixed(1) + 's' : Math.round(sec) + 's';
  }

  function copyWithState(text, key, setCopiedKey, onToast) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    if (onToast) onToast('Copied to clipboard');
    window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
  }

  // Shared expandable execution row used by RunResultsSidePanel & FailedRunsSidePanel
  function ExecutionRow({ row, expanded, onToggle, onOpenDevice, onCancelRow, showHistoryMeta, copiedKey, setCopiedKey, onToast }) {
    const st = D.EXECUTION_STATE_BY_KEY[row.state] || D.EXECUTION_STATE_BY_KEY.queued;
    const isFail = st.countsAsFailure;
    const subParts = [];
    if (row.exitCode != null) subParts.push('Exit ' + row.exitCode);
    if (row.durationSec != null) subParts.push(formatDuration(row.durationSec));
    else if (row.started && row.state === 'running') subParts.push('Started ' + row.started);
    if (showHistoryMeta && row.requested) subParts.push(row.requested);
    if (showHistoryMeta && row.runBy) subParts.push(row.runBy);
    if (!expanded && row.failureReason) subParts.push(row.failureReason);

    const facts = [row.id, row.runId];
    if (row.started) facts.push('Started ' + row.started);
    if (row.finished) facts.push('Finished ' + row.finished);
    const unavail = row.outputState === 'expired' ? 'Output expired (>30d)'
      : row.outputState === 'restricted' ? 'Output restricted'
      : row.outputState === 'size_limit' ? 'Output exceeded 1 MB limit' : null;

    return h('div', { className: 'res-row-wrap', role: 'listitem' }, [
      h('div', { key: 'hd', className: 'res-row-head' }, [
        h('button', {
          key: 'btn', type: 'button', className: 'res-row', 'aria-expanded': expanded,
          onClick: onToggle
        }, [
          h('div', { key: 'l', style: { minWidth: 0, flex: 1 } }, [
            h('div', { key: 't', style: { display: 'flex', alignItems: 'center', gap: 6 } }, [
              h('span', { key: 'dot', className: 'rp-dot ' + st.dot }),
              h('span', {
                key: 'dev', className: 'link-btn',
                onClick: (e) => { e.stopPropagation(); onOpenDevice(row.device); }
              }, row.device)
            ]),
            subParts.length ? h('div', {
              key: 's',
              style: { fontSize: 11.5, color: isFail && !expanded ? 'var(--color-text-danger)' : 'var(--color-text-standard-secondary)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
            }, subParts.join(' · ')) : null
          ]),
          h('span', { key: 'r', style: { display: 'inline-flex', alignItems: 'center', gap: 6, flex: 'none' } }, [
            h('span', { key: 'b', className: 'st-badge st-' + row.state }, st.label),
            h(expanded ? I.ChevronUp : I.ChevronDown, { key: 'ch', width: 14, height: 14 })
          ])
        ]),
        (!showHistoryMeta && st.active && onCancelRow)
          ? h('button', {
              key: 'cnl', type: 'button', className: 'res-row-cancel',
              onClick: (e) => { e.stopPropagation(); onCancelRow(row); }
            }, 'Cancel')
          : null
      ]),
      expanded ? h('div', { key: 'out', className: 'res-out' }, [
        h('div', { key: 'f', style: { fontSize: 11.5, color: 'var(--color-text-standard-secondary)', fontFamily: 'var(--font-family-mono)' } }, facts.filter(Boolean).join(' · ')),
        row.failureReason ? h('div', { key: 'fr', style: { fontSize: 12, fontWeight: 600, color: isFail ? 'var(--color-text-danger)' : 'var(--color-text-standard-secondary)' } }, row.failureReason) : null,
        row.stdout ? h(React.Fragment, { key: 'so' }, [
          h('div', { key: 'h', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, fontWeight: 700, color: 'var(--color-text-standard-secondary)' } }, [
            h('span', { key: 'l' }, row.outputState === 'truncated' ? 'STDOUT · EXCERPT (64 KB)' : 'STDOUT'),
            h(K.TextButton, { key: 'c', size: 'small', underline: false, variant: 'standard', onClick: () => copyWithState(row.stdout, row.id + ':out', setCopiedKey, onToast) }, copiedKey === row.id + ':out' ? 'Copied' : 'Copy')
          ]),
          h('pre', { key: 'p', className: 'res-out-pre' }, row.stdout)
        ]) : null,
        row.stderr ? h(React.Fragment, { key: 'se' }, [
          h('div', { key: 'h', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, fontWeight: 700, color: 'var(--color-text-danger)' } }, [
            h('span', { key: 'l' }, 'STDERR'),
            h(K.TextButton, { key: 'c', size: 'small', underline: false, variant: 'standard', onClick: () => copyWithState(row.stderr, row.id + ':err', setCopiedKey, onToast) }, copiedKey === row.id + ':err' ? 'Copied' : 'Copy')
          ]),
          h('pre', { key: 'p', className: 'res-out-pre is-err' }, row.stderr)
        ]) : null,
        unavail ? h('div', { key: 'ua', style: { fontSize: 12, color: 'var(--color-text-standard-secondary)', fontStyle: 'italic' } }, unavail) : null
      ]) : null
    ]);
  }

  // 1. RUN SCRIPT SIDE PANEL (JUP-753 / JUP-856 / JUP-784 / XD-811)
  function RunScriptSidePanel({ isOpen, script, initialDeviceIds, perms, onClose, onSubmitRun }) {
    const [selectedIds, setSelectedIds] = React.useState([]);
    const [pickerOpen, setPickerOpen] = React.useState(false);
    const [pickerQuery, setPickerQuery] = React.useState('');
    const [pasteNote, setPasteNote] = React.useState('');
    const [targetFilter, setTargetFilter] = React.useState('all');
    const [paramValues, setParamValues] = React.useState({});
    const [touched, setTouched] = React.useState({});
    const [confirmText, setConfirmText] = React.useState('');

    React.useEffect(() => {
      if (!isOpen || !script) return;
      const defaults = (initialDeviceIds && initialDeviceIds.length)
        ? initialDeviceIds.slice(0, 50)
        : ['LON-WIN11-042', 'FIN-LT-0457', 'OPS-WS-0112', 'ENG-WS-0220'];
      setSelectedIds(defaults);
      setPickerOpen(false);
      setPickerQuery('');
      setPasteNote('');
      setTargetFilter('all');
      const initVals = {};
      (script.params || []).forEach((p) => {
        initVals[p.name] = p.defaultValue !== undefined ? p.defaultValue : (p.kind === 'bool' ? false : '');
      });
      setParamValues(initVals);
      setTouched({});
      setConfirmText('');
    }, [isOpen, script && script.id, (initialDeviceIds || []).join(',')]);

    if (!script) return null;

    const rk = D.RISK_BY_LEVEL[script.risk] || D.RISK_BY_LEVEL[0];
    const isUserCtx = script.runAs === 'user';
    const parts = M.RunPanelModel.partitionTargets(selectedIds, isUserCtx);
    const canRunPerm = perms.runEnabled && perms.runCeiling != null && script.risk <= perms.runCeiling;
    const needsTypedConfirm = script.risk >= 4;
    const typedMatch = !needsTypedConfirm || confirmText.trim().toLowerCase() === script.name.trim().toLowerCase();

    // Validate parameters
    const paramErrors = {};
    let hasParamError = false;
    (script.params || []).forEach((p) => {
      if (p.isExpression || p.kind === 'bool') return;
      const val = paramValues[p.name];
      const s = String(val == null ? '' : val).trim();
      if (p.required && !s) {
        hasParamError = true;
        if (touched[p.name]) paramErrors[p.name] = 'Required';
      } else if (s) {
        const err = M.validateParamDefault(p, s, false);
        if (err) { hasParamError = true; paramErrors[p.name] = err; }
      }
    });

    const canSubmit = script.enabled && !script.deleted && canRunPerm && parts.runnableCount > 0 && !hasParamError && typedMatch;

    const filteredPicker = D.ALL_DEVICES.filter((d) => {
      if (!pickerQuery.trim()) return true;
      const q = pickerQuery.trim().toLowerCase();
      return d.name.toLowerCase().includes(q) || d.os.toLowerCase().includes(q) || (d.user || '').toLowerCase().includes(q);
    });

    const toggleDevice = (id) => {
      setSelectedIds((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= 50) return prev;
        return prev.concat(id);
      });
    };

    const handlePaste = (e) => {
      const txt = (e.clipboardData || window.clipboardData).getData('text');
      const res = M.RunPanelModel.parseHostnamePaste(txt, selectedIds, D.ALL_DEVICES);
      if (res) {
        e.preventDefault();
        setSelectedIds(res.nextIds);
        setPasteNote(res.note);
        setPickerQuery('');
      }
    };

    const visibleSelected = parts.devices.filter((d) => {
      if (targetFilter === 'all') return true;
      const r = M.RunPanelModel.getDeviceReadiness(d, isUserCtx);
      return r === targetFilter;
    });

    const handleRun = () => {
      if (!canSubmit) return;
      onSubmitRun(script, parts.eligible, paramValues);
    };

    const verLabel = script.source === 'builtin' ? script.pinnedVersion : ('v' + script.currentVersion);

    return h(K.PulseSidePanel, { isOpen, onClose, overlay: true, width: 480 }, [
      h(K.PulseSidePanel.Header, { key: 'h', title: 'Run · ' + script.name }),
      h(K.PulseSidePanel.Body, { key: 'b' },
        h('div', { className: 'rp-body' }, [
          // Compact script identity + risk tokens
          h('div', { key: 'meta', style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } }, [
            h('span', { key: 'rk', className: 'rk-badge rk-' + script.risk }, [
              h('span', { key: 'c', className: 'rk-code' }, rk.code),
              h('span', { key: 'l' }, rk.label)
            ]),
            h('span', { key: 'ra', className: 'pill' }, isUserCtx ? 'Logged-on user' : 'System'),
            h('span', { key: 'to', className: 'pill' }, script.timeout + 's'),
            h('span', { key: 'lg', className: 'pill' }, script.language === 'cmd' ? 'cmd' : 'PowerShell'),
            h('span', { key: 'v', className: 'pill mono' }, verLabel)
          ]),

          // Permission or status blockers
          script.deleted ? h(K.PulseAlert, { key: 'del', variant: 'danger' }, 'This script was deleted and cannot be run.') : null,
          (!script.deleted && !script.enabled) ? h(K.PulseAlert, { key: 'dis', variant: 'warning' }, 'This script is disabled. Enable it to run.') : null,
          (!script.deleted && script.enabled && !canRunPerm) ? h(K.PulseAlert, { key: 'perm', variant: 'warning' },
            !perms.runEnabled
              ? 'Your role does not include Run scripts permission.'
              : ('Requires Run scripts up to L' + script.risk + ' (your limit is L' + perms.runCeiling + ').')
          ) : null,

          // Target devices section (JUP-856)
          h('div', { key: 'dev', className: 'rp-sec' }, [
            h('div', { key: 'hd', className: 'rp-sec-head' }, [
              h('span', { key: 't', className: 'rp-sec-title' }, 'Devices (' + parts.runnableCount + '/50)'),
              h('div', { key: 'acts', style: { display: 'flex', gap: 8 } }, [
                selectedIds.length > 0 ? h(K.TextButton, { key: 'clr', size: 'small', underline: false, variant: 'neutral', onClick: () => setSelectedIds([]) }, 'Clear') : null,
                h(K.TextButton, { key: 'pk', size: 'small', underline: false, variant: 'standard', onClick: () => setPickerOpen((v) => !v) }, pickerOpen ? 'Done' : 'Add devices')
              ])
            ]),

            pickerOpen ? h('div', { key: 'pbox', className: 'rp-picker-wrap' }, [
              h(K.PulseInput, {
                'aria-label': 'Search or paste hostnames',
                placeholder: 'Search or paste hostnames (comma / newline)…',
                prefixIcon: I.Search,
                value: pickerQuery,
                onValueChange: (v) => { setPickerQuery(v); setPasteNote(''); },
                onPaste: handlePaste
              }),
              pasteNote ? h('div', { style: { fontSize: 11.5, color: 'var(--color-text-link)', marginTop: 4 } }, pasteNote) : null,
              h('div', { className: 'rp-picker-pop', style: { position: 'static', marginTop: 6, boxShadow: 'none' } }, [
                h('div', { className: 'rp-picker-head' }, [
                  h('span', { key: 'c' }, filteredPicker.length + ' devices'),
                  h(K.TextButton, {
                    key: 'all', size: 'small', underline: false, variant: 'standard',
                    onClick: () => {
                      const elig = filteredPicker.filter((d) => d.state !== 'ineligible').map((d) => d.id);
                      setSelectedIds((prev) => Array.from(new Set(prev.concat(elig))).slice(0, 50));
                    }
                  }, 'Add visible (up to 50)')
                ]),
                h('div', { className: 'rp-picker-scroll' },
                  filteredPicker.slice(0, 30).map((d) => {
                    const r = M.RunPanelModel.getDeviceReadiness(d, isUserCtx);
                    const sel = selectedIds.includes(d.id);
                    const dis = r === 'ineligible' || (!sel && selectedIds.length >= 50);
                    return h('button', {
                      key: d.id, type: 'button', className: 'rp-picker-opt', disabled: dis,
                      onClick: () => toggleDevice(d.id)
                    }, [
                      h('span', { key: 'l', style: { display: 'inline-flex', alignItems: 'center', gap: 7 } }, [
                        h('span', { key: 'd', className: 'rp-dot is-' + (r === 'no_user' ? 'nouser' : r) }),
                        h('span', { key: 'n', style: { fontWeight: sel ? 600 : 400 } }, d.name)
                      ]),
                      h('span', { key: 'r', style: { fontSize: 11.5, color: 'var(--color-text-standard-secondary)' } },
                        r === 'ineligible' ? d.reason : (sel ? 'Selected' : (r === 'offline' ? 'Offline' : (r === 'no_user' ? 'No user' : 'Online')))
                      )
                    ]);
                  })
                )
              ])
            ]) : null,

            // Readiness summary pills
            parts.devices.length > 0 ? h('div', { key: 'sum', className: 'rp-sum-card' }, [
              h('div', { key: 'p', className: 'rp-sum-pills' }, [
                h('button', { key: 'all', type: 'button', className: 'rp-sum-pill' + (targetFilter === 'all' ? ' is-active' : ''), onClick: () => setTargetFilter('all') }, 'All (' + parts.devices.length + ')'),
                parts.runNow.length ? h('button', { key: 'on', type: 'button', className: 'rp-sum-pill' + (targetFilter === 'online' ? ' is-active' : ''), onClick: () => setTargetFilter('online') }, [h('span', { key: 'd', className: 'rp-dot is-online' }), 'Run now (' + parts.runNow.length + ')']) : null,
                parts.offline.length ? h('button', { key: 'off', type: 'button', className: 'rp-sum-pill' + (targetFilter === 'offline' ? ' is-active' : ''), onClick: () => setTargetFilter('offline') }, [h('span', { key: 'd', className: 'rp-dot is-offline' }), '24h queue (' + parts.offline.length + ')']) : null,
                parts.noUser.length ? h('button', { key: 'nu', type: 'button', className: 'rp-sum-pill' + (targetFilter === 'no_user' ? ' is-active' : ''), onClick: () => setTargetFilter('no_user') }, [h('span', { key: 'd', className: 'rp-dot is-nouser' }), 'Will skip (' + parts.noUser.length + ')']) : null,
                parts.ineligible.length ? h('button', { key: 'in', type: 'button', className: 'rp-sum-pill' + (targetFilter === 'ineligible' ? ' is-active' : ''), onClick: () => setTargetFilter('ineligible') }, [h('span', { key: 'd', className: 'rp-dot is-ineligible' }), 'Not eligible (' + parts.ineligible.length + ')']) : null
              ]),
              h('div', { key: 'lst', className: 'rp-dev-list' },
                visibleSelected.map((d) => {
                  const r = M.RunPanelModel.getDeviceReadiness(d, isUserCtx);
                  const lbl = r === 'online' ? 'Run now' : (r === 'offline' ? 'Offline · 24h queue' : (r === 'no_user' ? 'No signed-in user' : d.reason));
                  return h('div', { key: d.id, className: 'rp-dev-row' }, [
                    h('span', { key: 'l', style: { display: 'inline-flex', alignItems: 'center', gap: 7 } }, [
                      h('span', { key: 'dot', className: 'rp-dot is-' + (r === 'no_user' ? 'nouser' : r) }),
                      h('strong', { key: 'n', style: { fontWeight: 600 } }, d.name)
                    ]),
                    h('span', { key: 'r', style: { display: 'inline-flex', alignItems: 'center', gap: 8 } }, [
                      h('span', { key: 's', style: { fontSize: 11.5, color: 'var(--color-text-standard-secondary)' } }, lbl),
                      h('button', {
                        key: 'x', type: 'button',
                        style: { border: 'none', background: 'none', cursor: 'pointer', color: 'var(--color-text-standard-tertiary)', padding: 2 },
                        'aria-label': 'Remove ' + d.name,
                        onClick: () => toggleDevice(d.id)
                      }, h(I.X, { width: 13, height: 13 }))
                    ])
                  ]);
                })
              )
            ]) : h(K.PulseAlert, { key: 'nod', variant: 'info' }, 'Select at least one eligible Windows Agent ONE device.')
          ]),

          // Parameters section
          (script.params && script.params.length > 0) ? h('div', { key: 'params', className: 'rp-sec' }, [
            h('span', { key: 't', className: 'rp-sec-title' }, script.language === 'cmd' ? 'Arguments' : 'Parameters'),
            ...script.params.map((p) => {
              const val = paramValues[p.name];
              const err = paramErrors[p.name];
              let ctrl = null;
              if (p.isExpression) {
                ctrl = h('div', { className: 'mono', style: { padding: '6px 8px', background: 'var(--color-fill-surface-secondary)', borderRadius: 4, border: '1px solid var(--color-border-neutral-subtle)' } }, String(p.defaultValue || ''));
              } else if (p.kind === 'bool') {
                ctrl = h(K.PulseSwitch, { checked: !!val, onChange: (c) => setParamValues((prev) => Object.assign({}, prev, { [p.name]: !!c })) });
              } else if (p.kind === 'enum' && p.choices) {
                const opts = p.choices.map((c) => ({ value: c, label: c }));
                ctrl = h(K.PulseDefaultSelect, {
                  options: opts,
                  selectedOption: opts.find((o) => o.value === String(val)) || null,
                  setSelectedOption: (opt) => setParamValues((prev) => Object.assign({}, prev, { [p.name]: opt ? opt.value : '' }))
                });
              } else {
                ctrl = h(K.PulseInput, {
                  type: (p.kind === 'int' || p.kind === 'num') ? 'number' : 'text',
                  placeholder: p.range ? (p.range[0] + '–' + p.range[1]) : 'Enter value…',
                  value: String(val == null ? '' : val),
                  onBlur: () => setTouched((t) => Object.assign({}, t, { [p.name]: true })),
                  onValueChange: (v) => setParamValues((prev) => Object.assign({}, prev, { [p.name]: v }))
                });
              }
              return h('div', { key: p.name, className: 'ae-field' }, [
                h('label', { key: 'l', className: 'ae-label' }, [
                  p.label || p.name,
                  p.required ? h('span', { key: 'r', style: { color: 'var(--color-text-danger)', marginLeft: 3 } }, '*') : null
                ]),
                ctrl,
                err ? h('span', { key: 'e', className: 'ae-err' }, err) : null
              ]);
            })
          ]) : null,

          // L2-L3 warning or L4-L5 typed-name confirmation (JUP-784)
          (script.risk >= 2 && script.risk <= 3 && canRunPerm && script.enabled) ? h(K.PulseAlert, { key: 'rk2', variant: 'warning' },
            rk.code + ' · ' + rk.desc
          ) : null,

          (script.risk >= 4 && canRunPerm && script.enabled) ? h('div', { key: 'rk4', className: 'rp-sec' }, [
            h(K.PulseAlert, { key: 'al', variant: 'danger' }, rk.code + ' · ' + rk.desc),
            h('div', { key: 'cf', className: 'ae-field' }, [
              h('label', { key: 'l', className: 'ae-label', htmlFor: 'rp-confirm-name' }, 'Type "' + script.name + '" to confirm'),
              h(K.PulseInput, {
                key: 'in', id: 'rp-confirm-name', placeholder: script.name,
                value: confirmText, onValueChange: setConfirmText
              })
            ])
          ]) : null
        ])
      ),
      h(K.PulseSidePanel.Footer, { key: 'f' },
        h('div', { className: 'rp-foot-spread' }, [
          h('span', { key: 'info', style: { fontSize: 12, color: 'var(--color-text-standard-secondary)' } },
            parts.offline.length > 0 ? (parts.offline.length + ' queued 24h') : ''
          ),
          h('div', { key: 'r', className: 'rp-foot-right' }, [
            h(K.PulseButton, { key: 'c', variant: 'standard-secondary', onClick: onClose }, 'Cancel'),
            h(K.PulseButton, {
              key: 'ok',
              variant: script.risk >= 4 ? 'destructive-primary' : 'standard-primary',
              disabled: !canSubmit,
              onClick: handleRun
            }, M.RunPanelModel.getSubmitLabel(script, parts.runnableCount, false))
          ])
        ])
      )
    ]);
  }

  // 2. RUN RESULTS SIDE PANEL (XD-831 / JUP-784 / AGE-216)
  function RunResultsSidePanel({ isOpen, runId, script, executions, perms, onClose, onOpenDevice, onOpenHistory, onRerunFailed, onCancelRun, onCancelExecution, onToast }) {
    const [stateFilter, setStateFilter] = React.useState('all');
    const [reasonFilter, setReasonFilter] = React.useState(null);
    const [expandedId, setExpandedId] = React.useState(null);
    const [confirmStop, setConfirmStop] = React.useState(false);
    const [copiedKey, setCopiedKey] = React.useState(null);

    React.useEffect(() => {
      setStateFilter('all');
      setReasonFilter(null);
      setExpandedId(null);
      setConfirmStop(false);
    }, [runId, isOpen]);

    if (!isOpen || !runId) return null;

    const rows = (executions || []).filter((e) => e.runId === runId);
    const sum = M.RunPanelModel.summarizeRunResults(rows);
    const failureGroups = sum.aggregateFailed >= 3 ? M.FailedRunsModel.groupFailureReasons(rows) : [];
    const failedDeviceIds = Array.from(new Set(rows.filter((r) => D.EXECUTION_STATE_BY_KEY[r.state] && D.EXECUTION_STATE_BY_KEY[r.state].countsAsFailure).map((r) => r.device)));
    const canRerun = script && script.enabled && !script.deleted && perms.runEnabled && perms.runCeiling != null && script.risk <= perms.runCeiling;

    const visibleRows = rows.filter((r) => {
      if (stateFilter !== 'all' && r.state !== stateFilter) return false;
      if (reasonFilter && M.FailedRunsModel.getFailureReasonKey(r) !== reasonFilter) return false;
      return true;
    });

    return h(K.PulseSidePanel, { isOpen, onClose, overlay: true, width: 520 }, [
      h(K.PulseSidePanel.Header, { key: 'h', title: 'Run results · ' + (script ? script.name : runId) }),
      h(K.PulseSidePanel.Body, { key: 'b' },
        h('div', { className: 'res-body' }, [
          // Summary banner
          h('div', { key: 'sum', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 } }, [
            h('div', { key: 'l', style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } }, [
              h('span', { key: 'id', className: 'pill mono' }, runId),
              h('span', { key: 'ok', className: 'pill ok' }, sum.aggregateSucceeded + ' succeeded'),
              sum.aggregateFailed > 0 ? h('span', { key: 'fl', className: 'pill err' }, sum.aggregateFailed + ' failed') : null,
              sum.activeCount > 0 ? h('span', { key: 'ac', className: 'pill cu' }, sum.activeCount + ' active') : null
            ]),
            h('span', { key: 'tot', style: { fontSize: 12, color: 'var(--color-text-standard-secondary)' } }, sum.total + ' devices')
          ]),

          // Inline Stop remaining confirmation bar (XD-831 / AGE-216)
          confirmStop && sum.activeCount > 0 ? h('div', { key: 'stopbar', className: 'res-cancel-bar', role: 'alert' }, [
            h('strong', { key: 't', style: { fontSize: 13, color: '#7a1122' } }, 'Cancel ' + sum.activeCount + ' remaining ' + (sum.activeCount === 1 ? 'execution' : 'executions') + '?'),
            h('div', { key: 'a', style: { display: 'flex', gap: 8 } }, [
              h(K.PulseButton, { key: 'y', size: 'small', variant: 'destructive-primary', onClick: () => { onCancelRun(runId); setConfirmStop(false); } }, 'Cancel run'),
              h(K.PulseButton, { key: 'n', size: 'small', variant: 'standard-secondary', onClick: () => setConfirmStop(false) }, 'Keep running')
            ])
          ]) : null,

          // 9-state filter chips
          h('div', { key: 'chips', className: 'res-filters' }, [
            h('button', { key: 'all', type: 'button', className: 'res-chip' + (stateFilter === 'all' ? ' is-active' : ''), onClick: () => { setStateFilter('all'); setReasonFilter(null); } }, 'All (' + sum.total + ')'),
            ...D.EXECUTION_STATES.filter((s) => sum.byState[s.state] > 0).map((s) =>
              h('button', {
                key: s.state, type: 'button',
                className: 'res-chip' + (stateFilter === s.state ? ' is-active' : ''),
                onClick: () => { setStateFilter(stateFilter === s.state ? 'all' : s.state); setReasonFilter(null); }
              }, [h('span', { key: 'd', className: 'rp-dot ' + s.dot }), s.label + ' (' + sum.byState[s.state] + ')'])
            )
          ]),

          // Failure-reason grouping chips when failed + timed_out >= 3 (XD-831 locked decision!)
          failureGroups.length > 0 ? h('div', { key: 'fg', className: 'rp-sec' }, [
            h('span', { key: 't', className: 'rp-sec-title' }, 'Failure reasons'),
            h('div', { key: 'list', className: 'fr-reasons' },
              failureGroups.map((g) => {
                const active = reasonFilter === g.key;
                const pct = Math.round((g.count / sum.aggregateFailed) * 100);
                return h('button', {
                  key: g.key, type: 'button',
                  className: 'fr-reason-btn' + (active ? ' is-active' : ''),
                  onClick: () => setReasonFilter(active ? null : g.key)
                }, [
                  h('span', { key: 'bg', className: 'fr-reason-fill', style: { width: pct + '%' } }),
                  h('span', { key: 'tx', style: { position: 'relative', zIndex: 1 } }, g.codeLabel + ' · ' + g.label),
                  h('strong', { key: 'ct', style: { position: 'relative', zIndex: 1 } }, g.count)
                ]);
              })
            )
          ]) : null,

          // Device execution rows
          h('div', { key: 'rows', className: 'res-list', role: 'list' },
            visibleRows.length ? visibleRows.map((r) => h(ExecutionRow, {
              key: r.id, row: r, expanded: expandedId === r.id,
              onToggle: () => setExpandedId(expandedId === r.id ? null : r.id),
              onOpenDevice: (devId) => { onClose(); onOpenDevice(devId); },
              onCancelRow: (row) => onCancelExecution(row.id),
              showHistoryMeta: false, copiedKey, setCopiedKey, onToast
            })) : h('div', { className: 'empty-box', style: { padding: 24 } }, 'No executions match this filter.')
          )
        ])
      ),
      h(K.PulseSidePanel.Footer, { key: 'f' },
        h('div', { className: 'rp-foot-spread' }, [
          h('div', { key: 'l', style: { display: 'flex', gap: 8 } }, [
            script ? h(K.TextButton, { key: 'hist', size: 'small', underline: false, variant: 'standard', onClick: () => { onClose(); onOpenHistory(script.id); } }, 'Run history') : null
          ]),
          h('div', { key: 'r', className: 'rp-foot-right' }, [
            sum.activeCount > 0 ? h(K.PulseButton, { key: 'stop', variant: 'destructive-secondary', onClick: () => setConfirmStop(true) }, 'Stop remaining (' + sum.activeCount + ')') : null,
            failedDeviceIds.length > 0 && canRerun ? h(K.PulseButton, { key: 'rr', variant: 'standard-primary', onClick: () => onRerunFailed(script, failedDeviceIds) }, 'Re-run failed (' + failedDeviceIds.length + ')') : null,
            h(K.PulseButton, { key: 'cl', variant: 'standard-secondary', onClick: onClose }, 'Close')
          ])
        ])
      )
    ]);
  }

  // 3. FAILED RUNS SIDE PANEL (XD-812 / JUP-726)
  function FailedRunsSidePanel({ isOpen, script, period, executions, perms, onClose, onOpenDevice, onOpenHistory, onRerunFailed, onToast }) {
    const [tab, setTab] = React.useState('all');
    const [reasonKey, setReasonKey] = React.useState(null);
    const [expandedId, setExpandedId] = React.useState(null);
    const [copiedKey, setCopiedKey] = React.useState(null);

    React.useEffect(() => {
      setTab('all');
      setReasonKey(null);
      setExpandedId(null);
    }, [script && script.id, isOpen]);

    if (!isOpen || !script) return null;

    const failedRows = (executions || []).filter((e) => {
      if (e.scriptId !== script.id) return false;
      if (!(e.state === 'failed' || e.state === 'timed_out')) return false;
      if (period && period.from && period.to && !M.PeriodModel.isInInterval(e.acceptedAt || (e.requestedDate + 'T12:00:00Z'), period.from, period.to)) return false;
      return true;
    });
    const failCount = failedRows.filter((e) => e.state === 'failed').length;
    const toCount = failedRows.filter((e) => e.state === 'timed_out').length;
    const scoped = tab === 'all' ? failedRows : failedRows.filter((e) => e.state === tab);
    const groups = M.FailedRunsModel.groupFailureReasons(failedRows, tab === 'all' ? null : tab);
    const visible = reasonKey ? scoped.filter((r) => M.FailedRunsModel.getFailureReasonKey(r) === reasonKey) : scoped;
    const uniqueFailedDevices = Array.from(new Set(visible.map((r) => r.device)));
    const canRerun = script.enabled && !script.deleted && perms.runEnabled && perms.runCeiling != null && script.risk <= perms.runCeiling;

    return h(K.PulseSidePanel, { isOpen, onClose, overlay: true, width: 520 }, [
      h(K.PulseSidePanel.Header, { key: 'h', title: 'Failed runs · ' + script.name }),
      h(K.PulseSidePanel.Body, { key: 'b' },
        h('div', { className: 'fr-body' }, [
          h('div', { key: 'tabs', className: 'fr-tabs', role: 'tablist' }, [
            ['all', 'All (' + failedRows.length + ')'],
            ['failed', 'Failed (' + failCount + ')'],
            ['timed_out', 'Timed out (' + toCount + ')']
          ].map(([k, lbl]) => h('button', {
            key: k, type: 'button', role: 'tab', 'aria-selected': tab === k,
            className: 'fr-tab' + (tab === k ? ' is-active' : ''),
            onClick: () => { setTab(k); setReasonKey(null); }
          }, lbl))),

          groups.length > 0 ? h('div', { key: 'grps', className: 'fr-reasons' },
            groups.map((g) => {
              const act = reasonKey === g.key;
              const pct = scoped.length ? Math.round((g.count / scoped.length) * 100) : 0;
              return h('button', {
                key: g.key, type: 'button', className: 'fr-reason-btn' + (act ? ' is-active' : ''),
                onClick: () => setReasonKey(act ? null : g.key)
              }, [
                h('span', { key: 'f', className: 'fr-reason-fill', style: { width: pct + '%' } }),
                h('span', { key: 't', style: { position: 'relative', zIndex: 1 } }, g.codeLabel + ' · ' + g.label),
                h('strong', { key: 'c', style: { position: 'relative', zIndex: 1 } }, g.count)
              ]);
            })
          ) : null,

          h('div', { key: 'list', className: 'res-list', role: 'list' },
            visible.length ? visible.map((r) => h(ExecutionRow, {
              key: r.id, row: r, expanded: expandedId === r.id,
              onToggle: () => setExpandedId(expandedId === r.id ? null : r.id),
              onOpenDevice: (devId) => { onClose(); onOpenDevice(devId); },
              showHistoryMeta: true, copiedKey, setCopiedKey, onToast
            })) : h('div', { className: 'empty-box', style: { padding: 24 } }, 'No failed executions.')
          )
        ])
      ),
      h(K.PulseSidePanel.Footer, { key: 'f' },
        h('div', { className: 'rp-foot-spread' }, [
          h(K.TextButton, { key: 'h', size: 'small', underline: false, variant: 'standard', onClick: () => { onClose(); onOpenHistory(script.id); } }, 'Run history'),
          h('div', { key: 'r', className: 'rp-foot-right' }, [
            uniqueFailedDevices.length > 0 && canRerun
              ? h(K.PulseButton, { key: 'rr', variant: 'standard-primary', onClick: () => onRerunFailed(script, uniqueFailedDevices) }, 'Re-run failed (' + uniqueFailedDevices.length + ')')
              : null,
            h(K.PulseButton, { key: 'cl', variant: 'standard-secondary', onClick: onClose }, 'Close')
          ])
        ])
      )
    ]);
  }

  // 4. SHARED EXECUTION DETAIL DRAWER (Script Detail Run History & Device View Scripts Tab)
  function ExecutionDetailDrawer({ execution, script, onClose, onOpenScript, onOpenDevice, onCancelExecution, onToast }) {
    const [copiedKey, setCopiedKey] = React.useState(null);
    if (!execution) return null;
    const st = D.EXECUTION_STATE_BY_KEY[execution.state] || D.EXECUTION_STATE_BY_KEY.queued;
    const unavail = execution.outputState === 'expired' ? 'Output expired (>30 days retention)'
      : execution.outputState === 'restricted' ? 'Output restricted by organization policy' : null;

    return h(K.PulseSidePanel, { isOpen: !!execution, onClose, overlay: true, width: 500 }, [
      h(K.PulseSidePanel.Header, { key: 'h', title: 'Execution · ' + execution.id }),
      h(K.PulseSidePanel.Body, { key: 'b' },
        h('div', { className: 'res-body' }, [
          h('div', { key: 'top', style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } }, [
            h('span', { key: 'st', className: 'st-badge st-' + execution.state }, st.label),
            h('span', { key: 'ver', className: 'pill mono' }, execution.version),
            h('span', { key: 'rid', className: 'pill mono' }, execution.runId)
          ]),
          h('div', { key: 'grid', className: 'card', style: { padding: 12, gap: 8 } }, [
            ['Script', h('button', { type: 'button', className: 'link-btn' + (script && script.deleted ? ' del' : ''), onClick: () => { onClose(); onOpenScript(execution.scriptId); } }, execution.scriptName)],
            ['Device', h('button', { type: 'button', className: 'link-btn', onClick: () => { onClose(); onOpenDevice(execution.device); } }, execution.device)],
            ['Run by', execution.runBy],
            ['Requested', execution.requested],
            ['Started', execution.started || '—'],
            ['Finished', execution.finished || '—'],
            ['Duration', formatDuration(execution.durationSec)],
            ['Exit code', execution.exitCode != null ? String(execution.exitCode) : '—']
          ].map(([k, v]) => h('div', { key: k, style: { display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12.5 } }, [
            h('span', { key: 'k', style: { color: 'var(--color-text-standard-secondary)' } }, k),
            h('span', { key: 'v', style: { fontWeight: 500 } }, v)
          ]))),

          execution.failureReason ? h(K.PulseAlert, { key: 'fr', variant: st.countsAsFailure ? 'danger' : 'warning' }, execution.failureReason) : null,

          execution.stdout ? h('div', { key: 'so', className: 'rp-sec' }, [
            h('div', { key: 'h', className: 'rp-sec-head' }, [
              h('span', { key: 'l', className: 'rp-sec-title' }, execution.outputState === 'truncated' ? 'STDOUT · EXCERPT (64 KB)' : 'STDOUT'),
              h(K.TextButton, { key: 'cp', size: 'small', underline: false, variant: 'standard', onClick: () => copyWithState(execution.stdout, 'out', setCopiedKey, onToast) }, copiedKey === 'out' ? 'Copied' : 'Copy')
            ]),
            h('pre', { key: 'p', className: 'res-out-pre' }, execution.stdout)
          ]) : null,

          execution.stderr ? h('div', { key: 'se', className: 'rp-sec' }, [
            h('div', { key: 'h', className: 'rp-sec-head' }, [
              h('span', { key: 'l', className: 'rp-sec-title', style: { color: 'var(--color-text-danger)' } }, 'STDERR'),
              h(K.TextButton, { key: 'cp', size: 'small', underline: false, variant: 'standard', onClick: () => copyWithState(execution.stderr, 'err', setCopiedKey, onToast) }, copiedKey === 'err' ? 'Copied' : 'Copy')
            ]),
            h('pre', { key: 'p', className: 'res-out-pre is-err' }, execution.stderr)
          ]) : null,

          unavail ? h(K.PulseAlert, { key: 'ua', variant: 'info' }, unavail) : null
        ])
      ),
      h(K.PulseSidePanel.Footer, { key: 'f' },
        h('div', { className: 'rp-foot-spread' }, [
          h('span', { key: 'sp' }),
          h('div', { key: 'r', className: 'rp-foot-right' }, [
            st.active ? h(K.PulseButton, { key: 'cnl', variant: 'destructive-secondary', onClick: () => onCancelExecution(execution.id) }, 'Cancel execution') : null,
            h(K.PulseButton, { key: 'cl', variant: 'standard-secondary', onClick: onClose }, 'Close')
          ])
        ])
      )
    ]);
  }

  global.SLRunPanels = Object.freeze({
    RunScriptSidePanel,
    RunResultsSidePanel,
    FailedRunsSidePanel,
    ExecutionDetailDrawer
  });
})(window);

// ===== components-modals.js =====
// Unified Script Library App — ControlUp Library Catalog Modal & Edge DX Migration Workbench (Jan MVP+1)
(function (global) {
  'use strict';

  const h = (...args) => React.createElement(...args);
  const K = new Proxy({}, { get: (_, k) => global.CuUiKit[k] });
  const I = new Proxy({}, { get: (_, k) => global.CuUiKit.Icons[k] });
  const D = global.SLData;
  const M = global.SLModels;

  function renderCodeLines(code, lang) {
    const lines = (code || '').split('\n');
    return lines.map((ln, idx) => h('div', { key: idx, className: 'cln' }, [
      h('span', { key: 'n', className: 'lno' }, idx + 1),
      h('span', { key: 's', className: 'lsrc' }, ln.length ? M.highlightLine(ln, lang).map((tk, ti) => tk.cls ? h('span', { key: ti, className: tk.cls }, tk.text) : tk.text) : '\u00a0')
    ]));
  }

  // 1. ADD FROM CONTROLUP LIBRARY MODAL (XD-832 / JUP-738 / JUP-769 / JUP-793)
  function ControlUpCatalogModal({ isOpen, existingScripts, onClose, onImportBuiltins, onOpenScript }) {
    const [query, setQuery] = React.useState('');
    const [mode, setMode] = React.useState('all');
    const [langFilter, setLangFilter] = React.useState(null);
    const [checkedIds, setCheckedIds] = React.useState([]);
    const [previewId, setPreviewId] = React.useState(D.CONTROLUP_CATALOG[0].id);

    React.useEffect(() => {
      if (!isOpen) return;
      setQuery('');
      setMode('all');
      setLangFilter(null);
      setCheckedIds([]);
      setPreviewId(D.CONTROLUP_CATALOG[0].id);
    }, [isOpen]);

    if (!isOpen) return null;

    const activeBuiltins = new Set((existingScripts || []).filter((s) => !s.deleted && s.source === 'builtin').map((s) => s.originScriptId || s.id));
    const filtered = D.CONTROLUP_CATALOG.filter((c) => {
      const imp = activeBuiltins.has(c.id);
      if (mode === 'available' && imp) return false;
      if (mode === 'imported' && !imp) return false;
      if (langFilter && c.language !== langFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = [c.name, c.purpose, c.id, c.tags.join(' ')].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const preview = filtered.find((c) => c.id === previewId) || filtered[0] || null;
    const validChecked = checkedIds.filter((id) => !activeBuiltins.has(id));
    const targetIds = validChecked.length > 0 ? validChecked : (preview && !activeBuiltins.has(preview.id) ? [preview.id] : []);
    const ctaLabel = targetIds.length === 0 ? 'In library' : (targetIds.length === 1 ? 'Add to library' : 'Add ' + targetIds.length + ' scripts');

    const toggleCheck = (id) => {
      if (activeBuiltins.has(id)) return;
      setCheckedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : prev.concat(id));
    };

    const handleImport = () => {
      if (!targetIds.length) return;
      onImportBuiltins(targetIds);
      onClose();
    };

    return h('div', { className: 'mdl-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Add from ControlUp library', onClick: (e) => { if (e.target === e.currentTarget) onClose(); } },
      h('div', { className: 'mdl-dialog' }, [
        h('div', { key: 'hd', className: 'mdl-head' }, [
          h('h2', { key: 't', className: 'mdl-title' }, ['Add from ControlUp library', h('span', { key: 'c', className: 'cnt-pill' }, D.CONTROLUP_CATALOG.length)]),
          h(K.PulseIconButton, { key: 'x', 'aria-label': 'Close', icon: I.X, size: 'small', variant: 'standard-ghost', onClick: onClose })
        ]),
        h('div', { key: 'bd', className: 'mdl-body' },
          h('div', { className: 'mdl-split' }, [
            // Left list
            h('div', { key: 'l', className: 'mdl-list' }, [
              h('div', { key: 'tb', style: { padding: 12, borderBottom: '1px solid var(--color-border-neutral-secondary)', display: 'flex', flexDirection: 'column', gap: 8 } }, [
                h(K.PulseInput, { key: 'q', placeholder: 'Search scripts, tags…', prefixIcon: I.Search, value: query, onValueChange: setQuery }),
                h('div', { key: 'f', style: { display: 'flex', gap: 6, flexWrap: 'wrap' } }, [
                  ['all', 'All'], ['available', 'Available'], ['imported', 'In library']
                ].map(([k, lbl]) => h('button', { key: k, type: 'button', className: 'edx-tab' + (mode === k ? ' active' : ''), onClick: () => setMode(k) }, lbl)).concat([
                  h('button', { key: 'ps', type: 'button', className: 'edx-tab' + (langFilter === 'powershell' ? ' active' : ''), onClick: () => setLangFilter(langFilter === 'powershell' ? null : 'powershell') }, 'PS'),
                  h('button', { key: 'cmd', type: 'button', className: 'edx-tab' + (langFilter === 'cmd' ? ' active' : ''), onClick: () => setLangFilter(langFilter === 'cmd' ? null : 'cmd') }, 'cmd')
                ]))
              ]),
              ...filtered.map((c) => {
                const imp = activeBuiltins.has(c.id);
                const sel = preview && preview.id === c.id;
                const rk = D.RISK_BY_LEVEL[c.risk];
                return h('div', {
                  key: c.id,
                  className: 'ver-item' + (sel ? ' selected' : ''),
                  style: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
                  onClick: () => setPreviewId(c.id)
                }, [
                  h('div', { key: 'cb', onClick: (e) => e.stopPropagation(), style: { paddingTop: 2 } },
                    h(K.PulseCheckbox, { value: imp || checkedIds.includes(c.id), disabled: imp, onChange: () => toggleCheck(c.id) })
                  ),
                  h('div', { key: 'tx', style: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 } }, [
                    h('div', { key: 'n', style: { fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 } }, [
                      h('span', { key: 's' }, c.name),
                      imp ? h('span', { key: 'in', className: 'pill ok' }, 'In library') : null
                    ]),
                    h('div', { key: 'm', style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } }, [
                      h('span', { key: 'rk', className: 'rk-pill rk-' + c.risk }, rk.code),
                      h('span', { key: 'lg', className: 'pill' }, c.language === 'cmd' ? 'cmd' : 'PowerShell'),
                      h('span', { key: 'v', className: 'pill mono' }, c.pinnedVersion)
                    ])
                  ])
                ]);
              })
            ]),
            // Right preview
            h('div', { key: 'r', className: 'mdl-detail' },
              preview ? [
                h('div', { key: 'hd', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' } }, [
                  h('h3', { key: 't', style: { margin: 0, font: 'var(--font-heading-5)' } }, preview.name),
                  h('span', { key: 'id', className: 'pill cu' }, 'ControlUp · ' + preview.pinnedVersion)
                ]),
                h('div', { key: 'toks', style: { display: 'flex', gap: 6, flexWrap: 'wrap' } }, [
                  h('span', { key: 'rk', className: 'rk-badge rk-' + preview.risk }, [h('span', { key: 'c', className: 'rk-code' }, 'L' + preview.risk), D.RISK_BY_LEVEL[preview.risk].label]),
                  h('span', { key: 'ra', className: 'meta-tok' }, preview.runAs === 'user' ? 'Logged-on user' : 'System'),
                  h('span', { key: 'to', className: 'meta-tok' }, preview.timeout + 's'),
                  h('span', { key: 'lg', className: 'meta-tok' }, preview.language === 'cmd' ? 'cmd' : 'PowerShell'),
                  ...preview.tags.map((tg) => h('span', { key: tg, className: 'tag-chip' }, tg))
                ]),
                h('p', { key: 'p', style: { margin: 0, fontSize: 13, color: 'var(--color-text-standard-secondary)' } }, preview.purpose),
                preview.params.length > 0 ? h('div', { key: 'pm', className: 'card card-tight' },
                  h('table', { className: 'tbl' }, [
                    h('thead', { key: 'h' }, h('tr', null, ['Parameter', 'Type', 'Default', 'Required'].map((c) => h('th', { key: c }, c)))),
                    h('tbody', { key: 'b' }, preview.params.map((p) => h('tr', { key: p.name }, [
                      h('td', { key: 'n', className: 'mono' }, p.label || p.name),
                      h('td', { key: 't', className: 'mono' }, p.displayType || p.kind),
                      h('td', { key: 'd', className: 'mono' }, String(p.defaultValue === true ? 'On' : (p.defaultValue === false ? 'Off' : (p.defaultValue || '—')))),
                      h('td', { key: 'r' }, p.required ? 'Yes' : 'No')
                    ])))
                  ])
                ) : null,
                h('div', { key: 'cd', className: 'card card-tight' }, [
                  h('div', { key: 'bar', className: 'code-bar' }, [
                    h('span', { key: 'm', className: 'code-meta' }, preview.language + ' · ' + preview.code.split('\n').length + ' lines'),
                    h('span', { key: 'sh', className: 'hash-pill' }, 'SHA-256 ' + M.shortHash(M.sha256Hex(preview.code)))
                  ]),
                  h('div', { key: 'v', className: 'code-view', style: { maxHeight: 300 } }, renderCodeLines(preview.code, preview.language))
                ])
              ] : h('div', { className: 'empty-box' }, 'No matching ControlUp scripts.')
            )
          ])
        ),
        h('div', { key: 'ft', className: 'mdl-foot' }, [
          h('div', { key: 'l', style: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 12.5 } }, [
            validChecked.length > 0 ? h(React.Fragment, { key: 'sel' }, [
              h('strong', { key: 'c' }, validChecked.length + ' selected'),
              h(K.TextButton, { key: 'cl', size: 'small', underline: false, variant: 'neutral', onClick: () => setCheckedIds([]) }, 'Clear')
            ]) : (preview && activeBuiltins.has(preview.id)
              ? h(K.TextButton, { key: 'op', size: 'small', underline: false, variant: 'standard', onClick: () => { onClose(); onOpenScript(preview.id); } }, 'Open in library')
              : null)
          ]),
          h('div', { key: 'r', style: { display: 'flex', gap: 8 } }, [
            h(K.PulseButton, { key: 'c', variant: 'standard-secondary', onClick: onClose }, 'Cancel'),
            h(K.PulseButton, { key: 'ok', variant: 'standard-primary', disabled: targetIds.length === 0, onClick: handleImport }, ctaLabel)
          ])
        ])
      ])
    );
  }

  // 2. EDGE DX -> AGENT ONE MIGRATION WORKBENCH (JUP-874 / XD-835 — January MVP+1)
  function EdgeDxMigrationWorkbench({ isOpen, existingScripts, edgeDxSource, onUploadSource, onClose, onCompleteImport, onOpenScript, onFilterMigrated, onToast }) {
    const [step, setStep] = React.useState(1);
    const [tab, setTab] = React.useState('ready');
    const [includeDisabled, setIncludeDisabled] = React.useState(false);
    const [selectedMap, setSelectedMap] = React.useState({});
    const [editsMap, setEditsMap] = React.useState({});
    const [activeReviewId, setActiveReviewId] = React.useState(null);
    const [importSummary, setImportSummary] = React.useState(null);
    const fileRef = React.useRef(null);

    const classified = React.useMemo(
      () => M.EdgeDxMigrationModel.classifyAll(edgeDxSource, existingScripts, D.CONTROLUP_CATALOG, { includeDisabled }),
      [edgeDxSource, existingScripts, includeDisabled]
    );

    React.useEffect(() => {
      if (!isOpen) return;
      setStep(1);
      setTab('needs_review');
      setImportSummary(null);
      const initSel = {};
      const initEdits = {};
      classified.items.forEach((it) => {
        initSel[it.sourceId] = it.defaultChecked;
        initEdits[it.sourceId] = {
          name: it.proposed.name,
          purpose: it.proposed.purpose,
          runAs: it.proposed.runAs,
          timeout: it.proposed.timeout,
          risk: it.proposed.risk,
          builtinChoice: 'link_builtin',
          transforms: it.transforms.filter((t) => t.enabledByDefault).map((t) => t.id)
        };
      });
      setSelectedMap(initSel);
      setEditsMap(initEdits);
    }, [isOpen, edgeDxSource]);

    if (!isOpen) return null;

    const sum = classified.summary;
    const selectableItems = classified.items.filter((i) => i.bucket !== 'deferred' && i.bucket !== 'imported');
    const selectedItems = selectableItems.filter((i) => selectedMap[i.sourceId]);
    const tabItems = classified.items.filter((i) => i.bucket === tab);

    const handleJsonUpload = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '[]'));
          const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.scripts) ? parsed.scripts : null);
          if (!arr || !arr.length) { onToast('Invalid Edge DX JSON export'); return; }
          onUploadSource(arr);
          onToast('Loaded ' + arr.length + ' scripts from ' + f.name);
        } catch (err) {
          onToast('Could not parse JSON file');
        }
      };
      reader.readAsText(f);
      e.target.value = '';
    };

    const setEdit = (sourceId, patch) => {
      setEditsMap((prev) => Object.assign({}, prev, { [sourceId]: Object.assign({}, prev[sourceId], patch) }));
    };

    const toggleTransform = (sourceId, tid) => {
      setEditsMap((prev) => {
        const cur = prev[sourceId] || { transforms: [] };
        const has = cur.transforms.includes(tid);
        const nextT = has ? cur.transforms.filter((x) => x !== tid) : cur.transforms.concat(tid);
        return Object.assign({}, prev, { [sourceId]: Object.assign({}, cur, { transforms: nextT }) });
      });
    };

    const allSelectedReady = selectedItems.length > 0 && selectedItems.every((i) => i.bucket === 'ready');

    const goReviewOrImport = () => {
      if (!selectedItems.length) return;
      if (allSelectedReady) {
        runBatchImport();
        return;
      }
      setActiveReviewId(selectedItems[0].sourceId);
      setStep(2);
    };

    const runBatchImport = () => {
      const payload = selectedItems.map((it) => {
        const ed = editsMap[it.sourceId] || {};
        if (it.bucket === 'builtin_match' && (ed.builtinChoice || 'link_builtin') === 'link_builtin') {
          return { mode: 'builtin', builtinId: it.matchedBuiltin.id, sourceId: it.sourceId, hash256: it.hash256 };
        }
        const finalCode = M.EdgeDxMigrationModel.applyTransforms(it.proposed.code, ed.transforms || []);
        const parsed = it.proposed.language === 'powershell' ? M.parsePowerShellParams(finalCode) : null;
        const params = parsed ? parsed.params.map((p) => ({
          name: p.name, label: p.name, kind: p.kind, displayType: p.displayType,
          range: p.range, choices: p.choices, defaultValue: p.defaultValue, isExpression: p.isExpression, required: p.required
        })) : [];
        const tags = (ed.transforms || []).includes('add_migration_tag') ? ['migrated-from-edgedx'] : [];
        return {
          mode: 'org',
          sourceId: it.sourceId,
          hash256: it.hash256,
          name: (ed.name || it.proposed.name).trim(),
          purpose: (ed.purpose != null ? ed.purpose : it.proposed.purpose).trim(),
          language: it.proposed.language,
          runAs: ed.runAs || it.proposed.runAs,
          timeout: Math.max(1, Math.min(3600, Number(ed.timeout) || 300)),
          risk: Math.max(it.proposed.astRiskFloor || 0, Number(ed.risk != null ? ed.risk : it.proposed.risk)),
          code: finalCode,
          params,
          tags
        };
      });
      const result = onCompleteImport(payload);
      setImportSummary(result);
      setStep(3);
    };

    const exportReportCsv = () => {
      const headers = ['Edge DX ID', 'Source Name', 'Bucket', 'Action', 'Final Name', 'Risk', 'Findings'];
      const rows = classified.items.map((it) => {
        const ed = editsMap[it.sourceId] || {};
        const wasSel = !!selectedMap[it.sourceId];
        const act = it.bucket === 'deferred' ? 'Deferred to GA' : (it.bucket === 'imported' ? 'Already imported' : (wasSel ? (it.bucket === 'builtin_match' && ed.builtinChoice === 'link_builtin' ? 'Linked ControlUp Built-in' : 'Imported as Org script') : 'Skipped'));
        return [it.sourceId, it.raw.name, it.bucket, act, ed.name || it.proposed.name, 'L' + (ed.risk != null ? ed.risk : it.proposed.risk), it.findings.map((f) => f.text).join('; ')];
      });
      M.triggerCsvDownload('edgedx-script-migration-report.csv', headers, rows);
      onToast('Exported migration report CSV');
    };

    const reviewItem = selectedItems.find((i) => i.sourceId === activeReviewId) || selectedItems[0] || null;
    const reviewEdit = reviewItem ? (editsMap[reviewItem.sourceId] || {}) : null;

    return h('div', { className: 'mdl-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Import from Edge DX', onClick: (e) => { if (e.target === e.currentTarget) onClose(); } },
      h('div', { className: 'mdl-dialog' }, [
        // Header with Step indicators
        h('div', { key: 'hd', className: 'mdl-head' }, [
          h('div', { key: 'l', style: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } }, [
            h('h2', { key: 't', className: 'mdl-title' }, 'Import from Edge DX'),
            h('span', { key: 'b', className: 'pill edx' }, 'Step ' + step + ' of 3'),
            h('span', { key: 'nd', className: 'pill' }, 'Non-destructive · Edge DX untouched')
          ]),
          h('div', { key: 'r', style: { display: 'flex', alignItems: 'center', gap: 8 } }, [
            step === 1 ? h(K.PulseButton, { key: 'up', size: 'small', variant: 'standard-secondary', onClick: () => fileRef.current && fileRef.current.click() }, 'Upload Edge DX JSON') : null,
            h('input', { key: 'fi', ref: fileRef, type: 'file', accept: '.json', style: { display: 'none' }, onChange: handleJsonUpload }),
            h(K.PulseIconButton, { key: 'x', 'aria-label': 'Close', icon: I.X, size: 'small', variant: 'standard-ghost', onClick: onClose })
          ])
        ]),

        // STEP 1: SCAN & SELECT
        step === 1 ? h('div', { key: 's1', className: 'mdl-body' }, [
          h('div', { key: 'tabs', className: 'edx-tabs' }, [
            ['ready', 'Ready', sum.ready],
            ['needs_review', 'Needs review', sum.needsReview],
            ['builtin_match', 'Built-in match', sum.matchedBuiltin],
            ['deferred', 'Deferred to GA', sum.deferred],
            ['imported', 'Imported', sum.imported]
          ].map(([k, lbl, ct]) => h('button', {
            key: k, type: 'button', className: 'edx-tab' + (tab === k ? ' active' : ''),
            onClick: () => setTab(k)
          }, [lbl, h('span', { key: 'c', className: 'cnt-pill' }, ct)])).concat([
            h('span', { key: 'sp', style: { flex: 1 } }),
            h('span', { key: 'ex', style: { fontSize: 11.5, color: 'var(--color-text-standard-tertiary)' } }, sum.excludedBuiltins + ' Edge DX built-ins auto-excluded'),
            h('label', { key: 'dis', style: { display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' } }, [
              h(K.PulseCheckbox, { value: includeDisabled, onChange: (v) => setIncludeDisabled(v === true) }),
              'Include disabled (' + sum.hiddenDisabled + ')'
            ])
          ])),

          h('div', { key: 'tblw', style: { flex: 1, overflow: 'auto' } },
            tabItems.length ? h('table', { className: 'tbl' }, [
              h('thead', { key: 'h' }, h('tr', null, [
                h('th', { key: 'cb', style: { width: 38 } },
                  (tab !== 'deferred' && tab !== 'imported') ? h(K.PulseCheckbox, {
                    value: tabItems.length > 0 && tabItems.every((i) => !!selectedMap[i.sourceId]),
                    onChange: (v) => {
                      const next = Object.assign({}, selectedMap);
                      tabItems.forEach((i) => { next[i.sourceId] = (v === true); });
                      setSelectedMap(next);
                    }
                  }) : ''
                ),
                h('th', { key: 'n' }, 'Edge DX Script'),
                h('th', { key: 'p' }, 'Platform / Lang'),
                h('th', { key: 'r' }, 'Risk'),
                h('th', { key: 'f' }, 'Preflight findings')
              ])),
              h('tbody', { key: 'b' }, tabItems.map((it) => {
                const disabledRow = it.bucket === 'deferred' || it.bucket === 'imported';
                return h('tr', { key: it.sourceId, className: disabledRow ? 'is-disabled' : '' }, [
                  h('td', { key: 'cb' },
                    !disabledRow ? h(K.PulseCheckbox, {
                      value: !!selectedMap[it.sourceId],
                      onChange: (v) => setSelectedMap((prev) => Object.assign({}, prev, { [it.sourceId]: v === true }))
                    }) : (it.bucket === 'imported' ? h(I.Check, { width: 14, height: 14, style: { color: '#01824a' } }) : '—')
                  ),
                  h('td', { key: 'n' }, [
                    h('div', { key: 'nm', style: { fontWeight: 600 } }, it.raw.name),
                    it.isManualSip ? h('span', { key: 'sp', className: 'edx-finding warn', style: { marginTop: 3 } }, 'Manual SIP — unchecked by default') : null,
                    it.alreadyScript ? h('button', { key: 'op', type: 'button', className: 'link-btn', style: { marginTop: 3 }, onClick: () => { onClose(); onOpenScript(it.alreadyScript.id); } }, 'Open ' + it.alreadyScript.name + ' ↗') : null
                  ]),
                  h('td', { key: 'p' }, it.platName + ' · ' + it.langName),
                  h('td', { key: 'r' }, h('span', { className: 'rk-pill rk-' + it.proposed.risk }, 'L' + it.proposed.risk)),
                  h('td', { key: 'f' }, h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 5 } },
                    it.findings.length
                      ? it.findings.map((f, idx) => h('span', { key: idx, className: 'edx-finding ' + f.severity }, f.text))
                      : h('span', { className: 'edx-finding ok' }, 'Clean Windows ' + it.langName)
                  ))
                ]);
              }))
            ]) : h('div', { className: 'empty-box' }, 'No Edge DX scripts in this category.')
          )
        ]) : null,

        // STEP 2: REVIEW & TRANSFORM
        step === 2 ? h('div', { key: 's2', className: 'mdl-body' },
          h('div', { className: 'mdl-split' }, [
            h('div', { key: 'l', className: 'mdl-list' },
              selectedItems.map((it) => {
                const ed = editsMap[it.sourceId] || {};
                const act = reviewItem && reviewItem.sourceId === it.sourceId;
                return h('button', {
                  key: it.sourceId, type: 'button',
                  className: 'ver-item' + (act ? ' selected' : ''),
                  onClick: () => setActiveReviewId(it.sourceId)
                }, [
                  h('div', { key: 'n', style: { fontWeight: 600, fontSize: 13 } }, ed.name || it.proposed.name),
                  h('div', { key: 'm', style: { display: 'flex', gap: 5, flexWrap: 'wrap' } }, [
                    h('span', { key: 'rk', className: 'rk-pill rk-' + (ed.risk != null ? ed.risk : it.proposed.risk) }, 'L' + (ed.risk != null ? ed.risk : it.proposed.risk)),
                    it.bucket === 'builtin_match' ? h('span', { key: 'bm', className: 'pill cu' }, 'Built-in match') : h('span', { key: 'lg', className: 'pill' }, it.proposed.language),
                    it.findings.length ? h('span', { key: 'fc', className: 'pill dis' }, it.findings.length + ' findings') : null
                  ])
                ]);
              })
            ),
            h('div', { key: 'r', className: 'mdl-detail' },
              reviewItem ? (() => {
                const isBuiltinMatch = reviewItem.bucket === 'builtin_match';
                const transformedCode = M.EdgeDxMigrationModel.applyTransforms(reviewItem.proposed.code, reviewEdit.transforms || []);
                const diff = M.computeLineDiff(reviewItem.proposed.code, transformedCode);
                const hasDiff = transformedCode !== reviewItem.proposed.code;
                const astFloor = reviewItem.proposed.astRiskFloor;

                return [
                  h('div', { key: 'hd', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 } }, [
                    h('h3', { key: 't', style: { margin: 0, font: 'var(--font-heading-5)' } }, reviewEdit.name || reviewItem.proposed.name),
                    h('span', { key: 'sh', className: 'hash-pill' }, 'SHA-256 ' + M.shortHash(M.sha256Hex(transformedCode)))
                  ]),

                  reviewItem.findings.length > 0 ? h('div', { key: 'fnd', style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                    reviewItem.findings.map((f, idx) => h('span', { key: idx, className: 'edx-finding ' + f.severity }, f.text))
                  ) : null,

                  isBuiltinMatch ? h('div', { key: 'bm', className: 'card', style: { padding: 12, gap: 10 } }, [
                    h('div', { key: 't', style: { fontWeight: 600, fontSize: 13 } }, 'Matches ControlUp Built-in ' + reviewItem.matchedBuiltin.id + ' (' + reviewItem.matchedBuiltin.pinnedVersion + ')'),
                    h('div', { key: 'opts', style: { display: 'flex', gap: 10, flexWrap: 'wrap' } }, [
                      ['link_builtin', 'Link ControlUp Built-in (recommended)'],
                      ['import_org', 'Import as editable org script']
                    ].map(([val, lbl]) => h('button', {
                      key: val, type: 'button',
                      className: 'edx-tab' + ((reviewEdit.builtinChoice || 'link_builtin') === val ? ' active' : ''),
                      onClick: () => setEdit(reviewItem.sourceId, { builtinChoice: val })
                    }, lbl)))
                  ]) : null,

                  (!isBuiltinMatch || reviewEdit.builtinChoice === 'import_org') ? h(React.Fragment, { key: 'ed' }, [
                    h('div', { key: 'mr', className: 'edx-meta-row' }, [
                      h('div', { key: 'n', className: 'ae-field' }, [
                        h('label', { key: 'l', className: 'ae-label' }, 'Name'),
                        h(K.PulseInput, { value: reviewEdit.name || '', onValueChange: (v) => setEdit(reviewItem.sourceId, { name: v }) })
                      ]),
                      h('div', { key: 'ra', className: 'ae-field' }, [
                        h('label', { key: 'l', className: 'ae-label' }, 'Run as'),
                        h('select', { className: 'f-sel', value: reviewEdit.runAs || 'system', onChange: (e) => setEdit(reviewItem.sourceId, { runAs: e.target.value }) }, [
                          h('option', { key: 's', value: 'system' }, 'System'),
                          h('option', { key: 'u', value: 'user' }, 'Logged-on user')
                        ])
                      ]),
                      h('div', { key: 'rk', className: 'ae-field' }, [
                        h('label', { key: 'l', className: 'ae-label' }, 'Risk' + (astFloor != null ? (' (min L' + astFloor + ')') : '')),
                        h('select', { className: 'f-sel', value: String(reviewEdit.risk != null ? reviewEdit.risk : reviewItem.proposed.risk), onChange: (e) => setEdit(reviewItem.sourceId, { risk: Number(e.target.value) }) },
                          D.RISK_LEVELS.map((r) => h('option', { key: r.level, value: String(r.level), disabled: astFloor != null && r.level < astFloor }, r.code + ' · ' + r.label + (astFloor != null && r.level < astFloor ? ' (locked)' : '')))
                        )
                      ]),
                      h('div', { key: 'to', className: 'ae-field' }, [
                        h('label', { key: 'l', className: 'ae-label' }, 'Timeout (s)'),
                        h(K.PulseInput, { type: 'number', value: String(reviewEdit.timeout || 300), onValueChange: (v) => setEdit(reviewItem.sourceId, { timeout: v }) })
                      ])
                    ]),

                    reviewItem.transforms.length > 0 ? h('div', { key: 'tr', style: { display: 'flex', flexWrap: 'wrap', gap: 14, padding: '8px 10px', background: 'var(--color-fill-surface-secondary)', borderRadius: 6 } },
                      reviewItem.transforms.map((t) => h('label', { key: t.id, style: { display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, cursor: 'pointer' } }, [
                        h(K.PulseCheckbox, { value: (reviewEdit.transforms || []).includes(t.id), onChange: () => toggleTransform(reviewItem.sourceId, t.id) }),
                        t.label
                      ]))
                    ) : null,

                    h('div', { key: 'cd', className: 'card card-tight' }, [
                      h('div', { key: 'bar', className: 'code-bar' }, [
                        h('span', { key: 'm', className: 'code-meta' }, hasDiff ? 'Unified diff (Edge DX → Agent ONE)' : ('Source code · ' + reviewItem.proposed.language))
                      ]),
                      h('div', { key: 'v', className: 'code-view', style: { maxHeight: 280 } },
                        hasDiff
                          ? diff.map((d, idx) => h('div', { key: idx, className: 'cln' + (d.type === 'add' ? ' diff-add' : d.type === 'del' ? ' diff-del' : '') }, [
                              h('span', { key: 'n', className: 'lno' }, d.lineNo),
                              h('span', { key: 's', className: 'lsrc' }, d.text || '\u00a0')
                            ]))
                          : renderCodeLines(transformedCode, reviewItem.proposed.language)
                      )
                    ])
                  ]) : null
                ];
              })() : null
            )
          ])
        ) : null,

        // STEP 3: SUMMARY & LINEAGE
        step === 3 && importSummary ? h('div', { key: 's3', className: 'mdl-body', style: { padding: 24, overflow: 'auto', gap: 16 } }, [
          h(K.PulseAlert, { key: 'ok', variant: 'success' },
            'Imported ' + importSummary.orgImported.length + ' organization scripts and linked ' + importSummary.builtinsLinked.length + ' ControlUp built-ins. Edge DX scripts remain untouched.'
          ),
          h('div', { key: 'kpi', className: 'kpi-row' }, [
            h('div', { key: '1', className: 'kpi-box' }, [h('span', { className: 'kpi-val', style: { color: '#016a3c' } }, importSummary.orgImported.length), h('span', { className: 'kpi-lbl' }, 'Org scripts imported')]),
            h('div', { key: '2', className: 'kpi-box' }, [h('span', { className: 'kpi-val', style: { color: '#053a91' } }, importSummary.builtinsLinked.length), h('span', { className: 'kpi-lbl' }, 'ControlUp built-ins linked')]),
            h('div', { key: '3', className: 'kpi-box' }, [h('span', { className: 'kpi-val', style: { color: 'var(--color-text-standard-secondary)' } }, sum.deferred), h('span', { className: 'kpi-lbl' }, 'Deferred to GA')])
          ]),
          h('div', { key: 'lst', className: 'card card-tight' },
            h('table', { className: 'tbl' }, [
              h('thead', { key: 'h' }, h('tr', null, ['Imported script', 'Type', 'Risk', 'Lineage ID'].map((c) => h('th', { key: c }, c)))),
              h('tbody', { key: 'b' }, importSummary.allCreated.map((s) => h('tr', { key: s.id }, [
                h('td', { key: 'n' }, h('button', { type: 'button', className: 'link-btn', onClick: () => { onClose(); onOpenScript(s.id); } }, s.name)),
                h('td', { key: 't' }, s.source === 'builtin' ? 'ControlUp Built-in' : 'Organization'),
                h('td', { key: 'r' }, h('span', { className: 'rk-pill rk-' + s.risk }, 'L' + s.risk)),
                h('td', { key: 'o', className: 'mono' }, s.externalOriginId || s.originScriptId || '—')
              ])))
            ])
          )
        ]) : null,

        // Footer
        h('div', { key: 'ft', className: 'mdl-foot' }, [
          h('div', { key: 'l', style: { display: 'flex', gap: 10, alignItems: 'center' } }, [
            step === 1 ? h('span', { style: { fontSize: 12.5, fontWeight: 600 } }, selectedItems.length + ' scripts selected') : null,
            step === 2 ? h(K.PulseButton, { variant: 'standard-secondary', onClick: () => setStep(1) }, '← Back to selection') : null,
            step === 3 ? h(K.PulseButton, { variant: 'standard-secondary', leftIcon: I.Download, onClick: exportReportCsv }, 'Export report (CSV)') : null
          ]),
          h('div', { key: 'r', style: { display: 'flex', gap: 8 } }, [
            step < 3 ? h(K.PulseButton, { key: 'c', variant: 'standard-secondary', onClick: onClose }, 'Cancel') : null,
            step === 1 ? h(K.PulseButton, { key: 'n', variant: 'standard-primary', disabled: selectedItems.length === 0, onClick: goReviewOrImport }, allSelectedReady ? ('Import ' + selectedItems.length + ' ready scripts') : ('Review ' + selectedItems.length + ' scripts →')) : null,
            step === 2 ? h(K.PulseButton, { key: 'imp', variant: 'standard-primary', disabled: selectedItems.length === 0, onClick: runBatchImport }, 'Import ' + selectedItems.length + ' scripts') : null,
            step === 3 ? h(K.PulseButton, { key: 'vw', variant: 'standard-primary', onClick: () => { onClose(); onFilterMigrated(); } }, 'View imported scripts') : null
          ])
        ])
      ])
    );
  }

  global.SLModals = Object.freeze({
    ControlUpCatalogModal,
    EdgeDxMigrationWorkbench
  });
})(window);

// ===== view-library.js =====
// Unified Script Library App — Main Script Library View (XD-783 / JUP-727 / JUP-732 / JUP-733 / JUP-750 / JUP-755 / JUP-731)
(function (global) {
  'use strict';

  const h = (...args) => React.createElement(...args);
  const K = new Proxy({}, { get: (_, k) => global.CuUiKit[k] });
  const I = new Proxy({}, { get: (_, k) => global.CuUiKit.Icons[k] });
  const D = global.SLData;
  const M = global.SLModels;

  function computeScriptStats(scriptId, executions, bounds) {
    let ok = 0, fail = 0, lastRun = '', lastRunIso = '';
    (executions || []).forEach((e) => {
      if (e.scriptId !== scriptId) return;
      if (bounds && bounds.from && bounds.to && !M.PeriodModel.isInInterval(e.acceptedAt || (e.requestedDate + 'T12:00:00Z'), bounds.from, bounds.to)) return;
      const st = D.EXECUTION_STATE_BY_KEY[e.state];
      if (!st) return;
      if (st.countsAsSuccess) ok++;
      if (st.countsAsFailure) fail++;
      const ts = e.acceptedAt || e.requestedDate || '';
      if (!lastRunIso || ts > lastRunIso) {
        lastRunIso = ts;
        lastRun = e.requested || '';
      }
    });
    return { ok, fail, lastRun, lastRunIso };
  }

  function triggerScriptDownload(script) {
    const ext = script.language === 'cmd' ? '.cmd' : '.ps1';
    const safe = (script.name || script.id).replace(/[^a-z0-9._-]+/gi, '-').replace(/^-+|-+$/g, '') || script.id;
    try {
      const blob = new Blob([script.code || ''], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = safe + ext;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
    } catch (e) { }
  }

  function readLibraryUrlState() {
    const raw = String(window.location.hash || '').split('?')[1] || '';
    const qs = new URLSearchParams(raw);
    const list = (k) => (qs.get(k) || '').split(',').map((s) => s.trim()).filter(Boolean);
    const preset = qs.get('preset') || '7d';
    const from = qs.get('from');
    const to = qs.get('to');
    const period = (from && to)
      ? {
        preset,
        label: preset === 'custom'
          ? M.PeriodModel.formatShortInterval(from, to)
          : ((M.PeriodModel.PRESETS.find((p) => p.id === preset) || { label: 'Last 7 days' }).label),
        from, to, tz: D.ORG_TIMEZONE || 'UTC'
      }
      : M.PeriodModel.resolvePreset(preset);
    return {
      query: qs.get('q') || '',
      types: list('type'),
      langs: list('lang'),
      tags: list('tag'),
      statuses: list('status'),
      period,
      sortCol: qs.get('sort') || 'results',
      sortDir: qs.get('dir') || 'desc',
      page: Math.max(1, Number(qs.get('page') || 1)),
      pageSize: [20, 50, 100].includes(Number(qs.get('pageSize'))) ? Number(qs.get('pageSize')) : 20
    };
  }

  // Reusable clearable ButtonCheckboxMultiSelect dropdown (JUP-727)
  function MultiSelectFilter({ id, label, options, selected, searchable, openId, setOpenId, onChange }) {
    const [q, setQ] = React.useState('');
    const isOpen = openId === id;
    const filtered = searchable && q.trim()
      ? options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase()))
      : options;

    const triggerText = selected.length === 0
      ? label
      : (selected.length === 1
        ? (label + ': ' + ((options.find((o) => o.value === selected[0]) || { label: selected[0] }).label))
        : (label + ': ' + selected.length));

    const toggleVal = (val) => {
      onChange(selected.includes(val) ? selected.filter((x) => x !== val) : selected.concat(val));
    };

    return h('div', { className: 'ms-wrap', onClick: (e) => e.stopPropagation() }, [
      h('button', {
        key: 'b', type: 'button',
        className: 'ms-btn' + (selected.length ? ' active' : ''),
        'aria-expanded': isOpen, 'aria-haspopup': 'listbox',
        onClick: () => { setOpenId(isOpen ? null : id); setQ(''); }
      }, [
        h('span', { key: 't' }, triggerText),
        selected.length > 0
          ? h('span', {
            key: 'x', role: 'button', tabIndex: 0, className: 'ms-clr', 'aria-label': 'Clear ' + label,
            onClick: (e) => { e.stopPropagation(); onChange([]); },
            onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onChange([]); } }
          }, h(I.X, { width: 10, height: 10 }))
          : h(I.ChevronDown, { key: 'c', width: 13, height: 13 })
      ]),
      isOpen ? h('div', { key: 'p', className: 'ms-pop', role: 'listbox', 'aria-label': label }, [
        searchable ? h(K.PulseInput, {
          key: 's', size: 'small', placeholder: 'Search tags…', prefixIcon: I.Search,
          value: q, onValueChange: setQ
        }) : null,
        h('div', { key: 'l', className: 'ms-list' },
          filtered.length ? filtered.map((o) => h('label', { key: o.value, className: 'ms-opt' }, [
            h(K.PulseCheckbox, { key: 'c', value: selected.includes(o.value), onChange: () => toggleVal(o.value) }),
            h('span', { key: 't' }, o.label)
          ])) : h('div', { style: { padding: 8, fontSize: 12, color: 'var(--color-text-standard-tertiary)' } }, 'No matches')
        ),
        selected.length > 0 ? h('div', { key: 'f', className: 'ms-foot' }, [
          h('span', { style: { fontSize: 11.5, color: 'var(--color-text-standard-secondary)' } }, selected.length + ' selected'),
          h(K.TextButton, { size: 'small', underline: false, variant: 'standard', onClick: () => onChange([]) }, 'Clear')
        ]) : null
      ]) : null
    ]);
  }

  // Full Period Picker (11 presets + Custom date/time clamped <= now + Prev/Next + Org IANA TZ inside opened picker + Reset -> Today)
  function PeriodPicker({ period, openId, setOpenId, onChange }) {
    const isOpen = openId === 'period';
    const [fromInput, setFromInput] = React.useState(() => M.PeriodModel.toLocalDateTimeInput(period.from));
    const [toInput, setToInput] = React.useState(() => M.PeriodModel.toLocalDateTimeInput(period.to));
    const displayTz = React.useMemo(() => {
      try { return Intl.DateTimeFormat().resolvedOptions().timeZone || period.tz || 'UTC'; } catch (e) { return period.tz || 'UTC'; }
    }, [period.tz]);

    React.useEffect(() => {
      setFromInput(M.PeriodModel.toLocalDateTimeInput(period.from));
      setToInput(M.PeriodModel.toLocalDateTimeInput(period.to));
    }, [period.from, period.to, isOpen]);

    const nowMax = M.PeriodModel.toLocalDateTimeInput(new Date().toISOString());
    const atNow = new Date(period.to).getTime() >= Date.now() - 60 * 1000;

    return h('div', { className: 'pp-wrap', onClick: (e) => e.stopPropagation() }, [
      h('div', { key: 'g', className: 'pp-grp' }, [
        h('button', {
          key: 'prev', type: 'button', className: 'pp-nav', title: 'Previous period', 'aria-label': 'Previous period',
          onClick: () => onChange(M.PeriodModel.stepPeriod(period, -1))
        }, '‹'),
        h('button', {
          key: 'trig', type: 'button', className: 'pp-trig', 'aria-expanded': isOpen,
          onClick: () => setOpenId(isOpen ? null : 'period')
        }, [period.label, h(I.ChevronDown, { key: 'c', width: 13, height: 13 })]),
        h('button', {
          key: 'next', type: 'button', className: 'pp-nav', title: 'Next period', 'aria-label': 'Next period',
          disabled: atNow,
          onClick: () => onChange(M.PeriodModel.stepPeriod(period, 1))
        }, '›')
      ]),
      isOpen ? h('div', { key: 'pop', className: 'pp-pop', role: 'dialog', 'aria-label': 'Select time range' }, [
        h('div', { key: 'gr', className: 'pp-grid' }, [
          h('div', { key: 'pr', className: 'pp-presets' },
            M.PeriodModel.PRESETS.map((p) => h('button', {
              key: p.id, type: 'button',
              className: 'top-pop-item' + (period.preset === p.id ? ' active' : ''),
              onClick: () => { onChange(M.PeriodModel.resolvePreset(p.id)); setOpenId(null); }
            }, p.label))
          ),
          h('div', { key: 'cu', className: 'pp-custom' }, [
            h('strong', { key: 'h', style: { fontSize: 12.5 } }, 'Custom range'),
            h('div', { key: 'f', className: 'ae-field' }, [
              h('label', { className: 'ae-label', style: { fontSize: 11.5 } }, 'From (inclusive)'),
              h('input', { type: 'datetime-local', className: 'f-date', max: nowMax, value: fromInput, onChange: (e) => setFromInput(e.target.value) })
            ]),
            h('div', { key: 't', className: 'ae-field' }, [
              h('label', { className: 'ae-label', style: { fontSize: 11.5 } }, 'To (exclusive, max now)'),
              h('input', { type: 'datetime-local', className: 'f-date', max: nowMax, value: toInput, onChange: (e) => setToInput(e.target.value) })
            ]),
            h('div', { key: 'acts', style: { display: 'flex', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 6 } }, [
              h(K.TextButton, {
                key: 'rst', size: 'small', underline: false, variant: 'neutral',
                onClick: () => { onChange(M.PeriodModel.resolvePreset('today')); setOpenId(null); }
              }, 'Reset (Today)'),
              h(K.PulseButton, {
                key: 'ap', size: 'small', variant: 'standard-primary',
                onClick: () => {
                  const res = M.PeriodModel.resolveCustom(fromInput, toInput);
                  if (res) { onChange(res); setOpenId(null); }
                }
              }, 'Apply')
            ])
          ])
        ]),
        // Browser/Org time zone shown inside opened picker alongside exact UTC bounds (JUP-727)
        h('div', { key: 'tz', className: 'pp-tz' }, [
          h('span', { key: 'l' }, 'Time zone: ' + displayTz),
          h('span', { key: 'u', className: 'mono', style: { fontSize: 10.5 } }, 'UTC ' + period.from.slice(0, 16) + 'Z → ' + period.to.slice(0, 16) + 'Z')
        ])
      ]) : null
    ]);
  }

  function ScriptLibraryView({
    scripts, executions, perms, simState, onRetry, initialTagFilter, onClearInitialTag,
    onOpenScript, onOpenScriptSucceeded, onNewScript, onEditScript, onOpenCatalog, onOpenEdgeDx,
    onRunScript, onOpenFailedRuns, onToggleEnabled, onDeleteScript, onOpenAudit, onResetDemo, onToast
  }) {
    const init = React.useMemo(() => readLibraryUrlState(), []);
    const [libTab, setLibTab] = React.useState('Scripts');
    const [query, setQuery] = React.useState(init.query);
    const [types, setTypes] = React.useState(init.types);
    const [langs, setLangs] = React.useState(init.langs);
    const [tags, setTags] = React.useState(init.tags);
    const [statuses, setStatuses] = React.useState(init.statuses);
    const [period, setPeriod] = React.useState(init.period);
    const [sortCol, setSortCol] = React.useState(init.sortCol);
    const [sortDir, setSortDir] = React.useState(init.sortDir);
    const [page, setPage] = React.useState(init.page);
    const [pageSize, setPageSize] = React.useState(init.pageSize);
    const [colWidths, setColWidths] = React.useState({ name: 250, tags: 195, type: 115, risk: 215, results: 165, updated: 190, lastRun: 120 });

    const [openDropId, setOpenDropId] = React.useState(null);
    const [addMenuOpen, setAddMenuOpen] = React.useState(false);
    const [rowMenu, setRowMenu] = React.useState(null); // { id, top, bottom, right, flipUp }
    const [copiedMenuKey, setCopiedMenuKey] = React.useState(null);
    const [tagPopover, setTagPopover] = React.useState(null); // { id, top, bottom, left, flipUp }
    const [deleteTarget, setDeleteTarget] = React.useState(null);
    const [kbIndex, setKbIndex] = React.useState(-1);
    const searchRef = React.useRef(null);

    const closeAllPopovers = () => {
      setOpenDropId(null);
      setAddMenuOpen(false);
      setRowMenu(null);
      setTagPopover(null);
    };
    const setOpenDropExclusive = (id) => {
      setAddMenuOpen(false);
      setRowMenu(null);
      setTagPopover(null);
      setOpenDropId(id);
    };

    React.useEffect(() => {
      if (initialTagFilter) {
        setTags([initialTagFilter]);
        setPage(1);
        onClearInitialTag && onClearInitialTag();
      }
    }, [initialTagFilter]);

    // Sync view state to URL hash (JUP-727 / JUP-732)
    React.useEffect(() => {
      if (!String(window.location.hash || '#/scripts').startsWith('#/scripts')) return;
      const base = String(window.location.hash || '#/scripts').split('?')[0];
      if (base !== '#/scripts') return;
      const qs = new URLSearchParams();
      if (query.trim()) qs.set('q', query.trim());
      if (types.length) qs.set('type', types.join(','));
      if (langs.length) qs.set('lang', langs.join(','));
      if (tags.length) qs.set('tag', tags.join(','));
      if (statuses.length) qs.set('status', statuses.join(','));
      if (period.preset !== '7d') qs.set('preset', period.preset);
      qs.set('from', period.from);
      qs.set('to', period.to);
      if (sortCol !== 'results' || sortDir !== 'desc') { qs.set('sort', sortCol); qs.set('dir', sortDir); }
      if (page > 1) qs.set('page', String(page));
      if (pageSize !== 20) qs.set('pageSize', String(pageSize));
      const nextHash = '#/scripts?' + qs.toString();
      try { window.history.replaceState(null, '', nextHash); } catch (e) { }
    }, [query, types, langs, tags, statuses, period, sortCol, sortDir, page, pageSize]);

    React.useEffect(() => {
      const onDocClick = () => closeAllPopovers();
      const onScrollOrResize = () => { setRowMenu(null); setTagPopover(null); };
      document.addEventListener('click', onDocClick);
      window.addEventListener('resize', onScrollOrResize);
      return () => { document.removeEventListener('click', onDocClick); window.removeEventListener('resize', onScrollOrResize); };
    }, []);

    const activeLibrary = React.useMemo(() => (scripts || []).filter((s) => !s.deleted), [scripts]);
    const allTags = React.useMemo(() => {
      const set = new Set();
      activeLibrary.forEach((s) => (s.tags || []).forEach((t) => set.add(t)));
      return Array.from(set).sort();
    }, [activeLibrary]);

    const resultsUnavailable = simState === 'unavailable';
    const isLoading = simState === 'loading';

    const enriched = React.useMemo(() => activeLibrary.map((s) => Object.assign({}, s, {
      stats: resultsUnavailable ? null : computeScriptStats(s.id, executions, period)
    })), [activeLibrary, executions, period, resultsUnavailable]);

    const filtered = React.useMemo(() => {
      const q = query.trim().toLowerCase();
      return enriched.filter((s) => {
        if (types.length && !types.includes(s.source)) return false;
        if (langs.length && !langs.includes(s.language)) return false;
        if (tags.length && !tags.some((t) => (s.tags || []).includes(t))) return false;
        if (statuses.length && s.stats) {
          const matchOk = statuses.includes('succeeded') && s.stats.ok > 0;
          const matchFail = statuses.includes('failed') && s.stats.fail > 0;
          if (!matchOk && !matchFail) return false;
        }
        if (q) {
          const hay = [s.name, s.id, s.purpose || '', (s.tags || []).join(' '), s.updatedBy || ''].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }, [enriched, query, types, langs, tags, statuses]);

    const sorted = React.useMemo(() => {
      const mul = sortDir === 'asc' ? 1 : -1;
      return filtered.slice().sort((a, b) => {
        let cmp = 0;
        if (sortCol === 'name') cmp = a.name.localeCompare(b.name);
        else if (sortCol === 'tags') cmp = (a.tags[0] || '').localeCompare(b.tags[0] || '');
        else if (sortCol === 'type') cmp = a.source.localeCompare(b.source);
        else if (sortCol === 'risk') cmp = a.risk - b.risk;
        else if (sortCol === 'results') {
          const af = a.stats ? a.stats.fail : -1, bf = b.stats ? b.stats.fail : -1;
          const ao = a.stats ? a.stats.ok : -1, bo = b.stats ? b.stats.ok : -1;
          cmp = (af - bf) || (ao - bo);
        } else if (sortCol === 'updated') cmp = (a.updatedIso || '').localeCompare(b.updatedIso || '');
        else if (sortCol === 'lastRun') cmp = ((a.stats && a.stats.lastRunIso) || '').localeCompare((b.stats && b.stats.lastRunIso) || '');
        return cmp !== 0 ? cmp * mul : a.name.localeCompare(b.name);
      });
    }, [filtered, sortCol, sortDir]);

    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const paged = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

    // Keyboard shortcuts (JUP-732)
    React.useEffect(() => {
      const onKey = (e) => {
        if (libTab !== 'Scripts') return;
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
          if (e.key === 'Escape') e.target.blur();
          return;
        }
        if (e.key === '/') {
          e.preventDefault();
          const inp = searchRef.current && searchRef.current.querySelector('input');
          if (inp) inp.focus();
        } else if (e.key === 'j' || e.key === 'ArrowDown') {
          e.preventDefault();
          setKbIndex((i) => Math.min(paged.length - 1, i + 1));
        } else if (e.key === 'k' || e.key === 'ArrowUp') {
          e.preventDefault();
          setKbIndex((i) => Math.max(0, i - 1));
        } else if (e.key === 'Enter' && kbIndex >= 0 && paged[kbIndex]) {
          e.preventDefault();
          onOpenScript(paged[kbIndex].id);
        } else if (e.key === 'r' && kbIndex >= 0 && paged[kbIndex]) {
          const s = paged[kbIndex];
          if (s.enabled && perms.runEnabled && perms.runCeiling != null && s.risk <= perms.runCeiling) {
            e.preventDefault();
            onRunScript(s.id);
          }
        } else if (e.key === 'n' && perms.manage) {
          e.preventDefault();
          onNewScript();
        } else if (e.key === 'Escape') {
          setKbIndex(-1); closeAllPopovers();
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [paged, kbIndex, perms, libTab]);

    const toggleSort = (col) => {
      if (sortCol === col) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
      else {
        setSortCol(col);
        setSortDir(col === 'results' || col === 'updated' || col === 'lastRun' ? 'desc' : 'asc');
      }
      setPage(1);
    };

    const startColResize = (e, colKey) => {
      e.stopPropagation();
      e.preventDefault();
      const startX = e.clientX;
      const startW = colWidths[colKey] || 150;
      const onMove = (me) => {
        const nextW = Math.max(85, Math.min(480, startW + (me.clientX - startX)));
        setColWidths((prev) => Object.assign({}, prev, { [colKey]: nextW }));
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    };

    const keyColResize = (e, colKey) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault(); e.stopPropagation();
        const delta = e.key === 'ArrowRight' ? 16 : -16;
        setColWidths((prev) => Object.assign({}, prev, { [colKey]: Math.max(85, Math.min(480, (prev[colKey] || 150) + delta)) }));
      }
    };

    const handleExportCsv = () => {
      const headers = ['Name', 'Type', 'Tags', 'Language', 'Risk', 'Successful runs', 'Failed runs', 'Last run'];
      const rows = sorted.map((s) => [
        s.name,
        s.source === 'builtin' ? 'Built-in' : 'Organization',
        (s.tags || []).join('; '),
        s.language === 'cmd' ? 'cmd' : 'PowerShell',
        'L' + s.risk + ' - ' + D.RISK_BY_LEVEL[s.risk].label,
        s.stats ? s.stats.ok : 'No data',
        s.stats ? s.stats.fail : 'No data',
        (s.stats && s.stats.lastRunIso) ? s.stats.lastRunIso : ''
      ]);
      M.triggerCsvDownload('script-library-export.csv', headers, rows);
      onToast('Exported ' + sorted.length + ' scripts (RFC 3339 UTC)');
    };

    const hasFilters = !!(query.trim() || types.length || langs.length || tags.length || statuses.length);
    const clearFilters = () => { setQuery(''); setTypes([]); setLangs([]); setTags([]); setStatuses([]); setPage(1); };
    const sortArrow = (c) => sortCol === c ? (sortDir === 'asc' ? ' ▲' : ' ▼') : '';

    const copyMenuAction = (e, key, text) => {
      e.stopPropagation();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => { });
      setCopiedMenuKey(key);
      window.setTimeout(() => { setCopiedMenuKey((cur) => (cur === key ? null : cur)); setRowMenu(null); }, 1000);
    };

    const openRowMenu = (e, scriptId) => {
      e.stopPropagation();
      if (rowMenu && rowMenu.id === scriptId) { setRowMenu(null); return; }
      const rect = e.currentTarget.getBoundingClientRect();
      const flipUp = (rect.bottom + 175) > window.innerHeight;
      setOpenDropId(null);
      setAddMenuOpen(false);
      setTagPopover(null);
      setRowMenu({
        id: scriptId,
        top: rect.bottom + 5,
        bottom: window.innerHeight - rect.top + 5,
        right: Math.max(12, window.innerWidth - rect.right),
        flipUp
      });
    };

    const openTagPop = (e, scriptId) => {
      e.stopPropagation();
      if (tagPopover && tagPopover.id === scriptId) { setTagPopover(null); return; }
      const rect = e.currentTarget.getBoundingClientRect();
      const flipUp = (rect.bottom + 120) > window.innerHeight;
      setOpenDropId(null);
      setAddMenuOpen(false);
      setRowMenu(null);
      setTagPopover({
        id: scriptId,
        top: rect.bottom + 5,
        bottom: window.innerHeight - rect.top + 5,
        left: Math.min(rect.left, window.innerWidth - 230),
        flipUp
      });
    };

    const thCell = (colKey, label) => h('th', {
      key: colKey, className: 'sortable', style: { width: colWidths[colKey] },
      onClick: () => toggleSort(colKey)
    }, [
      label + sortArrow(colKey),
      h('span', {
        key: 'rz', className: 'col-resizer', role: 'separator', tabIndex: 0, 'aria-label': 'Resize ' + label + ' column',
        onClick: (e) => e.stopPropagation(),
        onMouseDown: (e) => startColResize(e, colKey),
        onKeyDown: (e) => keyColResize(e, colKey)
      })
    ]);

    return h('div', { className: 'pg-wrap' }, [
      // Breadcrumbs
      h(K.Breadcrumbs.Root, { key: 'bc', ariaLabel: 'Breadcrumb' }, [
        h(K.Breadcrumbs.Item, { key: '1' }, 'Operations'),
        h(K.Breadcrumbs.Separator, { key: 's1' }),
        h(K.Breadcrumbs.Item, { key: '2', current: true }, 'Library')
      ]),

      // Page Header
      h('div', { key: 'hd', className: 'pg-head' }, [
        h('div', { key: 'l', className: 'pg-title-row' }, [
          h('h1', { key: 't', className: 'pg-title' }, 'Library')
        ]),
        libTab === 'Scripts' ? h('div', { key: 'r', className: 'pg-actions' }, [
          (perms.manage && activeLibrary.length > 0) ? h(K.PulseButton, { key: 'exp', leftIcon: I.Download, variant: 'standard-secondary', onClick: handleExportCsv }, 'Export') : null,
          perms.manage ? h('div', { key: 'addw', className: 'menu-wrap', onClick: (e) => e.stopPropagation() }, [
            h(K.PulseButton, {
              key: 'add', leftIcon: I.Plus, rightIcon: I.ChevronDown, variant: 'standard-primary',
              onClick: () => { const next = !addMenuOpen; closeAllPopovers(); setAddMenuOpen(next); }
            }, 'Add script'),
            addMenuOpen ? h('div', { key: 'pop', className: 'menu-pop', role: 'menu' }, [
              h('button', { key: 'new', type: 'button', className: 'menu-item', onClick: () => { closeAllPopovers(); onNewScript(); } }, [h(I.Plus, { key: 'i', width: 14, height: 14 }), 'Create new script']),
              h('button', { key: 'cu', type: 'button', className: 'menu-item', onClick: () => { closeAllPopovers(); onOpenCatalog(); } }, [h(I.Download, { key: 'i', width: 14, height: 14 }), 'Import from ControlUp library']),
              h('div', { key: 'sep', className: 'menu-sep' }),
              h('button', { key: 'edx', type: 'button', className: 'menu-item', onClick: () => { closeAllPopovers(); onOpenEdgeDx(); } }, [
                h(I.RefreshCw, { key: 'i', width: 14, height: 14 }),
                h('span', { key: 'tx', style: { flex: 1 } }, 'Import from Edge DX'),
                h('span', { key: 'bg', className: 'pill edx', style: { fontSize: 10, padding: '1px 6px' } }, 'Jan')
              ])
            ]) : null
          ]) : null
        ]) : null
      ]),

      // Library Tabs (JUP-727: no counts)
      h('div', { key: 'tabs', className: 'tabs-bar', role: 'tablist' },
        ['App Catalog', 'Scripts', 'Bundles (future)'].map((t) => h('button', {
          key: t, type: 'button', role: 'tab', 'aria-selected': libTab === t,
          className: 'tab-btn' + (libTab === t ? ' active' : ''),
          onClick: () => setLibTab(t)
        }, t))
      ),

      // Results service unavailable banner (JUP-727 / JUP-755)
      (libTab === 'Scripts' && resultsUnavailable) ? h(K.PulseAlert, { key: 'unav', variant: 'warning' }, [
        'Execution results are temporarily unavailable. Counts show No data instead of zero. ',
        h(K.TextButton, { key: 'rt', size: 'small', underline: false, variant: 'standard', onClick: onRetry }, 'Retry')
      ]) : null,

      // Non-Scripts tabs
      libTab !== 'Scripts' ? h('div', { key: 'other', className: 'card' },
        h('div', { className: 'empty-box' }, [
          h('h3', { key: 't', className: 'empty-title' }, libTab),
          h('span', { key: 'm' }, libTab === 'App Catalog' ? 'Software package catalog lives alongside Scripts in Operations → Library.' : 'Script + package bundles arrive post-MVP.'),
          h(K.PulseButton, { key: 'b', variant: 'standard-primary', onClick: () => setLibTab('Scripts') }, 'Go to Scripts')
        ])
      ) :

        // Empty Library State (JUP-750)
        (!isLoading && activeLibrary.length === 0) ? h('div', { key: 'empty', className: 'card' },
          h('div', { className: 'empty-box' }, [
            h('h3', { key: 't', className: 'empty-title' }, 'No scripts in your library yet'),
            h('span', { key: 'm' }, perms.manage
              ? 'Import vetted scripts from the ControlUp library, create a new script, or migrate from Edge DX.'
              : 'Ask an administrator with Manage scripts access to add scripts.'
            ),
            perms.manage ? h('div', { key: 'acts', style: { display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' } }, [
              h(K.PulseButton, { key: 'cu', variant: 'standard-primary', onClick: onOpenCatalog }, 'Import from ControlUp library'),
              h(K.PulseButton, { key: 'n', leftIcon: I.Plus, variant: 'standard-secondary', onClick: onNewScript }, 'Create new script'),
              h(K.PulseButton, { key: 'edx', variant: 'standard-secondary', onClick: onOpenEdgeDx }, 'Import from Edge DX')
            ]) : null,
            h(K.TextButton, { key: 'rst', size: 'small', underline: false, variant: 'neutral', onClick: onResetDemo }, 'Restore sample scripts')
          ])
        ) :

          // Main Scripts Card
          h('div', { key: 'card', className: 'card card-tight' }, [
            // JUP-727 Toolbar: Search + 4 clearable checkbox multi-select dropdowns (Type, Language, Tag, Status) + Period Picker right-aligned
            h('div', { key: 'tb', className: 'toolbar' }, [
              h('div', { key: 'sr', ref: searchRef, style: { flex: '0 1 240px', minWidth: 170 } },
                h(K.PulseInput, { 'aria-label': 'Search scripts', placeholder: 'Search scripts (/ to focus)…', prefixIcon: I.Search, size: 'small', value: query, onValueChange: (v) => { setQuery(v); setPage(1); } })
              ),
              h(MultiSelectFilter, {
                key: 'ty', id: 'type', label: 'Type', openId: openDropId, setOpenId: setOpenDropExclusive,
                options: [{ value: 'builtin', label: 'Built-in' }, { value: 'org', label: 'Organization' }],
                selected: types, onChange: (v) => { setTypes(v); setPage(1); }
              }),
              h(MultiSelectFilter, {
                key: 'lg', id: 'lang', label: 'Language', openId: openDropId, setOpenId: setOpenDropExclusive,
                options: [{ value: 'powershell', label: 'PowerShell' }, { value: 'cmd', label: 'cmd' }],
                selected: langs, onChange: (v) => { setLangs(v); setPage(1); }
              }),
              h(MultiSelectFilter, {
                key: 'tg', id: 'tag', label: 'Tag', searchable: true, openId: openDropId, setOpenId: setOpenDropExclusive,
                options: allTags.map((t) => ({ value: t, label: t })),
                selected: tags, onChange: (v) => { setTags(v); setPage(1); }
              }),
              h(MultiSelectFilter, {
                key: 'st', id: 'status', label: 'Status', openId: openDropId, setOpenId: setOpenDropExclusive,
                options: [{ value: 'succeeded', label: 'Succeeded' }, { value: 'failed', label: 'Failed' }],
                selected: statuses, onChange: (v) => { setStatuses(v); setPage(1); }
              }),
              hasFilters ? h(K.TextButton, { key: 'cl', size: 'small', underline: false, variant: 'standard', onClick: clearFilters }, 'Clear filters') : null,
              h('span', { key: 'sp', style: { flex: 1 } }),
              h(PeriodPicker, {
                key: 'pp', period, openId: openDropId, setOpenId: setOpenDropExclusive,
                onChange: (next) => { setPeriod(next); setPage(1); }
              })
            ]),

            // Loading Skeleton State (JUP-727)
            isLoading ? h('div', { key: 'sk', style: { padding: 16, display: 'flex', flexDirection: 'column', gap: 12 } },
              [1, 2, 3, 4, 5, 6].map((n) => h('div', { key: n, style: { display: 'grid', gridTemplateColumns: '2fr 1.2fr 1fr 1.4fr 1.1fr 1.2fr .8fr', gap: 14, alignItems: 'center' } }, [
                h('div', { key: 1, className: 'skel-line' }),
                h('div', { key: 2, className: 'skel-line', style: { width: '75%' } }),
                h('div', { key: 3, className: 'skel-line', style: { width: '65%' } }),
                h('div', { key: 4, className: 'skel-line', style: { width: '85%' } }),
                h('div', { key: 5, className: 'skel-line', style: { width: '70%' } }),
                h('div', { key: 6, className: 'skel-line', style: { width: '80%' } }),
                h('div', { key: 7, className: 'skel-line', style: { width: '60%' } })
              ]))
            ) :

              // Table
              h('div', { key: 'tblw', className: 'tbl-scroll' },
                paged.length ? h('table', { className: 'tbl' }, [
                  h('thead', { key: 'h' }, h('tr', null, [
                    thCell('name', 'Name'),
                    thCell('tags', 'Tags'),
                    thCell('type', 'Type'),
                    thCell('risk', 'Risk'),
                    thCell('results', 'Results'),
                    thCell('updated', 'Last updated'),
                    thCell('lastRun', 'Last run'),
                    h('th', { key: 'acts', style: { width: 112, textAlign: 'right' } }, '')
                  ])),
                  h('tbody', { key: 'b' }, paged.map((s, idx) => {
                    const rk = D.RISK_BY_LEVEL[s.risk] || D.RISK_BY_LEVEL[0];
                    const canRun = s.enabled && perms.runEnabled && perms.runCeiling != null && s.risk <= perms.runCeiling;
                    const ceilInfo = perms.runCeiling != null ? D.RISK_BY_LEVEL[perms.runCeiling] : null;
                    const runTitle = !s.enabled ? 'Script is disabled'
                      : (!perms.runEnabled ? 'No Run scripts permission'
                        : (s.risk > perms.runCeiling ? ('You can run up to ' + ceilInfo.code + ' — ' + ceilInfo.label) : 'Run script'));

                    return h('tr', {
                      key: s.id,
                      className: 'click-row' + (!s.enabled ? ' is-disabled' : '') + (kbIndex === idx ? ' kb-focus' : ''),
                      onClick: () => onOpenScript(s.id)
                    }, [
                      h('td', { key: 'name' },
                        h('div', { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } }, [
                          h('button', { key: 'l', type: 'button', className: 'link-btn', onClick: (e) => { e.stopPropagation(); onOpenScript(s.id); } }, s.name),
                          !s.enabled ? h('span', { key: 'd', className: 'pill dis' }, 'Disabled') : null,
                          s.externalOriginSource === 'edgedx' ? h('span', { key: 'edx', className: 'pill edx' }, 'Edge DX') : null
                        ])
                      ),
                      // Tags with viewport-fixed +N popover (zero clipping!)
                      h('td', { key: 'tags', onClick: (e) => e.stopPropagation() },
                        (s.tags && s.tags.length)
                          ? h('div', { style: { display: 'flex', gap: 4, flexWrap: 'wrap' } }, [
                            ...s.tags.slice(0, 2).map((t) => h('span', { key: t, className: 'tag-chip' }, t)),
                            s.tags.length > 2 ? h('button', {
                              key: 'm', type: 'button', className: 'tag-chip', style: { cursor: 'pointer' },
                              onClick: (e) => openTagPop(e, s.id)
                            }, '+' + (s.tags.length - 2) + ' ▾') : null
                          ])
                          : h('span', { className: 'zero-num' }, '—')
                      ),
                      h('td', { key: 'type' }, s.source === 'builtin' ? 'Built-in' : 'Organization'),
                      h('td', { key: 'risk' },
                        h('span', { className: 'rk-badge rk-' + s.risk, title: (s.risk + 1) + ' of 6 · ' + rk.desc }, [
                          h('span', { key: 'c', className: 'rk-code' }, rk.code),
                          h('span', { key: 'l' }, rk.label)
                        ])
                      ),
                      // Combined Results cell (tight comma without leading gap; closes popovers before navigating)
                      h('td', { key: 'results', onClick: (e) => e.stopPropagation() },
                        resultsUnavailable
                          ? h('span', { className: 'nodata-chip', title: 'Execution results service is temporarily unavailable' }, 'No data')
                          : (s.stats.ok === 0 && s.stats.fail === 0)
                            ? h('span', { className: 'zero-num' }, '—')
                            : h('span', { style: { display: 'inline-flex', alignItems: 'center', flexWrap: 'wrap' } }, [
                              s.stats.ok > 0 ? h('button', { key: 'ok', type: 'button', className: 'link-btn', style: { textDecoration: 'underline', fontWeight: 500 }, onClick: () => { closeAllPopovers(); onOpenScriptSucceeded(s.id, period); } }, s.stats.ok + ' succeeded') : null,
                              (s.stats.ok > 0 && s.stats.fail > 0) ? h('span', { key: 'cm', style: { color: 'var(--color-text-standard-tertiary)', marginRight: 5 } }, ',') : null,
                              s.stats.fail > 0 ? h('button', { key: 'fl', type: 'button', className: 'link-btn', style: { textDecoration: 'underline', fontWeight: 500 }, onClick: () => { closeAllPopovers(); onOpenFailedRuns(s.id, period); } }, s.stats.fail + ' failed') : null
                            ])
                      ),
                      h('td', { key: 'upd', style: { color: 'var(--color-text-standard-secondary)' } }, s.updatedBy + ' · ' + s.updatedAt),
                      h('td', { key: 'lr' }, resultsUnavailable ? h('span', { className: 'zero-num' }, 'No data') : ((s.stats && s.stats.lastRun) || h('span', { className: 'zero-num' }, '—'))),
                      h('td', { key: 'acts', style: { textAlign: 'right', whiteSpace: 'nowrap' }, onClick: (e) => e.stopPropagation() },
                        h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, [
                          h(K.PulseButton, {
                            key: 'run', size: 'small', leftIcon: I.PlayLucide, variant: 'standard-ghost',
                            disabled: !canRun, title: runTitle,
                            onClick: () => { closeAllPopovers(); onRunScript(s.id); }
                          }, 'Run'),
                          h(K.PulseIconButton, {
                            key: 'mb', 'aria-label': 'More actions for ' + s.name, icon: I.Ellipsis, size: 'small', variant: 'standard-ghost',
                            onClick: (e) => openRowMenu(e, s.id)
                          })
                        ])
                      )
                    ]);
                  }))
                ]) : h('div', { className: 'empty-box' }, [
                  h('strong', { key: 't' }, 'No matching scripts'),
                  h('span', { key: 'm' }, 'Try another search, or clear the filters.'),
                  h(K.PulseButton, { key: 'c', variant: 'standard-secondary', onClick: clearFilters }, 'Clear filters')
                ])
              ),

            // JUP-727 Pagination: <= 20 rows shows counting summary only; > 20 rows shows full 20/50/100 pagination!
            (!isLoading && sorted.length > 0) ? h('div', { key: 'pg', className: 'pg-bar' }, [
              h('span', { key: 'cnt' },
                sorted.length <= 20
                  ? ('Showing ' + sorted.length + ' of ' + activeLibrary.length + ' scripts')
                  : ('Showing ' + ((safePage - 1) * pageSize + 1) + '–' + Math.min(sorted.length, safePage * pageSize) + ' of ' + sorted.length + ' scripts')
              ),
              sorted.length > 20
                ? h('div', { key: 'ctl', style: { display: 'inline-flex', alignItems: 'center', gap: 10 } }, [
                  h('label', { key: 'ps', style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, [
                    'Rows:',
                    h('select', { className: 'f-sel', value: String(pageSize), onChange: (e) => { setPageSize(Number(e.target.value)); setPage(1); } }, [
                      h('option', { value: '20' }, '20'),
                      h('option', { value: '50' }, '50'),
                      h('option', { value: '100' }, '100')
                    ])
                  ]),
                  h('span', { key: 'pi' }, 'Page ' + safePage + ' of ' + totalPages),
                  h(K.PulseButton, { key: 'pr', size: 'small', variant: 'standard-secondary', disabled: safePage <= 1, onClick: () => setPage((p) => Math.max(1, p - 1)) }, 'Previous'),
                  h(K.PulseButton, { key: 'nx', size: 'small', variant: 'standard-secondary', disabled: safePage >= totalPages, onClick: () => setPage((p) => Math.min(totalPages, p + 1)) }, 'Next')
                ])
                : h('span', { key: 'kb', style: { fontSize: 11.5 } }, 'Keys: / search · j/k move · Enter open · r run · n new')
            ]) : null
          ]),

      // Viewport-fixed Row ··· Action Menu (flips upward automatically — zero table clipping!)
      rowMenu ? (() => {
        const s = activeLibrary.find((x) => x.id === rowMenu.id);
        if (!s) return null;
        return h('div', {
          key: 'fixed-rm', className: 'menu-pop', role: 'menu',
          style: Object.assign({ position: 'fixed', zIndex: 1050, right: rowMenu.right }, rowMenu.flipUp ? { bottom: rowMenu.bottom, top: 'auto' } : { top: rowMenu.top, bottom: 'auto' }),
          onClick: (e) => e.stopPropagation()
        }, [
          h('button', {
            key: 'cl', type: 'button',
            className: 'menu-item' + (copiedMenuKey === s.id + ':link' ? ' copied' : ''),
            onClick: (e) => copyMenuAction(e, s.id + ':link', window.location.href.split('#')[0] + '#/scripts/' + s.id)
          }, [h(copiedMenuKey === s.id + ':link' ? I.Check : I.Copy, { key: 'i', width: 14, height: 14 }), copiedMenuKey === s.id + ':link' ? 'Copied!' : 'Copy link']),
          h('button', {
            key: 'cid', type: 'button',
            className: 'menu-item' + (copiedMenuKey === s.id + ':id' ? ' copied' : ''),
            onClick: (e) => copyMenuAction(e, s.id + ':id', s.id)
          }, [h(copiedMenuKey === s.id + ':id' ? I.Check : I.Copy, { key: 'i', width: 14, height: 14 }), copiedMenuKey === s.id + ':id' ? 'Copied!' : 'Copy script ID']),
          h('button', {
            key: 'dl', type: 'button', className: 'menu-item',
            onClick: () => { setRowMenu(null); triggerScriptDownload(s); onToast('Downloaded ' + s.name); }
          }, [h(I.Download, { key: 'i', width: 14, height: 14 }), 'Download script']),
          perms.manage ? h('div', { key: 'sep', className: 'menu-sep' }) : null,
          perms.manage ? h('button', { key: 'del', type: 'button', className: 'menu-item danger', onClick: () => { setRowMenu(null); setDeleteTarget(s); } }, [h(I.Trash2, { key: 'i', width: 14, height: 14 }), s.source === 'builtin' ? 'Remove from library' : 'Delete script']) : null
        ]);
      })() : null,

      // Viewport-fixed Tag +N Overflow Popover (JUP-727)
      tagPopover ? (() => {
        const s = activeLibrary.find((x) => x.id === tagPopover.id);
        if (!s || !s.tags || s.tags.length <= 2) return null;
        return h('div', {
          key: 'fixed-tp', className: 'menu-pop',
          style: Object.assign({ position: 'fixed', zIndex: 1050, padding: 10, minWidth: 200, left: tagPopover.left, right: 'auto' }, tagPopover.flipUp ? { bottom: tagPopover.bottom, top: 'auto' } : { top: tagPopover.top, bottom: 'auto' }),
          onClick: (e) => e.stopPropagation()
        }, [
          h('div', { key: 'hd', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, fontSize: 11.5, fontWeight: 700 } }, [
            h('span', { key: 't' }, 'Additional values (' + (s.tags.length - 2) + ')'),
            h('button', { key: 'x', type: 'button', style: { border: 'none', background: 'none', cursor: 'pointer', display: 'inline-flex', padding: 2 }, onClick: () => setTagPopover(null) }, h(I.X, { width: 12, height: 12 }))
          ]),
          h('div', { key: 'b', style: { display: 'flex', gap: 5, flexWrap: 'wrap' } },
            s.tags.slice(2).map((t) => h('span', { key: t, className: 'tag-chip' }, t))
          )
        ]);
      })() : null,

      // Delete / Remove Confirmation Modal (exact JUP-731 copy)
      h(K.ConfirmationModal, {
        key: 'delmdl',
        isOpen: !!deleteTarget,
        title: deleteTarget ? (deleteTarget.source === 'builtin' ? 'Remove script from library?' : 'Delete script?') : '',
        description: deleteTarget
          ? (deleteTarget.source === 'builtin'
            ? ('“' + deleteTarget.name + '” will be removed from your organization’s library. You can import it again from the ControlUp library anytime. Past run history and audit logs are kept.')
            : ('“' + deleteTarget.name + '” will be deleted and can no longer be run. Past run history and audit logs are kept. This can’t be undone.'))
          : '',
        confirmText: deleteTarget && deleteTarget.source === 'builtin' ? 'Remove script' : 'Delete script',
        cancelText: 'Cancel',
        variant: 'destructive',
        onConfirm: () => { if (deleteTarget) onDeleteScript(deleteTarget.id); setDeleteTarget(null); },
        onCancel: () => setDeleteTarget(null),
        onClose: () => setDeleteTarget(null)
      })
    ]);
  }

  global.SLViewLibrary = Object.freeze({ ScriptLibraryView });
})(window);

// ===== view-detail.js =====
// Unified Script Library App — Single Script Detail View (XD-833 / JUP-779..783 / JUP-740 / JUP-808 / JUP-731)
(function (global) {
  'use strict';

  const h = (...args) => React.createElement(...args);
  const K = new Proxy({}, { get: (_, k) => global.CuUiKit[k] });
  const I = new Proxy({}, { get: (_, k) => global.CuUiKit.Icons[k] });
  const D = global.SLData;
  const M = global.SLModels;

  function copyStr(text, key, setCopiedKey, onToast, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    onToast && onToast(label || 'Copied');
    window.setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1800);
  }

  function renderCode(code, lang) {
    return (code || '').split('\n').map((ln, idx) => h('div', { key: idx, className: 'cln' }, [
      h('span', { key: 'n', className: 'lno' }, idx + 1),
      h('span', { key: 's', className: 'lsrc' }, ln.length ? M.highlightLine(ln, lang).map((tk, ti) => tk.cls ? h('span', { key: ti, className: tk.cls }, tk.text) : tk.text) : '\u00a0')
    ]));
  }

  function triggerScriptDownload(script) {
    const ext = script.language === 'cmd' ? '.cmd' : '.ps1';
    const safe = (script.name || script.id).replace(/[^a-z0-9._-]+/gi, '-').replace(/^-+|-+$/g, '') || script.id;
    try {
      const blob = new Blob([script.code || ''], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = safe + ext;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {}
  }

  function ScriptDetailView({
    script, executions, perms, simState, onRetry, initialTab, initialStatus, initialFrom, initialTo,
    onBack, onEdit, onRun, onOpenFailedRuns, onToggleEnabled, onDeleteScript, onRestoreVersion,
    onOpenAudit, onOpenDevice, onInspectExecution, onToast
  }) {
    const [tab, setTab] = React.useState(initialTab || 'overview');
    const [menuOpen, setMenuOpen] = React.useState(false);
    const [deleteOpen, setDeleteOpen] = React.useState(false);
    const [copiedKey, setCopiedKey] = React.useState(null);

    // Versions tab state
    const [selectedVerNum, setSelectedVerNum] = React.useState(null);
    const [verMode, setVerMode] = React.useState('diff');
    const [restoreTarget, setRestoreTarget] = React.useState(null);

    // Run history tab filters (JUP-783: all 7 December filters + inherited UTC interval + Clear filters)
    const [hDevice, setHDevice] = React.useState('');
    const [hStatus, setHStatus] = React.useState(initialStatus || 'all');
    const [hExitCode, setHExitCode] = React.useState('');
    const [hVer, setHVer] = React.useState('all');
    const [hActor, setHActor] = React.useState('all');
    const [hFrom, setHFrom] = React.useState(initialFrom ? initialFrom.slice(0, 10) : '');
    const [hTo, setHTo] = React.useState(initialTo ? initialTo.slice(0, 10) : '');
    const [inheritedRange, setInheritedRange] = React.useState(initialFrom && initialTo ? { from: initialFrom, to: initialTo } : null);
    const [hFailOnly, setHFailOnly] = React.useState(false);
    const [hGrouped, setHGrouped] = React.useState(true);
    const [hLimit, setHLimit] = React.useState(20);

    React.useEffect(() => {
      if (initialTab) setTab(initialTab);
      if (initialStatus) setHStatus(initialStatus);
      if (initialFrom && initialTo) {
        setInheritedRange({ from: initialFrom, to: initialTo });
        setHFrom(initialFrom.slice(0, 10));
        setHTo(initialTo.slice(0, 10));
      }
    }, [initialTab, initialStatus, initialFrom, initialTo, script && script.id]);

    React.useEffect(() => {
      if (script && script.versions && script.versions.length) {
        setSelectedVerNum(script.versions[0].num);
      } else {
        setSelectedVerNum(null);
      }
      setMenuOpen(false);
      setHLimit(20);
    }, [script && script.id]);

    React.useEffect(() => {
      const fn = () => setMenuOpen(false);
      document.addEventListener('click', fn);
      return () => document.removeEventListener('click', fn);
    }, []);

    if (!script) {
      return h('div', { className: 'pg-wrap' },
        h('div', { className: 'card' },
          h('div', { className: 'empty-box' }, [
            h('h2', { key: 't', className: 'empty-title' }, 'Script not found'),
            h(K.PulseButton, { key: 'b', variant: 'standard-primary', onClick: onBack }, 'Back to Script Library')
          ])
        )
      );
    }

    const scriptExecs = (executions || []).filter((e) => e.scriptId === script.id);

    // Deleted script destination page (JUP-731 / JUP-761)
    if (script.deleted) {
      return h('div', { className: 'pg-wrap' }, [
        h(K.Breadcrumbs.Root, { key: 'bc', ariaLabel: 'Breadcrumb' }, [
          h(K.Breadcrumbs.Item, { key: '1', onClick: onBack }, 'Scripts'),
          h(K.Breadcrumbs.Separator, { key: 's1' }),
          h(K.Breadcrumbs.Item, { key: '2', current: true }, script.name)
        ]),
        h('div', { key: 'delcard', className: 'card' },
          h('div', { className: 'empty-box' }, [
            h('span', { key: 'p', className: 'pill err' }, 'Deleted'),
            h('h2', { key: 't', className: 'empty-title' }, 'This script was deleted'),
            h('span', { key: 'm' }, script.name + ' · Deleted by ' + (script.deletedBy || 'Admin') + ' · ' + (script.deletedAt || 'Recently')),
            h('span', { key: 'h', style: { fontSize: 12.5 } }, scriptExecs.length + ' historical device executions are retained for audit and device views.'),
            h('div', { key: 'acts', style: { display: 'flex', gap: 8, marginTop: 6 } }, [
              perms.viewAuditLog ? h(K.PulseButton, { key: 'au', variant: 'standard-secondary', onClick: () => onOpenAudit(script.id) }, 'View audit history') : null,
              h(K.PulseButton, { key: 'bk', variant: 'standard-primary', onClick: onBack }, 'Back to Script Library')
            ])
          ])
        ),
        scriptExecs.length > 0 ? h('div', { key: 'hist', className: 'card card-tight' }, [
          h('div', { key: 'hd', className: 'code-bar' }, h('strong', null, 'Retained execution history (' + scriptExecs.length + ')')),
          h('table', { key: 't', className: 'tbl' }, [
            h('thead', { key: 'h' }, h('tr', null, ['Device', 'Status', 'Version', 'Run by', 'Requested'].map((c) => h('th', { key: c }, c)))),
            h('tbody', { key: 'b' }, scriptExecs.map((ex) => h('tr', { key: ex.id, className: 'click-row', onClick: () => onInspectExecution(ex.id) }, [
              h('td', { key: 'd' }, h('button', { type: 'button', className: 'link-btn', onClick: (e) => { e.stopPropagation(); onOpenDevice(ex.device); } }, ex.device)),
              h('td', { key: 's' }, h('span', { className: 'st-badge st-' + ex.state }, D.EXECUTION_STATE_BY_KEY[ex.state].label)),
              h('td', { key: 'v', className: 'mono' }, ex.version),
              h('td', { key: 'u' }, ex.runBy),
              h('td', { key: 'r' }, ex.requested)
            ])))
          ])
        ]) : null
      ]);
    }

    const rk = D.RISK_BY_LEVEL[script.risk] || D.RISK_BY_LEVEL[0];
    const verLabel = script.source === 'builtin' ? script.pinnedVersion : ('v' + script.currentVersion);
    const canRun = script.enabled && perms.runEnabled && perms.runCeiling != null && script.risk <= perms.runCeiling;
    const sum = M.RunPanelModel.summarizeRunResults(scriptExecs);

    // History filtering (JUP-783: all 7 December filters + Clear filters; tab count = total matching rows)
    const uniqueVers = Array.from(new Set(scriptExecs.map((e) => e.version)));
    const uniqueActors = Array.from(new Set(scriptExecs.map((e) => e.runBy)));
    const filteredHistory = scriptExecs.filter((e) => {
      if (hDevice.trim() && !e.device.toLowerCase().includes(hDevice.trim().toLowerCase())) return false;
      if (hStatus !== 'all' && e.state !== hStatus) return false;
      if (hExitCode.trim() && String(e.exitCode == null ? '' : e.exitCode) !== hExitCode.trim()) return false;
      if (hVer !== 'all' && e.version !== hVer) return false;
      if (hActor !== 'all' && e.runBy !== hActor) return false;
      if (inheritedRange) {
        if (!M.PeriodModel.isInInterval(e.acceptedAt || (e.requestedDate + 'T12:00:00Z'), inheritedRange.from, inheritedRange.to)) return false;
      } else {
        if (hFrom && (e.requestedDate || '') < hFrom) return false;
        if (hTo && (e.requestedDate || '') > hTo) return false;
      }
      if (hFailOnly && !(e.state === 'failed' || e.state === 'timed_out')) return false;
      return true;
    });
    const hasHistFilters = !!(hDevice.trim() || hStatus !== 'all' || hExitCode.trim() || hVer !== 'all' || hActor !== 'all' || hFrom || hTo || inheritedRange || hFailOnly);
    const clearHistFilters = () => { setHDevice(''); setHStatus('all'); setHExitCode(''); setHVer('all'); setHActor('all'); setHFrom(''); setHTo(''); setInheritedRange(null); setHFailOnly(false); };
    const visibleHistory = filteredHistory.slice(0, hLimit);

    // Tabs list (org has Versions; built-in hides Versions; Run history count = total matching rows per JUP-783)
    const tabs = [
      { id: 'overview', label: 'Overview' },
      { id: 'code', label: 'Code' },
      { id: 'parameters', label: 'Parameters', count: (script.params || []).length },
      ...(script.source === 'org' ? [{ id: 'versions', label: 'Versions', count: (script.versions || []).length }] : []),
      { id: 'history', label: 'Run history', count: filteredHistory.length }
    ];
    const groupedHistory = React.useMemo(() => {
      const m = new Map();
      visibleHistory.forEach((e) => {
        if (!m.has(e.device)) m.set(e.device, []);
        m.get(e.device).push(e);
      });
      return Array.from(m.entries());
    }, [visibleHistory]);

    // Selected version for Versions tab
    const versions = script.versions || [];
    const selVerIdx = Math.max(0, versions.findIndex((v) => v.num === selectedVerNum));
    const selVer = versions[selVerIdx] || null;
    const prevVer = versions[selVerIdx + 1] || null;
    const verDelta = (selVer && prevVer) ? M.computeVersionDelta(prevVer, selVer) : null;

    return h('div', { className: 'pg-wrap' }, [
      // Breadcrumbs
      h(K.Breadcrumbs.Root, { key: 'bc', ariaLabel: 'Breadcrumb' }, [
        h(K.Breadcrumbs.Item, { key: '1', onClick: onBack }, 'Operations'),
        h(K.Breadcrumbs.Separator, { key: 's1' }),
        h(K.Breadcrumbs.Item, { key: '2', onClick: onBack }, 'Scripts'),
        h(K.Breadcrumbs.Separator, { key: 's2' }),
        h(K.Breadcrumbs.Item, { key: '3', current: true }, script.name)
      ]),

      // Header
      h('div', { key: 'hd', className: 'pg-head' }, [
        h('div', { key: 'l', className: 'pg-title-row' }, [
          h('h1', { key: 't', className: 'pg-title' }, script.name),
          h('span', { key: 'src', className: 'pill ' + (script.source === 'builtin' ? 'cu' : 'org') }, script.source === 'builtin' ? 'ControlUp' : 'Organization'),
          h('span', { key: 'v', className: 'pill mono' }, verLabel),
          !script.enabled ? h('span', { key: 'dis', className: 'pill dis' }, 'Disabled') : null,
          script.externalOriginSource === 'edgedx' ? h('span', { key: 'edx', className: 'pill edx' }, 'Migrated from Edge DX') : null
        ]),
        h('div', { key: 'r', className: 'pg-actions' }, [
          h(K.PulseButton, {
            key: 'run', leftIcon: I.PlayLucide, variant: 'standard-primary',
            disabled: !canRun,
            onClick: () => onRun(script.id)
          }, 'Run'),
          (script.source === 'org' && perms.manage) ? h(K.PulseButton, { key: 'ed', variant: 'standard-secondary', onClick: () => onEdit(script.id) }, 'Edit') : null,
          h('div', { key: 'mw', className: 'menu-wrap', onClick: (e) => e.stopPropagation() }, [
            h(K.PulseIconButton, { key: 'mb', 'aria-label': 'More actions', icon: I.Ellipsis, variant: 'standard-secondary', onClick: () => setMenuOpen((v) => !v) }),
            menuOpen ? h('div', { key: 'mp', className: 'menu-pop', role: 'menu' }, [
              h('button', { key: 'cl', type: 'button', className: 'menu-item' + (copiedKey === 'm-link' ? ' copied' : ''), onClick: (e) => { e.stopPropagation(); copyStr(window.location.href.split('#')[0] + '#/scripts/' + script.id, 'm-link', setCopiedKey, onToast, 'Copied script link'); } }, [h(copiedKey === 'm-link' ? I.Check : I.Copy, { key: 'i', width: 14, height: 14 }), copiedKey === 'm-link' ? 'Copied!' : 'Copy link']),
              h('button', { key: 'id', type: 'button', className: 'menu-item' + (copiedKey === 'm-id' ? ' copied' : ''), onClick: (e) => { e.stopPropagation(); copyStr(script.id, 'm-id', setCopiedKey, onToast, 'Copied script ID'); } }, [h(copiedKey === 'm-id' ? I.Check : I.Copy, { key: 'i', width: 14, height: 14 }), copiedKey === 'm-id' ? 'Copied!' : 'Copy script ID']),
              h('button', { key: 'dl', type: 'button', className: 'menu-item', onClick: () => { setMenuOpen(false); triggerScriptDownload(script); onToast('Downloaded ' + script.name); } }, [h(I.Download, { key: 'i', width: 14, height: 14 }), 'Download script']),
              perms.viewAuditLog ? h('button', { key: 'au', type: 'button', className: 'menu-item', onClick: () => { setMenuOpen(false); onOpenAudit(script.id); } }, 'View audit history') : null,
              perms.manage ? h('button', { key: 'en', type: 'button', className: 'menu-item', onClick: () => { setMenuOpen(false); onToggleEnabled(script.id); } }, script.enabled ? 'Disable script' : 'Enable script') : null,
              perms.manage ? h('div', { key: 'sep', className: 'menu-sep' }) : null,
              perms.manage ? h('button', { key: 'del', type: 'button', className: 'menu-item danger', onClick: () => { setMenuOpen(false); setDeleteOpen(true); } }, [h(I.Trash2, { key: 'i', width: 14, height: 14 }), script.source === 'builtin' ? 'Remove from library' : 'Delete script']) : null
            ]) : null
          ])
        ])
      ]),

      // Tabs bar
      h('div', { key: 'tabs', className: 'tabs-bar', role: 'tablist' },
        tabs.map((t) => h('button', {
          key: t.id, type: 'button', role: 'tab', 'aria-selected': tab === t.id,
          className: 'tab-btn' + (tab === t.id ? ' active' : ''),
          onClick: () => setTab(t.id)
        }, [t.label, t.count != null ? h('span', { key: 'c', className: 'tab-cnt' }, t.count) : null]))
      ),

      // TAB 1: OVERVIEW (JUP-780)
      tab === 'overview' ? h('div', { key: 'ov', className: 'ov-grid' }, [
        h('div', { key: 'left', style: { display: 'flex', flexDirection: 'column', gap: 16 } }, [
          h('div', { key: 'about', className: 'card' }, [
            h('h2', { key: 't', className: 'card-title' }, 'Details'),
            h('p', { key: 'p', style: { margin: 0, fontSize: 13.5, lineHeight: '20px' } }, script.purpose || 'No description provided.'),
            h('div', { key: 'toks', style: { display: 'flex', flexWrap: 'wrap', gap: 8 } }, [
              h('span', { key: 'rk', className: 'rk-badge rk-' + script.risk }, [h('span', { key: 'c', className: 'rk-code' }, rk.code), rk.label]),
              h('span', { key: 'ra', className: 'meta-tok' }, script.runAs === 'user' ? 'Logged-on user' : 'System'),
              h('span', { key: 'to', className: 'meta-tok' }, script.timeout + 's timeout'),
              h('span', { key: 'lg', className: 'meta-tok' }, script.language === 'cmd' ? 'cmd' : 'PowerShell'),
              h('button', {
                key: 'sha', type: 'button',
                className: 'hash-pill' + (copiedKey === 'ov-sha' ? ' copied' : ''),
                title: 'SHA-256: ' + script.sha256,
                onClick: () => copyStr(script.sha256, 'ov-sha', setCopiedKey, onToast, 'Copied SHA-256')
              }, [
                h(copiedKey === 'ov-sha' ? I.Check : I.Copy, { key: 'ic', width: 13, height: 13 }),
                copiedKey === 'ov-sha' ? 'SHA-256 copied' : ('SHA-256 ' + M.shortHash(script.sha256))
              ])
            ]),
            (script.tags && script.tags.length > 0) ? h('div', { key: 'tags', style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
              script.tags.map((tg) => h('span', { key: tg, className: 'tag-chip' }, tg))
            ) : null,
            h('div', { key: 'meta', style: { fontSize: 12, color: 'var(--color-text-standard-secondary)', display: 'flex', gap: 16, flexWrap: 'wrap' } }, [
              h('span', { key: 'id', className: 'mono' }, 'ID: ' + script.id),
              h('span', { key: 'up' }, 'Updated ' + script.updatedAt + ' by ' + script.updatedBy),
              script.externalOriginId ? h('span', { key: 'ex', className: 'mono' }, 'Origin: edgedx/' + script.externalOriginId) : null
            ])
          ])
        ]),

        // Runs Summary Card
        h('div', { key: 'runs', className: 'card' }, [
          h('div', { key: 'h', className: 'card-head' }, [
            h('h2', { key: 't', className: 'card-title' }, 'Runs'),
            h(K.TextButton, { key: 'all', size: 'small', underline: false, variant: 'standard', onClick: () => setTab('history') }, 'View history')
          ]),
          h('div', { key: 'kpi', className: 'kpi-row' }, [
            h('div', { key: 'ok', className: 'kpi-box' }, [h('span', { className: 'kpi-val', style: { color: '#016a3c' } }, sum.aggregateSucceeded), h('span', { className: 'kpi-lbl' }, 'Succeeded')]),
            h('div', { key: 'fl', className: 'kpi-box' }, [h('span', { className: 'kpi-val', style: { color: sum.aggregateFailed ? '#cc203c' : 'inherit' } }, sum.aggregateFailed), h('span', { className: 'kpi-lbl' }, 'Failed')]),
            h('div', { key: 'ot', className: 'kpi-box' }, [h('span', { className: 'kpi-val' }, Math.max(0, sum.total - sum.aggregateSucceeded - sum.aggregateFailed)), h('span', { className: 'kpi-lbl' }, 'Active / Other')])
          ]),
          sum.total > 0 ? h('div', { key: 'bar', className: 'run-bar' }, [
            sum.aggregateSucceeded ? h('div', { key: 'ok', style: { flex: sum.aggregateSucceeded, background: '#01824a' } }) : null,
            sum.aggregateFailed ? h('div', { key: 'fl', style: { flex: sum.aggregateFailed, background: '#cc203c' } }) : null,
            (sum.total - sum.aggregateSucceeded - sum.aggregateFailed) > 0 ? h('div', { key: 'ot', style: { flex: sum.total - sum.aggregateSucceeded - sum.aggregateFailed, background: '#8f9ead' } }) : null
          ]) : null,
          sum.aggregateFailed > 0 ? h(K.PulseButton, { key: 'vf', size: 'small', variant: 'destructive-secondary', onClick: () => onOpenFailedRuns(script.id) }, 'View ' + sum.aggregateFailed + (sum.aggregateFailed === 1 ? ' failure' : ' failures')) : null
        ])
      ]) : null,

      // TAB 2: CODE (JUP-781)
      tab === 'code' ? h('div', { key: 'cd', className: 'card card-tight' }, [
        h('div', { key: 'bar', className: 'code-bar' }, [
          h('div', { key: 'l', className: 'code-meta' }, [
            h('span', { key: 'lg' }, script.language === 'cmd' ? 'cmd' : 'PowerShell'),
            h('span', { key: 'ln' }, script.code.split('\n').length + ' lines'),
            h('span', { key: 'sz' }, M.utf8ByteLength(script.code) + ' B'),
            h('button', {
              key: 'sh', type: 'button', className: 'hash-pill' + (copiedKey === 'cd-sha' ? ' copied' : ''),
              title: 'SHA-256: ' + script.sha256,
              onClick: () => copyStr(script.sha256, 'cd-sha', setCopiedKey, onToast, 'Copied SHA-256')
            }, copiedKey === 'cd-sha' ? 'SHA-256 copied' : ('SHA-256 ' + M.shortHash(script.sha256)))
          ]),
          h(K.PulseButton, {
            key: 'cp', size: 'small', leftIcon: copiedKey === 'code' ? I.Check : I.Copy, variant: 'standard-secondary',
            onClick: () => copyStr(script.code, 'code', setCopiedKey, onToast, 'Code copied')
          }, copiedKey === 'code' ? 'Copied' : 'Copy code')
        ]),
        h('div', { key: 'v', className: 'code-view' }, renderCode(script.code, script.language))
      ]) : null,

      // TAB 3: PARAMETERS (JUP-782)
      tab === 'parameters' ? h('div', { key: 'pm', className: 'card card-tight' },
        (script.params && script.params.length > 0)
          ? h('table', { className: 'tbl' }, [
              h('thead', { key: 'h' }, h('tr', null,
                (script.language === 'cmd'
                  ? ['Argument', 'Label', 'Default', 'Required']
                  : ['Name', 'Type', 'Label', 'Default', 'Required']
                ).map((c) => h('th', { key: c }, c))
              )),
              h('tbody', { key: 'b' }, script.params.map((p) => h('tr', { key: p.name },
                script.language === 'cmd'
                  ? [
                      h('td', { key: 'a', className: 'mono' }, p.name),
                      h('td', { key: 'l' }, p.label || '—'),
                      h('td', { key: 'd', className: 'mono' }, p.defaultValue || '—'),
                      h('td', { key: 'r' }, p.required ? 'Yes' : 'No')
                    ]
                  : [
                      h('td', { key: 'n', className: 'mono' }, '$' + p.name),
                      h('td', { key: 't', className: 'mono' }, (p.displayType || p.kind) + (p.range ? (' · ' + p.range[0] + '–' + p.range[1]) : '') + (p.choices ? (' · ' + p.choices.join('|')) : '')),
                      h('td', { key: 'l' }, p.label || p.name),
                      h('td', { key: 'd', className: 'mono' }, p.defaultValue === true ? '$true' : (p.defaultValue === false ? '$false' : (p.defaultValue || '—'))),
                      h('td', { key: 'r' }, p.required ? 'Yes' : 'No')
                    ]
              )))
            ])
          : h('div', { className: 'empty-box' }, 'This script takes no parameters.')
      ) : null,

      // TAB 4: VERSIONS (JUP-740 / JUP-808, org only)
      tab === 'versions' && script.source === 'org' ? h('div', { key: 'vers', className: 'ver-grid' }, [
        h('div', { key: 'rail', className: 'card card-tight' },
          versions.map((v, idx) => {
            const pv = versions[idx + 1] || null;
            const dlt = pv ? M.computeVersionDelta(pv, v) : null;
            return h('button', {
              key: v.num, type: 'button',
              className: 'ver-item' + (selVer && selVer.num === v.num ? ' selected' : ''),
              onClick: () => setSelectedVerNum(v.num)
            }, [
              h('div', { key: 't', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 } }, [
                h('strong', { key: 'v', className: 'mono' }, v.label),
                idx === 0 ? h('span', { key: 'c', className: 'pill cu' }, 'Current') : null
              ]),
              h('div', { key: 'm', style: { fontSize: 12, color: 'var(--color-text-standard-secondary)' } }, v.author + ' · ' + v.at),
              h('div', { key: 'ch', style: { display: 'flex', gap: 4, flexWrap: 'wrap' } }, [
                dlt && dlt.added > 0 ? h('span', { key: 'a', className: 'dchip add' }, '+' + dlt.added) : null,
                dlt && dlt.removed > 0 ? h('span', { key: 'r', className: 'dchip del' }, '-' + dlt.removed) : null,
                dlt && dlt.settingDeltas.length > 0 ? h('span', { key: 's', className: 'dchip set' }, dlt.settingDeltas.length + (dlt.settingDeltas.length === 1 ? ' setting' : ' settings')) : null,
                v.restoredFrom ? h('span', { key: 'rs', className: 'dchip rst' }, 'Restored from ' + v.restoredFrom) : null
              ])
            ]);
          })
        ),
        selVer ? h('div', { key: 'pane', className: 'card card-tight' }, [
          h('div', { key: 'bar', className: 'code-bar' }, [
            h('div', { key: 'l', className: 'code-meta' }, [
              h('strong', { key: 'v' }, selVer.label),
              h('span', { key: 'rk', className: 'rk-pill rk-' + selVer.risk }, 'L' + selVer.risk),
              h('span', { key: 'ra' }, selVer.runAs === 'user' ? 'Logged-on user' : 'System'),
              h('span', { key: 'to' }, selVer.timeout + 's'),
              h('button', {
                key: 'sh', type: 'button', className: 'hash-pill' + (copiedKey === 'v-' + selVer.num ? ' copied' : ''),
                title: 'SHA-256: ' + selVer.sha256,
                onClick: () => copyStr(selVer.sha256, 'v-' + selVer.num, setCopiedKey, onToast, 'Copied SHA-256')
              }, copiedKey === 'v-' + selVer.num ? 'SHA-256 copied' : ('SHA-256 ' + M.shortHash(selVer.sha256)))
            ]),
            h('div', { key: 'r', style: { display: 'flex', alignItems: 'center', gap: 8 } }, [
              prevVer ? h('div', { key: 'tg', style: { display: 'inline-flex', gap: 4 } }, [
                h('button', { key: 'd', type: 'button', className: 'edx-tab' + (verMode === 'diff' ? ' active' : ''), onClick: () => setVerMode('diff') }, 'Diff vs ' + prevVer.label),
                h('button', { key: 'c', type: 'button', className: 'edx-tab' + (verMode === 'code' ? ' active' : ''), onClick: () => setVerMode('code') }, 'Full code')
              ]) : null,
              (selVerIdx > 0 && perms.manage) ? h(K.PulseButton, {
                key: 'rst', size: 'small', variant: 'standard-primary',
                onClick: () => setRestoreTarget(selVer)
              }, 'Restore as v' + (script.currentVersion + 1)) : null
            ])
          ]),
          verDelta && verDelta.settingDeltas.length > 0 ? h('div', { key: 'sd', className: 'delta-strip' }, [
            h('span', { key: 'l' }, 'Settings changed:'),
            ...verDelta.settingDeltas.map((sd, i) => h('span', { key: i, className: 'delta-pill' }, sd.text))
          ]) : null,
          h('div', { key: 'cv', className: 'code-view' },
            (verMode === 'diff' && verDelta)
              ? verDelta.diffLines.map((d, idx) => h('div', { key: idx, className: 'cln' + (d.type === 'add' ? ' diff-add' : d.type === 'del' ? ' diff-del' : '') }, [
                  h('span', { key: 'n', className: 'lno' }, d.lineNo),
                  h('span', { key: 's', className: 'lsrc' }, d.text || '\u00a0')
                ]))
              : renderCode(selVer.code, script.language)
          )
        ]) : null
      ]) : null,

      // TAB 5: RUN HISTORY (JUP-783)
      tab === 'history' ? h('div', { key: 'hist', className: 'card card-tight' }, [
        h('div', { key: 'tb', className: 'toolbar' }, [
          h('div', { key: 'd', style: { flex: '1 1 180px', minWidth: 140 } },
            h(K.PulseInput, { placeholder: 'Filter device…', prefixIcon: I.Search, size: 'small', value: hDevice, onValueChange: setHDevice })
          ),
          h('select', { key: 's', className: 'f-sel', value: hStatus, onChange: (e) => setHStatus(e.target.value) }, [
            h('option', { value: 'all' }, 'Status: All'),
            ...D.EXECUTION_STATES.map((s) => h('option', { key: s.state, value: s.state }, s.label))
          ]),
          h('input', { key: 'ec', type: 'text', className: 'f-sel', style: { width: 88 }, placeholder: 'Exit code', value: hExitCode, onChange: (e) => setHExitCode(e.target.value), 'aria-label': 'Filter exit code' }),
          h('select', { key: 'v', className: 'f-sel', value: hVer, onChange: (e) => setHVer(e.target.value) }, [
            h('option', { value: 'all' }, 'Version: All'),
            ...uniqueVers.map((v) => h('option', { key: v, value: v }, v))
          ]),
          h('select', { key: 'a', className: 'f-sel', value: hActor, onChange: (e) => setHActor(e.target.value) }, [
            h('option', { value: 'all' }, 'Run by: All'),
            ...uniqueActors.map((a) => h('option', { key: a, value: a }, a))
          ]),
          h('input', { key: 'fr', type: 'date', className: 'f-date', value: hFrom, onChange: (e) => { setInheritedRange(null); setHFrom(e.target.value); }, 'aria-label': 'From date' }),
          h('input', { key: 'to', type: 'date', className: 'f-date', value: hTo, onChange: (e) => { setInheritedRange(null); setHTo(e.target.value); }, 'aria-label': 'To date' }),
          h('button', { key: 'fl', type: 'button', className: 'edx-tab' + (hFailOnly ? ' active' : ''), onClick: () => setHFailOnly((v) => !v) }, 'Failures only'),
          h('button', { key: 'gp', type: 'button', className: 'edx-tab' + (hGrouped ? ' active' : ''), onClick: () => setHGrouped((v) => !v) }, 'Group by device'),
          hasHistFilters ? h(K.TextButton, { key: 'cl', size: 'small', underline: false, variant: 'standard', onClick: clearHistFilters }, 'Clear filters') : null
        ]),
        simState === 'loading' ? h('div', { key: 'sk', style: { padding: 16, display: 'flex', flexDirection: 'column', gap: 10 } },
          [1, 2, 3, 4].map((n) => h('div', { key: n, className: 'skel-line' }))
        ) :
        simState === 'unavailable' ? h('div', { key: 'unav', className: 'empty-box' }, [
          h('strong', { key: 't' }, 'History unavailable'),
          h('span', { key: 'm' }, 'Execution history service is temporarily unreachable. This is distinct from zero matches.'),
          h(K.PulseButton, { key: 'rt', size: 'small', variant: 'standard-primary', onClick: onRetry }, 'Retry')
        ]) :
        h('div', { key: 'tw', className: 'tbl-scroll' },
          visibleHistory.length ? h('table', { className: 'tbl' }, [
            h('thead', { key: 'h' }, h('tr', null, ['Device', 'Status', 'Version', 'Run by', 'Source', 'Requested', 'Duration', 'Exit code'].map((c) => h('th', { key: c }, c)))),
            h('tbody', { key: 'b' },
              hGrouped
                ? groupedHistory.flatMap(([dev, rows]) => [
                    h('tr', { key: 'g-' + dev, className: 'grp-row' }, h('td', { colSpan: 8 }, [
                      h('button', { key: 'dl', type: 'button', className: 'link-btn', onClick: () => onOpenDevice(dev) }, dev),
                      h('span', { key: 'ct', style: { marginLeft: 8, fontWeight: 400, color: 'var(--color-text-standard-secondary)' } }, rows.length + (rows.length === 1 ? ' execution' : ' executions'))
                    ])),
                    ...rows.map((ex) => h('tr', { key: ex.id, className: 'click-row', onClick: () => onInspectExecution(ex.id) }, [
                      h('td', { key: 'd', className: 'mono', style: { paddingLeft: 24 } }, ex.id),
                      h('td', { key: 's' }, h('span', { className: 'st-badge st-' + ex.state }, D.EXECUTION_STATE_BY_KEY[ex.state].label)),
                      h('td', { key: 'v', className: 'mono' }, ex.version),
                      h('td', { key: 'u' }, ex.runBy),
                      h('td', { key: 'sr' }, ex.source),
                      h('td', { key: 'rq' }, ex.requested),
                      h('td', { key: 'du' }, ex.durationSec != null ? (ex.durationSec < 10 ? ex.durationSec.toFixed(1) + 's' : Math.round(ex.durationSec) + 's') : '—'),
                      h('td', { key: 'ec', className: 'mono' }, ex.exitCode != null ? String(ex.exitCode) : '—')
                    ]))
                  ])
                : visibleHistory.map((ex) => h('tr', { key: ex.id, className: 'click-row', onClick: () => onInspectExecution(ex.id) }, [
                    h('td', { key: 'd' }, h('button', { type: 'button', className: 'link-btn', onClick: (e) => { e.stopPropagation(); onOpenDevice(ex.device); } }, ex.device)),
                    h('td', { key: 's' }, h('span', { className: 'st-badge st-' + ex.state }, D.EXECUTION_STATE_BY_KEY[ex.state].label)),
                    h('td', { key: 'v', className: 'mono' }, ex.version),
                    h('td', { key: 'u' }, ex.runBy),
                    h('td', { key: 'sr' }, ex.source),
                    h('td', { key: 'rq' }, ex.requested),
                    h('td', { key: 'du' }, ex.durationSec != null ? (ex.durationSec < 10 ? ex.durationSec.toFixed(1) + 's' : Math.round(ex.durationSec) + 's') : '—'),
                    h('td', { key: 'ec', className: 'mono' }, ex.exitCode != null ? String(ex.exitCode) : '—')
                  ]))
            )
          ]) : h('div', { className: 'empty-box' }, 'No runs match these filters.')
        ),
        filteredHistory.length > hLimit ? h('div', { key: 'more', style: { padding: 12, textAlign: 'center', borderTop: '1px solid var(--color-border-neutral-subtle)' } },
          h(K.PulseButton, { size: 'small', variant: 'standard-secondary', onClick: () => setHLimit((n) => n + 20) }, 'Show 20 more (' + (filteredHistory.length - hLimit) + ' remaining)')
        ) : null
      ]) : null,

      // Delete confirmation (exact JUP-731 wording)
      h(K.ConfirmationModal, {
        key: 'del', isOpen: deleteOpen,
        title: script.source === 'builtin' ? 'Remove script from library?' : 'Delete script?',
        description: script.source === 'builtin'
          ? ('“' + script.name + '” will be removed from your organization’s library. You can import it again from the ControlUp library anytime. Past run history and audit logs are kept.')
          : ('“' + script.name + '” will be deleted and can no longer be run. Past run history and audit logs are kept. This can’t be undone.'),
        confirmText: script.source === 'builtin' ? 'Remove script' : 'Delete script',
        cancelText: 'Cancel', variant: 'destructive',
        onConfirm: () => { setDeleteOpen(false); onDeleteScript(script.id); },
        onCancel: () => setDeleteOpen(false), onClose: () => setDeleteOpen(false)
      }),

      // Restore version confirmation (JUP-740)
      h(K.ConfirmationModal, {
        key: 'rst', isOpen: !!restoreTarget,
        title: restoreTarget ? ('Restore ' + restoreTarget.label + ' as v' + (script.currentVersion + 1) + '?') : '',
        confirmText: 'Restore as v' + (script.currentVersion + 1),
        cancelText: 'Cancel', variant: 'standard',
        onConfirm: () => {
          if (restoreTarget) {
            onRestoreVersion(script.id, restoreTarget);
            setSelectedVerNum(script.currentVersion + 1);
          }
          setRestoreTarget(null);
        },
        onCancel: () => setRestoreTarget(null), onClose: () => setRestoreTarget(null)
      })
    ]);
  }

  global.SLViewDetail = Object.freeze({ ScriptDetailView });
})(window);

// ===== view-author.js =====
// Unified Script Library App — Add / Edit Script Authoring Workspace (XD-814 / JUP-785 / JUP-786 / JUP-830 / JUP-828)
(function (global) {
  'use strict';

  const h = (...args) => React.createElement(...args);
  const K = new Proxy({}, { get: (_, k) => global.CuUiKit[k] });
  const I = new Proxy({}, { get: (_, k) => global.CuUiKit.Icons[k] });
  const D = global.SLData;
  const M = global.SLModels;

  function UploadIcon(props) {
    return h('svg', { width: (props && props.size) || 14, height: (props && props.size) || 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' }, [
      h('path', { key: '1', d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }),
      h('polyline', { key: '2', points: '17 8 12 3 7 8' }),
      h('line', { key: '3', x1: '12', y1: '3', x2: '12', y2: '15' })
    ]);
  }

  function formatBytes(b) {
    return b < 1024 ? (b + ' B') : ((b / 1024).toFixed(1) + ' KB');
  }

  function buildInitialForm(mode, script) {
    if (mode === 'edit' && script) {
      const psLabels = {};
      const cmdArgs = [];
      if (script.language === 'powershell') {
        (script.params || []).forEach((p) => { psLabels[p.name] = p.label || p.name; });
      } else {
        (script.params || []).forEach((p, idx) => {
          cmdArgs.push({ id: p.id || ('arg-' + (idx + 1)), position: idx + 1, label: p.label || '', defaultValue: p.defaultValue || '', required: !!p.required });
        });
      }
      const parsed = script.language === 'powershell' ? M.parsePowerShellParams(script.code) : null;
      const snap = {
        name: script.name,
        description: script.purpose || '',
        tags: (script.tags || []).slice(),
        language: script.language,
        code: script.code,
        runAs: script.runAs,
        timeout: String(script.timeout),
        risk: script.risk,
        psLabels: Object.assign({}, psLabels),
        cmdArgs: cmdArgs.map((a) => Object.assign({}, a))
      };
      return Object.assign({}, snap, {
        mode: 'edit',
        editingId: script.id,
        version: script.currentVersion,
        initialRisk: script.risk,
        initialSnapshot: snap,
        psDefaultDrafts: {},
        lastValidPsParams: parsed ? parsed.params : [],
        needsRedetect: false,
        uploadError: '',
        dirty: false,
        langStash: {}
      });
    }
    return {
      mode: 'add',
      editingId: null,
      version: 1,
      initialRisk: null,
      initialSnapshot: null,
      name: '',
      description: '',
      tags: [],
      language: 'powershell',
      code: '',
      runAs: '',
      timeout: '300',
      risk: null,
      psLabels: {},
      psDefaultDrafts: {},
      cmdArgs: [],
      lastValidPsParams: [],
      needsRedetect: false,
      uploadError: '',
      dirty: false,
      langStash: {}
    };
  }

  function ScriptAuthorView({ mode, script, allScripts, perms, simState, onClearConflict, onCancel, onSave, onOpenScript, onToast }) {
    const [form, setForm] = React.useState(() => buildInitialForm(mode, script));
    const [touched, setTouched] = React.useState({});
    const [tagInput, setTagInput] = React.useState('');
    const [tagMenuOpen, setTagMenuOpen] = React.useState(false);
    const [confirmDiscard, setConfirmDiscard] = React.useState(false);
    const [pendingUpload, setPendingUpload] = React.useState(null);
    const [conflictError, setConflictError] = React.useState('');
    const fileInputRef = React.useRef(null);

    React.useEffect(() => {
      setForm(buildInitialForm(mode, script));
      setTouched({});
      setTagInput('');
      setConfirmDiscard(false);
      setPendingUpload(null);
      setConflictError('');
    }, [mode, script && script.id]);

    // Guard editing a built-in or deleted script
    if (mode === 'edit' && (!script || script.source === 'builtin' || script.deleted)) {
      return h('div', { className: 'pg-wrap' },
        h('div', { className: 'card' },
          h('div', { className: 'empty-box' }, [
            h('h2', { key: 't', className: 'empty-title' }, !script ? 'Script not found' : (script.deleted ? 'This script was deleted' : 'ControlUp built-in scripts are read-only')),
            h(K.PulseButton, { key: 'b', variant: 'standard-primary', onClick: () => script ? onOpenScript(script.id) : onCancel() }, 'Back')
          ])
        )
      );
    }

    const isReadOnly = !perms.manage;
    const activeOrgScripts = (allScripts || []).filter((s) => !s.deleted && s.source === 'org');
    // Manage-without-Run users (JUP-786): runCeiling is null -> can set L0-L5 freely!
    const effectiveCeiling = (perms.manage && perms.runEnabled && perms.runCeiling != null) ? perms.runCeiling : null;

    const validation = M.validateScriptForm(form, {
      activeOrgScripts,
      runCeiling: effectiveCeiling
    });

    const updateForm = (patchOrFn) => {
      setForm((prev) => {
        const patch = typeof patchOrFn === 'function' ? patchOrFn(prev) : patchOrFn;
        const next = Object.assign({}, prev, patch, { dirty: true });
        if (next.language === 'powershell') {
          const parsed = M.parsePowerShellParams(next.code);
          if (!parsed.incomplete) next.lastValidPsParams = parsed.params;
        }
        return next;
      });
    };

    const handleLanguageSwitch = (nextLang) => {
      if (isReadOnly || nextLang === form.language) return;
      setForm((prev) => {
        const stash = Object.assign({}, prev.langStash, {
          [prev.language]: { code: prev.code, psLabels: prev.psLabels, cmdArgs: prev.cmdArgs }
        });
        const restored = stash[nextLang];
        return Object.assign({}, prev, {
          language: nextLang,
          code: restored ? restored.code : prev.code,
          psLabels: restored && restored.psLabels ? restored.psLabels : prev.psLabels,
          cmdArgs: restored && restored.cmdArgs ? restored.cmdArgs : prev.cmdArgs,
          psDefaultDrafts: {},
          needsRedetect: nextLang === 'powershell' && !!(restored ? restored.code : prev.code).trim(),
          langStash: stash,
          dirty: true
        });
      });
    };

    const handleDetectParams = () => {
      const parsed = M.parsePowerShellParams(form.code);
      setForm((prev) => {
        const nextLabels = Object.assign({}, prev.psLabels);
        parsed.params.forEach((p) => { if (nextLabels[p.name] == null) nextLabels[p.name] = p.name; });
        return Object.assign({}, prev, {
          psLabels: nextLabels,
          psDefaultDrafts: {},
          lastValidPsParams: parsed.incomplete ? prev.lastValidPsParams : parsed.params,
          needsRedetect: false
        });
      });
      onToast && onToast('Detected ' + parsed.params.length + (parsed.params.length === 1 ? ' parameter' : ' parameters'));
    };

    const handlePsDefaultChange = (param, nextVal, isExpression) => {
      const nextCode = M.rewriteParamDefault(form.code, param, nextVal, isExpression);
      updateForm((prev) => ({
        code: nextCode,
        psDefaultDrafts: Object.assign({}, prev.psDefaultDrafts, { [param.name]: { value: nextVal, isExpression } })
      }));
    };

    const applyUpload = (up) => {
      setPendingUpload(null);
      const nextLang = up.ext === '.ps1' ? 'powershell' : 'cmd';
      const parsed = nextLang === 'powershell' ? M.parsePowerShellParams(up.text) : null;
      updateForm((prev) => ({
        language: nextLang,
        code: up.text,
        name: prev.name.trim() ? prev.name : up.baseName,
        psDefaultDrafts: {},
        lastValidPsParams: parsed && !parsed.incomplete ? parsed.params : [],
        needsRedetect: false,
        uploadError: ''
      }));
      onToast && onToast('Loaded ' + up.fileName);
    };

    const handleFileChosen = (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      const m = file.name.match(/(\.[^.]+)$/);
      const ext = m ? m[1].toLowerCase() : '';
      if (ext !== '.ps1' && ext !== '.cmd' && ext !== '.bat') {
        updateForm({ uploadError: 'Unsupported file type. Upload a .ps1, .cmd, or .bat file.' });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const bytes = new Uint8Array(reader.result);
        const decoded = M.decodeUploadedBytes(bytes);
        if (!decoded.ok) { updateForm({ uploadError: decoded.error }); return; }
        const up = { fileName: file.name, baseName: file.name.replace(/\.[^.]+$/, ''), ext, text: decoded.text };
        if (form.code.trim()) setPendingUpload(up);
        else applyUpload(up);
      };
      reader.readAsArrayBuffer(file);
    };

    const addTag = (raw) => {
      const clean = String(raw || '').trim().replace(/,/g, '');
      if (!clean) return;
      if (!form.tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
        updateForm({ tags: form.tags.concat(clean) });
      }
      setTagInput('');
      setTagMenuOpen(false);
    };
    const removeTag = (tg) => updateForm({ tags: form.tags.filter((t) => t !== tg) });

    const addCmdArg = () => {
      updateForm((prev) => ({
        cmdArgs: prev.cmdArgs.concat({ id: 'arg-' + Date.now() + '-' + prev.cmdArgs.length, position: prev.cmdArgs.length + 1, label: '', defaultValue: '', required: false })
      }));
    };
    const updateCmdArg = (id, patch) => {
      updateForm((prev) => ({ cmdArgs: prev.cmdArgs.map((a) => a.id === id ? Object.assign({}, a, patch) : a) }));
    };
    const removeCmdArg = (id) => {
      updateForm((prev) => ({ cmdArgs: prev.cmdArgs.filter((a) => a.id !== id).map((a, i) => Object.assign({}, a, { position: i + 1 })) }));
    };

    const handleLeave = () => {
      if (!isReadOnly && validation.isDirty) setConfirmDiscard(true);
      else onCancel();
    };

    const handleSubmit = () => {
      setTouched({ name: true, code: true, runAs: true, timeout: true, risk: true });
      if (!validation.isValid || isReadOnly) return;

      // Simulated 409 version_conflict (JUP-829 / JUP-830)
      if (form.mode === 'edit' && simState === 'conflict') {
        setConflictError('Someone saved a newer version (v' + (form.version + 1) + ') while you were editing. Reload latest to continue.');
        return;
      }

      // Strip Authenticode signature block on save (JUP-785)
      let finalCode = form.code;
      let sigStripped = false;
      if (form.language === 'powershell') {
        const st = M.stripSignatureBlock(finalCode);
        finalCode = st.code;
        sigStripped = st.stripped;
      }

      const finalParams = form.language === 'powershell'
        ? M.parsePowerShellParams(finalCode).params.map((p) => ({
          name: p.name,
          label: (form.psLabels[p.name] != null ? form.psLabels[p.name] : p.name).trim(),
          kind: p.kind,
          displayType: p.displayType,
          range: p.range,
          choices: p.choices,
          defaultValue: p.defaultValue,
          isExpression: p.isExpression,
          required: p.required
        }))
        : form.cmdArgs.map((a, idx) => ({
          id: a.id, position: idx + 1, name: '%' + (idx + 1),
          label: a.label.trim(), kind: 'text', defaultValue: a.defaultValue || '', required: !!a.required
        }));

      onSave({
        mode: form.mode,
        editingId: form.editingId,
        name: form.name.trim(),
        purpose: form.description.trim(),
        tags: form.tags.slice(),
        language: form.language,
        code: finalCode,
        runAs: form.runAs,
        timeout: Number(form.timeout),
        risk: form.risk,
        params: finalParams,
        willBumpVersion: validation.willBumpVersion,
        sigStripped
      });
    };

    const codeLines = (form.code || '').split('\n');
    const activePsParams = form.language === 'powershell'
      ? (validation.parsedPs && !validation.parsedPs.incomplete ? validation.parsedPs.params : form.lastValidPsParams)
      : [];

    const astFloor = validation.safety.astRiskFloor;
    const topFloorHit = astFloor != null ? validation.safety.hardFloorFindings.find((f) => f.level === astFloor) : null;
    const topSoftHit = validation.safety.riskWarnings.length ? validation.safety.riskWarnings[0] : null;

    const riskOptions = D.RISK_LEVELS.map((r) => {
      const belowFloor = astFloor != null && r.level < astFloor;
      const aboveCeil = effectiveCeiling != null && r.level > effectiveCeiling && r.level !== form.initialRisk;
      return {
        value: String(r.level),
        level: r.level,
        code: r.code,
        label: r.label,
        disabled: belowFloor || aboveCeil,
        lockShort: belowFloor ? ('Min L' + astFloor) : (aboveCeil ? ('Max L' + effectiveCeiling) : '')
      };
    });
    const selectedRiskOpt = form.risk != null ? (riskOptions.find((o) => o.level === form.risk) || null) : null;

    const tagSuggestions = D.SUGGESTED_TAGS.filter((t) =>
      !form.tags.some((x) => x.toLowerCase() === t.toLowerCase()) &&
      (!tagInput.trim() || t.toLowerCase().includes(tagInput.trim().toLowerCase()))
    );
    const exactTagExists = !tagInput.trim() || form.tags.some((x) => x.toLowerCase() === tagInput.trim().toLowerCase()) || D.SUGGESTED_TAGS.some((x) => x.toLowerCase() === tagInput.trim().toLowerCase());

    const canSubmit = !isReadOnly && validation.isValid && (form.mode === 'add' || validation.isDirty);

    return h('div', { style: { display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 } }, [
      h('div', { key: 'sc', className: 'ae-scroll' },
        h('div', { style: { maxWidth: 1400, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 } }, [
          // Breadcrumbs
          h(K.Breadcrumbs.Root, { key: 'bc', ariaLabel: 'Breadcrumb' }, [
            h(K.Breadcrumbs.Item, { key: '1', onClick: handleLeave }, 'Operations'),
            h(K.Breadcrumbs.Separator, { key: 's1' }),
            h(K.Breadcrumbs.Item, { key: '2', onClick: handleLeave }, 'Scripts'),
            h(K.Breadcrumbs.Separator, { key: 's2' }),
            h(K.Breadcrumbs.Item, { key: '3', current: true }, form.mode === 'edit' ? ('Edit · ' + script.name) : 'Add script')
          ]),

          h('div', { key: 'hd', className: 'pg-head' }, [
            h('div', { key: 'l', className: 'pg-title-row' }, [
              h('h1', { key: 't', className: 'pg-title' }, form.mode === 'edit' ? ('Edit ' + script.name) : 'Add script'),
              form.mode === 'edit' ? h('span', { key: 'v', className: 'pill mono' }, 'v' + form.version) : null
            ])
          ]),

          // View-only permission gate (JUP-786)
          isReadOnly ? h(K.PulseAlert, { key: 'vg', variant: 'warning' },
            form.mode === 'edit'
              ? 'You have View scripts access. Ask an admin for Manage scripts to edit scripts.'
              : 'You have View scripts access. Ask an admin for Manage scripts to save new scripts.'
          ) : null,

          // 409 version_conflict banner with Reload latest (JUP-829 / JUP-830)
          conflictError ? h(K.PulseAlert, { key: 'cf', variant: 'danger' }, [
            conflictError + ' ',
            h(K.TextButton, {
              key: 'rl', size: 'small', underline: false, variant: 'standard',
              onClick: () => {
                setConflictError('');
                setForm(buildInitialForm('edit', script));
                onClearConflict && onClearConflict();
                onToast && onToast('Reloaded latest version');
              }
            }, 'Reload latest')
          ]) : null,

          // 2-Column Workspace
          h('div', { key: 'grid', className: 'ae-grid' }, [
            // LEFT: Code Editor + Parameters
            h('div', { key: 'left', style: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 } }, [
              form.language === 'powershell' && validation.parsedPs && validation.parsedPs.hasSignatureBlock
                ? h(K.PulseAlert, { key: 'sig', variant: 'info' }, 'Signature block will be removed on save')
                : null,

              validation.safety.secretWarnings.length > 0
                ? h(K.PulseAlert, { key: 'sec', variant: 'warning' },
                  'Possible hardcoded secret detected: ' + validation.safety.secretWarnings.map((w) => 'line ' + w.line + ' (' + w.rule + ')').join(' · ')
                )
                : null,

              // Code Editor Card
              h('div', { key: 'ed', className: 'card card-tight' }, [
                h('div', { key: 'bar', className: 'code-bar' }, [
                  h(K.SegmentedControl.Root, {
                    key: 'lg', 'aria-label': 'Script language', layout: 'hug', size: 'small',
                    value: form.language, disabled: isReadOnly, onValueChange: handleLanguageSwitch
                  }, [
                    h(K.SegmentedControl.Item, { key: 'ps', value: 'powershell' }, 'PowerShell'),
                    h(K.SegmentedControl.Item, { key: 'cm', value: 'cmd' }, 'cmd')
                  ]),
                  h('div', { key: 'r', style: { display: 'flex', alignItems: 'center', gap: 12 } }, [
                    h('span', { key: 'sz', className: 'code-meta', style: validation.codeBytes > 128 * 1024 ? { color: 'var(--color-text-danger)' } : undefined },
                      formatBytes(validation.codeBytes) + ' · ' + codeLines.length + (codeLines.length === 1 ? ' line' : ' lines')
                    ),
                    !isReadOnly ? h(K.TextButton, {
                      key: 'up', leftIcon: UploadIcon, size: 'small', underline: false, variant: 'neutral', weight: 'bold',
                      onClick: () => fileInputRef.current && fileInputRef.current.click()
                    }, 'Upload script') : null,
                    h('input', { key: 'fi', ref: fileInputRef, type: 'file', accept: '.ps1,.cmd,.bat', style: { display: 'none' }, onChange: handleFileChosen })
                  ])
                ]),

                h('div', { key: 'wrap', className: 'ae-ed-wrap' }, [
                  h('div', { key: 'g', className: 'ae-ed-gutter', 'aria-hidden': 'true' }, codeLines.map((_, idx) => h('div', { key: idx }, idx + 1))),
                  h('div', { key: 'st', className: 'ae-ed-stage' }, [
                    !(form.code || '').length ? h('div', { key: 'ph', className: 'ae-ed-placeholder' },
                      form.language === 'powershell' ? 'Paste PowerShell code or upload a .ps1 file…' : 'Paste cmd batch code or upload a .cmd / .bat file…'
                    ) : null,
                    h('pre', { key: 'pre', className: 'ae-ed-pre', 'aria-hidden': 'true' },
                      codeLines.map((ln, idx) => h('div', { key: idx },
                        ln.length ? M.highlightLine(ln, form.language).map((tk, ti) => tk.cls ? h('span', { key: ti, className: tk.cls }, tk.text) : tk.text) : '\u00a0'
                      ))
                    ),
                    h('textarea', {
                      key: 'ta', className: 'ae-ed-ta', 'aria-label': 'Script code', spellCheck: false, readOnly: isReadOnly,
                      value: form.code,
                      onBlur: () => setTouched((t) => Object.assign({}, t, { code: true })),
                      onChange: (e) => updateForm({ code: e.target.value, uploadError: '' }),
                      onKeyDown: (e) => {
                        if (e.key === 'Tab' && !isReadOnly) {
                          e.preventDefault();
                          const el = e.target, s = el.selectionStart, end = el.selectionEnd;
                          updateForm({ code: form.code.slice(0, s) + '    ' + form.code.slice(end) });
                          window.setTimeout(() => { el.selectionStart = el.selectionEnd = s + 4; }, 0);
                        }
                      }
                    })
                  ])
                ]),
                (form.uploadError || (touched.code && validation.errors.code))
                  ? h('div', { key: 'err', style: { padding: '8px 14px', background: '#fdeef0', color: '#cc203c', fontSize: 12, fontWeight: 600 }, role: 'alert' }, form.uploadError || validation.errors.code)
                  : null
              ]),

              // Parameters (PS) or Arguments (cmd) Card
              form.language === 'powershell' ? h('div', { key: 'psp', className: 'card' }, [
                h('div', { key: 'h', className: 'card-head' }, [
                  h('h2', { key: 't', className: 'card-title' }, ['Parameters', h('span', { key: 'c', className: 'cnt-pill' }, activePsParams.length)]),
                  !isReadOnly ? h(K.TextButton, { key: 'd', leftIcon: I.RefreshCw, size: 'small', underline: false, variant: 'standard', weight: 'bold', onClick: handleDetectParams }, 'Detect parameters') : null
                ]),
                validation.errors.needsRedetect ? h(K.PulseAlert, { key: 'rd', variant: 'warning' }, [
                  'Language changed. Run Detect parameters before saving. ',
                  h(K.TextButton, { key: 'b', size: 'small', underline: false, variant: 'standard', onClick: handleDetectParams }, 'Detect now')
                ]) : null,
                validation.errors.paramBlock ? h('div', { key: 'pb', className: 'ae-err', role: 'alert' }, validation.errors.paramBlock) : null,
                activePsParams.length === 0
                  ? h('div', { key: 'em', style: { fontSize: 13, color: 'var(--color-text-standard-secondary)' } }, 'This script takes no parameters. It runs with the values written in the code.')
                  : h('div', { key: 'tb', className: 'ae-ptable ps' }, [
                    h('div', { key: 'hd', className: 'ae-phead' }, ['Name', 'Type', 'Label', 'Default', 'Required'].map((c) => h('span', { key: c }, c))),
                    ...activePsParams.map((p) => {
                      const lblVal = form.psLabels[p.name] != null ? form.psLabels[p.name] : p.name;
                      const lblErr = validation.errors.paramLabels[p.name];
                      const draft = form.psDefaultDrafts[p.name];
                      const curVal = draft ? draft.value : p.defaultValue;
                      const curExpr = draft ? draft.isExpression : p.isExpression;
                      const defErr = validation.errors.paramDefaults[p.name];
                      let defCtrl = null;
                      if (p.blockedError) defCtrl = h('div', { className: 'ae-cell-mid mono' }, p.rawDefault || '—');
                      else if (curExpr) defCtrl = h(K.PulseInput, { disabled: isReadOnly, value: String(curVal || ''), onValueChange: (v) => handlePsDefaultChange(p, v, true) });
                      else if (p.kind === 'bool') defCtrl = h('div', { className: 'ae-cell-mid' }, h(K.PulseSwitch, { checked: !!curVal, disabled: isReadOnly, onChange: (c) => handlePsDefaultChange(p, !!c, false) }));
                      else if (p.kind === 'enum' && p.choices) {
                        const opts = p.choices.map((c) => ({ value: c, label: c }));
                        defCtrl = h(K.PulseDefaultSelect, { disabled: isReadOnly, options: opts, selectedOption: opts.find((o) => o.value === String(curVal)) || null, setSelectedOption: (opt) => handlePsDefaultChange(p, opt ? opt.value : '', false) });
                      } else {
                        defCtrl = h(K.PulseInput, { type: (p.kind === 'int' || p.kind === 'num') ? 'number' : 'text', placeholder: 'No default', disabled: isReadOnly, value: String(curVal == null ? '' : curVal), onValueChange: (v) => handlePsDefaultChange(p, v, false) });
                      }
                      return h('div', { key: p.name, className: 'ae-prow' + (p.blockedError ? ' blocked' : '') }, [
                        h('div', { key: 'n', className: 'ae-cell-mid mono' }, '$' + p.name),
                        h('div', { key: 't', style: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, paddingTop: 5 } }, [
                          h('span', { key: 'tp', className: 'pill mono', style: { width: 'fit-content' } }, p.displayType + (p.range ? (' · ' + p.range[0] + '–' + p.range[1]) : '')),
                          p.blockedError ? h('span', { key: 'be', className: 'ae-err' }, p.blockedError) : null
                        ]),
                        h('div', { key: 'l', className: 'ae-field' }, [
                          h(K.PulseInput, { disabled: isReadOnly, value: lblVal, onValueChange: (v) => updateForm((prev) => ({ psLabels: Object.assign({}, prev.psLabels, { [p.name]: v }) })) }),
                          lblErr ? h('span', { key: 'e', className: 'ae-err' }, lblErr) : null
                        ]),
                        h('div', { key: 'd', className: 'ae-field' }, [
                          defCtrl,
                          (!p.blockedError && defErr) ? h('span', { key: 'e', className: 'ae-err' }, defErr) : null
                        ]),
                        h('div', { key: 'r', className: 'ae-cell-mid', style: { fontSize: 12.5, fontWeight: p.required ? 600 : 400 } }, p.required ? 'Yes' : 'No')
                      ]);
                    })
                  ])
              ]) : h('div', { key: 'cmdp', className: 'card' }, [
                h('div', { key: 'h', className: 'card-head' }, [
                  h('h2', { key: 't', className: 'card-title' }, ['Arguments', h('span', { key: 'c', className: 'cnt-pill' }, form.cmdArgs.length)]),
                  !isReadOnly ? h(K.TextButton, { key: 'a', leftIcon: I.Plus, size: 'small', underline: false, variant: 'standard', weight: 'bold', onClick: addCmdArg }, 'Add argument') : null
                ]),
                form.cmdArgs.length === 0
                  ? h('div', { key: 'em', style: { fontSize: 13, color: 'var(--color-text-standard-secondary)' } }, 'No positional arguments (%1, %2…) defined.')
                  : h('div', { key: 'tb', className: 'ae-ptable cmd' }, [
                    h('div', { key: 'hd', className: 'ae-phead' }, ['Arg', 'Label', 'Default', 'Req', ''].map((c, idx) => h('span', { key: idx }, c))),
                    ...form.cmdArgs.map((a) => h('div', { key: a.id, className: 'ae-prow' }, [
                      h('div', { key: 'p', className: 'ae-cell-mid mono' }, '%' + a.position),
                      h('div', { key: 'l', className: 'ae-field' }, [
                        h(K.PulseInput, { disabled: isReadOnly, placeholder: 'Argument label', value: a.label, onValueChange: (v) => updateCmdArg(a.id, { label: v }) }),
                        validation.errors.paramLabels[a.id] ? h('span', { key: 'e', className: 'ae-err' }, validation.errors.paramLabels[a.id]) : null
                      ]),
                      h(K.PulseInput, { key: 'd', disabled: isReadOnly, placeholder: 'Optional default', value: a.defaultValue, onValueChange: (v) => updateCmdArg(a.id, { defaultValue: v }) }),
                      h('div', { key: 'r', className: 'ae-cell-mid' }, h(K.PulseCheckbox, { value: !!a.required, disabled: isReadOnly, onChange: (c) => updateCmdArg(a.id, { required: c === true }) })),
                      !isReadOnly ? h('div', { key: 'x', className: 'ae-cell-mid' }, h(K.PulseIconButton, { 'aria-label': 'Remove argument', icon: I.Trash2, size: 'small', variant: 'standard-ghost', onClick: () => removeCmdArg(a.id) })) : h('span', { key: 'x' })
                    ]))
                  ])
              ])
            ]),

            // RIGHT: Details + Execution
            h('div', { key: 'right', style: { display: 'flex', flexDirection: 'column', gap: 16 } }, [
              h('div', { key: 'det', className: 'card' }, [
                h('h2', { key: 't', className: 'card-title' }, 'Details'),
                h('div', { key: 'nm', className: 'ae-field' }, [
                  h('label', { key: 'l', className: 'ae-label', htmlFor: 'ae-name' }, 'Name *'),
                  h(K.PulseInput, {
                    key: 'i', id: 'ae-name', placeholder: 'Script name', disabled: isReadOnly, value: form.name,
                    onBlur: () => setTouched((t) => Object.assign({}, t, { name: true })),
                    onValueChange: (v) => updateForm({ name: v })
                  }),
                  (touched.name || validation.errors.duplicateScript) && validation.errors.name ? h('div', { key: 'e', className: 'ae-err', role: 'alert' }, [
                    h('span', { key: 'm' }, validation.errors.name),
                    validation.errors.duplicateScript ? h('button', {
                      key: 'lk', type: 'button', className: 'link-btn',
                      onClick: () => onOpenScript(validation.errors.duplicateScript.id)
                    }, validation.errors.duplicateScript.name + ' ↗') : null
                  ]) : null
                ]),
                h('div', { key: 'ds', className: 'ae-field' }, [
                  h('label', { key: 'l', className: 'ae-label', htmlFor: 'ae-desc' }, 'Description'),
                  h(K.PulseTextarea, { key: 'i', id: 'ae-desc', minRows: 3, placeholder: 'What does this script do?', disabled: isReadOnly, value: form.description, onValueChange: (v) => updateForm({ description: v }) })
                ]),
                h('div', { key: 'tg', className: 'ae-field' }, [
                  h('label', { key: 'l', className: 'ae-label', htmlFor: 'ae-tags' }, 'Tags'),
                  h('div', {
                    key: 'bx', className: 'ae-tags-box',
                    onBlur: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setTagMenuOpen(false); }
                  }, [
                    ...form.tags.map((tg) => h('span', { key: tg, className: 'tag-chip' }, [
                      tg,
                      !isReadOnly ? h('button', { key: 'x', type: 'button', style: { border: 'none', background: 'none', cursor: 'pointer', padding: 0, display: 'inline-flex' }, onClick: () => removeTag(tg) }, h(I.X, { width: 11, height: 11 })) : null
                    ])),
                    !isReadOnly ? h('input', {
                      key: 'in', id: 'ae-tags', className: 'ae-tag-in', placeholder: form.tags.length ? '' : 'Add tag…',
                      value: tagInput, onFocus: () => setTagMenuOpen(true),
                      onChange: (e) => { setTagInput(e.target.value); setTagMenuOpen(true); },
                      onKeyDown: (e) => {
                        if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) { e.preventDefault(); addTag(tagInput); }
                        else if (e.key === 'Backspace' && !tagInput && form.tags.length) removeTag(form.tags[form.tags.length - 1]);
                      }
                    }) : null,
                    tagMenuOpen && !isReadOnly && (tagSuggestions.length > 0 || !exactTagExists) ? h('div', { key: 'pop', className: 'menu-pop', style: { left: 0, right: 0 } }, [
                      !exactTagExists ? h('button', { key: 'cr', type: 'button', className: 'menu-item', onMouseDown: (e) => { e.preventDefault(); addTag(tagInput); } }, 'Create "' + tagInput.trim() + '"') : null,
                      ...tagSuggestions.slice(0, 6).map((sg) => h('button', { key: sg, type: 'button', className: 'menu-item', onMouseDown: (e) => { e.preventDefault(); addTag(sg); } }, sg))
                    ]) : null
                  ])
                ])
              ]),

              h('div', { key: 'exec', className: 'card' }, [
                h('h2', { key: 't', className: 'card-title' }, 'Execution'),
                h('div', { key: 'ra', className: 'ae-field' }, [
                  h('span', { key: 'l', className: 'ae-label' }, 'Run as *'),
                  h('div', { key: 'g', className: 'ae-seg-group', role: 'radiogroup' }, [
                    ['system', 'System'], ['user', 'Logged-on user']
                  ].map(([v, lbl]) => h('button', {
                    key: v, type: 'button', role: 'radio', 'aria-checked': form.runAs === v, disabled: isReadOnly,
                    className: 'ae-seg-btn' + (form.runAs === v ? ' active' : ''),
                    onClick: () => { setTouched((t) => Object.assign({}, t, { runAs: true })); updateForm({ runAs: v }); }
                  }, lbl))),
                  touched.runAs && validation.errors.runAs ? h('span', { key: 'e', className: 'ae-err' }, validation.errors.runAs) : null
                ]),
                h('div', { key: 'to', className: 'ae-field' }, [
                  h('label', { key: 'l', className: 'ae-label', htmlFor: 'ae-timeout' }, 'Timeout (seconds) *'),
                  h(K.PulseInput, {
                    key: 'i', id: 'ae-timeout', type: 'number', disabled: isReadOnly, value: String(form.timeout),
                    onBlur: () => setTouched((t) => Object.assign({}, t, { timeout: true })),
                    onValueChange: (v) => updateForm({ timeout: v })
                  }),
                  touched.timeout && validation.errors.timeout ? h('span', { key: 'e', className: 'ae-err' }, validation.errors.timeout) : null
                ]),
                h('div', { key: 'rk', className: 'ae-field' }, [
                  h('span', { key: 'l', className: 'ae-label' }, 'Risk level *'),
                  h(K.PulseDefaultSelect, {
                    key: 's', placeholder: 'Select risk level', disabled: isReadOnly,
                    options: riskOptions, selectedOption: selectedRiskOpt,
                    setSelectedOption: (opt) => { setTouched((t) => Object.assign({}, t, { risk: true })); if (opt && !opt.disabled) updateForm({ risk: opt.level }); },
                    getId: (o) => o.value, getLabel: (o) => o.label, getOptionDisabled: (o) => !!o.disabled,
                    getPrefix: (o) => h('span', { className: 'rk-pill rk-' + o.level }, o.code),
                    getSuffix: (o) => o.disabled ? h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--color-text-standard-tertiary)' } }, [h(I.Lock, { key: 'lk', width: 12, height: 12 }), o.lockShort]) : null
                  }),
                  topFloorHit ? h('div', { key: 'fl', className: 'ae-floor-note' }, [
                    h(I.Lock, { key: 'i', width: 13, height: 13 }),
                    'Min L' + astFloor + ' required · line ' + topFloorHit.line + ' (' + topFloorHit.symbol + ')'
                  ]) : null,
                  (!topFloorHit && topSoftHit) ? h('div', { key: 'sf', className: 'ae-soft-note' }, [
                    h(I.TriangleAlert || I.CircleAlert, { key: 'i', width: 13, height: 13 }),
                    'Suggested L' + topSoftHit.suggestedLevel + ' · line ' + topSoftHit.line + ' (' + topSoftHit.symbol + ')'
                  ]) : null,
                  (touched.risk || astFloor != null) && validation.errors.risk ? h('span', { key: 'e', className: 'ae-err' }, validation.errors.risk) : null
                ])
              ])
            ])
          ])
        ])
      ),

      // Persistent Footer
      h('footer', { key: 'ft', className: 'ae-footer' },
        h('div', { className: 'ae-footer-inner' }, [
          form.mode === 'edit' && !isReadOnly && validation.isDirty
            ? h('span', { key: 'vh', style: { fontSize: 12.5, fontWeight: 600, color: 'var(--color-text-standard-secondary)' } },
              validation.willBumpVersion ? ('Saves as v' + (form.version + 1)) : ('Updates v' + form.version + ' metadata')
            )
            : h('span', { key: 'vh' }),
          h('div', { key: 'acts', style: { display: 'flex', gap: 8 } }, [
            h(K.PulseButton, { key: 'c', variant: 'standard-secondary', onClick: handleLeave }, isReadOnly ? 'Back to scripts' : 'Cancel'),
            !isReadOnly ? h(K.PulseButton, { key: 'ok', variant: 'standard-primary', disabled: !canSubmit, onClick: handleSubmit }, form.mode === 'edit' ? 'Save changes' : 'Add script') : null
          ])
        ])
      ),

      // Discard confirmation (JUP-786: zero secondary body text)
      h(K.ConfirmationModal, {
        key: 'disc', isOpen: confirmDiscard,
        title: form.mode === 'edit' ? 'Discard changes?' : 'Discard this script?',
        confirmText: 'Discard', cancelText: 'Keep editing', variant: 'destructive',
        onConfirm: () => { setConfirmDiscard(false); onCancel(); },
        onCancel: () => setConfirmDiscard(false), onClose: () => setConfirmDiscard(false)
      }),

      // Upload replace confirmation (JUP-785)
      h(K.ConfirmationModal, {
        key: 'rep', isOpen: !!pendingUpload,
        title: 'Replace the code in the editor?',
        confirmText: 'Replace code', cancelText: 'Keep current code', variant: 'standard',
        onConfirm: () => pendingUpload && applyUpload(pendingUpload),
        onCancel: () => setPendingUpload(null), onClose: () => setPendingUpload(null)
      })
    ]);
  }

  global.SLViewAuthor = Object.freeze({ ScriptAuthorView });
})(window);

// ===== view-devices.js =====
// Unified Script Library App — Devices Fleet List, Device View Scripts Tab & 3-Step Device Run Drawer (XD-834 / JUP-826 / AGE-222)
(function (global) {
  'use strict';

  const h = (...args) => React.createElement(...args);
  const K = new Proxy({}, { get: (_, k) => global.CuUiKit[k] });
  const I = new Proxy({}, { get: (_, k) => global.CuUiKit.Icons[k] });
  const D = global.SLData;
  const M = global.SLModels;

  // 3-Step Device Run Script Drawer (JUP-826 / XD-834: Pick script -> Configure with +Add devices up to 50 -> Live Result)
  function DeviceRunDrawer({ isOpen, device, scripts, executions, perms, onClose, onSubmitRun, onCancelExecution, onOpenScript, onToast }) {
    const [step, setStep] = React.useState(1);
    const [query, setQuery] = React.useState('');
    const [sourceTab, setSourceTab] = React.useState('all');
    const [pickedId, setPickedId] = React.useState(null);
    const [targetIds, setTargetIds] = React.useState([]);
    const [addPickerOpen, setAddPickerOpen] = React.useState(false);
    const [devQuery, setDevQuery] = React.useState('');
    const [paramValues, setParamValues] = React.useState({});
    const [confirmText, setConfirmText] = React.useState('');
    const [activeRunId, setActiveRunId] = React.useState(null);

    React.useEffect(() => {
      if (!isOpen || !device) return;
      setStep(1);
      setQuery('');
      setSourceTab('all');
      setPickedId(null);
      setTargetIds([device.id]);
      setAddPickerOpen(false);
      setDevQuery('');
      setParamValues({});
      setConfirmText('');
      setActiveRunId(null);
    }, [isOpen, device && device.id]);

    if (!isOpen || !device) return null;

    const activeScripts = (scripts || []).filter((s) => !s.deleted && s.enabled);
    const filtered = activeScripts.filter((s) => {
      if (sourceTab !== 'all' && s.source !== sourceTab) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return s.name.toLowerCase().includes(q) || (s.tags || []).join(' ').toLowerCase().includes(q);
    });
    const picked = activeScripts.find((s) => s.id === pickedId) || null;
    const isUserCtx = picked && picked.runAs === 'user';
    const parts = M.RunPanelModel.partitionTargets(targetIds, !!isUserCtx);

    const selectScript = (s) => {
      setPickedId(s.id);
      const vals = {};
      (s.params || []).forEach((p) => { vals[p.name] = p.defaultValue !== undefined ? p.defaultValue : (p.kind === 'bool' ? false : ''); });
      setParamValues(vals);
      setConfirmText('');
      setStep(2);
    };

    const toggleExtraDevice = (id) => {
      setTargetIds((prev) => {
        if (prev.includes(id)) return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
        if (prev.length >= 50) return prev;
        return prev.concat(id);
      });
    };

    // Validate params in step 2
    let hasParamError = false;
    if (picked) {
      (picked.params || []).forEach((p) => {
        if (p.isExpression || p.kind === 'bool') return;
        const s = String(paramValues[p.name] == null ? '' : paramValues[p.name]).trim();
        if (p.required && !s) hasParamError = true;
        else if (s && M.validateParamDefault(p, s, false)) hasParamError = true;
      });
    }
    const needsConfirm = picked && picked.risk >= 4;
    const typedOk = !needsConfirm || confirmText.trim().toLowerCase() === picked.name.trim().toLowerCase();
    const canSubmit = picked && parts.runnableCount > 0 && !hasParamError && typedOk;

    const liveExecs = activeRunId ? (executions || []).filter((e) => e.runId === activeRunId) : [];
    const liveExec = liveExecs.find((e) => e.device === device.id) || liveExecs[0] || null;

    const handleLaunch = () => {
      if (!canSubmit) return;
      const runId = onSubmitRun(picked, parts.eligible, paramValues, { silentResults: true });
      setActiveRunId(runId);
      setStep(3);
    };

    const extraDeviceList = D.ALL_DEVICES.filter((d) => {
      if (d.state === 'ineligible') return false;
      if (!devQuery.trim()) return true;
      return d.name.toLowerCase().includes(devQuery.trim().toLowerCase());
    }).slice(0, 20);

    return h(K.PulseSidePanel, { isOpen, onClose, overlay: true, width: 480 }, [
      h(K.PulseSidePanel.Header, { key: 'h', title: 'Run script · ' + device.name }),
      h(K.PulseSidePanel.Body, { key: 'b' },
        h('div', { className: 'rp-body' }, [
          // Step indicator
          h('div', { key: 'st', style: { display: 'flex', gap: 6, alignItems: 'center' } }, [
            [1, '1. Pick script'], [2, '2. Configure'], [3, '3. Result']
          ].map(([n, lbl]) => h('span', { key: n, className: 'pill ' + (step === n ? 'cu' : (step > n ? 'ok' : '')) }, lbl))),

          // STEP 1: Pick script (All | Built-in | Organization per JUP-826)
          step === 1 ? h(React.Fragment, { key: 's1' }, [
            h(K.PulseInput, { key: 'q', placeholder: 'Search scripts…', prefixIcon: I.Search, value: query, onValueChange: setQuery }),
            h('div', { key: 'stabs', style: { display: 'flex', gap: 6 } }, [
              ['all', 'All'], ['builtin', 'Built-in'], ['org', 'Organization']
            ].map(([k, lbl]) => h('button', { key: k, type: 'button', className: 'edx-tab' + (sourceTab === k ? ' active' : ''), onClick: () => setSourceTab(k) }, lbl))),
            h('div', { key: 'lst', className: 'res-list' },
              filtered.map((s) => {
                const permitted = perms.runEnabled && perms.runCeiling != null && s.risk <= perms.runCeiling;
                const rk = D.RISK_BY_LEVEL[s.risk];
                const ceilInfo = perms.runCeiling != null ? D.RISK_BY_LEVEL[perms.runCeiling] : null;
                return h('button', {
                  key: s.id, type: 'button', className: 'ver-item', disabled: !permitted,
                  title: !permitted && ceilInfo ? ('You can run up to ' + ceilInfo.code + ' — ' + ceilInfo.label) : undefined,
                  style: !permitted ? { opacity: 0.55, cursor: 'not-allowed' } : undefined,
                  onClick: () => permitted && selectScript(s)
                }, [
                  h('div', { key: 't', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 } }, [
                    h('strong', { key: 'n', style: { fontSize: 13 } }, s.name),
                    !permitted ? h('span', { key: 'lk', style: { display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--color-text-standard-tertiary)' } }, [h(I.Lock, { key: 'i', width: 12, height: 12 }), 'L' + s.risk]) : null
                  ]),
                  h('div', { key: 'm', style: { display: 'flex', gap: 6, flexWrap: 'wrap' } }, [
                    h('span', { key: 'rk', className: 'rk-pill rk-' + s.risk }, rk.code),
                    h('span', { key: 'ra', className: 'pill' }, s.runAs === 'user' ? 'Logged-on user' : 'System'),
                    h('span', { key: 'lg', className: 'pill' }, s.language === 'cmd' ? 'cmd' : 'PowerShell')
                  ])
                ]);
              })
            )
          ]) : null,

          // STEP 2: Configure & Confirm (+Add devices up to 50 per JUP-826)
          step === 2 && picked ? h(React.Fragment, { key: 's2' }, [
            h('div', { key: 'hd', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 } }, [
              h('strong', { key: 'n', style: { fontSize: 14 } }, picked.name),
              h(K.TextButton, { key: 'ch', size: 'small', underline: false, variant: 'standard', onClick: () => setStep(1) }, '← Change script')
            ]),
            h('div', { key: 'tok', style: { display: 'flex', gap: 6, flexWrap: 'wrap' } }, [
              h('span', { key: 'rk', className: 'rk-badge rk-' + picked.risk }, [h('span', { key: 'c', className: 'rk-code' }, 'L' + picked.risk), D.RISK_BY_LEVEL[picked.risk].label]),
              h('span', { key: 'ra', className: 'pill' }, isUserCtx ? 'Logged-on user' : 'System'),
              h('span', { key: 'to', className: 'pill' }, picked.timeout + 's')
            ]),
            // Target devices section (pre-selected device + Add devices up to 50)
            h('div', { key: 'tdevs', className: 'rp-sec' }, [
              h('div', { key: 'h', className: 'rp-sec-head' }, [
                h('span', { key: 't', className: 'rp-sec-title' }, 'Devices (' + parts.runnableCount + '/50)'),
                h(K.TextButton, { key: 'add', size: 'small', underline: false, variant: 'standard', onClick: () => setAddPickerOpen((v) => !v) }, addPickerOpen ? 'Done' : '+ Add devices')
              ]),
              addPickerOpen ? h('div', { key: 'pk', style: { display: 'flex', flexDirection: 'column', gap: 6 } }, [
                h(K.PulseInput, { key: 'q', size: 'small', placeholder: 'Search eligible devices…', prefixIcon: I.Search, value: devQuery, onValueChange: setDevQuery }),
                h('div', { key: 'l', className: 'rp-dev-list', style: { maxHeight: 150 } },
                  extraDeviceList.map((d) => {
                    const sel = targetIds.includes(d.id);
                    return h('button', { key: d.id, type: 'button', className: 'rp-picker-opt', onClick: () => toggleExtraDevice(d.id) }, [
                      h('span', { key: 'n', style: { fontWeight: sel ? 600 : 400 } }, d.name),
                      h('span', { key: 's', style: { fontSize: 11.5, color: 'var(--color-text-standard-secondary)' } }, sel ? 'Selected' : d.state)
                    ]);
                  })
                )
              ]) : null,
              h('div', { key: 'chips', style: { display: 'flex', gap: 5, flexWrap: 'wrap' } },
                parts.eligible.map((d) => h('span', { key: d.id, className: 'tag-chip' }, [
                  d.name,
                  d.id !== device.id ? h('button', { key: 'x', type: 'button', style: { border: 'none', background: 'none', cursor: 'pointer', padding: 0, display: 'inline-flex' }, onClick: () => toggleExtraDevice(d.id) }, h(I.X, { width: 11, height: 11 })) : null
                ]))
              )
            ]),
            parts.offline.length > 0 ? h(K.PulseAlert, { key: 'off', variant: 'info' }, parts.offline.length + ' offline device(s) will queue for up to 24 hours.') : null,
            parts.noUser.length > 0 ? h(K.PulseAlert, { key: 'nu', variant: 'warning' }, parts.noUser.length + ' device(s) have no signed-in user and will be skipped.') : null,

            (picked.params || []).map((p) => {
              const val = paramValues[p.name];
              return h('div', { key: p.name, className: 'ae-field' }, [
                h('label', { key: 'l', className: 'ae-label' }, (p.label || p.name) + (p.required ? ' *' : '')),
                p.isExpression ? h('div', { key: 'e', className: 'mono', style: { padding: 6, background: 'var(--color-fill-surface-secondary)', borderRadius: 4 } }, String(p.defaultValue))
                  : p.kind === 'bool' ? h(K.PulseSwitch, { key: 's', checked: !!val, onChange: (c) => setParamValues((prev) => Object.assign({}, prev, { [p.name]: !!c })) })
                    : h(K.PulseInput, { key: 'i', type: (p.kind === 'int' || p.kind === 'num') ? 'number' : 'text', value: String(val == null ? '' : val), onValueChange: (v) => setParamValues((prev) => Object.assign({}, prev, { [p.name]: v })) })
              ]);
            }),

            picked.risk >= 2 && picked.risk <= 3 ? h(K.PulseAlert, { key: 'r2', variant: 'warning' }, 'L' + picked.risk + ' · ' + D.RISK_BY_LEVEL[picked.risk].desc) : null,
            picked.risk >= 4 ? h('div', { key: 'r4', className: 'ae-field' }, [
              h(K.PulseAlert, { key: 'al', variant: 'danger' }, 'L' + picked.risk + ' · ' + D.RISK_BY_LEVEL[picked.risk].desc),
              h('label', { key: 'l', className: 'ae-label' }, 'Type "' + picked.name + '" to confirm'),
              h(K.PulseInput, { key: 'in', placeholder: picked.name, value: confirmText, onValueChange: setConfirmText })
            ]) : null
          ]) : null,

          // STEP 3: Live Execution Result
          step === 3 && liveExec ? (() => {
            const st = D.EXECUTION_STATE_BY_KEY[liveExec.state] || D.EXECUTION_STATE_BY_KEY.queued;
            return h(React.Fragment, { key: 's3' }, [
              h('div', { key: 'top', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 } }, [
                h('span', { key: 'st', className: 'st-badge st-' + liveExec.state }, st.label),
                h('span', { key: 'id', className: 'pill mono' }, liveExec.id)
              ]),
              h('div', { key: 'meta', className: 'card', style: { padding: 12, gap: 6, fontSize: 12.5 } }, [
                h('div', { key: 's' }, [h('strong', null, 'Script: '), h('button', { type: 'button', className: 'link-btn', onClick: () => { onClose(); onOpenScript(liveExec.scriptId); } }, liveExec.scriptName)]),
                h('div', { key: 'd' }, [h('strong', null, 'Device: '), liveExec.device]),
                h('div', { key: 'ec' }, [h('strong', null, 'Exit code: '), liveExec.exitCode != null ? String(liveExec.exitCode) : '—'])
              ]),
              liveExec.failureReason ? h(K.PulseAlert, { key: 'fr', variant: st.countsAsFailure ? 'danger' : 'warning' }, liveExec.failureReason) : null,
              liveExec.stdout ? h('div', { key: 'so', className: 'rp-sec' }, [
                h('div', { key: 'h', className: 'rp-sec-head' }, [
                  h('span', { key: 'l', className: 'rp-sec-title' }, 'STDOUT'),
                  h(K.TextButton, { key: 'c', size: 'small', underline: false, variant: 'standard', onClick: () => { navigator.clipboard && navigator.clipboard.writeText(liveExec.stdout).catch(() => { }); onToast('Copied output'); } }, 'Copy')
                ]),
                h('pre', { key: 'p', className: 'res-out-pre' }, liveExec.stdout)
              ]) : null,
              liveExec.stderr ? h('pre', { key: 'se', className: 'res-out-pre is-err' }, liveExec.stderr) : null
            ]);
          })() : null
        ])
      ),
      h(K.PulseSidePanel.Footer, { key: 'f' },
        h('div', { className: 'rp-foot-spread' }, [
          step === 2 ? h(K.PulseButton, { key: 'bk', variant: 'standard-secondary', onClick: () => setStep(1) }, '← Back') : h('span', { key: 'sp' }),
          h('div', { key: 'r', className: 'rp-foot-right' }, [
            step === 3 && liveExec && D.EXECUTION_STATE_BY_KEY[liveExec.state].active
              ? h(K.PulseButton, { key: 'cnl', variant: 'destructive-secondary', onClick: () => onCancelExecution(liveExec.id) }, 'Cancel')
              : null,
            step === 2 ? h(K.PulseButton, {
              key: 'go',
              variant: picked && picked.risk >= 4 ? 'destructive-primary' : 'standard-primary',
              disabled: !canSubmit, onClick: handleLaunch
            }, picked ? M.RunPanelModel.getSubmitLabel(picked, parts.runnableCount, false) : 'Run') : null,
            h(K.PulseButton, { key: 'cl', variant: 'standard-secondary', onClick: onClose }, step === 3 ? 'Done' : 'Cancel')
          ])
        ])
      )
    ]);
  }

  // DEVICES FLEET LIST (#/devices)
  function DevicesListView({ executions, perms, onOpenDevice }) {
    const [query, setQuery] = React.useState('');
    const [stateFilter, setStateFilter] = React.useState('all');

    const countByDevice = React.useMemo(() => {
      const m = {};
      (executions || []).forEach((e) => { m[e.device] = (m[e.device] || 0) + 1; });
      return m;
    }, [executions]);

    const filtered = D.ALL_DEVICES.filter((d) => {
      if (stateFilter === 'online' && d.state !== 'online') return false;
      if (stateFilter === 'offline' && d.state !== 'offline') return false;
      if (stateFilter === 'ineligible' && d.state !== 'ineligible') return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (!d.name.toLowerCase().includes(q) && !d.os.toLowerCase().includes(q) && !(d.user || '').toLowerCase().includes(q)) return false;
      }
      return true;
    });

    return h('div', { className: 'pg-wrap' }, [
      h(K.Breadcrumbs.Root, { key: 'bc', ariaLabel: 'Breadcrumb' }, [
        h(K.Breadcrumbs.Item, { key: '1', current: true }, 'Devices')
      ]),
      h('div', { key: 'hd', className: 'pg-head' }, [
        h('div', { key: 'l', className: 'pg-title-row' }, [
          h('h1', { key: 't', className: 'pg-title' }, 'Devices'),
          h('span', { key: 'c', className: 'cnt-pill' }, D.ALL_DEVICES.length)
        ])
      ]),
      h('div', { key: 'card', className: 'card card-tight' }, [
        h('div', { key: 'tb', className: 'toolbar' }, [
          h('div', { key: 'q', style: { flex: '1 1 220px' } }, h(K.PulseInput, { placeholder: 'Search hostname, OS, user…', prefixIcon: I.Search, size: 'small', value: query, onValueChange: setQuery })),
          h('select', { key: 'st', className: 'f-sel', value: stateFilter, onChange: (e) => setStateFilter(e.target.value) }, [
            h('option', { value: 'all' }, 'All devices'),
            h('option', { value: 'online' }, 'Online'),
            h('option', { value: 'offline' }, 'Offline'),
            h('option', { value: 'ineligible' }, 'Not eligible for scripts')
          ])
        ]),
        h('div', { key: 'tw', className: 'tbl-scroll' },
          h('table', { className: 'tbl' }, [
            h('thead', { key: 'h' }, h('tr', null, ['Device', 'Status', 'OS', 'Signed-in user', 'Agent ONE', 'Script runs'].map((c) => h('th', { key: c }, c)))),
            h('tbody', { key: 'b' }, filtered.map((d) => h('tr', { key: d.id, className: 'click-row', onClick: () => onOpenDevice(d.id) }, [
              h('td', { key: 'n' }, h('button', { type: 'button', className: 'link-btn', onClick: (e) => { e.stopPropagation(); onOpenDevice(d.id); } }, d.name)),
              h('td', { key: 's' }, d.state === 'ineligible'
                ? h('span', { className: 'pill err' }, d.reason)
                : h('span', { className: 'pill ' + (d.state === 'online' ? 'ok' : '') }, d.state === 'online' ? 'Online' : 'Offline')),
              h('td', { key: 'os' }, d.os),
              h('td', { key: 'u', className: 'mono' }, d.user || '—'),
              h('td', { key: 'a' }, d.agentOne ? h('span', { className: 'pill ok' }, 'v2.4') : h('span', { className: 'pill err' }, 'None')),
              h('td', { key: 'r' }, countByDevice[d.id] || 0)
            ])))
          ])
        )
      ])
    ]);
  }

  // SINGLE DEVICE VIEW (#/devices/:id, XD-834 / JUP-826)
  function DeviceDetailView({ deviceId, scripts, executions, perms, simState, onRetry, onBack, onOpenScript, onInspectExecution, onSubmitRun, onCancelExecution, onRunScriptWithDevice, onToast }) {
    const [tab, setTab] = React.useState('scripts');
    const [drawerOpen, setDrawerOpen] = React.useState(false);
    const [q, setQ] = React.useState('');
    const [stFilter, setStFilter] = React.useState('all');
    const [failGroupOnly, setFailGroupOnly] = React.useState(false);
    const [actorFilter, setActorFilter] = React.useState('all');
    const [exitFilter, setExitFilter] = React.useState('');
    const [fromDate, setFromDate] = React.useState('');
    const [toDate, setToDate] = React.useState('');
    const [limit, setLimit] = React.useState(20);

    const device = D.DEVICE_BY_ID[deviceId];
    if (!device) {
      return h('div', { className: 'pg-wrap' },
        h('div', { className: 'card' },
          h('div', { className: 'empty-box' }, [
            h('h2', { key: 't', className: 'empty-title' }, 'Device not found'),
            h(K.PulseButton, { key: 'b', variant: 'standard-primary', onClick: onBack }, 'Back to Devices')
          ])
        )
      );
    }

    const eligible = device.platform === 'windows' && device.agentOne && device.state !== 'ineligible';
    const scriptById = Object.fromEntries((scripts || []).map((s) => [s.id, s]));
    const devExecs = (executions || []).filter((e) => e.device === device.id);
    const devSum = M.RunPanelModel.summarizeRunResults(devExecs);
    const actors = Array.from(new Set(devExecs.map((e) => e.runBy)));
    const filteredExecs = devExecs.filter((e) => {
      if (failGroupOnly && !(e.state === 'failed' || e.state === 'timed_out')) return false;
      if (stFilter !== 'all' && e.state !== stFilter) return false;
      if (actorFilter !== 'all' && e.runBy !== actorFilter) return false;
      if (exitFilter.trim() && String(e.exitCode == null ? '' : e.exitCode) !== exitFilter.trim()) return false;
      if (fromDate && (e.requestedDate || '') < fromDate) return false;
      if (toDate && (e.requestedDate || '') > toDate) return false;
      if (q.trim() && !e.scriptName.toLowerCase().includes(q.trim().toLowerCase())) return false;
      return true;
    });
    const hasFilters = !!(q.trim() || stFilter !== 'all' || failGroupOnly || actorFilter !== 'all' || exitFilter.trim() || fromDate || toDate);
    const clearFilters = () => { setQ(''); setStFilter('all'); setFailGroupOnly(false); setActorFilter('all'); setExitFilter(''); setFromDate(''); setToDate(''); };
    const visibleExecs = filteredExecs.slice(0, limit);

    return h('div', { className: 'pg-wrap' }, [
      h(K.Breadcrumbs.Root, { key: 'bc', ariaLabel: 'Breadcrumb' }, [
        h(K.Breadcrumbs.Item, { key: '1', onClick: onBack }, 'Devices'),
        h(K.Breadcrumbs.Separator, { key: 's1' }),
        h(K.Breadcrumbs.Item, { key: '2', current: true }, device.name)
      ]),

      h('div', { key: 'hd', className: 'pg-head' }, [
        h('div', { key: 'l', className: 'pg-title-row' }, [
          h('h1', { key: 't', className: 'pg-title' }, device.name),
          h('span', { key: 'st', className: 'pill ' + (eligible ? (device.state === 'online' ? 'ok' : '') : 'err') }, eligible ? (device.state === 'online' ? 'Online' : 'Offline') : device.reason),
          h('span', { key: 'os', className: 'pill' }, device.os),
          device.user ? h('span', { key: 'u', className: 'pill mono' }, device.user) : h('span', { key: 'nu', className: 'pill dis' }, 'No user signed in')
        ]),
        h('div', { key: 'r', className: 'pg-actions' }, [
          h(K.PulseButton, {
            key: 'run', leftIcon: I.PlayLucide, variant: 'standard-primary',
            disabled: !eligible || !perms.runEnabled,
            title: !eligible ? device.reason : (!perms.runEnabled ? 'No Run scripts permission' : 'Run script on ' + device.name),
            onClick: () => setDrawerOpen(true)
          }, 'Run script')
        ])
      ]),

      !eligible ? h(K.PulseAlert, { key: 'inel', variant: 'warning' }, 'This device is not eligible for scripts: ' + device.reason + '.') : null,

      h('div', { key: 'tabs', className: 'tabs-bar', role: 'tablist' }, [
        ['summary', 'Summary'], ['scripts', 'Scripts', devExecs.length], ['performance', 'Performance']
      ].map(([id, lbl, cnt]) => h('button', {
        key: id, type: 'button', role: 'tab', 'aria-selected': tab === id,
        className: 'tab-btn' + (tab === id ? ' active' : ''),
        onClick: () => setTab(id)
      }, [lbl, cnt != null ? h('span', { key: 'c', className: 'tab-cnt' }, cnt) : null]))),

      // SCRIPTS HISTORY TAB (JUP-826: summary strip + full filters + 20-row Show more)
      tab === 'scripts' ? h('div', { key: 'sc', className: 'card card-tight' }, [
        h('div', { key: 'sum', style: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderBottom: '1px solid var(--color-border-neutral-subtle)', flexWrap: 'wrap', fontSize: 12.5 } }, [
          h('span', { key: 'ok', className: 'pill ok' }, devSum.aggregateSucceeded + ' succeeded'),
          h('button', { key: 'fl', type: 'button', className: 'edx-tab' + (failGroupOnly ? ' active' : ''), onClick: () => { setFailGroupOnly((v) => !v); setStFilter('all'); } }, devSum.aggregateFailed + ' failed (Failed + Timed out)'),
          h('span', { key: 'ot', className: 'pill' }, (devSum.total - devSum.aggregateSucceeded - devSum.aggregateFailed) + ' other')
        ]),
        h('div', { key: 'tb', className: 'toolbar' }, [
          h('div', { key: 'q', style: { flex: '1 1 180px' } }, h(K.PulseInput, { placeholder: 'Search script…', prefixIcon: I.Search, size: 'small', value: q, onValueChange: setQ })),
          h('select', { key: 'st', className: 'f-sel', value: stFilter, onChange: (e) => { setStFilter(e.target.value); setFailGroupOnly(false); } }, [
            h('option', { value: 'all' }, 'Status: All'),
            ...D.EXECUTION_STATES.map((s) => h('option', { key: s.state, value: s.state }, s.label))
          ]),
          h('select', { key: 'ac', className: 'f-sel', value: actorFilter, onChange: (e) => setActorFilter(e.target.value) }, [
            h('option', { value: 'all' }, 'Run by: All'),
            ...actors.map((a) => h('option', { key: a, value: a }, a))
          ]),
          h('input', { key: 'ec', type: 'text', className: 'f-sel', style: { width: 84 }, placeholder: 'Exit code', value: exitFilter, onChange: (e) => setExitFilter(e.target.value) }),
          h('input', { key: 'fr', type: 'date', className: 'f-date', value: fromDate, onChange: (e) => setFromDate(e.target.value) }),
          h('input', { key: 'to', type: 'date', className: 'f-date', value: toDate, onChange: (e) => setToDate(e.target.value) }),
          hasFilters ? h(K.TextButton, { key: 'cl', size: 'small', underline: false, variant: 'standard', onClick: clearFilters }, 'Clear filters') : null
        ]),
        simState === 'loading' ? h('div', { key: 'sk', style: { padding: 16, display: 'flex', flexDirection: 'column', gap: 10 } },
          [1, 2, 3, 4].map((n) => h('div', { key: n, className: 'skel-line' }))
        ) :
          simState === 'unavailable' ? h('div', { key: 'unav', className: 'empty-box' }, [
            h('strong', { key: 't' }, 'History unavailable'),
            h('span', { key: 'm' }, 'Device execution history could not be loaded. This is not zero runs.'),
            h(K.PulseButton, { key: 'rt', size: 'small', variant: 'standard-primary', onClick: onRetry }, 'Retry')
          ]) :
            h('div', { key: 'tw', className: 'tbl-scroll' },
              visibleExecs.length ? h('table', { className: 'tbl' }, [
                h('thead', { key: 'h' }, h('tr', null, ['Script', 'Status', 'Exit code', 'Version', 'Run by', 'Requested', 'Duration', ''].map((c, idx) => h('th', { key: idx }, c)))),
                h('tbody', { key: 'b' }, visibleExecs.map((ex) => {
                  const sc = scriptById[ex.scriptId];
                  const isDeleted = !sc || sc.deleted;
                  const canRunAgain = eligible && sc && !sc.deleted && sc.enabled && perms.runEnabled && perms.runCeiling != null && sc.risk <= perms.runCeiling;
                  return h('tr', { key: ex.id, className: 'click-row', onClick: () => onInspectExecution(ex.id) }, [
                    h('td', { key: 's' }, [
                      h('button', { key: 'l', type: 'button', className: 'link-btn' + (isDeleted ? ' del' : ''), onClick: (e) => { e.stopPropagation(); onOpenScript(ex.scriptId); } }, ex.scriptName),
                      isDeleted ? h('span', { key: 'd', className: 'pill', style: { marginLeft: 6 } }, 'Deleted') : null
                    ]),
                    h('td', { key: 'st' }, h('span', { className: 'st-badge st-' + ex.state }, D.EXECUTION_STATE_BY_KEY[ex.state].label)),
                    h('td', { key: 'ec', className: 'mono' }, ex.exitCode != null ? String(ex.exitCode) : '—'),
                    h('td', { key: 'v', className: 'mono' }, ex.version),
                    h('td', { key: 'u' }, ex.runBy),
                    h('td', { key: 'rq' }, ex.requested),
                    h('td', { key: 'du' }, ex.durationSec != null ? (ex.durationSec < 10 ? ex.durationSec.toFixed(1) + 's' : Math.round(ex.durationSec) + 's') : '—'),
                    h('td', { key: 'act', style: { textAlign: 'right' }, onClick: (e) => e.stopPropagation() },
                      canRunAgain ? h(K.TextButton, { size: 'small', underline: false, variant: 'standard', onClick: () => onRunScriptWithDevice(sc.id, device.id) }, 'Run again') : null
                    )
                  ]);
                }))
              ]) : h('div', { className: 'empty-box' }, 'No script executions match these filters.')
            ),
        filteredExecs.length > limit ? h('div', { key: 'mr', style: { padding: 12, textAlign: 'center', borderTop: '1px solid var(--color-border-neutral-subtle)' } },
          h(K.PulseButton, { size: 'small', variant: 'standard-secondary', onClick: () => setLimit((n) => n + 20) }, 'Show 20 more')
        ) : null
      ]) : null,

      // SUMMARY / PERFORMANCE TABS
      tab !== 'scripts' ? h('div', { key: 'sum', className: 'kpi-row' }, [
        h('div', { key: '1', className: 'kpi-box' }, [h('span', { className: 'kpi-val' }, device.ip), h('span', { className: 'kpi-lbl' }, 'IP address')]),
        h('div', { key: '2', className: 'kpi-box' }, [h('span', { className: 'kpi-val' }, devExecs.length), h('span', { className: 'kpi-lbl' }, 'Script executions')]),
        h('div', { key: '3', className: 'kpi-box' }, [h('span', { className: 'kpi-val' }, device.agentOne ? 'Agent ONE 2.4' : 'Legacy'), h('span', { className: 'kpi-lbl' }, 'Agent runtime')])
      ]) : null,

      h(DeviceRunDrawer, {
        key: 'drw', isOpen: drawerOpen, device, scripts, executions, perms,
        onClose: () => setDrawerOpen(false), onSubmitRun, onCancelExecution, onOpenScript, onToast
      })
    ]);
  }

  global.SLViewDevices = Object.freeze({ DevicesListView, DeviceDetailView });
})(window);

// ===== view-audit-roles.js =====
// Unified Script Library App — DEX Audit Logs (JUP-797 / JUP-854) & Settings -> Roles (JUP-725 / JUP-754)
(function (global) {
  'use strict';

  const h = (...args) => React.createElement(...args);
  const K = new Proxy({}, { get: (_, k) => global.CuUiKit[k] });
  const I = new Proxy({}, { get: (_, k) => global.CuUiKit.Icons[k] });
  const D = global.SLData;
  const M = global.SLModels;

  // 1. DEX AUDIT LOGS VIEW (#/audit-log)
  function AuditLogsView({ auditLog, scripts, perms, targetFilterId, onClearTargetFilter, onOpenScript, onToast }) {
    const [q, setQ] = React.useState('');
    const [activity, setActivity] = React.useState('all');

    if (!perms.viewAuditLog) {
      return h('div', { className: 'pg-wrap' }, [
        h(K.Breadcrumbs.Root, { key: 'bc', ariaLabel: 'Breadcrumb' }, [
          h(K.Breadcrumbs.Item, { key: '1' }, 'Operations'),
          h(K.Breadcrumbs.Separator, { key: 's1' }),
          h(K.Breadcrumbs.Item, { key: '2', current: true }, 'Audit logs')
        ]),
        h(K.PulseAlert, { key: 'no', variant: 'warning' }, 'Your current role does not have View audit log access.')
      ]);
    }

    const scriptById = Object.fromEntries((scripts || []).map((s) => [s.id, s]));
    const activities = Array.from(new Set((auditLog || []).map((a) => a.activity)));
    const filtered = (auditLog || []).filter((a) => {
      if (targetFilterId && a.targetId !== targetFilterId) return false;
      if (activity !== 'all' && a.activity !== activity) return false;
      if (q.trim()) {
        const s = q.trim().toLowerCase();
        if (![a.targetName, a.targetId, a.actor, a.activity, a.details].join(' ').toLowerCase().includes(s)) return false;
      }
      return true;
    });

    const handleExport = () => {
      M.triggerCsvDownload(
        'dex-script-audit-log.csv',
        ['Event ID', 'Timestamp', 'Actor', 'Activity', 'Target ID', 'Target Name', 'Details'],
        filtered.map((a) => [a.id, a.at, a.actor, a.activity, a.targetId, a.targetName, a.details])
      );
      onToast && onToast('Exported ' + filtered.length + ' audit events');
    };

    return h('div', { className: 'pg-wrap' }, [
      h(K.Breadcrumbs.Root, { key: 'bc', ariaLabel: 'Breadcrumb' }, [
        h(K.Breadcrumbs.Item, { key: '1' }, 'Operations'),
        h(K.Breadcrumbs.Separator, { key: 's1' }),
        h(K.Breadcrumbs.Item, { key: '2', current: true }, 'Audit logs')
      ]),
      h('div', { key: 'hd', className: 'pg-head' }, [
        h('div', { key: 'l', className: 'pg-title-row' }, [
          h('h1', { key: 't', className: 'pg-title' }, 'Audit logs'),
          h('span', { key: 'c', className: 'cnt-pill' }, filtered.length)
        ]),
        h(K.PulseButton, { key: 'ex', leftIcon: I.Download, variant: 'standard-secondary', onClick: handleExport }, 'Export CSV')
      ]),

      targetFilterId ? h(K.PulseAlert, { key: 'tf', variant: 'info' }, [
        'Filtered to script ', h('strong', { key: 'id', className: 'mono' }, targetFilterId), ' · ',
        h(K.TextButton, { key: 'cl', size: 'small', underline: false, variant: 'standard', onClick: onClearTargetFilter }, 'Show all events')
      ]) : null,

      h('div', { key: 'card', className: 'card card-tight' }, [
        h('div', { key: 'tb', className: 'toolbar' }, [
          h('div', { key: 'q', style: { flex: '1 1 220px' } }, h(K.PulseInput, { placeholder: 'Search actor, script, activity…', prefixIcon: I.Search, size: 'small', value: q, onValueChange: setQ })),
          h('select', { key: 'ac', className: 'f-sel', value: activity, onChange: (e) => setActivity(e.target.value) }, [
            h('option', { value: 'all' }, 'Activity: All'),
            ...activities.map((a) => h('option', { key: a, value: a }, a))
          ])
        ]),
        h('div', { key: 'tw', className: 'tbl-scroll' },
          filtered.length ? h('table', { className: 'tbl' }, [
            h('thead', { key: 'h' }, h('tr', null, ['Time', 'Actor', 'Activity', 'Script', 'Details'].map((c) => h('th', { key: c }, c)))),
            h('tbody', { key: 'b' }, filtered.map((a) => {
              const sc = scriptById[a.targetId];
              const isDel = sc && sc.deleted;
              return h('tr', { key: a.id }, [
                h('td', { key: 't', style: { whiteSpace: 'nowrap' } }, a.at),
                h('td', { key: 'u', style: { fontWeight: 500 } }, a.actor),
                h('td', { key: 'ac' }, h('span', { className: 'pill ' + (a.activity.includes('deleted') ? 'err' : a.activity.includes('migrated') ? 'edx' : 'cu') }, a.activity)),
                h('td', { key: 'sc' }, a.targetId
                  ? h('button', { type: 'button', className: 'link-btn' + (isDel ? ' del' : ''), onClick: () => onOpenScript(a.targetId) }, a.targetName || a.targetId)
                  : (a.targetName || '—')),
                h('td', { key: 'd', style: { color: 'var(--color-text-standard-secondary)' } }, a.details)
              ]);
            }))
          ]) : h('div', { className: 'empty-box' }, 'No audit log entries match.')
        )
      ])
    ]);
  }

  // 2. SETTINGS -> ROLES VIEW (#/settings/roles, JUP-725 / JUP-754)
  function RolesSettingsView({ roleId, perms, onSelectPreset, onUpdatePerms, onBackToScripts, onToast }) {
    const update = (patch) => {
      const next = Object.assign({}, perms, patch);
      if (!next.view) { next.runEnabled = false; next.runCeiling = null; next.manage = false; }
      if (next.runEnabled && next.runCeiling == null) next.runCeiling = 2;
      if (!next.runEnabled) next.runCeiling = null;
      onUpdatePerms(next);
    };

    return h('div', { className: 'pg-wrap' }, [
      h(K.Breadcrumbs.Root, { key: 'bc', ariaLabel: 'Breadcrumb' }, [
        h(K.Breadcrumbs.Item, { key: '1' }, 'Settings'),
        h(K.Breadcrumbs.Separator, { key: 's1' }),
        h(K.Breadcrumbs.Item, { key: '2', current: true }, 'Roles')
      ]),
      h('div', { key: 'hd', className: 'pg-head' }, [
        h('div', { key: 'l', className: 'pg-title-row' }, [
          h('h1', { key: 't', className: 'pg-title' }, 'Role permissions · Script Library')
        ]),
        h(K.PulseButton, { key: 'bk', variant: 'standard-primary', onClick: onBackToScripts }, 'Back to Script Library')
      ]),

      // Role presets bar
      h('div', { key: 'pr', className: 'card' }, [
        h('h2', { key: 't', className: 'card-title' }, 'Active session role'),
        h('div', { key: 'btns', style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
          D.ROLE_PRESETS.map((r) => h('button', {
            key: r.id, type: 'button',
            className: 'edx-tab' + (roleId === r.id ? ' active' : ''),
            onClick: () => { onSelectPreset(r.id); onToast && onToast('Switched role to ' + r.name); }
          }, r.name))
        )
      ]),

      // JUP-725 Script Library Permissions Matrix
      h('div', { key: 'mat', className: 'card' }, [
        h('h2', { key: 't', className: 'card-title' }, 'Script Library permissions'),
        h('div', { key: 'sec', className: 'role-sec' }, [
          h('div', { key: 'v', className: 'role-row' }, [
            h('div', { key: 'l' }, [
              h('div', { style: { fontWeight: 600, fontSize: 13 } }, 'View scripts'),
              h('div', { style: { fontSize: 12, color: 'var(--color-text-standard-secondary)' } }, 'See Script Library, search, open scripts, versions and run results.')
            ]),
            h(K.PulseSwitch, { key: 's', checked: !!perms.view, onChange: (c) => update({ view: !!c }) })
          ]),

          h('div', { key: 'r', className: 'role-row', style: { flexDirection: 'column', alignItems: 'stretch', gap: 10 } }, [
            h('div', { key: 'top', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 } }, [
              h('div', { key: 'l' }, [
                h('div', { style: { fontWeight: 600, fontSize: 13 } }, 'Run scripts'),
                h('div', { style: { fontSize: 12, color: 'var(--color-text-standard-secondary)' } }, 'Run scripts up to the selected risk level (L0–L5).')
              ]),
              h(K.PulseSwitch, { key: 's', checked: !!perms.runEnabled, disabled: !perms.view, onChange: (c) => update({ runEnabled: !!c }) })
            ]),
            perms.runEnabled ? h('div', { key: 'lvls', className: 'role-levels' },
              D.RISK_LEVELS.map((r) => h('button', {
                key: r.level, type: 'button',
                className: 'role-lvl-btn' + (perms.runCeiling === r.level ? ' active' : ''),
                onClick: () => update({ runCeiling: r.level })
              }, [
                h('span', { key: 'c', className: 'rk-pill rk-' + r.level }, r.code),
                h('span', { key: 'tx', style: { display: 'flex', flexDirection: 'column' } }, [
                  h('span', { key: 'l', style: { fontSize: 12.5 } }, r.label),
                  h('span', { key: 'd', style: { fontSize: 11, color: 'var(--color-text-standard-tertiary)', fontWeight: 400 } }, r.desc)
                ])
              ]))
            ) : null
          ]),

          h('div', { key: 'm', className: 'role-row' }, [
            h('div', { key: 'l' }, [
              h('div', { style: { fontWeight: 600, fontSize: 13 } }, 'Manage scripts'),
              h('div', { style: { fontSize: 12, color: 'var(--color-text-standard-secondary)' } }, 'Add, edit, restore, enable/disable, delete, and import ControlUp / Edge DX scripts.')
            ]),
            h(K.PulseSwitch, { key: 's', checked: !!perms.manage, disabled: !perms.view, onChange: (c) => update({ manage: !!c }) })
          ]),

          h('div', { key: 'a', className: 'role-row' }, [
            h('div', { key: 'l' }, [
              h('div', { style: { fontWeight: 600, fontSize: 13 } }, 'View audit log'),
              h('div', { style: { fontSize: 12, color: 'var(--color-text-standard-secondary)' } }, 'Read script actions in DEX Operations → Audit logs.')
            ]),
            h(K.PulseSwitch, { key: 's', checked: !!perms.viewAuditLog, onChange: (c) => update({ viewAuditLog: !!c }) })
          ])
        ])
      ])
    ]);
  }

  global.SLViewAuditRoles = Object.freeze({ AuditLogsView, RolesSettingsView });
})(window);

// ===== app.js =====
// Unified Script Library Application Shell — Router, Live State Store, Execution Engine & Navigation
(function (global) {
  'use strict';

  const h = (...args) => React.createElement(...args);
  const K = new Proxy({}, { get: (_, k) => global.CuUiKit[k] });
  const I = new Proxy({}, { get: (_, k) => global.CuUiKit.Icons[k] });
  const P = new Proxy({}, { get: (_, k) => global.InnerPageProto[k] });
  const D = global.SLData;
  const M = global.SLModels;

  function nowLabel() {
    const d = new Date();
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return mon + ' ' + d.getDate() + ', ' + hh + ':' + mm;
  }
  function nowFullLabel() {
    const d = new Date();
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return mon + ' ' + d.getDate() + ', ' + d.getFullYear() + ' · ' + hh + ':' + mm;
  }

  function parseRoute(hashStr) {
    const raw = String(hashStr || '#/scripts').replace(/^#/, '');
    const [pathPart, qsPart] = raw.split('?');
    const qs = new URLSearchParams(qsPart || '');
    const segs = pathPart.split('/').filter(Boolean);
    if (!segs.length || segs[0] === 'scripts') {
      if (segs.length === 1) return { view: 'library' };
      if (segs[1] === 'new') return { view: 'author', mode: 'add' };
      if (segs[2] === 'edit') return { view: 'author', mode: 'edit', id: decodeURIComponent(segs[1]) };
      return { view: 'detail', id: decodeURIComponent(segs[1]), tab: qs.get('tab') || 'overview', status: qs.get('status') || '', from: qs.get('from') || '', to: qs.get('to') || '' };
    }
    if (segs[0] === 'devices') {
      if (segs.length === 1) return { view: 'devices' };
      return { view: 'device', id: decodeURIComponent(segs[1]) };
    }
    if (segs[0] === 'audit-log') {
      return { view: 'audit', target: qs.get('target') || '' };
    }
    if (segs[0] === 'settings') {
      return { view: 'roles' };
    }
    return { view: 'section', sectionId: segs[0] };
  }

  function App(props) {
    props = props || {};
    const [theme, setTheme] = React.useState('light');
    const [navOpen, setNavOpen] = React.useState(true);
    const [aiOpen, setAiOpen] = React.useState(false);
    const [route, setRoute] = React.useState(() => parseRoute(props.initialHash || '#/scripts'));

    // Live shared data stores
    const [scripts, setScripts] = React.useState(() => D.createInitialScripts(M.sha256Hex));
    const [executions, setExecutions] = React.useState(() => D.createInitialExecutions());
    const [auditLog, setAuditLog] = React.useState(() => D.createInitialAuditLog());
    const [edgeDxSource, setEdgeDxSource] = React.useState(() => D.createEdgeDxSourceScripts(M.sha256Hex));

    // Active RBAC role & permissions + QA state simulator (normal | loading | unavailable | conflict)
    const [roleId, setRoleId] = React.useState('admin');
    const [perms, setPerms] = React.useState(() => Object.assign({}, D.ROLE_PRESETS[0].perms));
    const [simState, setSimState] = React.useState('normal');

    // Global overlays (accessible from any screen)
    const [runPanel, setRunPanel] = React.useState(() => props.initialOverlay === 'run' ? { scriptId: props.initialScriptId || 'GSL-100231', deviceIds: null } : null); // { scriptId, deviceIds }
    const [resultsPanel, setResultsPanel] = React.useState(null); // { runId, scriptId }
    const [failedPanel, setFailedPanel] = React.useState(() => props.initialOverlay === 'failed' ? { scriptId: props.initialScriptId || 'GSL-100231', period: null } : null); // { scriptId, period }
    const [inspectExecId, setInspectExecId] = React.useState(null);
    const [catalogOpen, setCatalogOpen] = React.useState(props.initialOverlay === 'catalog');
    const [edgeDxOpen, setEdgeDxOpen] = React.useState(props.initialOverlay === 'edgedx');
    const [pendingTagFilter, setPendingTagFilter] = React.useState('');

    // Topbar interactive popovers
    const [globalQuery, setGlobalQuery] = React.useState('');
    const [searchFocused, setSearchFocused] = React.useState(false);
    const [rolePopOpen, setRolePopOpen] = React.useState(false);
    const [notifPopOpen, setNotifPopOpen] = React.useState(false);
    const [helpPopOpen, setHelpPopOpen] = React.useState(false);
    const [toast, setToast] = React.useState('');

    const runTimersRef = React.useRef([]);


    React.useEffect(() => {
      const onDocClick = () => { setRolePopOpen(false); setNotifPopOpen(false); setHelpPopOpen(false); };
      document.addEventListener('click', onDocClick);
      return () => document.removeEventListener('click', onDocClick);
    }, []);

    React.useEffect(() => () => { runTimersRef.current.forEach(clearTimeout); }, []);

    const showToast = (msg) => {
      setToast(msg);
      window.clearTimeout(App._toastTimer);
      App._toastTimer = window.setTimeout(() => setToast(''), 2800);
    };

    const navigate = (hash) => { setRoute(parseRoute(hash)); };

    const appendAudit = (activity, targetId, targetName, details) => {
      const entry = {
        id: 'AUD-' + Math.floor(1000 + Math.random() * 9000),
        at: nowFullLabel(),
        actor: 'Benjamin Skoda',
        activity,
        targetId: targetId || '',
        targetName: targetName || '',
        details: details || ''
      };
      setAuditLog((prev) => [entry].concat(prev));
    };

    const selectRolePreset = (id) => {
      const found = D.ROLE_PRESETS.find((r) => r.id === id);
      if (!found) return;
      setRoleId(found.id);
      setPerms(Object.assign({}, found.perms));
    };

    // --- LIVE MUTATIONS ---

    const handleSubmitRun = (script, eligibleDevices, paramValues, opts) => {
      const runId = 'RUN-' + Math.floor(500000 + Math.random() * 499999);
      const verLabel = script.source === 'builtin' ? script.pinnedVersion : ('v' + script.currentVersion);
      const reqStr = nowLabel();
      const todayIso = new Date().toISOString().slice(0, 10);
      const isUserCtx = script.runAs === 'user';

      const newExecs = eligibleDevices.map((dev, idx) => {
        const readiness = M.RunPanelModel.getDeviceReadiness(dev, isUserCtx);
        return {
          id: 'EX-' + (Date.now() % 100000) + '-' + idx,
          runId,
          scriptId: script.id,
          scriptName: script.name,
          version: verLabel,
          device: dev.id,
          state: readiness === 'no_user' ? 'skipped' : 'queued',
          exitCode: null,
          runBy: 'Benjamin Skoda',
          source: 'Manual',
          acceptedAt: new Date().toISOString(),
          requestedDate: todayIso,
          requested: reqStr,
          started: null,
          finished: null,
          durationSec: null,
          failureReason: readiness === 'no_user' ? 'No signed-in user' : (readiness === 'offline' ? 'Offline · 24h queue' : ''),
          stdout: '',
          stderr: '',
          outputState: 'none',
          daysAgo: 0,
          _readiness: readiness
        };
      });

      setExecutions((prev) => newExecs.concat(prev));
      appendAudit('Script run submitted', script.id, script.name, runId + ' · ' + verLabel + ' · ' + eligibleDevices.length + ' devices');
      setRunPanel(null);
      if (!(opts && opts.silentResults)) setResultsPanel({ runId, scriptId: script.id });
      showToast('Submitted ' + runId + ' to ' + eligibleDevices.length + (eligibleDevices.length === 1 ? ' device' : ' devices'));

      // Progress online executions smoothly through delivered -> running -> terminal state (unless cancelled!)
      newExecs.forEach((ex, idx) => {
        if (ex._readiness !== 'online') return;
        const shouldFail = eligibleDevices.length >= 4 && idx === eligibleDevices.length - 1;
        const t1 = window.setTimeout(() => {
          setExecutions((prev) => prev.map((r) => r.id === ex.id && r.state === 'queued' ? Object.assign({}, r, { state: 'delivered' }) : r));
        }, 650 + idx * 200);
        const t2 = window.setTimeout(() => {
          setExecutions((prev) => prev.map((r) => r.id === ex.id && (r.state === 'delivered' || r.state === 'queued') ? Object.assign({}, r, { state: 'running', started: nowLabel() }) : r));
        }, 1450 + idx * 250);
        const t3 = window.setTimeout(() => {
          setExecutions((prev) => prev.map((r) => {
            if (r.id !== ex.id || r.state === 'cancelled') return r;
            if (shouldFail) {
              return Object.assign({}, r, {
                state: 'failed', exitCode: 1, finished: nowLabel(), durationSec: 2.6,
                failureReason: 'Access denied on endpoint resource',
                stderr: 'Execution exited with code 1 on ' + ex.device, outputState: 'full'
              });
            }
            return Object.assign({}, r, {
              state: 'succeeded', exitCode: 0, finished: nowLabel(), durationSec: Number((1.2 + idx * 0.4).toFixed(1)),
              stdout: script.sampleOutput || ('Completed ' + script.name + ' on ' + ex.device),
              outputState: 'full'
            });
          }));
        }, 3200 + idx * 550);
        runTimersRef.current.push(t1, t2, t3);
      });

      return runId;
    };

    const handleCancelRun = (runId) => {
      let affected = 0;
      setExecutions((prev) => {
        const next = prev.map((r) => {
          if (r.runId !== runId) return r;
          const st = D.EXECUTION_STATE_BY_KEY[r.state];
          if (!st || !st.active) return r;
          affected++;
          return M.RunPanelModel.cancelActiveExecutions([r])[0];
        });
        return next;
      });
      const sample = executions.find((e) => e.runId === runId);
      if (sample) appendAudit('Script run cancelled', sample.scriptId, sample.scriptName, 'Cancelled active executions in ' + runId);
      showToast('Cancelled remaining executions in ' + runId);
    };

    const handleCancelExecution = (execId) => {
      setExecutions((prev) => M.RunPanelModel.cancelActiveExecutions(prev, execId));
      const ex = executions.find((e) => e.id === execId);
      if (ex) appendAudit('Script run cancelled', ex.scriptId, ex.scriptName, 'Cancelled execution ' + execId + ' on ' + ex.device);
      showToast('Cancelled execution ' + execId);
    };

    const handleToggleEnabled = (scriptId) => {
      let target = null;
      setScripts((prev) => prev.map((s) => {
        if (s.id !== scriptId) return s;
        target = Object.assign({}, s, { enabled: !s.enabled, updatedAt: nowFullLabel(), updatedBy: 'Benjamin Skoda' });
        return target;
      }));
      if (target) {
        appendAudit(target.enabled ? 'Script enabled' : 'Script disabled', target.id, target.name, target.enabled ? 'Re-enabled for execution' : 'Disabled in library');
        showToast((target.enabled ? 'Enabled ' : 'Disabled ') + target.name);
      }
    };

    const handleDeleteScript = (scriptId) => {
      const target = scripts.find((s) => s.id === scriptId);
      if (!target) return;
      setScripts((prev) => prev.map((s) => s.id === scriptId ? Object.assign({}, s, { deleted: true, enabled: false, deletedBy: 'Benjamin Skoda', deletedAt: nowFullLabel() }) : s));
      appendAudit(target.source === 'builtin' ? 'Script removed' : 'Script deleted', target.id, target.name, 'Soft-deleted (execution history retained)');
      showToast((target.source === 'builtin' ? 'Removed ' : 'Deleted ') + target.name);
    };

    const handleSaveAuthor = (payload) => {
      const hash = M.sha256Hex(payload.code);
      const stamp = nowFullLabel();
      const iso = new Date().toISOString();
      const paramNames = payload.params.map((p) => payload.language === 'cmd' ? p.name : ('$' + p.name));

      if (payload.mode === 'add') {
        const newId = 'ORG-' + Math.floor(200000 + Math.random() * 799999);
        const newScript = {
          id: newId, name: payload.name, source: 'org', currentVersion: 1,
          language: payload.language, risk: payload.risk, runAs: payload.runAs, timeout: payload.timeout,
          tags: payload.tags, purpose: payload.purpose, enabled: true, deleted: false,
          updatedBy: 'Benjamin Skoda', updatedAt: stamp, updatedIso: iso,
          code: payload.code, sha256: hash, params: payload.params,
          sampleOutput: 'Executed ' + payload.name + ' successfully.',
          versions: [{ num: 1, label: 'v1', author: 'Benjamin Skoda', at: stamp, risk: payload.risk, runAs: payload.runAs, timeout: payload.timeout, paramNames, sha256: hash, code: payload.code }]
        };
        setScripts((prev) => [newScript].concat(prev));
        appendAudit('Script created', newId, payload.name, 'Published v1 (' + payload.language + ' · L' + payload.risk + ')' + (payload.sigStripped ? ' · signature stripped' : ''));
        showToast('Added "' + payload.name + '"' + (payload.sigStripped ? ' (signature removed)' : ''));
        navigate('#/scripts/' + newId);
      } else {
        let nextVer = 1;
        setScripts((prev) => prev.map((s) => {
          if (s.id !== payload.editingId) return s;
          nextVer = payload.willBumpVersion ? (s.currentVersion + 1) : s.currentVersion;
          const nextVersions = payload.willBumpVersion
            ? [{ num: nextVer, label: 'v' + nextVer, author: 'Benjamin Skoda', at: stamp, risk: payload.risk, runAs: payload.runAs, timeout: payload.timeout, paramNames, sha256: hash, code: payload.code }].concat(s.versions || [])
            : s.versions;
          return Object.assign({}, s, {
            name: payload.name, purpose: payload.purpose, tags: payload.tags, language: payload.language,
            code: payload.code, sha256: hash, runAs: payload.runAs, timeout: payload.timeout, risk: payload.risk,
            params: payload.params, currentVersion: nextVer, versions: nextVersions,
            updatedBy: 'Benjamin Skoda', updatedAt: stamp, updatedIso: iso
          });
        }));
        appendAudit('Script edited', payload.editingId, payload.name, payload.willBumpVersion ? ('Published v' + nextVer) : 'Updated metadata in place');
        showToast(payload.willBumpVersion ? ('Saved as v' + nextVer) : 'Saved metadata');
        navigate('#/scripts/' + payload.editingId);
      }
    };

    const handleRestoreVersion = (scriptId, ver) => {
      const target = scripts.find((s) => s.id === scriptId);
      if (!target) return;
      const nextNum = target.currentVersion + 1;
      const stamp = nowFullLabel();
      const parsed = target.language === 'powershell' ? M.parsePowerShellParams(ver.code) : null;
      const nextParams = parsed ? parsed.params.map((p) => ({
        name: p.name, label: p.name, kind: p.kind, displayType: p.displayType, range: p.range, choices: p.choices, defaultValue: p.defaultValue, isExpression: p.isExpression, required: p.required
      })) : target.params;
      const newVer = {
        num: nextNum, label: 'v' + nextNum, author: 'Benjamin Skoda', at: stamp,
        risk: ver.risk, runAs: ver.runAs, timeout: ver.timeout, paramNames: ver.paramNames || [],
        sha256: ver.sha256, code: ver.code, restoredFrom: ver.label
      };
      setScripts((prev) => prev.map((s) => s.id !== scriptId ? s : Object.assign({}, s, {
        currentVersion: nextNum, code: ver.code, sha256: ver.sha256, risk: ver.risk, runAs: ver.runAs, timeout: ver.timeout,
        params: nextParams, updatedBy: 'Benjamin Skoda', updatedAt: stamp, updatedIso: new Date().toISOString(),
        versions: [newVer].concat(s.versions || [])
      })));
      appendAudit('Script restored', scriptId, target.name, 'Restored ' + ver.label + ' as v' + nextNum);
      showToast('Restored ' + ver.label + ' as v' + nextNum);
    };

    const handleImportBuiltins = (catalogIds) => {
      const stamp = nowFullLabel();
      const iso = new Date().toISOString();
      const created = [];
      catalogIds.forEach((cid) => {
        const c = D.CONTROLUP_CATALOG.find((x) => x.id === cid);
        if (!c) return;
        const hash = M.sha256Hex(c.code);
        created.push({
          id: c.id, originScriptId: c.id, name: c.name, source: 'builtin', pinnedVersion: c.pinnedVersion, currentVersion: 1,
          language: c.language, risk: c.risk, runAs: c.runAs, timeout: c.timeout, tags: c.tags.slice(), purpose: c.purpose,
          enabled: true, deleted: false, updatedBy: 'ControlUp', updatedAt: stamp, updatedIso: iso,
          code: c.code, sha256: hash, params: c.params.map((p) => Object.assign({}, p)), sampleOutput: c.sampleOutput, versions: []
        });
        appendAudit('Script imported', c.id, c.name, 'Added from ControlUp library (' + c.pinnedVersion + ')');
      });
      setScripts((prev) => created.concat(prev.filter((s) => !created.some((n) => n.id === s.id))));
      showToast('Added ' + created.length + (created.length === 1 ? ' ControlUp script' : ' ControlUp scripts'));
      return created;
    };

    const handleEdgeDxCompleteImport = (items) => {
      const stamp = nowFullLabel();
      const iso = new Date().toISOString();
      const orgImported = [];
      const builtinsLinked = [];

      items.forEach((it) => {
        if (it.mode === 'builtin') {
          const c = D.CONTROLUP_CATALOG.find((x) => x.id === it.builtinId);
          if (!c) return;
          const b = {
            id: c.id, originScriptId: c.id, name: c.name, source: 'builtin', pinnedVersion: c.pinnedVersion, currentVersion: 1,
            language: c.language, risk: c.risk, runAs: c.runAs, timeout: c.timeout, tags: c.tags.slice(), purpose: c.purpose,
            enabled: true, deleted: false, updatedBy: 'ControlUp', updatedAt: stamp, updatedIso: iso,
            code: c.code, sha256: M.sha256Hex(c.code), params: c.params.map((p) => Object.assign({}, p)), sampleOutput: c.sampleOutput,
            externalOriginSource: 'edgedx', externalOriginId: it.sourceId, externalOriginHash: it.hash256, versions: []
          };
          builtinsLinked.push(b);
          appendAudit('Script migrated from Edge DX', b.id, b.name, 'Linked to ControlUp built-in ' + c.id + ' (origin: ' + it.sourceId + ')');
        } else {
          const newId = 'ORG-EDX-' + Math.floor(1000 + Math.random() * 8999);
          const hash = M.sha256Hex(it.code);
          const paramNames = it.params.map((p) => it.language === 'cmd' ? p.name : ('$' + p.name));
          const obj = {
            id: newId, name: it.name, source: 'org', currentVersion: 1,
            language: it.language, risk: it.risk, runAs: it.runAs, timeout: it.timeout,
            tags: it.tags, purpose: it.purpose, enabled: true, deleted: false,
            updatedBy: 'Benjamin Skoda', updatedAt: stamp, updatedIso: iso,
            code: it.code, sha256: hash, params: it.params,
            sampleOutput: 'Migrated Edge DX script completed cleanly.',
            externalOriginSource: 'edgedx', externalOriginId: it.sourceId, externalOriginHash: it.hash256,
            versions: [{ num: 1, label: 'v1', author: 'Benjamin Skoda', at: stamp, risk: it.risk, runAs: it.runAs, timeout: it.timeout, paramNames, sha256: hash, code: it.code }]
          };
          orgImported.push(obj);
          appendAudit('Script migrated from Edge DX', newId, obj.name, 'Imported v1 · L' + obj.risk + ' (origin: ' + it.sourceId + ')');
        }
      });

      const allCreated = orgImported.concat(builtinsLinked);
      setScripts((prev) => allCreated.concat(prev.filter((s) => !builtinsLinked.some((b) => b.id === s.id))));
      showToast('Migrated ' + allCreated.length + ' scripts from Edge DX');
      return { orgImported, builtinsLinked, allCreated };
    };

    // Global search matches across scripts + devices
    const searchMatches = React.useMemo(() => {
      const q = globalQuery.trim().toLowerCase();
      if (!q) return { scripts: [], devices: [] };
      return {
        scripts: scripts.filter((s) => !s.deleted && (s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q))).slice(0, 5),
        devices: D.ALL_DEVICES.filter((d) => d.name.toLowerCase().includes(q) || (d.user || '').toLowerCase().includes(q)).slice(0, 5)
      };
    }, [globalQuery, scripts]);

    // Active SideNav selection
    const activeNavId = route.view === 'devices' || route.view === 'device' ? 'devices'
      : route.view === 'audit' ? 'audit-log'
      : route.view === 'roles' ? 'roles'
      : route.view === 'section' ? route.sectionId
      : 'library';

    const handleSideNavClick = (id) => {
      if (id === 'library') navigate('#/scripts');
      else if (id === 'devices') navigate('#/devices');
      else if (id === 'audit-log') navigate('#/audit-log');
      else if (id === 'settings' || id === 'roles') navigate('#/settings/roles');
      else navigate('#/' + id);
    };

    const currentRoleLabel = (D.ROLE_PRESETS.find((r) => r.id === roleId) || { name: 'Custom role' }).name;
    const roleDotCls = perms.manage ? '' : (perms.runEnabled ? 'lim' : 'view');
    const activeScriptForRun = runPanel ? scripts.find((s) => s.id === runPanel.scriptId) : null;
    const activeScriptForResults = resultsPanel ? scripts.find((s) => s.id === resultsPanel.scriptId) : null;
    const activeScriptForFailed = failedPanel ? scripts.find((s) => s.id === failedPanel.scriptId) : null;
    const inspectedExec = inspectExecId ? executions.find((e) => e.id === inspectExecId) : null;
    const inspectedScript = inspectedExec ? scripts.find((s) => s.id === inspectedExec.scriptId) : null;

    // Gate entire Script Library if View scripts is turned off in Settings -> Roles
    const blockedView = !perms.view && (route.view === 'library' || route.view === 'detail' || route.view === 'author');

    return h('div', { className: 'app' }, [
      h(P.Env, { key: 'env', theme }),

      // TOPBAR
      h('header', { key: 'top', className: 'topbar' }, [
        h('div', { key: 's', className: 'topbar-start' }, [
          h('button', {
            key: 'logo', type: 'button', className: 'topbar-logo-btn', onClick: () => navigate('#/scripts')
          }, h(I.CompanyLogo, { 'aria-label': 'ControlUp', className: 'company-logo', role: 'img' })),
          h('div', { key: 'p', className: 'partner' }, [
            h(K.PulseAvatar, { key: 'a', initials: 'CU', size: 'medium' }),
            h(K.TextButton, { key: 'b', underline: false, variant: 'neutral', weight: 'bold', onClick: () => navigate('#/scripts') }, 'ControlUp Corp')
          ])
        ]),

        // Live Global Search
        h('div', {
          key: 'm', className: 'top-search-wrap',
          onBlur: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setSearchFocused(false); }
        }, [
          h(K.PulseInput, {
            key: 'in', 'aria-label': 'Global search', placeholder: 'Search scripts & devices…', prefixIcon: I.Search, size: 'small',
            value: globalQuery, onFocus: () => setSearchFocused(true), onValueChange: setGlobalQuery
          }),
          searchFocused && globalQuery.trim() ? h('div', { key: 'pop', className: 'top-search-pop' }, [
            searchMatches.scripts.length > 0 ? h('div', { key: 'sh', className: 'top-pop-hd' }, 'Scripts') : null,
            ...searchMatches.scripts.map((s) => h('button', {
              key: s.id, type: 'button', className: 'top-pop-item',
              onMouseDown: (e) => { e.preventDefault(); setGlobalQuery(''); setSearchFocused(false); navigate('#/scripts/' + s.id); }
            }, [h('span', { key: 'n' }, s.name), h('span', { key: 'r', className: 'rk-pill rk-' + s.risk }, 'L' + s.risk)])),
            searchMatches.devices.length > 0 ? h('div', { key: 'dh', className: 'top-pop-hd' }, 'Devices') : null,
            ...searchMatches.devices.map((d) => h('button', {
              key: d.id, type: 'button', className: 'top-pop-item',
              onMouseDown: (e) => { e.preventDefault(); setGlobalQuery(''); setSearchFocused(false); navigate('#/devices/' + d.id); }
            }, [h('span', { key: 'n' }, d.name), h('span', { key: 's', style: { fontSize: 11, color: 'var(--color-text-standard-tertiary)' } }, d.state)])),
            (!searchMatches.scripts.length && !searchMatches.devices.length) ? h('div', { key: 'em', style: { padding: 10, fontSize: 12, color: 'var(--color-text-standard-tertiary)' } }, 'No matches') : null
          ]) : null
        ]),

        // Right Controls: Clean Role Switcher + AI Assistant + Notifications + Help + AccountMenu (with Theme!)
        h('div', { key: 'e', className: 'topbar-end' }, [
          // Clean Role Switcher
          h('div', { key: 'rl', className: 'top-role-wrap', onClick: (e) => e.stopPropagation() }, [
            h('button', {
              key: 'b', type: 'button', className: 'top-role-btn',
              onClick: () => { setRolePopOpen((v) => !v); setNotifPopOpen(false); setHelpPopOpen(false); }
            }, [
              h('span', { key: 'd', className: 'top-role-dot ' + roleDotCls }),
              h('span', { key: 't' }, currentRoleLabel),
              h(I.ChevronDown, { key: 'c', width: 13, height: 13 })
            ]),
            rolePopOpen ? h('div', { key: 'p', className: 'top-pop' }, [
              h('div', { key: 'hd', className: 'top-pop-hd' }, 'Switch RBAC Role'),
              ...D.ROLE_PRESETS.map((r) => h('button', {
                key: r.id, type: 'button', className: 'top-pop-item' + (roleId === r.id ? ' active' : ''),
                onClick: () => { selectRolePreset(r.id); setRolePopOpen(false); showToast('Role: ' + r.name); }
              }, [r.name, roleId === r.id ? h(I.Check, { key: 'ck', width: 13, height: 13 }) : null])),
              h('div', { key: 'sep', className: 'menu-sep' }),
              h('button', { key: 'cfg', type: 'button', className: 'top-pop-item', onClick: () => { setRolePopOpen(false); navigate('#/settings/roles'); } }, 'Configure in Settings → Roles'),
              h('div', { key: 'sep2', className: 'menu-sep' }),
              h('div', { key: 'shd', className: 'top-pop-hd' }, 'Simulate UI States'),
              ...[
                ['normal', 'Normal (Live)'],
                ['loading', 'Loading skeletons'],
                ['unavailable', 'Results / History unavailable'],
                ['conflict', 'Edit 409 version conflict']
              ].map(([k, lbl]) => h('button', {
                key: k, type: 'button', className: 'top-pop-item' + (simState === k ? ' active' : ''),
                onClick: () => { setSimState(k); setRolePopOpen(false); showToast('State: ' + lbl); }
              }, [lbl, simState === k ? h(I.Check, { key: 'c', width: 13, height: 13 }) : null])),
              h('div', { key: 'sep3', className: 'menu-sep' }),
              h('button', {
                key: 'pg25', type: 'button', className: 'top-pop-item',
                onClick: () => {
                  const extra = D.createBulkPaginationScripts(M.sha256Hex);
                  setScripts((prev) => prev.concat(extra.filter((e) => !prev.some((p) => p.id === e.id))));
                  setRolePopOpen(false);
                  navigate('#/scripts');
                  showToast('Added 18 scripts (26 total) for pagination');
                }
              }, 'Add 18 scripts (test >20 paging)'),
              h('button', {
                key: 'rst', type: 'button', className: 'top-pop-item',
                onClick: () => {
                  setScripts(D.createInitialScripts(M.sha256Hex));
                  setExecutions(D.createInitialExecutions());
                  setSimState('normal');
                  setRolePopOpen(false);
                  showToast('Reset sample data');
                }
              }, 'Reset sample data')
            ]) : null
          ]),

          h(K.PulseButton, {
            key: 'ai', 'aria-pressed': aiOpen, leftIcon: P.SparkIcon, size: 'medium', variant: 'standard-ghost',
            onClick: () => setAiOpen((v) => !v)
          }, 'AI Assistant'),

          // Notifications popover
          h('div', { key: 'nw', className: 'top-role-wrap', onClick: (e) => e.stopPropagation() }, [
            h(K.PulseIconButton, {
              key: 'n', 'aria-label': 'Recent activity', icon: I.AlertBell, variant: 'standard-ghost',
              onClick: () => { setNotifPopOpen((v) => !v); setRolePopOpen(false); setHelpPopOpen(false); }
            }),
            notifPopOpen ? h('div', { key: 'p', className: 'top-pop', style: { minWidth: 300 } }, [
              h('div', { key: 'hd', className: 'top-pop-hd' }, 'Recent Script Activity'),
              ...auditLog.slice(0, 5).map((a) => h('button', {
                key: a.id, type: 'button', className: 'top-pop-item',
                style: { flexDirection: 'column', alignItems: 'flex-start', gap: 2 },
                onClick: () => { setNotifPopOpen(false); if (a.targetId) navigate('#/scripts/' + a.targetId); }
              }, [
                h('strong', { key: 't', style: { fontSize: 12 } }, a.activity + ' · ' + a.targetName),
                h('span', { key: 'm', style: { fontSize: 11, color: 'var(--color-text-standard-tertiary)' } }, a.at + ' · ' + a.actor)
              ])),
              h('div', { key: 'sep', className: 'menu-sep' }),
              h('button', { key: 'all', type: 'button', className: 'top-pop-item', onClick: () => { setNotifPopOpen(false); navigate('#/audit-log'); } }, 'Open Audit logs →')
            ]) : null
          ]),

          // Help popover (keyboard shortcuts)
          h('div', { key: 'hw', className: 'top-role-wrap', onClick: (e) => e.stopPropagation() }, [
            h(K.PulseIconButton, {
              key: 'h', 'aria-label': 'Keyboard shortcuts', icon: I.CircleQuestionMark, variant: 'standard-ghost',
              onClick: () => { setHelpPopOpen((v) => !v); setRolePopOpen(false); setNotifPopOpen(false); }
            }),
            helpPopOpen ? h('div', { key: 'p', className: 'top-pop', style: { minWidth: 260, padding: 10, gap: 6 } }, [
              h('div', { key: 'hd', className: 'top-pop-hd', style: { padding: 0 } }, 'Script Library Shortcuts'),
              ...[['/', 'Focus search'], ['j / k', 'Move row selection'], ['Enter', 'Open selected script'], ['r', 'Run selected script'], ['n', 'Add new script'], ['Esc', 'Close menus / clear focus']].map(([k, d]) =>
                h('div', { key: k, style: { display: 'flex', justifyContent: 'space-between', fontSize: 12 } }, [
                  h('kbd', { className: 'mono', style: { padding: '1px 5px', background: 'var(--color-fill-surface-tertiary)', borderRadius: 4 } }, k),
                  h('span', { style: { color: 'var(--color-text-standard-secondary)' } }, d)
                ])
              )
            ]) : null
          ]),

          h(P.AccountMenu, { key: 'ac', theme, onTheme: setTheme })
        ])
      ]),

      // SHELL BODY: SideNav + Main Content + AI Assistant
      h('div', { key: 'body', className: 'shell-body' }, [
        h('div', { key: 'nav', className: 'nav-host' },
          h(K.SideNav, {
            ariaLabel: 'Main navigation',
            drillDownViews: ['settings'],
            initiallyExpanded: ['operations'],
            open: navOpen,
            onOpenChange: setNavOpen,
            onItemClick: handleSideNavClick
          }, [
            h(K.SideNav.View, { key: 'main', id: 'main' }, [
              h(K.SideNav.List, { key: 'm' }, P.navRmm.main.map((g) => g.items
                ? h(K.SideNav.Group, { key: g.id, icon: g.icon, id: g.id, label: g.label }, g.items.map((o) => h(K.SideNav.SubItem, { key: o.id, id: o.id, label: o.label, selected: activeNavId === o.id })))
                : h(K.SideNav.Item, { key: g.id, icon: g.icon, id: g.id, label: g.label, selected: activeNavId === g.id })
              )),
              h(K.SideNav.Separator, { key: 'sep' }),
              h(K.SideNav.Footer, { key: 'f' }, P.navRmm.footer.map((g) => g.items
                ? h(K.SideNav.Group, { key: g.id, icon: g.icon, id: g.id, label: g.label }, g.items.map((o) => h(K.SideNav.SubItem, { key: o.id, id: o.id, label: o.label, selected: activeNavId === o.id })))
                : h(K.SideNav.Item, { key: g.id, icon: g.icon, id: g.id, label: g.label, selected: activeNavId === g.id })
              ))
            ]),
            h(K.SideNav.View, { key: 'set', id: 'settings' }, [
              h(K.SideNav.Back, { key: 'bk' }, 'Back to main menu'),
              h(K.SideNav.List, { key: 'sl' }, P.navRmm.settingsMain.map((g) =>
                h(K.SideNav.Group, { key: g.id, id: g.id, label: g.label }, g.items.map((o) => h(K.SideNav.SubItem, { key: o.id, id: o.id, label: o.label, selected: activeNavId === o.id })))
              ))
            ])
          ])
        ),

        h('main', { key: 'main', className: 'content' + (route.view === 'author' ? ' no-scroll' : '') },
          blockedView ? h('div', { className: 'pg-wrap' },
            h('div', { className: 'card' },
              h('div', { className: 'empty-box' }, [
                h('h2', { key: 't', className: 'empty-title' }, 'No Script Library access'),
                h('span', { key: 'm' }, 'Your current role has View scripts disabled.'),
                h(K.PulseButton, { key: 'b', variant: 'standard-primary', onClick: () => navigate('#/settings/roles') }, 'Edit permissions in Settings → Roles')
              ])
            )
          ) :
          route.view === 'library' ? h(global.SLViewLibrary.ScriptLibraryView, {
            scripts, executions, perms, simState, onRetry: () => { setSimState('normal'); showToast('Reconnected to results service'); },
            initialTagFilter: pendingTagFilter, onClearInitialTag: () => setPendingTagFilter(''),
            onOpenScript: (id) => navigate('#/scripts/' + id),
            onOpenScriptSucceeded: (id, period) => navigate('#/scripts/' + id + '?tab=history&status=succeeded' + (period ? ('&from=' + encodeURIComponent(period.from) + '&to=' + encodeURIComponent(period.to)) : '')),
            onNewScript: () => navigate('#/scripts/new'),
            onEditScript: (id) => navigate('#/scripts/' + id + '/edit'),
            onOpenCatalog: () => setCatalogOpen(true),
            onOpenEdgeDx: () => setEdgeDxOpen(true),
            onRunScript: (id) => setRunPanel({ scriptId: id, deviceIds: null }),
            onOpenFailedRuns: (id, period) => setFailedPanel({ scriptId: id, period: period || null }),
            onToggleEnabled: handleToggleEnabled,
            onDeleteScript: handleDeleteScript,
            onOpenAudit: (id) => navigate('#/audit-log?target=' + encodeURIComponent(id)),
            onResetDemo: () => { setScripts(D.createInitialScripts(M.sha256Hex)); setExecutions(D.createInitialExecutions()); setSimState('normal'); showToast('Restored sample scripts'); },
            onToast: showToast
          }) :
          route.view === 'detail' ? h(global.SLViewDetail.ScriptDetailView, {
            script: scripts.find((s) => s.id === route.id) || null,
            executions, perms, simState, onRetry: () => { setSimState('normal'); showToast('Reloaded history'); },
            initialTab: route.tab, initialStatus: route.status, initialFrom: route.from, initialTo: route.to,
            onBack: () => navigate('#/scripts'),
            onEdit: (id) => navigate('#/scripts/' + id + '/edit'),
            onRun: (id) => setRunPanel({ scriptId: id, deviceIds: null }),
            onOpenFailedRuns: (id, period) => setFailedPanel({ scriptId: id, period: period || null }),
            onToggleEnabled: handleToggleEnabled,
            onDeleteScript: handleDeleteScript,
            onRestoreVersion: handleRestoreVersion,
            onOpenAudit: (id) => navigate('#/audit-log?target=' + encodeURIComponent(id)),
            onOpenDevice: (devId) => navigate('#/devices/' + encodeURIComponent(devId)),
            onInspectExecution: (execId) => setInspectExecId(execId),
            onToast: showToast
          }) :
          route.view === 'author' ? h(global.SLViewAuthor.ScriptAuthorView, {
            mode: route.mode,
            script: route.mode === 'edit' ? (scripts.find((s) => s.id === route.id) || null) : null,
            allScripts: scripts, perms, simState, onClearConflict: () => setSimState('normal'),
            onCancel: () => route.mode === 'edit' && route.id ? navigate('#/scripts/' + route.id) : navigate('#/scripts'),
            onSave: handleSaveAuthor,
            onOpenScript: (id) => navigate('#/scripts/' + id),
            onToast: showToast
          }) :
          route.view === 'devices' ? h(global.SLViewDevices.DevicesListView, {
            executions, perms, onOpenDevice: (devId) => navigate('#/devices/' + encodeURIComponent(devId))
          }) :
          route.view === 'device' ? h(global.SLViewDevices.DeviceDetailView, {
            deviceId: route.id, scripts, executions, perms, simState, onRetry: () => { setSimState('normal'); showToast('Reloaded device history'); },
            onBack: () => navigate('#/devices'),
            onOpenScript: (id) => navigate('#/scripts/' + id),
            onInspectExecution: (execId) => setInspectExecId(execId),
            onSubmitRun: handleSubmitRun,
            onCancelExecution: handleCancelExecution,
            onRunScriptWithDevice: (scriptId, devId) => setRunPanel({ scriptId, deviceIds: [devId] }),
            onToast: showToast
          }) :
          route.view === 'audit' ? h(global.SLViewAuditRoles.AuditLogsView, {
            auditLog, scripts, perms, targetFilterId: route.target,
            onClearTargetFilter: () => navigate('#/audit-log'),
            onOpenScript: (id) => navigate('#/scripts/' + id),
            onToast: showToast
          }) :
          route.view === 'roles' ? h(global.SLViewAuditRoles.RolesSettingsView, {
            roleId, perms,
            onSelectPreset: selectRolePreset,
            onUpdatePerms: (next) => { setRoleId('custom'); setPerms(next); },
            onBackToScripts: () => navigate('#/scripts'),
            onToast: showToast
          }) :
          // Clean hub for secondary DEX navigation destinations
          h('div', { className: 'pg-wrap' },
            h('div', { className: 'card' },
              h('div', { className: 'empty-box' }, [
                h('h2', { key: 't', className: 'empty-title' }, 'ControlUp DEX · ' + (route.sectionId || 'Workspace')),
                h('span', { key: 'm' }, 'Jump directly into the wired Script Library screens:'),
                h('div', { key: 'acts', style: { display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' } }, [
                  h(K.PulseButton, { key: 's', variant: 'standard-primary', onClick: () => navigate('#/scripts') }, 'Script Library'),
                  h(K.PulseButton, { key: 'd', variant: 'standard-secondary', onClick: () => navigate('#/devices') }, 'Devices'),
                  h(K.PulseButton, { key: 'a', variant: 'standard-secondary', onClick: () => navigate('#/audit-log') }, 'Audit logs'),
                  h(K.PulseButton, { key: 'r', variant: 'standard-secondary', onClick: () => navigate('#/settings/roles') }, 'Settings → Roles')
                ])
              ])
            )
          )
        ),

        aiOpen ? h(P.AssistantPanel, { key: 'ai', glow: 'fixed-bottom', onClose: () => setAiOpen(false) }) : null
      ]),

      // GLOBAL OVERLAYS (Side Panels & Modals)
      h(global.SLRunPanels.RunScriptSidePanel, {
        key: 'rp', isOpen: !!runPanel, script: activeScriptForRun,
        initialDeviceIds: runPanel && runPanel.deviceIds, perms,
        onClose: () => setRunPanel(null),
        onSubmitRun: handleSubmitRun
      }),

      h(global.SLRunPanels.RunResultsSidePanel, {
        key: 'rr', isOpen: !!resultsPanel,
        runId: resultsPanel && resultsPanel.runId,
        script: activeScriptForResults, executions, perms,
        onClose: () => setResultsPanel(null),
        onOpenDevice: (devId) => navigate('#/devices/' + encodeURIComponent(devId)),
        onOpenHistory: (sid) => navigate('#/scripts/' + sid + '?tab=history'),
        onRerunFailed: (sc, devIds) => { setResultsPanel(null); setRunPanel({ scriptId: sc.id, deviceIds: devIds }); },
        onCancelRun: handleCancelRun,
        onCancelExecution: handleCancelExecution,
        onToast: showToast
      }),

      h(global.SLRunPanels.FailedRunsSidePanel, {
        key: 'fr', isOpen: !!failedPanel,
        script: activeScriptForFailed, period: failedPanel && failedPanel.period, executions, perms,
        onClose: () => setFailedPanel(null),
        onOpenDevice: (devId) => navigate('#/devices/' + encodeURIComponent(devId)),
        onOpenHistory: (sid) => {
          const p = failedPanel && failedPanel.period;
          navigate('#/scripts/' + sid + '?tab=history' + (p ? ('&from=' + encodeURIComponent(p.from) + '&to=' + encodeURIComponent(p.to)) : ''));
        },
        onRerunFailed: (sc, devIds) => { setFailedPanel(null); setRunPanel({ scriptId: sc.id, deviceIds: devIds }); },
        onToast: showToast
      }),

      h(global.SLRunPanels.ExecutionDetailDrawer, {
        key: 'ed', execution: inspectedExec, script: inspectedScript,
        onClose: () => setInspectExecId(null),
        onOpenScript: (sid) => navigate('#/scripts/' + sid),
        onOpenDevice: (devId) => navigate('#/devices/' + encodeURIComponent(devId)),
        onCancelExecution: handleCancelExecution,
        onToast: showToast
      }),

      h(global.SLModals.ControlUpCatalogModal, {
        key: 'cat', isOpen: catalogOpen, existingScripts: scripts,
        onClose: () => setCatalogOpen(false),
        onImportBuiltins: handleImportBuiltins,
        onOpenScript: (sid) => navigate('#/scripts/' + sid)
      }),

      h(global.SLModals.EdgeDxMigrationWorkbench, {
        key: 'edx', isOpen: edgeDxOpen, existingScripts: scripts, edgeDxSource,
        onUploadSource: setEdgeDxSource,
        onClose: () => setEdgeDxOpen(false),
        onCompleteImport: handleEdgeDxCompleteImport,
        onOpenScript: (sid) => navigate('#/scripts/' + sid),
        onFilterMigrated: () => { setPendingTagFilter('migrated-from-edgedx'); navigate('#/scripts'); },
        onToast: showToast
      }),

      // Toast
      toast ? h('div', { key: 'toast', className: 'app-toast', role: 'status' }, [
        h(I.Check, { key: 'i', width: 15, height: 15 }),
        h('span', { key: 't' }, toast)
      ]) : null
    ]);
  }

  global.SLApp = { App: App };
})(window);
