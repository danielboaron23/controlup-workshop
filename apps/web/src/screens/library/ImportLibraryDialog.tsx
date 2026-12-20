// "Add script → Import from ControlUp library": pick a script on the left, preview it on the right.
import { defaultLibraryScriptId, libraryScripts, riskLevels } from '@controlup/data'
import { Icons, Menu, PulseBadge, PulseButton, PulseInput, PulseModal } from '@cu/ui-kit'
import { useState } from 'react'
import { CodeView } from '../../components/CodeView'
import { RiskBadge } from '../../components/RiskBadge'
import './import-library.css'

export function ImportLibraryDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [selectedId, setSelectedId] = useState(defaultLibraryScriptId)
  const [search, setSearch] = useState('')

  const query = search.trim().toLowerCase()
  const matches = libraryScripts.filter((script) => script.name.toLowerCase().includes(query))
  const script = libraryScripts.find((candidate) => candidate.id === selectedId) ?? libraryScripts[0]

  return (
    <PulseModal className="scr-imp-modal" isOpen={open} onClose={onClose}>
      <PulseModal.Header title="Import from ControlUp library" />
      <PulseModal.Body>
        <div className="imp-layout">
          <div className="imp-left">
            <div className="imp-search">
              <PulseInput
                aria-label="Search library scripts"
                placeholder="Search scripts by name"
                prefixIcon={Icons.Search}
                value={search}
                onValueChange={setSearch}
              />
            </div>
            {/* Pulse has no plain selectable list, so this reuses menu items. The stylesheet
                highlights the item whose id is "imp-selected". */}
            <ul className="imp-list" role="menu" aria-label="Library scripts">
              <Menu.Root>
                {matches.map((item) => (
                  <Menu.Item
                    key={item.id}
                    id={item.id === script.id ? 'imp-selected' : `imp-${item.id}`}
                    label={item.name}
                    onClick={() => setSelectedId(item.id)}
                    closeOnClick={false}
                  />
                ))}
              </Menu.Root>
            </ul>
            {matches.length === 0 && <span className="imp-empty">No scripts match your search.</span>}
          </div>

          <section className="imp-pv" aria-label="Script preview">
            <h3 className="imp-pv-title">Script details</h3>
            <div className="imp-grid2">
              <Field label="Name">{script.name}</Field>
              <Field label="Language">{script.language}</Field>
              <Field label="Run as">{script.runAs}</Field>
              <div className="imp-f">
                <span className="imp-k">Risk</span>
                <span className="imp-risk">
                  <RiskBadge level={script.risk} />
                  <span className="imp-v">{riskLevels[script.risk].label}</span>
                </span>
              </div>
              {script.tags.length > 0 && (
                <div className="imp-f imp-span2">
                  <span className="imp-k">Tags</span>
                  <span className="imp-tags">
                    {script.tags.map((tag) => (
                      <PulseBadge key={tag} size="small" variant="neutral-secondary">
                        {tag}
                      </PulseBadge>
                    ))}
                  </span>
                </div>
              )}
              <Field label="Description" wide>
                {script.description}
              </Field>
            </div>
            {script.parameters.length > 0 && (
              <div className="imp-f">
                <div className="imp-params">
                  {script.parameters.map((parameter) => (
                    <div className="imp-param" key={parameter.name}>
                      <span className="imp-param-name">{parameter.name}</span>
                      <span>
                        <PulseBadge size="small" variant="neutral-secondary">
                          {parameter.type}
                        </PulseBadge>
                      </span>
                      <span className="imp-v">{parameter.default || 'No default'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="imp-f">
              <span className="imp-k">Script</span>
              <CodeView className="imp-code" label="Script source, read only" language="powershell" lines={script.code} />
            </div>
          </section>
        </div>
      </PulseModal.Body>
      <PulseModal.Footer>
        <PulseButton onClick={onClose} variant="standard-secondary">
          Cancel
        </PulseButton>
        <PulseButton onClick={onClose} variant="standard-primary">
          Import script
        </PulseButton>
      </PulseModal.Footer>
    </PulseModal>
  )
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: string }) {
  return (
    <div className={`imp-f${wide ? ' imp-span2' : ''}`}>
      <span className="imp-k">{label}</span>
      <span className="imp-v">{children}</span>
    </div>
  )
}
