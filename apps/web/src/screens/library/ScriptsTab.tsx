// Operations → Library → Scripts: the toolbar (search, filters, date range, Export, Add script)
// and the table. The dialogs this tab opens live in ScriptsOverlays.tsx.
import type { Script } from '@controlup/data'
import { ButtonCheckboxMultiSelect, DatePicker, Icons, Menu, PulseButton, SearchInput } from '@cu/ui-kit'
import { useRef, useState } from 'react'
import { href, navigate, type Route } from '../../router'
import { useLibraryScripts } from './library-store'
import { EmptyScriptsTable, ScriptsTable } from './ScriptsTable'
import { INITIAL_SORT, type ScriptRow, type Sort } from './table-model'
import './scripts.css'

interface Option {
  id: string
  label: string
}

const TYPE_OPTIONS: Option[] = [
  { id: 'builtin', label: 'Built-in' },
  { id: 'organization', label: 'Organization' },
]
const LANGUAGE_OPTIONS: Option[] = [
  { id: 'PowerShell', label: 'PowerShell' },
  { id: 'cmd', label: 'cmd' },
]
const STATUS_OPTIONS: Option[] = [
  { id: 'succeeded', label: 'Succeeded' },
  { id: 'failed', label: 'Failed' },
]

const optionId = (option: Option) => option.id
/** What a filter button says once something is picked: "Type: Built-in", or "Type: 2". */
const triggerLabel = (name: string) => (selected: Option[], count: number) => `${name}: ${count === 1 ? selected[0].label : count}`

function downloadScript(script: Script) {
  const isCmd = script.language === 'cmd'
  const body = isCmd ? `@echo off\r\nREM ${script.name}\r\n` : `# ${script.name}\n# ${script.description}\n`
  const url = URL.createObjectURL(new Blob([body], { type: 'text/plain' }))
  const link = document.createElement('a')
  link.href = url
  link.download = script.name + (isCmd ? '.cmd' : '.ps1')
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const copyText = (text: string) => navigator.clipboard?.writeText(text).catch(() => {})

export function ScriptsTab({ route }: { route: Route }) {
  const scripts = useLibraryScripts(route.dataState)

  // Filters
  const [search, setSearch] = useState('')
  const [types, setTypes] = useState<Option[]>([])
  const [languages, setLanguages] = useState<Option[]>([])
  const [tags, setTags] = useState<Option[]>([])
  const [tagSearch, setTagSearch] = useState('')
  const [statuses, setStatuses] = useState<Option[]>([])
  const [sort, setSort] = useState<Sort>(INITIAL_SORT)

  // The date range the run results are counted over. The numbers are mock data and do not change with it.
  const [now] = useState(() => new Date())
  const [period, setPeriod] = useState({ startDate: new Date(now.getTime() - 7 * 86400000), endDate: now })
  const [periodKey, setPeriodKey] = useState('7d')

  // "Copied!" shows in a row's menu for a second.
  const [copied, setCopied] = useState<{ id: string; kind: 'link' | 'id' } | null>(null)
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const flashCopied = (id: string, kind: 'link' | 'id') => {
    clearTimeout(copiedTimer.current)
    setCopied({ id, kind })
    copiedTimer.current = setTimeout(() => setCopied(null), 1000)
  }

  const tagOptions: Option[] = [...new Set(scripts.flatMap((script) => script.tags))].sort().map((tag) => ({ id: tag, label: tag }))
  const visibleTagOptions = tagOptions.filter((option) => option.label.toLowerCase().includes(tagSearch.trim().toLowerCase()))

  const query = search.trim().toLowerCase()
  const picked = (selected: Option[]) => selected.map(optionId)
  const filtered = scripts.filter((script) => {
    if (types.length && !picked(types).includes(script.type)) return false
    if (languages.length && !picked(languages).includes(script.language)) return false
    if (tags.length && !script.tags.some((tag) => picked(tags).includes(tag))) return false
    if (statuses.length) {
      const hasSucceeded = picked(statuses).includes('succeeded') && script.runs.succeeded > 0
      const hasFailed = picked(statuses).includes('failed') && script.runs.failed > 0
      if (!hasSucceeded && !hasFailed) return false
    }
    if (query && !`${script.name} ${script.description} ${script.id} ${script.tags.join(' ')}`.toLowerCase().includes(query)) return false
    return true
  })
  if (sort?.columnKey === 'risk') {
    const direction = sort.direction === 'desc' ? -1 : 1
    filtered.sort((a, b) => direction * (a.risk - b.risk) || a.name.localeCompare(b.name))
  }

  const rows: ScriptRow[] = filtered.map((script) => ({
    script,
    canRun: script.risk <= route.runCeiling,
    runCeiling: route.runCeiling,
    copied: copied?.id === script.id ? copied.kind : null,
    onRun: () => navigate(href.scripts({ run: script.id })),
    onOpenRuns: () => navigate(href.page('events', 'Details')),
    onCopyLink: () => {
      copyText(`${window.location.href.split('#')[0]}#/library/scripts?script=${script.id}`)
      flashCopied(script.id, 'link')
    },
    onCopyId: () => {
      copyText(script.id)
      flashCopied(script.id, 'id')
    },
    onDownload: () => downloadScript(script),
    onDelete: () => navigate(href.scripts({ deleteId: script.id })),
  }))

  const clearFilters = () => {
    setSearch('')
    setTypes([])
    setLanguages([])
    setTags([])
    setStatuses([])
    setTagSearch('')
  }

  const filter = (name: string, options: Option[], selected: Option[], onChange: (selected: Option[]) => void, searchProps = {}) => (
    <div className="scr-fw">
      <ButtonCheckboxMultiSelect
        aria-label={name}
        placeholder={name}
        placement="bottom-start"
        variant="standard-secondary"
        getId={optionId}
        clearable
        options={options}
        selectedOptions={selected}
        setSelectedOptions={onChange}
        getTriggerLabel={triggerLabel(name)}
        {...searchProps}
      />
    </div>
  )

  return (
    <>
      <div className="scr-toolbar">
        <div className="scr-sw">
          <SearchInput chipAriaLabel="Search scripts" clearDraftAriaLabel="Clear search" value={search} onChange={setSearch} />
        </div>
        {filter('Type', TYPE_OPTIONS, types, setTypes)}
        {filter('Language', LANGUAGE_OPTIONS, languages, setLanguages)}
        {filter('Tag', visibleTagOptions, tags, setTags, { search: tagSearch, onSearchChange: setTagSearch, searchPlaceholder: 'Search tags' })}
        {filter('Status', STATUS_OPTIONS, statuses, setStatuses)}
        <span className="scr-toolbar-spacer" />
        <DatePicker
          period={period}
          selectedPredefinedPeriod={periodKey}
          onChangePeriod={setPeriod}
          onChangePredefinedPeriod={setPeriodKey}
          maxDate={now}
          popoverAriaLabel="Time range for run statistics"
        />
        <div className="scr-toolbar-actions">
          <PulseButton leftIcon={Icons.Download} variant="standard-secondary">
            Export
          </PulseButton>
          <Menu.Root>
            <Menu.ButtonTrigger leftIcon={Icons.Plus} rightIcon={Icons.ChevronDown} variant="standard-primary">
              Add script
            </Menu.ButtonTrigger>
            <Menu.Popover placement="bottom-end">
              <Menu.List aria-label="Add script">
                <Menu.Item id="create-new-script" label="Create new script" onClick={() => navigate(href.newScript())} prefixIcon={Icons.FilePen} />
                <Menu.Item
                  id="import-from-library"
                  label="Import from ControlUp library"
                  onClick={() => navigate(href.scripts({ importOpen: true }))}
                  prefixIcon={Icons.BookOpen}
                />
              </Menu.List>
            </Menu.Popover>
          </Menu.Root>
        </div>
      </div>

      {scripts.length === 0 ? (
        <EmptyScriptsTable />
      ) : rows.length === 0 ? (
        <div className="scr-empty">
          <span className="scr-empty-title">No matching scripts</span>
          <span>Try another search, or clear the filters.</span>
          <PulseButton onClick={clearFilters} variant="standard-secondary">
            Clear filters
          </PulseButton>
        </div>
      ) : (
        <ScriptsTable rows={rows} onSortChange={setSort} />
      )}
    </>
  )
}
