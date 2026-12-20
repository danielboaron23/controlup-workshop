
(function () {
  const h = (...args) => window.React.createElement(...args);

  // =========================================================================
  // DX + AX shared test-id helpers (Pulse dataTestId + standard data-testid)
  // =========================================================================
  const tid = (id) => ({ 'data-testid': id, 'data-test-id': id });
  const ptid = (id) => ({ dataTestId: id, 'data-testid': id });

  // Deep-link URL query parsing (JUP-726 AC #7: shareable / reloadable panel state)
  const INITIAL_QUERY = (function () {
    try {
      const q = new URLSearchParams(window.location.search || '');
      return {
        view: q.get('view') || 'failed',
        script: q.get('script') || 'GSL-100231',
        tab: q.get('tab') || 'failed',
        state: q.get('state') || null
      };
    } catch (e) {
      return { view: 'failed', script: 'GSL-100231', tab: 'failed', state: null };
    }
  })();

  // =========================================================================
  // Pure domain models (framework-agnostic, portable directly to dex-scripts-client)
  // Covers JUP-725, JUP-726, JUP-753, JUP-755, JUP-756, JUP-778, JUP-784, JUP-856, AGE-212
  // =========================================================================
  const MAX_DEVICES = 50;
  const INLINE_THRESHOLD = 5;
  const HISTORY_PAGE_SIZE = 20;

  const RISK = [
    { level: 0, key: 'read_only', label: 'Inspects only', desc: 'Reads device state; changes nothing.', variant: 'neutral-secondary' },
    { level: 1, key: 'user_context', label: "Changes this user's profile", desc: "Only the signed-in user's own files or settings.", variant: 'neutral-secondary' },
    { level: 2, key: 'service_restart', label: 'Restarts services', desc: 'Stops, starts or restarts Windows services.', variant: 'warning-secondary' },
    { level: 3, key: 'disruptive', label: 'Changes device settings', desc: 'Registry, network, drivers or installed software for the whole device.', variant: 'urgent-secondary' },
    { level: 4, key: 'device_restart', label: 'Restarts the device', desc: 'Reboots or shuts down the device.', variant: 'destructive-secondary' },
    { level: 5, key: 'security_sensitive', label: 'Changes security controls', desc: 'Accounts, permissions, firewall, antivirus or certificates.', variant: 'destructive-secondary' }
  ];

  // Canonical AGE-212 execution states + JUP-755 aggregate predicates
  const EXECUTION_STATES = Object.freeze([
    { state: 'succeeded', label: 'Succeeded', badge: 'success-secondary', dot: 'is-succeeded', group: 'ok', countsAsSuccess: true, countsAsFailure: false, active: false },
    { state: 'failed', label: 'Failed', badge: 'destructive-secondary', dot: 'is-failed', group: 'fail', countsAsSuccess: false, countsAsFailure: true, active: false },
    { state: 'timed_out', label: 'Timed out', badge: 'destructive-secondary', dot: 'is-timed_out', group: 'fail', countsAsSuccess: false, countsAsFailure: true, active: false },
    { state: 'running', label: 'Running', badge: 'standard-secondary', dot: 'is-running', group: 'active', countsAsSuccess: false, countsAsFailure: false, active: true },
    { state: 'delivered', label: 'Delivered', badge: 'standard-secondary', dot: 'is-delivered', group: 'active', countsAsSuccess: false, countsAsFailure: false, active: true },
    { state: 'queued', label: 'Queued', badge: 'neutral-secondary', dot: 'is-queued', group: 'neutral', countsAsSuccess: false, countsAsFailure: false, active: true },
    { state: 'skipped', label: 'Skipped', badge: 'warning-secondary', dot: 'is-skipped', group: 'warn', countsAsSuccess: false, countsAsFailure: false, active: false },
    { state: 'cancelled', label: 'Cancelled', badge: 'neutral-secondary', dot: 'is-cancelled', group: 'neutral', countsAsSuccess: false, countsAsFailure: false, active: false },
    { state: 'expired', label: 'Expired', badge: 'warning-secondary', dot: 'is-expired', group: 'warn', countsAsSuccess: false, countsAsFailure: false, active: false }
  ]);
  const EXECUTION_STATE_BY_KEY = Object.fromEntries(EXECUTION_STATES.map((s) => [s.state, s]));

  const SCRIPTS = [
    {
      id: 'GSL-100301', name: 'Check BitLocker status', scope: 'builtin', language: 'PowerShell', risk: 0,
      tags: ['Security', 'Compliance'], author: 'ControlUp', updated: '4d ago', lastRun: '5d ago', ok: 9, fail: 0,
      runAs: 'System', timeout: 120, params: [],
      sampleOutput: '[{"MountPoint":"C:","ProtectionStatus":"On","EncryptionMethod":"XtsAes256","KeyProtector":"Tpm,RecoveryPassword"}]',
      code: ['Get-BitLockerVolume | Select-Object MountPoint,', '    ProtectionStatus, EncryptionMethod, KeyProtector |', '    ConvertTo-Json -Compress']
    },
    {
      id: 'GSL-100231', name: 'Clear Teams cache', scope: 'builtin', language: 'PowerShell', risk: 1,
      tags: ['Teams', 'Troubleshooting', 'VDI'], author: 'ControlUp', updated: '3w ago', lastRun: '2h ago', ok: 3, fail: 5,
      runAs: 'Logged-on user', timeout: 300,
      params: [
        { name: 'ProfilePath', label: 'Teams cache path', type: 'expression', defaultValue: '$env:LOCALAPPDATA\\Microsoft\\Teams', required: false },
        { name: 'MaxAgeDays', label: 'Older than (days)', type: 'number', min: 1, max: 90, defaultValue: '7', required: true },
        { name: 'CleanupMode', label: 'Cleanup scope', type: 'select', options: ['Standard', 'Full reset', 'Logs only'], defaultValue: 'Standard', required: true },
        { name: 'IncludeClassic', label: 'Include classic Teams cache', type: 'switch', defaultValue: true, required: false }
      ],
      sampleOutput: 'Stopped ms-teams.exe (PID 14820)\nCleared 412 cached files (184.6 MB reclaimed).',
      code: [
        'param(', '    [string]$ProfilePath = "$env:LOCALAPPDATA\\Microsoft\\Teams",',
        '    [ValidateRange(1,90)][int]$MaxAgeDays = 7,',
        '    [ValidateSet("Standard","Full reset","Logs only")][string]$CleanupMode = "Standard",',
        '    [switch]$IncludeClassic', ')',
        'Get-Process -Name "ms-teams","Teams" -ErrorAction SilentlyContinue | Stop-Process -Force',
        '$cutoff = (Get-Date).AddDays(-$MaxAgeDays)',
        'Get-ChildItem -Path $ProfilePath -Recurse -File | Where-Object LastWriteTime -lt $cutoff | Remove-Item -Force'
      ]
    },
    {
      id: 'GSL-100112', name: 'Restart Print Spooler', scope: 'builtin', language: 'PowerShell', risk: 2,
      tags: ['Printing', 'Troubleshooting'], author: 'ControlUp', updated: '5d ago', lastRun: '2h ago', ok: 8, fail: 0,
      runAs: 'System', timeout: 180,
      params: [{ name: 'RemoveSpoolFiles', label: 'Remove stuck spool files', type: 'switch', defaultValue: false, required: false }],
      sampleOutput: 'Print Spooler stopped.\nPrint Spooler started (Status: Running).',
      code: ['param([switch]$RemoveSpoolFiles)', 'Stop-Service -Name Spooler -Force', 'if ($RemoveSpoolFiles) { Remove-Item "$env:SystemRoot\\System32\\spool\\PRINTERS\\*" -Force -ErrorAction SilentlyContinue }', 'Start-Service -Name Spooler', 'Write-Output "Print Spooler restarted"']
    },
    {
      id: 'GSL-ORG-2019', name: 'Set DNS servers', scope: 'org', version: 'v4', language: 'PowerShell', risk: 3,
      tags: ['Network', 'Troubleshooting'], author: 'Avi Peretz', updated: '2d ago', lastRun: '3h ago', ok: 4, fail: 2,
      runAs: 'System', timeout: 300,
      params: [
        { name: 'PrimaryDns', label: 'Primary DNS server', type: 'text', placeholder: '10.0.0.53', defaultValue: '', required: true },
        { name: 'FlushDns', label: 'Flush DNS cache', type: 'switch', defaultValue: true, required: false }
      ],
      sampleOutput: 'Updated DNS on Ethernet0 to 10.0.0.53\nDNS resolver cache flushed.',
      code: ['param([Parameter(Mandatory)][string]$PrimaryDns, [switch]$FlushDns)', '$nic = Get-NetAdapter | Where-Object Status -eq "Up" | Select-Object -First 1', 'Set-DnsClientServerAddress -InterfaceIndex $nic.ifIndex -ServerAddresses @($PrimaryDns)', 'if ($FlushDns) { Clear-DnsClientCache }', 'Write-Output "Updated DNS on $($nic.Name) to $PrimaryDns"']
    },
    {
      id: 'GSL-ORG-2060', name: 'Restart device with user warning', scope: 'org', version: 'v2', language: 'PowerShell', risk: 4,
      tags: ['Maintenance'], author: 'Maya Chen', updated: '18h ago', lastRun: '2d ago', ok: 0, fail: 1,
      runAs: 'System', timeout: 600,
      params: [
        { name: 'DelayMinutes', label: 'Delay (minutes)', type: 'number', min: 1, max: 60, defaultValue: '10', required: true },
        { name: 'Message', label: 'User message', type: 'text', defaultValue: 'IT maintenance requires a restart shortly.', required: true }
      ],
      sampleOutput: 'Restart scheduled in 10 minute(s).',
      code: ['param([ValidateRange(1,60)][int]$DelayMinutes = 10, [Parameter(Mandatory)][string]$Message)', '$sec = $DelayMinutes * 60', 'shutdown.exe /r /t $sec /c $Message', 'Write-Output "Restart scheduled in $DelayMinutes minute(s)"']
    },
    {
      id: 'GSL-ORG-2041', name: 'Rotate local admin password', scope: 'org', version: 'v7', language: 'PowerShell', risk: 5,
      tags: ['Security'], author: 'Dana Cohen', updated: '2d ago', lastRun: '30m ago', ok: 6, fail: 0,
      runAs: 'System', timeout: 120,
      params: [{ name: 'VaultSecretName', label: 'Vault secret name', type: 'text', placeholder: 'corp-local-admin', defaultValue: '', required: true }],
      sampleOutput: 'Local Administrator password rotated (24 chars) and escrowed.',
      code: ['param([Parameter(Mandatory)][string]$VaultSecretName)', '$pwd = -join ((33..126) | Get-Random -Count 24 | ForEach-Object { [char]$_ })', 'Set-LocalUser -Name "Administrator" -Password (ConvertTo-SecureString $pwd -AsPlainText -Force)', 'Write-Output "Password rotated and escrowed to $VaultSecretName"']
    }
  ];

  const BASE_DEVICES = [
    { id: 'FIN-LT-0457', name: 'FIN-LT-0457', state: 'online', hasUser: true, os: 'Windows 11', agentOne: true },
    { id: 'HR-LT-0201', name: 'HR-LT-0201', state: 'online', hasUser: true, os: 'Windows 11', agentOne: true },
    { id: 'OPS-WS-0112', name: 'OPS-WS-0112', state: 'online', hasUser: false, os: 'Windows 11', agentOne: true },
    { id: 'ENG-WS-0220', name: 'ENG-WS-0220', state: 'offline', hasUser: false, os: 'Windows 11', agentOne: true },
    { id: 'SALES-LT-0033', name: 'SALES-LT-0033', state: 'offline', hasUser: false, os: 'Windows 10', agentOne: true },
    { id: 'MAC-MBP-009', name: 'MAC-MBP-009', state: 'ineligible', reason: 'macOS', hasUser: true, os: 'macOS 15', agentOne: true },
    { id: 'LAB-OLD-003', name: 'LAB-OLD-003', state: 'ineligible', reason: 'No Agent ONE', hasUser: true, os: 'Windows 10', agentOne: false },
    { id: 'SUP-DT-0098', name: 'SUP-DT-0098', state: 'online', hasUser: true, os: 'Windows 11', agentOne: true },
    { id: 'LEG-LT-0012', name: 'LEG-LT-0012', state: 'online', hasUser: true, os: 'Windows 11', agentOne: true },
    { id: 'MKT-LT-0075', name: 'MKT-LT-0075', state: 'online', hasUser: false, os: 'Windows 11', agentOne: true }
  ];
  const ALL_DEVICES = BASE_DEVICES.slice();
  for (let i = 1; i <= 50; i++) {
    const num = String(i).padStart(3, '0');
    ALL_DEVICES.push({ id: 'CORP-PC-' + num, name: 'CORP-PC-' + num, state: i % 7 === 0 ? 'offline' : 'online', hasUser: i % 5 !== 0, os: 'Windows 11', agentOne: true });
  }
  const DEVICE_BY_ID = Object.fromEntries(ALL_DEVICES.map((d) => [d.id, d]));
  const DEFAULT_SELECTED = ['FIN-LT-0457', 'HR-LT-0201', 'OPS-WS-0112', 'ENG-WS-0220'];

  // Pure Run Panel & Run Results domain model
  const RunPanelModel = Object.freeze({
    MAX_DEVICES,
    INLINE_THRESHOLD,
    EXECUTION_STATES,
    EXECUTION_STATE_BY_KEY,

    getDeviceReadiness(d, isUserContext) {
      if (d.state === 'ineligible') return 'ineligible';
      if (d.state === 'offline') return 'offline';
      if (isUserContext && !d.hasUser) return 'no_user';
      return 'online';
    },

    computeTargetSummary(ids, isUserContext, byId) {
      const lookup = byId || DEVICE_BY_ID;
      const devices = ids.map((id) => lookup[id]).filter(Boolean);
      const runNow = [], offline = [], noUser = [], ineligible = [];
      devices.forEach((d) => {
        const r = RunPanelModel.getDeviceReadiness(d, isUserContext);
        if (r === 'ineligible') ineligible.push(d);
        else if (r === 'offline') offline.push(d);
        else if (r === 'no_user') noUser.push(d);
        else runNow.push(d);
      });
      const eligible = runNow.concat(offline, noUser);
      return {
        devices, eligible, runNow, offline, noUser, ineligible,
        runnableCount: eligible.length,
        allOnlineNoUser: isUserContext && eligible.length > 0 && runNow.length === 0 && offline.length === 0 && noUser.length > 0
      };
    },

    parseHostnamePaste(text, currentIds, catalog, maxDevices) {
      const limit = maxDevices || MAX_DEVICES;
      const tokens = String(text || '').split(/[\r\n,;\t]+/).map((s) => s.trim()).filter(Boolean);
      if (tokens.length < 2) return null;
      const next = currentIds.slice();
      const counts = { added: 0, already: 0, ineligible: 0, capped: 0, notFound: 0 };
      const byName = new Map(catalog.map((d) => [d.name.toLowerCase(), d]));
      tokens.forEach((tok) => {
        const dev = byName.get(tok.toLowerCase());
        if (!dev) { counts.notFound++; return; }
        if (dev.state === 'ineligible') { counts.ineligible++; return; }
        if (next.includes(dev.id)) { counts.already++; return; }
        if (next.length >= limit) { counts.capped++; return; }
        next.push(dev.id);
        counts.added++;
      });
      const parts = [];
      if (counts.added) parts.push('+' + counts.added + ' added');
      if (counts.already) parts.push(counts.already + ' selected');
      if (counts.ineligible) parts.push(counts.ineligible + ' not eligible');
      if (counts.capped) parts.push(counts.capped + ' over ' + limit);
      if (counts.notFound) parts.push(counts.notFound + ' not found');
      return { nextIds: next, counts, note: parts.join(' · ') || 'No matches' };
    },

    orderParams(params) {
      const rank = (p) => (p.type === 'expression' ? 2 : p.required ? 0 : 1);
      return (params || []).slice().sort((a, b) => rank(a) - rank(b));
    },

    validateParams(script, values, touched) {
      const visibleErrors = {};
      const fieldValid = {};
      let hasError = false;
      let edited = false;
      if (!script) return { visibleErrors, fieldValid, hasError, edited };
      script.params.forEach((p) => {
        const val = values[p.name] !== undefined ? values[p.name] : p.defaultValue;
        if (val !== p.defaultValue) edited = true;
        if (p.type === 'expression' || p.type === 'switch') { fieldValid[p.name] = true; return; }
        const s = String(val ?? '').trim();
        let valid = true;
        if (p.required && !s) {
          valid = false; hasError = true;
          if (touched[p.name]) visibleErrors[p.name] = 'Required';
        } else if (p.type === 'number' && s) {
          const n = Number(s);
          if (Number.isNaN(n) || !Number.isInteger(n)) {
            valid = false; hasError = true; visibleErrors[p.name] = 'Whole number';
          } else if ((p.min !== undefined && n < p.min) || (p.max !== undefined && n > p.max)) {
            valid = false; hasError = true; visibleErrors[p.name] = p.min + '–' + p.max;
          }
        }
        fieldValid[p.name] = valid;
      });
      return { visibleErrors, fieldValid, hasError, edited };
    },

    getBlockedReason({ script, deleted, aboveCeiling, runnableCount, hasParamError, typedMatch }) {
      if (!script) return 'none';
      if (deleted) return 'deleted';
      if (aboveCeiling) return 'above_ceiling';
      if (runnableCount === 0) return 'no_targets';
      if (hasParamError) return 'invalid_params';
      if (!typedMatch) return 'confirm_name';
      return 'none';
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
      EXECUTION_STATES.forEach((s) => { byState[s.state] = 0; });
      let aggregateSucceeded = 0, aggregateFailed = 0, activeCount = 0, warnCount = 0, neutralCount = 0;
      (rows || []).forEach((r) => {
        const meta = EXECUTION_STATE_BY_KEY[r.state];
        if (!meta) return;
        byState[r.state]++;
        if (meta.countsAsSuccess) aggregateSucceeded++;
        if (meta.countsAsFailure) aggregateFailed++;
        if (meta.active) activeCount++;
        if (meta.group === 'warn') warnCount++;
        if (meta.group === 'neutral') neutralCount++;
      });
      return {
        total: (rows || []).length,
        byState,
        aggregateSucceeded,
        aggregateFailed,
        activeCount,
        warnCount,
        neutralCount,
        allSkipped: (rows || []).length > 0 && byState.skipped === (rows || []).length
      };
    }
  });

  // Pure Failed Runs History domain model (JUP-726 / JUP-756 / JUP-778 / XD-812)
  const FailedRunsModel = Object.freeze({
    getFailureReasonKey(r) {
      const st = EXECUTION_STATE_BY_KEY[r.state];
      if (!st || !st.countsAsFailure) return null;
      const code = r.exitCode !== null && r.exitCode !== undefined ? 'exit:' + r.exitCode : 'state:' + r.state;
      const firstLine = (r.failureReason || (r.stderr ? String(r.stderr).split(/\r?\n/)[0] : '') || st.label).trim();
      return code + '|' + firstLine;
    },

    // Context-aware failure reason grouping (respects active exactState filter; never fabricates exit codes)
    groupFailureReasons(rows, exactState) {
      const map = new Map();
      (rows || []).forEach((r) => {
        if (exactState && r.state !== exactState) return;
        const key = FailedRunsModel.getFailureReasonKey(r);
        if (!key) return;
        const cur = map.get(key);
        if (cur) {
          cur.count++;
        } else {
          const hasExit = r.exitCode !== null && r.exitCode !== undefined;
          const label = (r.failureReason || (r.stderr ? String(r.stderr).split(/\r?\n/)[0] : '') || EXECUTION_STATE_BY_KEY[r.state].label).trim();
          map.set(key, {
            key,
            codeLabel: hasExit ? 'Exit ' + r.exitCode : EXECUTION_STATE_BY_KEY[r.state].label,
            label,
            count: 1
          });
        }
      });
      return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    },

    filterExecutions(rows, { tab, exactState, reasonKey, query }) {
      const q = (query || '').trim().toLowerCase();
      return (rows || []).filter((r) => {
        const st = EXECUTION_STATE_BY_KEY[r.state];
        if (!st) return false;
        if (tab === 'failed' && !st.countsAsFailure) return false;
        if (tab === 'succeeded' && !st.countsAsSuccess) return false;
        if (exactState && r.state !== exactState) return false;
        if (reasonKey && FailedRunsModel.getFailureReasonKey(r) !== reasonKey) return false;
        if (q) {
          const hay = [r.device, r.initiator, r.executionId, r.runId, r.failureReason].filter(Boolean).join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    },

    // Extracts deduplicated eligible device IDs from matching failed/timed_out executions (capped at 50)
    getRerunTargetIds(rows, { exactState, reasonKey, query, maxDevices }) {
      const limit = maxDevices || MAX_DEVICES;
      const scoped = FailedRunsModel.filterExecutions(rows, { tab: 'failed', exactState, reasonKey, query });
      const seen = new Set();
      const ids = [];
      scoped.forEach((r) => {
        if (seen.has(r.device) || !DEVICE_BY_ID[r.device] || DEVICE_BY_ID[r.device].state === 'ineligible') return;
        seen.add(r.device);
        if (ids.length < limit) ids.push(r.device);
      });
      return ids;
    }
  });

  window.__RUN_PANEL_MODEL__ = RunPanelModel;
  window.__FAILED_RUNS_MODEL__ = FailedRunsModel;

  // Deterministic 9-state post-run demo (XD-831 / JUP-784)
  function buildNineStateRun(script) {
    const sc = script || SCRIPTS[1];
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return {
      runId: 'RUN-482910',
      script: sc,
      acceptedAt: now,
      rows: [
        { executionId: 'EX-904101', runId: 'RUN-482910', device: 'FIN-LT-0457', state: 'succeeded', startedAt: now, duration: '1.4s', exitCode: 0, failureReason: null, stdout: sc.sampleOutput, stderr: null, outputTruncated: true, outputState: 'available' },
        { executionId: 'EX-904102', runId: 'RUN-482910', device: 'HR-LT-0201', state: 'failed', startedAt: now, duration: '2.8s', exitCode: 1, failureReason: 'Access denied removing locked cache file', stdout: 'Stopped ms-teams.exe (PID 14820)', stderr: "Remove-Item : Access to the path 'Cache_Data\\data_1' is denied.\nAt line:9 char:62", outputTruncated: false, outputState: 'available' },
        { executionId: 'EX-904103', runId: 'RUN-482910', device: 'SUP-DT-0098', state: 'timed_out', startedAt: now, duration: (sc.timeout || 300) + 's', exitCode: null, failureReason: (sc.timeout || 300) + 's limit · process terminated', stdout: 'Waiting for Teams process lock to release…', stderr: null, outputTruncated: false, outputState: 'available' },
        { executionId: 'EX-904104', runId: 'RUN-482910', device: 'LEG-LT-0012', state: 'running', startedAt: now, duration: null, exitCode: null, failureReason: null, stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
        { executionId: 'EX-904105', runId: 'RUN-482910', device: 'CORP-PC-001', state: 'delivered', startedAt: null, duration: null, exitCode: null, failureReason: null, stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
        { executionId: 'EX-904106', runId: 'RUN-482910', device: 'ENG-WS-0220', state: 'queued', startedAt: null, duration: null, exitCode: null, failureReason: 'Offline · 24h queue', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
        { executionId: 'EX-904107', runId: 'RUN-482910', device: 'OPS-WS-0112', state: 'skipped', startedAt: null, duration: null, exitCode: null, failureReason: 'No signed-in user', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
        { executionId: 'EX-904108', runId: 'RUN-482910', device: 'CORP-PC-002', state: 'cancelled', startedAt: null, duration: null, exitCode: null, failureReason: 'Cancelled before start', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
        { executionId: 'EX-904109', runId: 'RUN-482910', device: 'SALES-LT-0033', state: 'expired', startedAt: null, duration: null, exitCode: null, failureReason: 'Offline > 24h', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
        { executionId: 'EX-904110', runId: 'RUN-482910', device: 'CORP-PC-003', state: 'succeeded', startedAt: now, duration: '0.9s', exitCode: 0, failureReason: null, stdout: null, stderr: null, outputTruncated: false, outputState: 'expired' }
      ]
    };
  }

  // Deterministic Failed Runs / History datasets (JUP-726 / JUP-756 / JUP-778 / XD-812)
  function buildFailedHistoryDataset(script, mode) {
    const sc = script || SCRIPTS[1];
    if (mode === 'nine_exact') {
      return [
        { executionId: 'EX-880101', runId: 'RUN-482910', device: 'HR-LT-0201', state: 'failed', requestedAt: 'Nov 21, 14:22', startedAt: '14:22:02', finishedAt: '14:22:05', duration: '2.8s', exitCode: 1, initiator: 'Avi Peretz', failureReason: 'Access denied removing locked cache file', stdout: 'Stopped ms-teams.exe (PID 14820)', stderr: "Remove-Item : Access to 'Cache_Data\\data_1' is denied.", outputTruncated: false, outputState: 'available' },
        { executionId: 'EX-880102', runId: 'RUN-482910', device: 'SUP-DT-0098', state: 'timed_out', requestedAt: 'Nov 21, 14:22', startedAt: '14:22:03', finishedAt: '14:27:03', duration: '300s', exitCode: null, initiator: 'Avi Peretz', failureReason: '300s limit · process terminated', stdout: 'Waiting for file handle release…', stderr: null, outputTruncated: false, outputState: 'available' },
        { executionId: 'EX-880103', runId: 'RUN-482910', device: 'FIN-LT-0457', state: 'succeeded', requestedAt: 'Nov 21, 14:22', startedAt: '14:22:01', finishedAt: '14:22:02', duration: '1.4s', exitCode: 0, initiator: 'Avi Peretz', failureReason: null, stdout: sc.sampleOutput, stderr: null, outputTruncated: false, outputState: 'available' },
        { executionId: 'EX-880104', runId: 'RUN-482910', device: 'LEG-LT-0012', state: 'running', requestedAt: 'Nov 21, 14:22', startedAt: '14:22:04', finishedAt: null, duration: null, exitCode: null, initiator: 'Avi Peretz', failureReason: null, stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
        { executionId: 'EX-880105', runId: 'RUN-482910', device: 'CORP-PC-001', state: 'delivered', requestedAt: 'Nov 21, 14:22', startedAt: null, finishedAt: null, duration: null, exitCode: null, initiator: 'Avi Peretz', failureReason: null, stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
        { executionId: 'EX-880106', runId: 'RUN-482910', device: 'ENG-WS-0220', state: 'queued', requestedAt: 'Nov 21, 14:22', startedAt: null, finishedAt: null, duration: null, exitCode: null, initiator: 'Avi Peretz', failureReason: 'Offline · 24h queue', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
        { executionId: 'EX-880107', runId: 'RUN-482910', device: 'OPS-WS-0112', state: 'skipped', requestedAt: 'Nov 21, 14:22', startedAt: null, finishedAt: null, duration: null, exitCode: null, initiator: 'Avi Peretz', failureReason: 'No signed-in user', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
        { executionId: 'EX-880108', runId: 'RUN-481900', device: 'CORP-PC-002', state: 'cancelled', requestedAt: 'Nov 20, 11:05', startedAt: null, finishedAt: null, duration: null, exitCode: null, initiator: 'Dana Cohen', failureReason: 'Cancelled before start', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
        { executionId: 'EX-880109', runId: 'RUN-480120', device: 'SALES-LT-0033', state: 'expired', requestedAt: 'Nov 18, 09:14', startedAt: null, finishedAt: null, duration: null, exitCode: null, initiator: 'Maya Chen', failureReason: 'Offline > 24h', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' }
      ];
    }
    if (mode === 'empty') {
      return [
        { executionId: 'EX-870001', runId: 'RUN-482910', device: 'FIN-LT-0457', state: 'succeeded', requestedAt: 'Nov 21, 14:22', startedAt: '14:22:01', finishedAt: '14:22:02', duration: '1.4s', exitCode: 0, initiator: 'Avi Peretz', failureReason: null, stdout: sc.sampleOutput, stderr: null, outputTruncated: false, outputState: 'available' },
        { executionId: 'EX-870002', runId: 'RUN-482910', device: 'LEG-LT-0012', state: 'succeeded', requestedAt: 'Nov 21, 14:22', startedAt: '14:22:02', finishedAt: '14:22:03', duration: '1.1s', exitCode: 0, initiator: 'Avi Peretz', failureReason: null, stdout: sc.sampleOutput, stderr: null, outputTruncated: false, outputState: 'available' }
      ];
    }
    return [
      { executionId: 'EX-904102', runId: 'RUN-482910', device: 'HR-LT-0201', state: 'failed', requestedAt: 'Nov 21, 14:22', startedAt: '14:22:02', finishedAt: '14:22:05', duration: '2.8s', exitCode: 1, initiator: 'Avi Peretz', failureReason: 'Access denied removing locked cache file', stdout: 'Stopped ms-teams.exe (PID 14820)', stderr: "Remove-Item : Access to the path 'Cache_Data\\data_1' is denied.\nAt line:9 char:62", outputTruncated: false, outputState: 'available' },
      { executionId: 'EX-903814', runId: 'RUN-482441', device: 'CORP-PC-004', state: 'failed', requestedAt: 'Nov 21, 09:40', startedAt: '09:40:03', finishedAt: '09:40:06', duration: '3.1s', exitCode: 1, initiator: 'Dana Cohen', failureReason: 'Access denied removing locked cache file', stdout: 'Stopped ms-teams.exe (PID 8812)', stderr: "Remove-Item : Access to the path 'Cache_Data\\data_2' is denied.", outputTruncated: true, outputState: 'available' },
      { executionId: 'EX-902509', runId: 'RUN-481004', device: 'HR-LT-0201', state: 'failed', requestedAt: 'Nov 19, 16:10', startedAt: '16:10:04', finishedAt: '16:10:06', duration: '2.2s', exitCode: 1, initiator: 'Maya Chen', failureReason: 'Access denied removing locked cache file', stdout: null, stderr: null, outputTruncated: false, outputState: 'restricted' },
      { executionId: 'EX-904103', runId: 'RUN-482910', device: 'SUP-DT-0098', state: 'timed_out', requestedAt: 'Nov 21, 14:22', startedAt: '14:22:03', finishedAt: '14:27:03', duration: '300s', exitCode: null, initiator: 'Avi Peretz', failureReason: '300s limit · process terminated', stdout: 'Waiting for Teams process lock to release…', stderr: null, outputTruncated: false, outputState: 'available' },
      { executionId: 'EX-899412', runId: 'RUN-479100', device: 'FIN-LT-0457', state: 'timed_out', requestedAt: 'Nov 14, 23:50', startedAt: '23:59:04', finishedAt: 'Nov 15, 00:04:04', duration: '300s', exitCode: null, initiator: 'Avi Peretz', failureReason: '300s limit · process terminated', stdout: null, stderr: null, outputTruncated: false, outputState: 'expired' },
      { executionId: 'EX-904101', runId: 'RUN-482910', device: 'FIN-LT-0457', state: 'succeeded', requestedAt: 'Nov 21, 14:22', startedAt: '14:22:01', finishedAt: '14:22:02', duration: '1.4s', exitCode: 0, initiator: 'Avi Peretz', failureReason: null, stdout: sc.sampleOutput, stderr: null, outputTruncated: true, outputState: 'available' },
      { executionId: 'EX-903810', runId: 'RUN-482441', device: 'LEG-LT-0012', state: 'succeeded', requestedAt: 'Nov 21, 09:40', startedAt: '09:40:01', finishedAt: '09:40:02', duration: '1.2s', exitCode: 0, initiator: 'Dana Cohen', failureReason: null, stdout: sc.sampleOutput, stderr: null, outputTruncated: false, outputState: 'available' },
      { executionId: 'EX-902501', runId: 'RUN-481004', device: 'CORP-PC-003', state: 'succeeded', requestedAt: 'Nov 19, 16:10', startedAt: '16:10:02', finishedAt: '16:10:03', duration: '0.9s', exitCode: 0, initiator: 'Maya Chen', failureReason: null, stdout: null, stderr: null, outputTruncated: false, outputState: 'expired' },
      { executionId: 'EX-904104', runId: 'RUN-482910', device: 'CORP-PC-005', state: 'running', requestedAt: 'Nov 21, 14:22', startedAt: '14:22:05', finishedAt: null, duration: null, exitCode: null, initiator: 'Avi Peretz', failureReason: null, stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
      { executionId: 'EX-904105', runId: 'RUN-482910', device: 'CORP-PC-001', state: 'delivered', requestedAt: 'Nov 21, 14:22', startedAt: null, finishedAt: null, duration: null, exitCode: null, initiator: 'Avi Peretz', failureReason: null, stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
      { executionId: 'EX-904106', runId: 'RUN-482910', device: 'ENG-WS-0220', state: 'queued', requestedAt: 'Nov 21, 14:22', startedAt: null, finishedAt: null, duration: null, exitCode: null, initiator: 'Avi Peretz', failureReason: 'Offline · 24h queue', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
      { executionId: 'EX-904107', runId: 'RUN-482910', device: 'OPS-WS-0112', state: 'skipped', requestedAt: 'Nov 21, 14:22', startedAt: null, finishedAt: null, duration: null, exitCode: null, initiator: 'Avi Peretz', failureReason: 'No signed-in user', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' },
      { executionId: 'EX-902111', runId: 'RUN-480800', device: 'SALES-LT-0033', state: 'expired', requestedAt: 'Nov 17, 11:30', startedAt: null, finishedAt: null, duration: null, exitCode: null, initiator: 'Dana Cohen', failureReason: 'Offline > 24h', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' }
    ];
  }

  function App() {
    const React = window.React;
    const K = window.CuUiKit;
    const P = window.InnerPageProto;
    const I = K.Icons;
    const [theme, setTheme] = React.useState('light');
    const [ceiling, setCeiling] = React.useState(5);

    // Run Side Panel state (XD-811 / JUP-753 / JUP-856)
    const [runScriptId, setRunScriptId] = React.useState(INITIAL_QUERY.view === 'run' ? INITIAL_QUERY.script : null);
    const [selectedIds, setSelectedIds] = React.useState(DEFAULT_SELECTED);
    const [deviceQuery, setDeviceQuery] = React.useState('');
    const [pickerOpen, setPickerOpen] = React.useState(false);
    const [pickerOnlineOnly, setPickerOnlineOnly] = React.useState(false);
    const [pickerActiveIdx, setPickerActiveIdx] = React.useState(-1);
    const [pasteNote, setPasteNote] = React.useState(null);
    const [listExpanded, setListExpanded] = React.useState(false);
    const [selectedFilter, setSelectedFilter] = React.useState('all');
    const [selectedSearch, setSelectedSearch] = React.useState('');
    const [paramValues, setParamValues] = React.useState({});
    const [touchedParams, setTouchedParams] = React.useState({});
    const [codePreviewOpen, setCodePreviewOpen] = React.useState(false);
    const [confirmText, setConfirmText] = React.useState('');
    const [deletedWhileOpen, setDeletedWhileOpen] = React.useState(false);
    const [submitting, setSubmitting] = React.useState(false);

    // Post-run Results Side Panel state (XD-831 / JUP-784)
    const [activeRunResult, setActiveRunResult] = React.useState(INITIAL_QUERY.view === 'results' ? buildNineStateRun(SCRIPTS[1]) : null);
    const [resultFilter, setResultFilter] = React.useState('all');
    const [resultSearch, setResultSearch] = React.useState('');

    // Failed Runs Side Panel state (XD-812 / JUP-756 / JUP-726)
    const [failedPanelScriptId, setFailedPanelScriptId] = React.useState(INITIAL_QUERY.view === 'failed' ? INITIAL_QUERY.script : null);
    const [failedTab, setFailedTab] = React.useState(['failed', 'succeeded', 'all'].includes(INITIAL_QUERY.tab) ? INITIAL_QUERY.tab : 'failed');
    const [failedExactState, setFailedExactState] = React.useState(EXECUTION_STATE_BY_KEY[INITIAL_QUERY.state] ? INITIAL_QUERY.state : null);
    const [failedReasonKey, setFailedReasonKey] = React.useState(null);
    const [failedSearch, setFailedSearch] = React.useState('');
    const [failedDemoState, setFailedDemoState] = React.useState('normal');
    const [failedVisibleLimit, setFailedVisibleLimit] = React.useState(HISTORY_PAGE_SIZE);
    const [resolvedInterval] = React.useState('Last 7 days · Nov 14–21 (UTC+2)');

    // Shared inspection + UI chrome
    const [expandedExecutionId, setExpandedExecutionId] = React.useState(INITIAL_QUERY.view === 'failed' || INITIAL_QUERY.view === 'results' ? 'EX-904102' : null);
    const [copiedKey, setCopiedKey] = React.useState(null);
    const [navToast, setNavToast] = React.useState(null);
    const [protoOpen, setProtoOpen] = React.useState(true);
    const pickerRef = React.useRef(null);


    // Deep-link URL sync (JUP-726 AC #7: shareable & reload-safe without breaking file://)
    React.useEffect(() => {
      try {
        if (!window.history || !window.history.replaceState || window.location.protocol === 'file:') return;
        const params = new URLSearchParams();
        if (failedPanelScriptId) {
          params.set('view', 'failed');
          params.set('script', failedPanelScriptId);
          params.set('tab', failedTab);
          if (failedExactState) params.set('state', failedExactState);
        } else if (runScriptId) {
          params.set('view', 'run');
          params.set('script', runScriptId);
        } else if (activeRunResult) {
          params.set('view', 'results');
          params.set('script', activeRunResult.script.id);
        }
        const qs = params.toString();
        const nextUrl = window.location.pathname + (qs ? '?' + qs : '');
        window.history.replaceState(null, '', nextUrl);
      } catch (e) {}
    }, [failedPanelScriptId, failedTab, failedExactState, runScriptId, activeRunResult]);

    React.useEffect(() => {
      const onDown = (e) => {
        if (pickerRef.current && !pickerRef.current.contains(e.target)) setPickerOpen(false);
      };
      const onKey = (e) => {
        if (e.key === 'Escape' && pickerOpen) {
          e.stopPropagation();
          e.preventDefault();
          setPickerOpen(false);
        }
      };
      document.addEventListener('mousedown', onDown);
      document.addEventListener('keydown', onKey, true);
      return () => {
        document.removeEventListener('mousedown', onDown);
        document.removeEventListener('keydown', onKey, true);
      };
    }, [pickerOpen]);

    React.useEffect(() => {
      const sc = SCRIPTS.find((s) => s.id === 'GSL-100231');
      const defaults = {};
      sc.params.forEach((p) => { defaults[p.name] = p.defaultValue; });
      setParamValues(defaults);
    }, []);

    const showToast = (msg) => {
      setNavToast(msg);
      setTimeout(() => setNavToast((cur) => (cur === msg ? null : cur)), 2200);
    };

    const activeScript = SCRIPTS.find((s) => s.id === runScriptId) || null;
    const failedPanelScript = SCRIPTS.find((s) => s.id === failedPanelScriptId) || null;

    const openPanelFor = (scriptId, opts) => {
      const sc = SCRIPTS.find((s) => s.id === scriptId);
      if (!sc) return;
      const defaults = {};
      sc.params.forEach((p) => { defaults[p.name] = p.defaultValue; });
      setFailedPanelScriptId(null);
      setActiveRunResult(null);
      setRunScriptId(scriptId);
      setParamValues(defaults);
      setTouchedParams({});
      setCodePreviewOpen(false);
      setConfirmText('');
      setDeletedWhileOpen(false);
      setSubmitting(false);
      setDeviceQuery('');
      setPickerOpen(false);
      setPickerActiveIdx(-1);
      setPasteNote(null);
      setListExpanded(false);
      setSelectedFilter('all');
      setSelectedSearch('');
      if (opts && opts.devices) setSelectedIds(opts.devices);
      else if (selectedIds.length === 0) setSelectedIds(DEFAULT_SELECTED);
    };

    const openNineStateDemo = () => {
      const sc = activeScript || failedPanelScript || SCRIPTS[1];
      const demo = buildNineStateRun(sc);
      setRunScriptId(null);
      setFailedPanelScriptId(null);
      setResultFilter('all');
      setResultSearch('');
      setExpandedExecutionId('EX-904102');
      setActiveRunResult(demo);
    };

    const openFailedPanelFor = (scriptId, tab, demoMode) => {
      setRunScriptId(null);
      setActiveRunResult(null);
      setFailedPanelScriptId(scriptId || 'GSL-100231');
      setFailedTab(tab || 'failed');
      setFailedExactState(null);
      setFailedReasonKey(null);
      setFailedSearch('');
      setFailedVisibleLimit(HISTORY_PAGE_SIZE);
      const nextMode = demoMode || 'normal';
      setFailedDemoState(nextMode);
      setExpandedExecutionId(nextMode === 'normal' ? 'EX-904102' : (nextMode === 'nine_exact' ? 'EX-880101' : null));
    };

    // Pure derived state — Run Panel
    const isUserContext = !!(activeScript && activeScript.runAs === 'Logged-on user');
    const targets = RunPanelModel.computeTargetSummary(selectedIds, isUserContext);
    const atLimit = selectedIds.length >= MAX_DEVICES;
    const useSummaryMode = targets.devices.length > INLINE_THRESHOLD;
    const viewMode = targets.devices.length === 0 ? 'empty' : (useSummaryMode ? 'summary' : 'inline');
    const orderedParams = React.useMemo(() => RunPanelModel.orderParams(activeScript ? activeScript.params : []), [activeScript]);
    const { visibleErrors: visibleParamErrors, fieldValid, hasError: hasParamError, edited: paramsEdited } =
      RunPanelModel.validateParams(activeScript, paramValues, touchedParams);
    const aboveCeiling = activeScript ? activeScript.risk > ceiling : false;
    const needsTypedConfirm = activeScript ? activeScript.risk >= 4 : false;
    const typedMatch = !needsTypedConfirm || confirmText.trim() === (activeScript ? activeScript.name : '');
    const blockedReason = RunPanelModel.getBlockedReason({
      script: activeScript, deleted: deletedWhileOpen, aboveCeiling,
      runnableCount: targets.runnableCount, hasParamError, typedMatch
    });
    const canSubmit = !!activeScript && !submitting && blockedReason === 'none';
    const primaryLabel = RunPanelModel.getSubmitLabel(activeScript, targets.runnableCount, submitting);
    const primaryVariant = activeScript && activeScript.risk >= 4 ? 'destructive-primary' : 'standard-primary';

    const handleSubmit = () => {
      if (!canSubmit || !activeScript) return;
      setSubmitting(true);
      const snapScript = activeScript;
      const snapDevices = targets.eligible.slice();
      setTimeout(() => {
        setSubmitting(false);
        setRunScriptId(null);
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const runId = 'RUN-' + Math.floor(100000 + Math.random() * 899999);
        const baseEx = Math.floor(100000 + Math.random() * 800000);
        const rows = snapDevices.map((d, idx) => {
          const executionId = 'EX-' + (baseEx + idx);
          if (d.state === 'offline') {
            return { executionId, runId, device: d.name, state: 'queued', startedAt: null, duration: null, exitCode: null, failureReason: 'Offline · 24h queue', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' };
          }
          if (snapScript.runAs === 'Logged-on user' && !d.hasUser) {
            return { executionId, runId, device: d.name, state: 'skipped', startedAt: null, duration: null, exitCode: null, failureReason: 'No signed-in user', stdout: null, stderr: null, outputTruncated: false, outputState: 'none' };
          }
          if (idx === 1 && snapDevices.length > 2) {
            return { executionId, runId, device: d.name, state: 'delivered', startedAt: null, duration: null, exitCode: null, failureReason: null, stdout: null, stderr: null, outputTruncated: false, outputState: 'none' };
          }
          if (idx === 2 && snapDevices.length >= 6) {
            return { executionId, runId, device: d.name, state: 'failed', startedAt: now, duration: '2.4s', exitCode: 1, failureReason: 'Access denied writing target path', stdout: null, stderr: 'UnauthorizedAccessException: Access to path denied (exit 1).', outputTruncated: false, outputState: 'available' };
          }
          return { executionId, runId, device: d.name, state: 'succeeded', startedAt: now, duration: '1.4s', exitCode: 0, failureReason: null, stdout: snapScript.sampleOutput, stderr: null, outputTruncated: false, outputState: 'available' };
        });
        setResultFilter('all');
        setResultSearch('');
        const firstInspect = rows.find((r) => r.state === 'failed') || rows.find((r) => r.stdout);
        setExpandedExecutionId(firstInspect ? firstInspect.executionId : null);
        setActiveRunResult({ runId, script: snapScript, acceptedAt: now, rows });

        if (rows.some((r) => r.state === 'delivered')) {
          setTimeout(() => {
            const runTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            setActiveRunResult((prev) => {
              if (!prev || prev.runId !== runId) return prev;
              return Object.assign({}, prev, {
                rows: prev.rows.map((r) => r.state === 'delivered' ? Object.assign({}, r, { state: 'running', startedAt: runTime }) : r)
              });
            });
          }, 900);
          setTimeout(() => {
            setActiveRunResult((prev) => {
              if (!prev || prev.runId !== runId) return prev;
              return Object.assign({}, prev, {
                rows: prev.rows.map((r) => r.state === 'running' ? Object.assign({}, r, { state: 'succeeded', duration: '1.9s', exitCode: 0, stdout: snapScript.sampleOutput, outputState: 'available' }) : r)
              });
            });
          }, 2200);
        }
      }, 450);
    };

    const toggleDevice = (dev) => {
      if (dev.state === 'ineligible') return;
      setSelectedIds((prev) => {
        if (prev.includes(dev.id)) return prev.filter((x) => x !== dev.id);
        if (prev.length >= MAX_DEVICES) return prev;
        return prev.concat([dev.id]);
      });
    };

    const handlePasteHostnames = (text) => {
      const res = RunPanelModel.parseHostnamePaste(text, selectedIds, ALL_DEVICES, MAX_DEVICES);
      if (!res) return false;
      setSelectedIds(res.nextIds);
      setDeviceQuery('');
      setPickerOpen(false);
      setPickerActiveIdx(-1);
      setPasteNote(res.note);
      return true;
    };

    const removeDevice = (id) => setSelectedIds((prev) => prev.filter((x) => x !== id));
    const removeManyDevices = (idsToRemove) => {
      const drop = new Set(idsToRemove);
      setSelectedIds((prev) => prev.filter((id) => !drop.has(id)));
    };
    const removeIneligible = () => removeManyDevices(targets.ineligible.map((d) => d.id));
    const clearAllDevices = () => {
      setSelectedIds([]);
      setListExpanded(false);
      setSelectedFilter('all');
      setSelectedSearch('');
      setPasteNote(null);
    };

    const selectedOrder = { ineligible: 0, no_user: 1, offline: 2, online: 3 };
    const pickerOrder = { online: 0, no_user: 1, offline: 2, ineligible: 3 };
    const sortedSelected = targets.devices.slice().sort((a, b) =>
      (selectedOrder[RunPanelModel.getDeviceReadiness(a, isUserContext)] - selectedOrder[RunPanelModel.getDeviceReadiness(b, isUserContext)]) || a.name.localeCompare(b.name)
    );
    const attentionCount = sortedSelected.filter((d) => RunPanelModel.getDeviceReadiness(d, isUserContext) !== 'online').length;

    const allMatchingDevices = ALL_DEVICES
      .filter((d) => {
        if (pickerOnlineOnly && RunPanelModel.getDeviceReadiness(d, isUserContext) !== 'online') return false;
        const q = deviceQuery.trim().toLowerCase();
        return !q || d.name.toLowerCase().includes(q) || d.os.toLowerCase().includes(q);
      })
      .sort((a, b) =>
        (pickerOrder[RunPanelModel.getDeviceReadiness(a, isUserContext)] - pickerOrder[RunPanelModel.getDeviceReadiness(b, isUserContext)]) || a.name.localeCompare(b.name)
      );
    const selectableMatching = allMatchingDevices.filter((d) => d.state !== 'ineligible' && !selectedIds.includes(d.id));
    const addableMatchingCount = Math.min(selectableMatching.length, Math.max(0, MAX_DEVICES - selectedIds.length));
    const addMatchingDevices = () => {
      if (addableMatchingCount <= 0) return;
      setSelectedIds((prev) => prev.concat(selectableMatching.slice(0, addableMatchingCount).map((d) => d.id)));
    };
    const filteredPickerDevices = allMatchingDevices.slice(0, 30);

    const handlePickerKeyDown = (e) => {
      if (!pickerOpen || atLimit) return;
      const selectableIndices = filteredPickerDevices.map((d, i) => (d.state !== 'ineligible' ? i : -1)).filter((i) => i >= 0);
      if (selectableIndices.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const curPos = selectableIndices.indexOf(pickerActiveIdx);
        setPickerActiveIdx(selectableIndices[(curPos + 1) % selectableIndices.length]);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const curPos = selectableIndices.indexOf(pickerActiveIdx);
        setPickerActiveIdx(selectableIndices[(curPos <= 0 ? selectableIndices.length - 1 : curPos - 1)]);
      } else if (e.key === 'Enter' && pickerActiveIdx >= 0 && filteredPickerDevices[pickerActiveIdx]) {
        e.preventDefault();
        toggleDevice(filteredPickerDevices[pickerActiveIdx]);
      }
    };

    const handleTabListKeyDown = (e) => {
      const order = ['failed', 'succeeded', 'all'];
      const cur = order.indexOf(failedTab);
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = order[(cur + 1) % order.length];
        setFailedTab(next); setFailedExactState(null); setFailedReasonKey(null);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = order[(cur - 1 + order.length) % order.length];
        setFailedTab(next); setFailedExactState(null); setFailedReasonKey(null);
      }
    };

    const readinessMeta = (d) => {
      const r = RunPanelModel.getDeviceReadiness(d, isUserContext);
      if (r === 'ineligible') return { code: r, rowCls: 'is-ineligible', dotCls: 'is-ineligible', label: 'Not eligible · ' + d.reason };
      if (r === 'offline') return { code: r, rowCls: '', dotCls: 'is-offline', label: 'Offline · 24h' };
      if (r === 'no_user') return { code: r, rowCls: 'is-nouser', dotCls: 'is-nouser', label: 'No user' };
      return { code: r, rowCls: '', dotCls: 'is-online', label: 'Online' };
    };

    const renderDeviceRow = (d) => {
      const m = readinessMeta(d);
      return h('div', Object.assign({
        key: d.id, role: 'listitem', className: 'rp-dev-row ' + m.rowCls,
        'data-device-id': d.id, 'data-readiness': m.code
      }, tid('run-panel.devices.row.' + d.id)), [
        h('span', { key: 'l', className: 'rp-dev-row-left' }, [
          h('span', { key: 'dot', className: 'rp-dot ' + m.dotCls, 'aria-hidden': true }),
          h('span', { key: 'nm', className: 'rp-dev-row-name' }, d.name)
        ]),
        h('span', { key: 'r', className: 'rp-dev-row-right' }, [
          h('span', { key: 'st', className: 'rp-dev-status' }, m.label),
          !deletedWhileOpen ? h('button', Object.assign({
            key: 'x', type: 'button', className: 'rp-chip-x', 'aria-label': 'Remove ' + d.name,
            onClick: () => removeDevice(d.id)
          }, tid('run-panel.devices.remove.' + d.id)), h(I.X, { width: 13, height: 13 })) : null
        ])
      ]);
    };

    const renderSelectedTargets = () => {
      if (targets.devices.length === 0) return null;
      if (!useSummaryMode) {
        return h(React.Fragment, { key: 'inline-wrap' }, [
          h('div', Object.assign({ key: 'inline-list', className: 'rp-dev-list', role: 'list', 'aria-label': 'Selected devices' }, tid('run-panel.devices.list')), sortedSelected.map(renderDeviceRow)),
          targets.ineligible.length >= 2 && !deletedWhileOpen
            ? h('div', { key: 'inact', className: 'rp-inline-action' },
                h(K.TextButton, Object.assign({ size: 'small', underline: false, variant: 'standard', onClick: removeIneligible }, ptid('run-panel.devices.remove-ineligible')), 'Remove ineligible (' + targets.ineligible.length + ')')
              )
            : null
        ]);
      }
      const qSel = selectedSearch.trim().toLowerCase();
      const visibleSelected = sortedSelected.filter((d) => {
        const r = RunPanelModel.getDeviceReadiness(d, isUserContext);
        if (selectedFilter === 'attention' && r === 'online') return false;
        if (selectedFilter !== 'all' && selectedFilter !== 'attention' && r !== selectedFilter) return false;
        if (qSel && !d.name.toLowerCase().includes(qSel)) return false;
        return true;
      });
      const toggleBucket = (bucket) => {
        if (listExpanded && selectedFilter === bucket) setSelectedFilter('all');
        else { setSelectedFilter(bucket); setListExpanded(true); }
      };
      const showBulkRemoveFiltered = listExpanded && selectedFilter !== 'all' && selectedFilter !== 'online' && visibleSelected.length > 0 && !deletedWhileOpen;
      const showRemoveIneligible = !showBulkRemoveFiltered && targets.ineligible.length > 0 && !deletedWhileOpen;
      const pills = [
        targets.runNow.length > 0 ? { key: 'online', cls: '', dot: 'is-online', text: targets.runNow.length + ' run now' } : null,
        targets.offline.length > 0 ? { key: 'offline', cls: '', dot: 'is-offline', text: targets.offline.length + ' queue 24h' } : null,
        targets.noUser.length > 0 ? { key: 'no_user', cls: 'is-nouser', dot: 'is-nouser', text: targets.noUser.length + ' no user' } : null,
        targets.ineligible.length > 0 ? { key: 'ineligible', cls: 'is-ineligible', dot: 'is-ineligible', text: targets.ineligible.length + ' not eligible' } : null
      ].filter(Boolean);

      return h('div', Object.assign({
        key: 'sum-card', className: 'rp-sum-card',
        'data-selected-filter': selectedFilter, 'data-expanded': String(listExpanded)
      }, tid('run-panel.devices.summary')), [
        h('div', { key: 'sp', className: 'rp-sum-pills', role: 'status', 'aria-live': 'polite' }, pills.map((pl) =>
          h('button', Object.assign({
            key: pl.key, type: 'button', 'aria-pressed': listExpanded && selectedFilter === pl.key,
            className: 'rp-sum-pill ' + pl.cls + (listExpanded && selectedFilter === pl.key ? ' is-active' : ''),
            onClick: () => toggleBucket(pl.key)
          }, tid('run-panel.devices.pill.' + pl.key)), [
            h('span', { key: 'd', className: 'rp-dot ' + pl.dot, 'aria-hidden': true }),
            h('span', { key: 't' }, pl.text)
          ])
        )),
        h('div', { key: 'bar', className: 'rp-sum-bar' }, [
          listExpanded
            ? h('div', { key: 'tabs', className: 'rp-sum-tabs', role: 'tablist', 'aria-label': 'Selected devices filter' }, [
                h('button', Object.assign({ key: 'all', type: 'button', role: 'tab', 'aria-selected': selectedFilter === 'all', className: 'rp-sum-tab' + (selectedFilter === 'all' ? ' is-active' : ''), onClick: () => setSelectedFilter('all') }, tid('run-panel.devices.tab-all')), 'All (' + targets.devices.length + ')'),
                attentionCount > 0 ? h('button', Object.assign({ key: 'att', type: 'button', role: 'tab', 'aria-selected': selectedFilter === 'attention', className: 'rp-sum-tab' + (selectedFilter === 'attention' ? ' is-active' : ''), onClick: () => setSelectedFilter('attention') }, tid('run-panel.devices.tab-attention')), 'Attention (' + attentionCount + ')') : null
              ])
            : h(K.TextButton, Object.assign({ key: 'vl', size: 'small', underline: false, variant: 'standard', 'aria-expanded': false, onClick: () => setListExpanded(true) }, ptid('run-panel.devices.toggle-list')), 'View list'),
          h('span', { key: 'br', className: 'rp-sum-bar-right' }, [
            showBulkRemoveFiltered ? h(K.TextButton, Object.assign({ key: 'rma', size: 'small', underline: false, variant: 'standard', onClick: () => { removeManyDevices(visibleSelected.map((d) => d.id)); setSelectedFilter('all'); } }, ptid('run-panel.devices.remove-shown')), 'Remove (' + visibleSelected.length + ')') : null,
            showRemoveIneligible ? h(K.TextButton, Object.assign({ key: 'rmi', size: 'small', underline: false, variant: 'standard', onClick: removeIneligible }, ptid('run-panel.devices.remove-ineligible')), 'Remove ineligible') : null,
            listExpanded ? h(K.TextButton, Object.assign({ key: 'hl', size: 'small', underline: false, variant: 'neutral', 'aria-expanded': true, onClick: () => setListExpanded(false) }, ptid('run-panel.devices.toggle-list')), 'Hide') : null
          ])
        ]),
        listExpanded ? h(React.Fragment, { key: 'exp' }, [
          targets.devices.length > 10 ? h('div', { key: 'sq', className: 'rp-sum-search' },
            h(K.PulseInput, Object.assign({ 'aria-label': 'Filter selected devices', placeholder: 'Filter selected…', prefixIcon: I.Search, size: 'small', value: selectedSearch, onValueChange: setSelectedSearch }, ptid('run-panel.devices.filter-selected')))
          ) : null,
          h('div', { key: 'rows', className: 'rp-dev-list-scroll', role: 'list', 'aria-label': 'Selected devices' },
            visibleSelected.length === 0
              ? h('div', { style: { padding: '10px 12px', fontSize: '12px', color: 'var(--color-text-standard-secondary)' } }, 'No matches')
              : visibleSelected.map(renderDeviceRow)
          )
        ]) : null
      ]);
    };

    const renderTargetAlert = () => {
      if (targets.devices.length > 0 && targets.runnableCount === 0) {
        return h(K.PulseAlert, Object.assign({ key: 'no-el', isOpen: true, animated: false, size: 'small', variant: 'destructive', title: 'No eligible devices selected' }, ptid('run-panel.devices.no-eligible-alert')));
      }
      if (targets.allOnlineNoUser) {
        const n = targets.noUser.length;
        return h(K.PulseAlert, Object.assign({ key: 'all-nu', isOpen: true, animated: false, size: 'small', variant: 'warning', title: n + (n === 1 ? ' device has' : ' devices have') + ' no signed-in user — will skip' }, ptid('run-panel.devices.no-user-alert')));
      }
      return null;
    };

    const renderConfirmation = () => {
      if (!activeScript || activeScript.risk < 2 || deletedWhileOpen || aboveCeiling) return null;
      const n = targets.runnableCount;
      const targetPhrase = n === 0 ? 'selected devices' : (n === 1 ? '1 device' : n + ' devices');
      const titles = {
        2: 'Restarts a service on ' + targetPhrase + '.',
        3: 'Changes device settings on ' + targetPhrase + '.',
        4: 'Restarts ' + targetPhrase + '.',
        5: 'Changes security controls on ' + targetPhrase + '.'
      };
      const variant = activeScript.risk >= 4 ? 'destructive' : 'warning';
      const alertEl = h(K.PulseAlert, Object.assign({ key: 'al', isOpen: true, animated: false, size: 'small', variant, title: titles[activeScript.risk], description: 'Cannot be stopped once started.' }, ptid('run-panel.confirm.alert')));
      if (!needsTypedConfirm) return alertEl;
      return h('div', { className: 'rp-confirm-card' }, [
        alertEl,
        h('div', { key: 'type', className: 'rp-field' }, [
          h('label', { className: 'rp-field-label', htmlFor: 'rp-confirm-name' }, [
            'Type ', h('strong', { key: 'n' }, activeScript.name), ' to confirm', h('span', { key: 'r', className: 'rp-req' }, '*')
          ]),
          h(K.PulseInput, Object.assign({
            id: 'rp-confirm-name', 'aria-invalid': !!(confirmText && !typedMatch), placeholder: activeScript.name,
            value: confirmText, onValueChange: setConfirmText, status: confirmText && !typedMatch ? 'error' : undefined
          }, ptid('run-panel.confirm.input')))
        ])
      ]);
    };

    const copyText = (key, text) => {
      try { navigator.clipboard.writeText(text); } catch (e) {}
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1200);
    };

    // =========================================================================
    // SHARED PER-DEVICE EXECUTION ROW + OUTPUT INSPECTOR (XD-831 + XD-812)
    // Zero duplicated tokens between collapsed row and expanded detail!
    // =========================================================================
    const renderExecutionRow = (r, opts) => {
      const prefix = (opts && opts.testIdPrefix) || 'run-results';
      const showHistoryMeta = !!(opts && opts.showHistoryMeta);
      const stMeta = EXECUTION_STATE_BY_KEY[r.state];
      const isExp = expandedExecutionId === r.executionId;
      const isFail = stMeta.countsAsFailure;

      // Collapsed sub-line: concise scan tokens (exit, duration, requested, initiator) — never repeated below
      const subParts = [];
      if (r.exitCode !== null && r.exitCode !== undefined) subParts.push('Exit ' + r.exitCode);
      if (r.duration) subParts.push(r.duration);
      else if (r.startedAt && r.state === 'running') subParts.push('Started ' + r.startedAt);
      if (showHistoryMeta && r.requestedAt) subParts.push('Requested ' + r.requestedAt);
      if (showHistoryMeta && r.initiator) subParts.push(r.initiator);
      if (!showHistoryMeta && !isExp && r.failureReason) subParts.push(r.failureReason);
      const sub = subParts.join(' · ');

      // Expanded facts strip: ONLY net-new forensic fields not already on the collapsed row
      const factParts = [r.executionId];
      if (showHistoryMeta && r.runId) factParts.push(r.runId);
      if (r.startedAt && !(r.state === 'running' && !showHistoryMeta)) factParts.push('Started ' + r.startedAt);
      if (r.finishedAt) factParts.push('Finished ' + r.finishedAt);

      const unavailText = r.outputState === 'expired'
        ? 'Output expired · >30d'
        : (r.outputState === 'restricted'
            ? 'Output restricted'
            : (r.outputState === 'size_limit' ? 'Output exceeded size limit' : null));

      return h('div', { key: r.executionId, className: 'res-row-wrap', role: 'listitem' }, [
        h('button', Object.assign({
          key: 'btn',
          type: 'button',
          className: 'res-row',
          'data-execution-id': r.executionId,
          'data-run-id': r.runId || '',
          'data-device-id': r.device,
          'data-state': r.state,
          'data-has-started': String(!!r.startedAt),
          'data-exit-code': r.exitCode !== null && r.exitCode !== undefined ? String(r.exitCode) : '',
          'aria-expanded': isExp,
          onClick: () => setExpandedExecutionId(isExp ? null : r.executionId)
        }, tid(prefix + '.row.' + r.executionId)), [
          h('div', { key: 'l', className: 'res-row-left' }, [
            h('div', { key: 't', className: 'res-row-top' }, [
              showHistoryMeta
                ? h('a', Object.assign({
                    key: 'dl',
                    href: '#device/' + r.device,
                    className: 'res-dev-link',
                    onClick: (e) => { e.preventDefault(); e.stopPropagation(); showToast('Open device page: ' + r.device); }
                  }, tid(prefix + '.device-link.' + r.executionId)), r.device)
                : h('span', { key: 'dn', className: 'res-row-name' }, r.device)
            ]),
            sub ? h('div', { key: 's', className: 'res-row-sub' + (!showHistoryMeta && isFail && !isExp ? ' is-fail' : '') }, sub) : null
          ]),
          h('span', { key: 'r', style: { display: 'inline-flex', alignItems: 'center', gap: '6px', flex: 'none' } }, [
            h(K.PulseBadge, { key: 'b', size: 'small', variant: stMeta.badge }, stMeta.label),
            h(isExp ? I.ChevronUp : I.ChevronDown, { key: 'ch', width: 14, height: 14, style: { color: 'var(--color-text-standard-secondary)' } })
          ])
        ]),
        isExp ? h('div', Object.assign({ key: 'out', className: 'res-out' }, tid(prefix + '.detail.' + r.executionId)), [
          h('div', { key: 'f', className: 'res-out-facts' }, factParts.join(' · ')),
          r.failureReason ? h('div', { key: 'fr', className: isFail ? 'res-out-reason' : 'res-row-sub' }, r.failureReason) : null,
          r.stdout ? h(React.Fragment, { key: 'so' }, [
            h('div', { key: 'oh', className: 'res-out-head' }, [
              h('span', { key: 'l' }, r.outputTruncated ? 'STDOUT · EXCERPT (64 KB)' : 'STDOUT'),
              h(K.TextButton, Object.assign({
                key: 'cp', size: 'small', underline: false, variant: 'standard',
                onClick: () => copyText(r.executionId + ':out', r.stdout)
              }, ptid(prefix + '.copy-stdout.' + r.executionId)), copiedKey === r.executionId + ':out' ? 'Copied!' : 'Copy')
            ]),
            h('pre', { key: 'pre', className: 'res-out-pre' }, r.stdout)
          ]) : null,
          r.stderr ? h(React.Fragment, { key: 'se' }, [
            h('div', { key: 'eh', className: 'res-out-head is-err' }, [
              h('span', { key: 'l' }, 'STDERR'),
              h(K.TextButton, Object.assign({
                key: 'cp', size: 'small', underline: false, variant: 'standard',
                onClick: () => copyText(r.executionId + ':err', r.stderr)
              }, ptid(prefix + '.copy-stderr.' + r.executionId)), copiedKey === r.executionId + ':err' ? 'Copied!' : 'Copy')
            ]),
            h('pre', { key: 'pre', className: 'res-out-pre is-err' }, r.stderr)
          ]) : null,
          unavailText ? h('div', Object.assign({ key: 'ua', className: 'res-out-unavail' }, tid(prefix + '.output-unavailable.' + r.executionId)), unavailText) : null
        ]) : null
      ]);
    };

    // Main screen table columns (aligned with JUP-727 + JUP-725 + JUP-726 entry points)
    const tableColumns = React.useMemo(() => {
      const cell = (id) => K.Table.Hooks.useCell(id);
      const wrap = (cls, children) => h('div', { className: 'scr-cell' + (cls ? ' ' + cls : '') }, children);
      return [
        {
          key: 'name', name: 'Name', accessorFn: (r) => r, minWidth: 220,
          cell: (id) => { const r = cell(id); return r ? wrap('', h(K.TextButton, { underline: true, variant: 'neutral', weight: 'normal', onClick: () => openPanelFor(r.id) }, r.name)) : null; }
        },
        {
          key: 'tags', name: 'Tags', accessorFn: (r) => r, width: 220, minWidth: 150,
          cell: (id) => {
            const r = cell(id); if (!r) return null;
            return wrap('', r.tags.length ? h('span', { className: 'scr-tags' }, [
              ...r.tags.slice(0, 2).map((t) => h(K.PulseBadge, { key: t, size: 'small', variant: 'neutral-secondary' }, t)),
              r.tags.length > 2 ? h(K.PulseBadge, { key: 'm', size: 'small', variant: 'neutral-secondary' }, '+' + (r.tags.length - 2)) : null
            ]) : h('span', { className: 'scr-muted' }, '—'));
          }
        },
        {
          key: 'type', name: 'Type', accessorFn: (r) => r, width: 130, minWidth: 110,
          cell: (id) => { const r = cell(id); return r ? wrap('', r.scope === 'builtin' ? 'Built-in' : 'Organization') : null; }
        },
        {
          key: 'risk', name: 'Risk', accessorFn: (r) => r.risk, width: 260, minWidth: 220,
          cell: (id) => {
            const lv = cell(id); if (lv === undefined) return null;
            const rk = RISK[lv];
            return wrap('', h(K.HoverTooltip, { content: 'Risk level ' + (lv + 1) + ' of 6: ' + rk.desc, placement: 'top' }, (ref) =>
              h('span', { ref, className: 'scr-risk' }, [
                h(K.PulseBadge, { key: 'b', size: 'medium', variant: rk.variant }, 'L' + lv),
                h('span', { key: 't' }, rk.label)
              ])
            ));
          }
        },
        {
          key: 'results', name: 'Results', accessorFn: (r) => r, width: 180, minWidth: 160,
          cell: (id) => {
            const r = cell(id); if (!r) return null;
            if (!r.ok && !r.fail) return wrap('', h('span', { className: 'scr-muted' }, '—'));
            return wrap('', [
              r.ok ? h(K.TextButton, Object.assign({ key: 'ok', underline: true, variant: 'standard', weight: 'normal', onClick: () => openFailedPanelFor(r.id, 'succeeded', 'normal') }, ptid('scripts-table.succeeded.' + r.id)), r.ok + ' succeeded') : null,
              r.ok && r.fail ? h('span', { key: 'c' }, ',') : null,
              r.fail ? h(K.TextButton, Object.assign({ key: 'fl', underline: true, variant: 'standard', weight: 'normal', onClick: () => openFailedPanelFor(r.id, 'failed', 'normal') }, ptid('scripts-table.failed.' + r.id)), r.fail + ' failed') : null
            ]);
          }
        },
        {
          key: 'updated', name: 'Last updated', accessorFn: (r) => r, width: 170, minWidth: 140,
          cell: (id) => { const r = cell(id); return r ? wrap('', h('span', { className: 'scr-muted' }, r.author + ' · ' + r.updated)) : null; }
        },
        {
          key: 'lastRun', name: 'Last run', accessorFn: (r) => r, width: 120, minWidth: 100,
          cell: (id) => { const r = cell(id); return r ? wrap('', r.lastRun || '—') : null; }
        },
        {
          key: 'actions', name: '', accessorFn: (r) => r, width: 130, minWidth: 130,
          cell: (id) => {
            const r = cell(id); if (!r) return null;
            const allowed = r.risk <= ceiling;
            const btn = h(K.TextButton, Object.assign({
              key: 'run', disabled: !allowed, leftIcon: I.PlayLucide, size: 'medium', underline: false, variant: 'standard', weight: 'bold',
              onClick: () => openPanelFor(r.id)
            }, ptid('scripts-table.run.' + r.id)), 'Run');
            return wrap('is-end', h('div', { className: 'scr-actions' }, [
              allowed
                ? btn
                : h(K.HoverTooltip, { key: 'run', content: 'You can run up to L' + ceiling + ' — ' + RISK[ceiling].label, placement: 'top' }, (ref) => h('span', { ref, className: 'scr-run-wrap' }, btn)),
              h(K.PulseIconButton, { key: 'more', 'aria-label': 'More actions', icon: I.Ellipsis, size: 'small', variant: 'standard-ghost' })
            ]));
          }
        }
      ];
    }, [ceiling]);

    const activeOptionId = pickerOpen && pickerActiveIdx >= 0 && filteredPickerDevices[pickerActiveIdx]
      ? 'rp-opt-' + filteredPickerDevices[pickerActiveIdx].id
      : undefined;

    return h(React.Fragment, null, [h(P.Env, { key: 'env', theme: theme }), h('div', { key: 'app', className: 'app' }, [
      h('header', { key: 'top', className: 'topbar' }, [
        h('div', { key: 's', className: 'topbar-start' }, [
          h(I.CompanyLogo, { key: 'l', 'aria-label': 'ControlUp', className: 'company-logo', role: 'img' }),
          h('div', { key: 'p', className: 'partner' }, [
            h(K.PulseAvatar, { key: 'a', initials: 'CU', size: 'medium' }),
            h(K.TextButton, { key: 'b', rightIcon: I.ChevronDown, underline: false, variant: 'neutral', weight: 'bold' }, 'ControlUp Corp')
          ])
        ]),
        h('div', { key: 'm', className: 'topbar-search' },
          h(K.PulseInput, { 'aria-label': 'Search', placeholder: 'Search resources, products, users…', prefixIcon: I.Search, value: '', onValueChange: () => {} })
        ),
        h('div', { key: 'e', className: 'topbar-end' }, [
          h(K.PulseIconButton, { key: 'n', 'aria-label': 'Notifications', icon: I.AlertBell, variant: 'standard-ghost' }),
          h(K.PulseIconButton, { key: 'h', 'aria-label': 'Help', icon: I.CircleQuestionMark, variant: 'standard-ghost' }),
          h(P.AccountMenu, { key: 'ac', theme: theme, onTheme: setTheme })
        ])
      ]),

      h('div', { key: 'shell', className: 'shell' }, [
        h('div', { key: 'nav', className: 'nav-host' },
          h(K.SideNav, { ariaLabel: 'Main navigation', drillDownViews: ['settings'], initiallyExpanded: ['operations'], open: true },
            h(K.SideNav.View, { id: 'main' }, [
              h(K.SideNav.List, { key: 'm' }, P.navRmm.main.map((g) =>
                g.items
                  ? h(K.SideNav.Group, { key: g.id, icon: g.icon, id: g.id, label: g.label }, g.items.map((o) => h(K.SideNav.SubItem, { key: o.id, id: o.id, label: o.label })))
                  : h(K.SideNav.Item, { key: g.id, icon: g.icon, id: g.id, label: g.label })
              )),
              h(K.SideNav.Separator, { key: 'sep' }),
              h(K.SideNav.Footer, { key: 'f' }, P.navRmm.footer.map((g) =>
                g.items
                  ? h(K.SideNav.Group, { key: g.id, icon: g.icon, id: g.id, label: g.label }, g.items.map((o) => h(K.SideNav.SubItem, { key: o.id, id: o.id, label: o.label, selected: o.id === 'library' })))
                  : h(K.SideNav.Item, { key: g.id, icon: g.icon, id: g.id, label: g.label })
              ))
            ])
          )
        ),

        h('main', { key: 'main', className: 'content' },
          h('div', { className: 'page-layout' }, [
            h('div', { key: 'bc', className: 'breadcrumbs' },
              h(K.Breadcrumbs.Root, { ariaLabel: 'Breadcrumb' }, [
                h(K.Breadcrumbs.Item, { key: '1' }, 'Operations'),
                h(K.Breadcrumbs.Separator, { key: 's' }),
                h(K.Breadcrumbs.Item, { key: '2', current: true }, 'Library')
              ])
            ),
            h('div', { key: 'tb', className: 'title-block' },
              h('div', { className: 'title-row' }, h('h1', { className: 'page-title' }, 'Library'))
            ),
            h('div', { key: 'tabs', className: 'tabs-row' },
              h(K.PulseTabs.Root, { value: 'Scripts', onValueChange: () => {} },
                h(K.PulseTabs.List, null, [
                  h(K.PulseTabs.Tab, { key: 'a', value: 'App Catalog' }, 'App Catalog'),
                  h(K.PulseTabs.Tab, { key: 's', value: 'Scripts' }, 'Scripts'),
                  h(K.PulseTabs.Tab, { key: 'b', value: 'Bundles (future)' }, 'Bundles (future)')
                ])
              )
            ),
            h('div', { key: 'bar', className: 'scr-toolbar' }, [
              h(K.PulseButton, { key: 't', size: 'small', variant: 'standard-secondary', rightIcon: I.ChevronDown }, 'Type'),
              h(K.PulseButton, { key: 'l', size: 'small', variant: 'standard-secondary', rightIcon: I.ChevronDown }, 'Language'),
              h(K.PulseButton, { key: 'g', size: 'small', variant: 'standard-secondary', rightIcon: I.ChevronDown }, 'Tag'),
              h(K.PulseButton, { key: 'st', size: 'small', variant: 'standard-secondary', rightIcon: I.ChevronDown }, 'Status'),
              h('span', { key: 'sp', className: 'scr-toolbar-spacer' }),
              h('div', { key: 'act', className: 'scr-toolbar-actions' }, [
                h(K.PulseButton, { key: 'ex', leftIcon: I.Download, variant: 'standard-secondary' }, 'Export'),
                h(K.PulseButton, { key: 'add', leftIcon: I.Plus, rightIcon: I.ChevronDown, variant: 'standard-primary' }, 'Add script')
              ])
            ]),
            h('div', { key: 'tbl', className: 'scr-table' },
              h(K.Table.Component, {
                ariaLabel: 'Scripts',
                data: SCRIPTS,
                columns: tableColumns,
                rowIdentifierFunc: (r) => r.id,
                stretching: K.TableTypes.StretchingStrategy.SMART
              })
            )
          ])
        ),

        // 1. RUN SCRIPT SIDE PANEL (XD-811 / JUP-753 / JUP-856)
        h(K.PulseSidePanel, {
          key: 'runpanel', isOpen: !!activeScript, onClose: () => setRunScriptId(null), overlay: true, width: 460
        }, activeScript ? [
          h(K.PulseSidePanel.Header, { key: 'h', title: activeScript.name }),
          h(K.PulseSidePanel.Body, { key: 'b' },
            h('div', Object.assign({
              className: 'rp-body',
              'data-script-id': activeScript.id, 'data-risk-level': 'L' + activeScript.risk,
              'data-can-submit': String(canSubmit), 'data-blocked-reason': blockedReason,
              'data-target-count': String(targets.devices.length), 'data-runnable-count': String(targets.runnableCount),
              'data-offline-count': String(targets.offline.length), 'data-skipped-count': String(targets.noUser.length),
              'data-ineligible-count': String(targets.ineligible.length), 'data-at-limit': String(atLimit), 'data-view-mode': viewMode
            }, tid('run-panel')), [
              deletedWhileOpen ? h(K.PulseAlert, Object.assign({ key: 'del-alert', isOpen: true, animated: false, size: 'small', variant: 'destructive', title: 'Script deleted' }, ptid('run-panel.deleted-alert'))) : null,

              h('div', { key: 'meta', className: 'rp-meta' }, [
                h('div', { key: 'r', className: 'rp-meta-row' }, [
                  h(K.HoverTooltip, { key: 'rt', content: 'Risk level ' + (activeScript.risk + 1) + ' of 6: ' + RISK[activeScript.risk].desc, placement: 'bottom' }, (ref) => h('span', Object.assign({ ref, className: 'rp-risk' }, tid('run-panel.risk')), [
                    h(K.PulseBadge, { key: 'b', size: 'medium', variant: RISK[activeScript.risk].variant }, 'L' + activeScript.risk),
                    h('span', { key: 'l', className: 'rp-risk-label' }, RISK[activeScript.risk].label)
                  ])),
                  activeScript.scope === 'org' && activeScript.version ? h('span', Object.assign({ key: 'v', className: 'rp-field-meta' }, tid('run-panel.version')), activeScript.version) : null
                ]),
                h('div', { key: 'ex', className: 'rp-exec-bar' }, [
                  h('span', Object.assign({
                    key: 'tk', className: 'rp-exec-tokens',
                    'aria-label': 'Run as ' + activeScript.runAs + ', timeout ' + (activeScript.timeout || 300) + ' seconds, ' + activeScript.language
                  }, tid('run-panel.exec-summary')), [
                    h('span', { key: 'ra' }, activeScript.runAs),
                    h('span', { key: 's1', className: 'rp-exec-sep', 'aria-hidden': true }, '·'),
                    h('span', { key: 'to' }, (activeScript.timeout || 300) + 's timeout'),
                    h('span', { key: 's2', className: 'rp-exec-sep', 'aria-hidden': true }, '·'),
                    h('span', { key: 'lg' }, activeScript.language)
                  ]),
                  h(K.TextButton, Object.assign({
                    key: 'pv', size: 'small', underline: false, variant: 'standard', 'aria-expanded': codePreviewOpen,
                    rightIcon: codePreviewOpen ? I.ChevronUp : I.ChevronDown, onClick: () => setCodePreviewOpen((v) => !v)
                  }, ptid('run-panel.code-toggle')), codePreviewOpen ? 'Hide code' : 'Code')
                ]),
                codePreviewOpen && activeScript.code ? h('div', Object.assign({
                  key: 'code', className: 'rp-code-box', role: 'region', 'aria-label': 'Script source', tabIndex: 0
                }, tid('run-panel.code-preview')), activeScript.code.map((ln, idx) => h('div', { key: idx, className: 'rp-code-line' }, [
                  h('span', { key: 'n', className: 'rp-code-ln', 'aria-hidden': true }, idx + 1),
                  h('span', { key: 's', className: 'rp-code-src' }, ln)
                ]))) : null
              ]),

              h('div', { key: 'dev', className: 'rp-sec' }, [
                h('div', { key: 'dh', className: 'rp-sec-head' }, [
                  h('span', { key: 't', className: 'rp-sec-title', id: 'rp-dev-label' }, 'Devices'),
                  h('span', { key: 'hr', className: 'rp-sec-head-right' }, [
                    selectedIds.length >= 2 && !deletedWhileOpen ? h(K.TextButton, Object.assign({ key: 'clr', size: 'small', underline: false, variant: 'neutral', onClick: clearAllDevices }, ptid('run-panel.devices.clear')), 'Clear') : null,
                    h('span', Object.assign({ key: 'c', className: 'rp-count' + (atLimit ? ' is-limit' : ''), 'aria-live': 'polite' }, tid('run-panel.devices.count')), selectedIds.length + ' / ' + MAX_DEVICES)
                  ])
                ]),
                h('div', {
                  key: 'pk', className: 'rp-picker-wrap', ref: pickerRef, onKeyDown: handlePickerKeyDown,
                  onPaste: (e) => { const txt = e.clipboardData ? e.clipboardData.getData('text') : ''; if (txt && handlePasteHostnames(txt)) e.preventDefault(); }
                }, [
                  h(K.PulseInput, Object.assign({
                    role: 'combobox', 'aria-labelledby': 'rp-dev-label', 'aria-expanded': pickerOpen && !atLimit,
                    'aria-controls': pickerOpen && !atLimit ? 'rp-device-listbox' : undefined, 'aria-activedescendant': activeOptionId,
                    placeholder: atLimit ? '50-device limit reached' : '+ Add devices…', prefixIcon: I.Search,
                    value: deviceQuery, disabled: atLimit || deletedWhileOpen, onFocus: () => setPickerOpen(true),
                    onValueChange: (v) => { setDeviceQuery(v); setPickerOpen(true); setPickerActiveIdx(-1); }
                  }, ptid('run-panel.devices.input'))),
                  pickerOpen && !atLimit ? h('div', Object.assign({
                    id: 'rp-device-listbox', className: 'rp-picker-dropdown', role: 'listbox', 'aria-multiselectable': true, 'aria-label': 'Available devices'
                  }, tid('run-panel.devices.picker')), [
                    h('div', { key: 'ph', className: 'rp-picker-head' }, [
                      h('div', { key: 'ft', className: 'rp-sum-tabs' }, [
                        h('button', Object.assign({ key: 'a', type: 'button', className: 'rp-sum-tab' + (!pickerOnlineOnly ? ' is-active' : ''), onClick: () => { setPickerOnlineOnly(false); setPickerActiveIdx(-1); } }, tid('run-panel.devices.filter-all')), 'All'),
                        h('button', Object.assign({ key: 'o', type: 'button', className: 'rp-sum-tab' + (pickerOnlineOnly ? ' is-active' : ''), onClick: () => { setPickerOnlineOnly(true); setPickerActiveIdx(-1); } }, tid('run-panel.devices.filter-ready')), isUserContext ? 'Ready' : 'Online')
                      ]),
                      h('span', { key: 'a', className: 'rp-picker-head-actions' }, [
                        addableMatchingCount > 0 ? h(K.TextButton, Object.assign({ key: 'sa', size: 'small', underline: false, variant: 'standard', onClick: addMatchingDevices }, ptid('run-panel.devices.add-matching')), 'Add ' + addableMatchingCount) : null,
                        h(K.TextButton, Object.assign({ key: 'dn', size: 'small', underline: false, variant: 'neutral', onClick: () => setPickerOpen(false) }, ptid('run-panel.devices.done')), 'Done')
                      ])
                    ]),
                    h('div', { key: 'ps', className: 'rp-picker-scroll' },
                      filteredPickerDevices.length === 0
                        ? h('div', { style: { padding: '8px', fontSize: '12px', color: 'var(--color-text-standard-secondary)' } }, 'No matches')
                        : filteredPickerDevices.map((d, idx) => {
                            const checked = selectedIds.includes(d.id);
                            const m = readinessMeta(d);
                            const isInel = m.code === 'ineligible';
                            return h('button', Object.assign({
                              key: d.id, id: 'rp-opt-' + d.id, type: 'button', role: 'option', 'aria-selected': checked,
                              'data-device-id': d.id, 'data-readiness': m.code, disabled: isInel,
                              className: 'rp-picker-opt' + (idx === pickerActiveIdx ? ' is-highlighted' : ''),
                              onMouseEnter: () => { if (!isInel) setPickerActiveIdx(idx); },
                              onClick: () => toggleDevice(d)
                            }, tid('run-panel.devices.option.' + d.id)), [
                              h('span', { key: 'l', className: 'rp-picker-opt-left' }, [
                                h('span', { key: 'cb', className: 'rp-chk' + (checked ? ' is-checked' : '') + (isInel ? ' is-disabled' : ''), 'aria-hidden': true }, checked ? h(I.Check, { width: 11, height: 11 }) : null),
                                h('span', { key: 'd', className: 'rp-dot ' + m.dotCls, 'aria-hidden': true }),
                                h('span', { key: 'n', className: 'rp-picker-opt-name' }, d.name)
                              ]),
                              h('span', { key: 'r', className: 'rp-picker-opt-meta' }, m.label)
                            ]);
                          })
                    ),
                    allMatchingDevices.length > 30 ? h('div', { key: 'pf', className: 'rp-picker-foot' }, '30 of ' + allMatchingDevices.length) : null
                  ]) : null
                ]),
                pasteNote ? h('div', Object.assign({ key: 'pn', className: 'rp-paste-banner', role: 'status' }, tid('run-panel.devices.paste-summary')), [
                  h('span', { key: 't' }, pasteNote),
                  h('button', { key: 'x', type: 'button', className: 'rp-chip-x', 'aria-label': 'Dismiss', onClick: () => setPasteNote(null) }, h(I.X, { width: 13, height: 13 }))
                ]) : null,
                renderSelectedTargets(),
                renderTargetAlert()
              ]),

              orderedParams.length > 0 ? h('div', { key: 'params', className: 'rp-sec' }, [
                h('div', { key: 'ph', className: 'rp-sec-head' }, [
                  h('span', { key: 't', className: 'rp-sec-title' }, 'Parameters'),
                  paramsEdited && !deletedWhileOpen ? h(K.TextButton, Object.assign({
                    key: 'rst', size: 'small', underline: false, variant: 'standard',
                    onClick: () => { const d = {}; activeScript.params.forEach((p) => { d[p.name] = p.defaultValue; }); setParamValues(d); setTouchedParams({}); }
                  }, ptid('run-panel.params.reset')), 'Reset') : null
                ]),
                h('div', { key: 'list', className: 'rp-params' }, orderedParams.map((p) => {
                  const val = paramValues[p.name] !== undefined ? paramValues[p.name] : p.defaultValue;
                  const err = visibleParamErrors[p.name];
                  const paramAttrs = { 'data-param-name': p.name, 'data-param-type': p.type, 'data-param-required': String(!!p.required), 'data-param-valid': String(fieldValid[p.name] !== false) };
                  if (p.type === 'switch') {
                    return h('div', Object.assign({ key: p.name, className: 'rp-switch-row' }, paramAttrs), [
                      h('label', { key: 'l', className: 'rp-field-label', htmlFor: 'p-' + p.name }, p.label),
                      h(K.PulseSwitch, Object.assign({ key: 'sw', id: 'p-' + p.name, checked: !!val, disabled: deletedWhileOpen, onChange: (checked) => setParamValues((prev) => Object.assign({}, prev, { [p.name]: !!checked })) }, ptid('run-panel.param.' + p.name)))
                    ]);
                  }
                  if (p.type === 'expression') {
                    return h('div', Object.assign({ key: p.name, className: 'rp-field' }, paramAttrs), [
                      h('div', { key: 'h', className: 'rp-field-head' }, [
                        h('span', { key: 'l', className: 'rp-field-label', id: 'p-lbl-' + p.name }, p.label),
                        h('span', { key: 'm', className: 'rp-field-meta' }, 'Resolves at execution time')
                      ]),
                      h('div', Object.assign({ key: 'v', className: 'rp-expr-box', 'aria-readonly': true, 'aria-labelledby': 'p-lbl-' + p.name }, tid('run-panel.param.' + p.name)), p.defaultValue)
                    ]);
                  }
                  if (p.type === 'select') {
                    const opts = p.options.map((o) => ({ value: o, label: o }));
                    const selOpt = opts.find((o) => o.value === val) || opts[0];
                    return h('div', Object.assign({ key: p.name, className: 'rp-field' }, paramAttrs), [
                      h('span', { key: 'l', className: 'rp-field-label', id: 'p-lbl-' + p.name }, [p.label, p.required ? h('span', { key: 'r', className: 'rp-req' }, '*') : null]),
                      h(K.PulseDefaultSelect, Object.assign({ key: 'sel', ariaLabel: p.label, disabled: deletedWhileOpen, options: opts, selectedOption: selOpt, setSelectedOption: (o) => setParamValues((prev) => Object.assign({}, prev, { [p.name]: o ? o.value : '' })) }, ptid('run-panel.param.' + p.name)))
                    ]);
                  }
                  return h('div', Object.assign({ key: p.name, className: 'rp-field' }, paramAttrs), [
                    h('div', { key: 'h', className: 'rp-field-head' }, [
                      h('label', { key: 'l', className: 'rp-field-label', htmlFor: 'p-' + p.name }, [p.label, p.required ? h('span', { key: 'r', className: 'rp-req' }, '*') : null]),
                      p.type === 'number' && p.min !== undefined ? h('span', { key: 'rg', className: 'rp-field-meta' }, p.min + '–' + p.max) : null
                    ]),
                    h(K.PulseInput, Object.assign({
                      key: 'in', id: 'p-' + p.name, 'aria-invalid': !!err, 'aria-describedby': err ? 'p-err-' + p.name : undefined,
                      type: p.type === 'number' ? 'number' : 'text', placeholder: p.placeholder || '', value: String(val ?? ''),
                      disabled: deletedWhileOpen, status: err ? 'error' : undefined,
                      onBlur: () => setTouchedParams((prev) => Object.assign({}, prev, { [p.name]: true })),
                      onValueChange: (v) => { setTouchedParams((prev) => Object.assign({}, prev, { [p.name]: true })); setParamValues((prev) => Object.assign({}, prev, { [p.name]: v })); }
                    }, ptid('run-panel.param.' + p.name))),
                    err ? h('span', { key: 'err', id: 'p-err-' + p.name, className: 'rp-error-text', role: 'alert' }, err) : null
                  ]);
                }))
              ]) : null,

              renderConfirmation()
            ])
          ),
          h(K.PulseSidePanel.Footer, { key: 'f' },
            h('div', { className: 'rp-foot-wrap' }, [
              aboveCeiling && !deletedWhileOpen ? h('div', Object.assign({ key: 'ceil', className: 'rp-ceiling-msg', role: 'alert' }, tid('run-panel.ceiling-alert')), [
                h(I.CircleAlert, { key: 'ic', width: 15, height: 15 }),
                h('span', { key: 'tx' }, 'You can run up to L' + ceiling + ', ' + RISK[ceiling].label)
              ]) : null,
              h('div', { key: 'btns', className: 'rp-foot' }, deletedWhileOpen ? [
                h(K.PulseButton, Object.assign({ key: 'cls', variant: 'standard-secondary', onClick: () => setRunScriptId(null) }, ptid('run-panel.close')), 'Close')
              ] : [
                h(K.PulseButton, Object.assign({ key: 'c', variant: 'standard-secondary', disabled: submitting, onClick: () => setRunScriptId(null) }, ptid('run-panel.cancel')), 'Cancel'),
                h(K.PulseButton, Object.assign({ key: 'r', variant: primaryVariant, disabled: !canSubmit, onClick: handleSubmit }, ptid('run-panel.submit')), primaryLabel)
              ])
            ])
          )
        ] : null),

        // 2. POST-RUN RESULTS SIDE PANEL (XD-831 / JUP-784 / AGE-212)
        h(K.PulseSidePanel, {
          key: 'respanel', isOpen: !!activeRunResult, onClose: () => setActiveRunResult(null), overlay: true, width: 460
        }, activeRunResult ? (() => {
          const sum = RunPanelModel.summarizeRunResults(activeRunResult.rows);
          const qRes = resultSearch.trim().toLowerCase();
          const visibleRows = activeRunResult.rows.filter((r) => {
            if (resultFilter !== 'all' && r.state !== resultFilter) return false;
            if (qRes && !r.device.toLowerCase().includes(qRes) && !r.executionId.toLowerCase().includes(qRes)) return false;
            return true;
          });
          const pct = (n) => (sum.total > 0 ? ((n / sum.total) * 100).toFixed(2) + '%' : '0%');
          const resDataAttrs = {
            'data-run-id': activeRunResult.runId, 'data-status-filter': resultFilter, 'data-total-count': String(sum.total),
            'data-aggregate-succeeded': String(sum.aggregateSucceeded), 'data-aggregate-failed': String(sum.aggregateFailed), 'data-active-count': String(sum.activeCount)
          };
          EXECUTION_STATES.forEach((s) => { resDataAttrs['data-count-' + s.state] = String(sum.byState[s.state]); });

          return [
            h(K.PulseSidePanel.Header, { key: 'h', title: activeRunResult.script.name }),
            h(K.PulseSidePanel.Body, { key: 'b' },
              h('div', Object.assign({ className: 'res-body' }, resDataAttrs, tid('run-results')), [
                h('div', { key: 'meta', className: 'res-meta' }, [
                  h('div', { key: 'r1', className: 'res-meta-row' }, [
                    h('span', { key: 'id', className: 'rp-exec-tokens' }, [
                      h('span', { key: 'rid' }, activeRunResult.runId),
                      h('span', { key: 'sep', className: 'rp-exec-sep', 'aria-hidden': true }, '·'),
                      h('span', { key: 'at' }, 'Accepted ' + activeRunResult.acceptedAt)
                    ]),
                    h('span', Object.assign({ key: 'agg', className: 'res-agg' }, tid('run-results.aggregate')), [
                      sum.aggregateSucceeded > 0 ? h('span', { key: 'ok', className: 'res-agg-ok' }, sum.aggregateSucceeded + ' succeeded') : null,
                      sum.aggregateFailed > 0 ? h('span', { key: 'fl', className: 'res-agg-fail' }, sum.aggregateFailed + ' failed') : null,
                      sum.activeCount > 0 ? h('span', { key: 'ac' }, sum.activeCount + ' in progress') : null
                    ])
                  ]),
                  h('div', { key: 'bar', className: 'res-bar', 'aria-hidden': true }, [
                    sum.aggregateSucceeded > 0 ? h('span', { key: 'ok', className: 'res-bar-seg is-ok', style: { width: pct(sum.aggregateSucceeded) } }) : null,
                    sum.aggregateFailed > 0 ? h('span', { key: 'fl', className: 'res-bar-seg is-fail', style: { width: pct(sum.aggregateFailed) } }) : null,
                    (sum.byState.running + sum.byState.delivered) > 0 ? h('span', { key: 'ac', className: 'res-bar-seg is-active', style: { width: pct(sum.byState.running + sum.byState.delivered) } }) : null,
                    sum.warnCount > 0 ? h('span', { key: 'wn', className: 'res-bar-seg is-warn', style: { width: pct(sum.warnCount) } }) : null,
                    sum.neutralCount > 0 ? h('span', { key: 'nt', className: 'res-bar-seg is-neutral', style: { width: pct(sum.neutralCount) } }) : null
                  ])
                ]),
                sum.allSkipped ? h(K.PulseAlert, Object.assign({ key: 'sk-all', isOpen: true, animated: false, size: 'small', variant: 'warning', title: 'No device ran · ' + sum.total + ' had no signed-in user' }, ptid('run-results.all-skipped-alert'))) : null,
                h('div', { key: 'flt', className: 'res-filters', role: 'group', 'aria-label': 'Execution state filter' }, [
                  h('button', Object.assign({ key: 'all', type: 'button', 'aria-pressed': resultFilter === 'all', className: 'res-chip' + (resultFilter === 'all' ? ' is-active' : ''), onClick: () => setResultFilter('all') }, tid('run-results.filter.all')), [
                    h('span', { key: 'l' }, 'All'), h('span', { key: 'n', className: 'res-chip-n' }, sum.total)
                  ]),
                  ...EXECUTION_STATES.map((st) => {
                    const n = sum.byState[st.state];
                    const active = resultFilter === st.state;
                    return h('button', Object.assign({ key: st.state, type: 'button', 'aria-pressed': active, className: 'res-chip' + (active ? ' is-active' : '') + (n === 0 ? ' is-zero' : ''), onClick: () => setResultFilter((cur) => (cur === st.state ? 'all' : st.state)) }, tid('run-results.filter.' + st.state)), [
                      h('span', { key: 'd', className: 'rp-dot ' + st.dot, 'aria-hidden': true }),
                      h('span', { key: 'l' }, st.label),
                      h('span', { key: 'n', className: 'res-chip-n' }, n)
                    ]);
                  })
                ]),
                activeRunResult.rows.length > 5 ? h(K.PulseInput, Object.assign({ key: 'srch', 'aria-label': 'Filter result devices', placeholder: 'Filter devices…', prefixIcon: I.Search, size: 'small', value: resultSearch, onValueChange: setResultSearch }, ptid('run-results.search'))) : null,
                h('div', { key: 'ls', className: 'res-list', role: 'list', 'aria-label': 'Device executions' }, visibleRows.length === 0
                  ? h('div', { style: { padding: '12px', fontSize: '12px', color: 'var(--color-text-standard-secondary)' } }, 'No matching executions')
                  : visibleRows.map((r) => renderExecutionRow(r, { testIdPrefix: 'run-results', showHistoryMeta: false }))
                )
              ])
            ),
            h(K.PulseSidePanel.Footer, { key: 'f' },
              h('div', { className: 'rp-foot' }, [
                h(K.PulseButton, Object.assign({ key: 'again', variant: 'standard-secondary', onClick: () => openPanelFor(activeRunResult.script.id) }, ptid('run-results.run-again')), 'Run again'),
                h(K.PulseButton, Object.assign({ key: 'done', variant: 'standard-primary', onClick: () => setActiveRunResult(null) }, ptid('run-results.close')), 'Close')
              ])
            )
          ];
        })() : null),

        // 3. FAILED RUNS SIDE PANEL (XD-812 / JUP-756 / JUP-726 / JUP-778)
        // Zero secondary headings, zero duplicate counts, filter-aware Re-run CTA, WAI-ARIA tablist keyboard nav
        h(K.PulseSidePanel, {
          key: 'failedpanel', isOpen: !!failedPanelScript, onClose: () => setFailedPanelScriptId(null), overlay: true, width: 520
        }, failedPanelScript ? (() => {
          const allHistoryRows = buildFailedHistoryDataset(failedPanelScript, failedDemoState === 'nine_exact' ? 'nine_exact' : (failedDemoState === 'empty' ? 'empty' : 'normal'));
          const sum = RunPanelModel.summarizeRunResults(allHistoryRows);
          const reasons = FailedRunsModel.groupFailureReasons(allHistoryRows, failedExactState);
          const reasonDenom = reasons.reduce((s, x) => s + x.count, 0);
          const filteredRows = FailedRunsModel.filterExecutions(allHistoryRows, {
            tab: failedTab, exactState: failedExactState, reasonKey: failedReasonKey, query: failedSearch
          });
          const pagedRows = filteredRows.slice(0, failedVisibleLimit);
          const rerunScoped = failedTab === 'failed'
            ? FailedRunsModel.getRerunTargetIds(allHistoryRows, { exactState: failedExactState, reasonKey: failedReasonKey, query: failedSearch, maxDevices: MAX_DEVICES })
            : FailedRunsModel.getRerunTargetIds(allHistoryRows, { exactState: null, reasonKey: null, query: '', maxDevices: MAX_DEVICES });
          const isNarrowedFailure = failedTab === 'failed' && !!(failedExactState || failedReasonKey || failedSearch.trim());
          const canRerunFailed = failedPanelScript.risk <= ceiling && rerunScoped.length > 0 && failedDemoState !== 'loading' && failedDemoState !== 'error';

          const frDataAttrs = {
            'data-script-id': failedPanelScript.id,
            'data-resolved-interval': resolvedInterval,
            'data-tab': failedTab,
            'data-exact-state': failedExactState || '',
            'data-reason-filter': failedReasonKey || '',
            'data-demo-state': failedDemoState,
            'data-total-all': String(sum.total),
            'data-total-succeeded': String(sum.aggregateSucceeded),
            'data-total-failed': String(sum.aggregateFailed),
            'data-visible-count': String(filteredRows.length),
            'data-can-rerun-failed': String(canRerunFailed),
            'data-rerun-device-ids': rerunScoped.join(',')
          };
          EXECUTION_STATES.forEach((s) => { frDataAttrs['data-count-' + s.state] = String(sum.byState[s.state]); });

          const contextualStates = failedTab === 'failed'
            ? EXECUTION_STATES.filter((s) => s.countsAsFailure)
            : (failedTab === 'all' ? EXECUTION_STATES : []);

          return [
            h(K.PulseSidePanel.Header, { key: 'h', title: failedPanelScript.name }),
            h(K.PulseSidePanel.Body, { key: 'b' },
              h('div', Object.assign({ className: 'fr-body' }, frDataAttrs, tid('failed-runs')), [
                // Meta block: Risk + Run history link + immutable interval (no duplicate total count!)
                h('div', { key: 'meta', className: 'rp-meta' }, [
                  h('div', { key: 'r1', className: 'rp-meta-row' }, [
                    h(K.HoverTooltip, { key: 'rt', content: 'Risk level ' + (failedPanelScript.risk + 1) + ' of 6: ' + RISK[failedPanelScript.risk].desc, placement: 'bottom' }, (ref) => h('span', Object.assign({ ref, className: 'rp-risk' }, tid('failed-runs.risk')), [
                      h(K.PulseBadge, { key: 'b', size: 'medium', variant: RISK[failedPanelScript.risk].variant }, 'L' + failedPanelScript.risk),
                      h('span', { key: 'l', className: 'rp-risk-label' }, RISK[failedPanelScript.risk].label)
                    ])),
                    h(K.TextButton, Object.assign({
                      key: 'rh', size: 'small', underline: false, variant: 'standard',
                      onClick: () => showToast('Open Run history (' + resolvedInterval + ')')
                    }, ptid('failed-runs.open-history')), 'Run history')
                  ]),
                  h('div', { key: 'r2', className: 'res-meta-row' }, [
                    h('span', Object.assign({ key: 'iv' }, tid('failed-runs.interval')), resolvedInterval)
                  ])
                ]),

                // Outcome segmented tabs (ArrowLeft/ArrowRight keyboard nav + role="tablist")
                h('div', { key: 'tabs', className: 'fr-tabs', role: 'tablist', 'aria-label': 'Outcome filter', onKeyDown: handleTabListKeyDown }, [
                  h('button', Object.assign({
                    key: 'failed', id: 'fr-tab-failed', type: 'button', role: 'tab', 'aria-selected': failedTab === 'failed', 'aria-controls': 'fr-tabpanel',
                    className: 'fr-tab' + (failedTab === 'failed' ? ' is-active is-fail-active' : ''),
                    onClick: () => { setFailedTab('failed'); setFailedExactState(null); setFailedReasonKey(null); }
                  }, tid('failed-runs.tab.failed')), [
                    h('span', { key: 'l' }, 'Failed runs'),
                    h('span', { key: 'n', className: 'fr-tab-n' }, failedDemoState === 'loading' ? '—' : sum.aggregateFailed)
                  ]),
                  h('button', Object.assign({
                    key: 'succeeded', id: 'fr-tab-succeeded', type: 'button', role: 'tab', 'aria-selected': failedTab === 'succeeded', 'aria-controls': 'fr-tabpanel',
                    className: 'fr-tab' + (failedTab === 'succeeded' ? ' is-active is-ok-active' : ''),
                    onClick: () => { setFailedTab('succeeded'); setFailedExactState(null); setFailedReasonKey(null); }
                  }, tid('failed-runs.tab.succeeded')), [
                    h('span', { key: 'l' }, 'Successful runs'),
                    h('span', { key: 'n', className: 'fr-tab-n' }, failedDemoState === 'loading' ? '—' : sum.aggregateSucceeded)
                  ]),
                  h('button', Object.assign({
                    key: 'all', id: 'fr-tab-all', type: 'button', role: 'tab', 'aria-selected': failedTab === 'all', 'aria-controls': 'fr-tabpanel',
                    className: 'fr-tab' + (failedTab === 'all' ? ' is-active' : ''),
                    onClick: () => { setFailedTab('all'); setFailedExactState(null); setFailedReasonKey(null); }
                  }, tid('failed-runs.tab.all')), [
                    h('span', { key: 'l' }, 'All'),
                    h('span', { key: 'n', className: 'fr-tab-n' }, failedDemoState === 'loading' ? '—' : sum.total)
                  ])
                ]),

                failedDemoState === 'partial' ? h(K.PulseAlert, Object.assign({
                  key: 'part', isOpen: true, animated: false, size: 'small', variant: 'warning',
                  title: 'Partial history · Some records unavailable'
                }, ptid('failed-runs.partial-alert'))) : null,

                failedDemoState === 'error' ? h('div', { key: 'err', style: { display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-start' } }, [
                  h(K.PulseAlert, Object.assign({ key: 'al', isOpen: true, animated: false, size: 'small', variant: 'destructive', title: 'Could not load run history' }, ptid('failed-runs.error-alert'))),
                  h(K.PulseButton, Object.assign({ key: 'rt', size: 'small', variant: 'standard-secondary', onClick: () => setFailedDemoState('normal') }, ptid('failed-runs.retry')), 'Retry')
                ]) : null,

                failedDemoState === 'loading' ? h('div', Object.assign({ key: 'sk', className: 'res-list', 'aria-busy': true, 'aria-label': 'Loading executions' }, tid('failed-runs.loading')), [1, 2, 3, 4].map((k) =>
                  h('div', { key: k, className: 'fr-skel-row' }, [
                    h('div', { key: 'l', style: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 } }, [
                      h('div', { key: '1', className: 'fr-skel-bar', style: { width: '42%' } }),
                      h('div', { key: '2', className: 'fr-skel-bar', style: { width: '74%', height: '9px' } })
                    ]),
                    h('div', { key: 'r', className: 'fr-skel-bar', style: { width: '62px', height: '20px', borderRadius: '999px' } })
                  ])
                )) : null,

                failedDemoState !== 'loading' && failedDemoState !== 'error' ? h('div', {
                  key: 'panel', id: 'fr-tabpanel', role: 'tabpanel', 'aria-labelledby': 'fr-tab-' + failedTab,
                  style: { display: 'flex', flexDirection: 'column', gap: 'var(--spacing-space-300)' }
                }, [
                  // Contextual exact-state chips
                  contextualStates.length > 0 ? h('div', { key: 'stf', className: 'res-filters', role: 'group', 'aria-label': 'Exact status filter' }, contextualStates.map((st) => {
                    const n = sum.byState[st.state];
                    const active = failedExactState === st.state;
                    return h('button', Object.assign({
                      key: st.state, type: 'button', 'aria-pressed': active,
                      className: 'res-chip' + (active ? ' is-active' : '') + (n === 0 ? ' is-zero' : ''),
                      onClick: () => { setFailedExactState((cur) => (cur === st.state ? null : st.state)); setFailedReasonKey(null); }
                    }, tid('failed-runs.state.' + st.state)), [
                      h('span', { key: 'd', className: 'rp-dot ' + st.dot, 'aria-hidden': true }),
                      h('span', { key: 'l' }, st.label),
                      h('span', { key: 'n', className: 'res-chip-n' }, n)
                    ]);
                  })) : null,

                  // Grouped failure reasons — zero section heading; inline × when active
                  failedTab !== 'succeeded' && reasons.length > 0 ? h('div', Object.assign({
                    key: 'rl', className: 'fr-reasons', role: 'group', 'aria-label': 'Failure reason filter'
                  }, tid('failed-runs.reasons')), reasons.map((rs) => {
                    const active = failedReasonKey === rs.key;
                    const pctW = reasonDenom > 0 ? ((rs.count / reasonDenom) * 100).toFixed(1) + '%' : '0%';
                    return h('button', Object.assign({
                      key: rs.key, type: 'button', 'aria-pressed': active,
                      className: 'fr-reason-btn' + (active ? ' is-active' : ''),
                      onClick: () => setFailedReasonKey((cur) => (cur === rs.key ? null : rs.key))
                    }, tid('failed-runs.reason.' + rs.codeLabel.toLowerCase().replace(/\s+/g, '_'))), [
                      h('span', { key: 'bg', className: 'fr-reason-fill', style: { width: pctW }, 'aria-hidden': true }),
                      h('span', { key: 'lb', className: 'fr-reason-label' }, [
                        h('span', { key: 'cd', className: 'fr-reason-code' }, rs.codeLabel),
                        rs.label
                      ]),
                      h('span', { key: 'rt', className: 'fr-reason-right' }, [
                        h('span', { key: 'cn', className: 'fr-reason-cnt' }, rs.count),
                        active ? h(I.X, { key: 'x', width: 12, height: 12, 'aria-hidden': true }) : null
                      ])
                    ]);
                  })) : null,

                  allHistoryRows.length > 5 ? h(K.PulseInput, Object.assign({
                    key: 'srch', 'aria-label': 'Filter executions by device or initiator',
                    placeholder: 'Filter devices or initiator…', prefixIcon: I.Search, size: 'small',
                    value: failedSearch, onValueChange: setFailedSearch
                  }, ptid('failed-runs.search'))) : null,

                  filteredRows.length === 0
                    ? h('div', Object.assign({ key: 'emp', className: 'fr-empty', role: 'status' }, tid('failed-runs.empty')),
                        failedTab === 'failed' && !failedSearch && !failedReasonKey && !failedExactState
                          ? 'No failed runs'
                          : 'No matching executions'
                      )
                    : h(React.Fragment, { key: 'rows-wrap' }, [
                        h('div', Object.assign({ key: 'ls', className: 'res-list', role: 'list', 'aria-label': 'Executions' }, tid('failed-runs.list')),
                          pagedRows.map((r) => renderExecutionRow(r, { testIdPrefix: 'failed-runs', showHistoryMeta: true }))
                        ),
                        filteredRows.length > failedVisibleLimit ? h('div', { key: 'more', style: { display: 'flex', justifyContent: 'center' } },
                          h(K.TextButton, Object.assign({ size: 'small', underline: false, variant: 'standard', onClick: () => setFailedVisibleLimit((v) => v + HISTORY_PAGE_SIZE) }, ptid('failed-runs.load-more')), 'Load more (' + (filteredRows.length - failedVisibleLimit) + ')')
                        ) : null
                      ])
                ]) : null
              ])
            ),
            h(K.PulseSidePanel.Footer, { key: 'f' },
              h('div', { className: 'rp-foot' }, [
                canRerunFailed ? h(K.PulseButton, Object.assign({
                  key: 'rr', variant: 'standard-primary',
                  onClick: () => openPanelFor(failedPanelScript.id, { devices: rerunScoped })
                }, ptid('failed-runs.rerun-failed')), (isNarrowedFailure ? 'Re-run shown (' : 'Re-run failed (') + rerunScoped.length + ')') : null,
                h(K.PulseButton, Object.assign({
                  key: 'cl', variant: canRerunFailed ? 'standard-secondary' : 'standard-primary',
                  onClick: () => setFailedPanelScriptId(null)
                }, ptid('failed-runs.close')), 'Close')
              ])
            )
          ];
        })() : null)
      ]),

      navToast ? h('div', { key: 'toast', className: 'fr-nav-toast', role: 'status' }, navToast) : null,

      // Prototype Scenario Switcher
      protoOpen ? h('div', { key: 'proto', className: 'proto-bar', role: 'region', 'aria-label': 'Prototype scenario controls' }, [
        h('span', { key: 'tag', className: 'proto-tag' }, 'Prototype'),
        h('button', { key: 'v-fail', type: 'button', className: failedPanelScriptId ? 'is-active' : '', onClick: () => openFailedPanelFor(failedPanelScriptId || runScriptId || 'GSL-100231', 'failed', 'normal') }, 'Failed runs'),
        h('button', { key: 'v-run', type: 'button', className: runScriptId ? 'is-active' : '', onClick: () => openPanelFor(runScriptId || failedPanelScriptId || 'GSL-100231') }, 'Run panel'),
        h('button', { key: 'v-res', type: 'button', className: activeRunResult ? 'is-active' : '', onClick: openNineStateDemo }, 'Results (9)'),
        h('span', { key: 's1', className: 'proto-sep' }),
        h('select', {
          key: 'sc', 'aria-label': 'Select script', value: runScriptId || failedPanelScriptId || '',
          onChange: (e) => {
            if (!e.target.value) return;
            if (failedPanelScriptId) openFailedPanelFor(e.target.value, failedTab, failedDemoState);
            else openPanelFor(e.target.value);
          }
        }, [
          h('option', { key: 'none', value: '' }, '— Script —'),
          ...SCRIPTS.map((s) => h('option', { key: s.id, value: s.id }, 'L' + s.risk + ' · ' + s.name))
        ]),
        h('select', {
          key: 'cl', 'aria-label': 'Role risk ceiling', value: String(ceiling),
          onChange: (e) => setCeiling(Number(e.target.value))
        }, [0, 1, 2, 3, 4, 5].map((lv) => h('option', { key: lv, value: String(lv) }, 'Ceiling: L' + lv))),
        failedPanelScriptId ? h(React.Fragment, { key: 'fr-ctrl' }, [
          h('span', { key: 's2', className: 'proto-sep' }),
          h('button', { key: 'f-norm', type: 'button', className: failedDemoState === 'normal' ? 'is-active' : '', onClick: () => openFailedPanelFor(failedPanelScriptId, 'failed', 'normal') }, 'Mixed'),
          h('button', { key: 'f-9', type: 'button', className: failedDemoState === 'nine_exact' ? 'is-active' : '', onClick: () => openFailedPanelFor(failedPanelScriptId, 'all', 'nine_exact') }, '9-state AC'),
          h('button', { key: 'f-ld', type: 'button', className: failedDemoState === 'loading' ? 'is-active' : '', onClick: () => setFailedDemoState('loading') }, 'Loading'),
          h('button', { key: 'f-em', type: 'button', className: failedDemoState === 'empty' ? 'is-active' : '', onClick: () => openFailedPanelFor(failedPanelScriptId, 'failed', 'empty') }, 'Empty'),
          h('button', { key: 'f-pt', type: 'button', className: failedDemoState === 'partial' ? 'is-active' : '', onClick: () => setFailedDemoState('partial') }, 'Partial'),
          h('button', { key: 'f-er', type: 'button', className: failedDemoState === 'error' ? 'is-active' : '', onClick: () => setFailedDemoState('error') }, 'Error')
        ]) : h(React.Fragment, { key: 'rp-ctrl' }, [
          h('span', { key: 's2', className: 'proto-sep' }),
          h('button', { key: 'empty', type: 'button', onClick: () => { if (!runScriptId) openPanelFor('GSL-100231', { devices: [] }); else clearAllDevices(); } }, '0/50'),
          h('button', { key: 'four', type: 'button', onClick: () => { if (!runScriptId) openPanelFor('GSL-100231', { devices: DEFAULT_SELECTED }); else { setSelectedIds(DEFAULT_SELECTED); setListExpanded(false); } } }, '4'),
          h('button', {
            key: 'twelve', type: 'button',
            onClick: () => {
              const twelve = ['FIN-LT-0457', 'HR-LT-0201', 'OPS-WS-0112', 'ENG-WS-0220', 'SALES-LT-0033', 'MAC-MBP-009', 'SUP-DT-0098', 'LEG-LT-0012', 'MKT-LT-0075', 'CORP-PC-001', 'CORP-PC-002', 'CORP-PC-003'];
              if (!runScriptId) openPanelFor('GSL-100231', { devices: twelve }); else { setSelectedIds(twelve); setListExpanded(false); }
            }
          }, '12'),
          h('button', {
            key: 'max', type: 'button',
            onClick: () => {
              const fifty = ALL_DEVICES.slice(0, 50).map((d) => d.id);
              if (!runScriptId) openPanelFor('GSL-100231', { devices: fifty }); else { setSelectedIds(fifty); setListExpanded(false); }
            }
          }, '50/50'),
          h('button', {
            key: 'paste', type: 'button',
            onClick: () => {
              if (!runScriptId) openPanelFor('GSL-100231');
              handlePasteHostnames('SUP-DT-0098, LEG-LT-0012, CORP-PC-004, CORP-PC-005, MAC-MBP-009, UNKNOWN-HOST-99');
            }
          }, 'Paste'),
          h('button', { key: 'del', type: 'button', className: deletedWhileOpen ? 'is-active' : '', onClick: () => { if (!runScriptId) openPanelFor('GSL-100231'); setDeletedWhileOpen((v) => !v); } }, 'Deleted')
        ]),
        h('span', { key: 's3', className: 'proto-sep' }),
        h('button', { key: 'th', type: 'button', onClick: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')) }, theme === 'light' ? 'Dark' : 'Light'),
        h('button', { key: 'hide', type: 'button', title: 'Hide bar', onClick: () => setProtoOpen(false) }, '✕')
      ]) : h('button', {
        key: 'proto-show', type: 'button', className: 'proto-bar',
        style: { padding: '6px 10px', cursor: 'pointer', border: 'none' },
        onClick: () => setProtoOpen(true)
      }, '⚙ Prototype')
    ])]);
  }

  window.FailedRunsProto = { App: App };
})();
