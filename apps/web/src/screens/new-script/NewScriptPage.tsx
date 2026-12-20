// Library → Scripts → New script: a form in four sections (Details, Script, Parameters,
// Execution) with a footer that stays in view. In the design this screen is marked "Not final".
//
// The script source is a read-only sample: this is a design demo, not an editor.
import {
  newScriptDefaults,
  type NewScriptLanguage,
  type NewScriptParameter,
  parameterTypes,
  riskLevels,
  sampleCode,
  scriptTagOptions,
} from '@controlup/data'
import {
  Breadcrumbs,
  ConfirmationModal,
  Icons,
  PulseButton,
  PulseCheckbox,
  PulseDefaultSelect,
  PulseIconButton,
  PulseInput,
  PulseRadioInput,
  PulseTextarea,
  RadioGroup,
  SegmentedControl,
  TagsInputCheckboxMultiSelect,
  TextButton,
} from '@cu/ui-kit'
import { type ComponentProps, useEffect, useState } from 'react'
import { CodeView } from '../../components/CodeView'
import { RiskBadge } from '../../components/RiskBadge'
import { href, navigate, setLeaveGuard } from '../../router'
import './new-script.css'

interface Option {
  id: string
  label: string
}
interface SelectOption {
  value: string
  label: string
}

const TAG_OPTIONS: Option[] = scriptTagOptions.map((tag) => ({ id: tag, label: tag }))
const RISK_OPTIONS: SelectOption[] = riskLevels.map((risk) => ({ value: String(risk.level), label: risk.label }))
const optionId = (option: Option) => option.id
const riskPrefix = (option: SelectOption) => <RiskBadge level={Number(option.value)} />

/** Pulse has Lucide's Download icon but no Upload, so this is Lucide's Upload drawn by hand. */
function UploadIcon(props: ComponentProps<'svg'>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      {...props}
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1={12} x2={12} y1={3} y2={15} />
    </svg>
  )
}

export function NewScriptPage() {
  const [form, setForm] = useState({
    name: newScriptDefaults.name,
    description: newScriptDefaults.description,
    tags: newScriptDefaults.tags.map((tag) => ({ id: tag, label: tag })),
    language: newScriptDefaults.language,
    parameters: newScriptDefaults.parameters,
    runAs: newScriptDefaults.runAs as string,
    timeoutSeconds: newScriptDefaults.timeoutSeconds,
    risk: RISK_OPTIONS[newScriptDefaults.risk],
  })
  const [tagSearch, setTagSearch] = useState('')
  const [nextParameterId, setNextParameterId] = useState(newScriptDefaults.parameters.length + 1)

  // Once anything changes, leaving the page asks first. `leavingTo` is where the user was going.
  const [dirty, setDirty] = useState(false)
  const [leavingTo, setLeavingTo] = useState<string | null>(null)
  useEffect(() => {
    if (!dirty) return
    setLeaveGuard((to) => {
      setLeavingTo(to)
      return false
    })
    return () => setLeaveGuard(null)
  }, [dirty])

  const change = (patch: Partial<typeof form>) => {
    setForm((current) => ({ ...current, ...patch }))
    setDirty(true)
  }
  const changeParameter = (id: number, patch: Partial<NewScriptParameter>) =>
    change({ parameters: form.parameters.map((parameter) => (parameter.id === id ? { ...parameter, ...patch } : parameter)) })
  const addParameter = () => {
    change({ parameters: [...form.parameters, { id: nextParameterId, name: '', type: 'text', default: '', required: false }] })
    setNextParameterId(nextParameterId + 1)
  }

  const backToScripts = () => navigate(href.scripts())
  const save = () => navigate(href.scripts(), { force: true })

  const tagQuery = tagSearch.trim().toLowerCase()
  const tagOptions = TAG_OPTIONS.filter((option) => option.label.toLowerCase().includes(tagQuery))

  return (
    <>
      <main className="content content--flush">
        <div className="ns-scroll">
          <div className="ns-col">
            <div className="breadcrumbs">
              <Breadcrumbs.Root aria-label="Breadcrumb">
                <Breadcrumbs.Item onClick={backToScripts}>Operations</Breadcrumbs.Item>
                <Breadcrumbs.Separator />
                <Breadcrumbs.Item onClick={backToScripts}>Library</Breadcrumbs.Item>
                <Breadcrumbs.Separator />
                <Breadcrumbs.Item onClick={backToScripts}>Scripts</Breadcrumbs.Item>
                <Breadcrumbs.Separator />
                <Breadcrumbs.Item current>New script</Breadcrumbs.Item>
              </Breadcrumbs.Root>
            </div>
            <h1 className="page-title">New script</h1>

            <div className="ns-sections">
              <section className="ns-section" aria-labelledby="ns-details-title">
                <h2 className="ns-sub" id="ns-details-title">
                  Details
                </h2>
                <div className="ns-field">
                  <label className="ns-label" htmlFor="ns-name">
                    Name
                  </label>
                  <PulseInput id="ns-name" placeholder="Script name" value={form.name} onValueChange={(name: string) => change({ name })} />
                </div>
                <div className="ns-field">
                  <label className="ns-label" htmlFor="ns-desc">
                    Description
                  </label>
                  <PulseTextarea
                    id="ns-desc"
                    minRows={3}
                    placeholder="What does this script do?"
                    value={form.description}
                    onValueChange={(description: string) => change({ description })}
                  />
                </div>
                <div className="ns-field">
                  <span className="ns-label" id="ns-tags-label">
                    Tags
                  </span>
                  <div className="ns-tags">
                    <TagsInputCheckboxMultiSelect
                      aria-labelledby="ns-tags-label"
                      getId={optionId}
                      options={tagOptions}
                      placeholder="Add tag"
                      search={tagSearch}
                      onSearchChange={setTagSearch}
                      selectedOptions={form.tags}
                      setSelectedOptions={(tags: Option[] | null) => change({ tags: tags ?? [] })}
                      size="medium"
                    />
                  </div>
                </div>
              </section>

              <section className="ns-section" aria-labelledby="ns-script-title">
                <h2 className="ns-sub" id="ns-script-title">
                  Script
                </h2>
                <div className="ns-editor-bar">
                  <SegmentedControl.Root
                    aria-label="Script language"
                    layout="hug"
                    value={form.language}
                    onValueChange={(language: NewScriptLanguage) => change({ language })}
                  >
                    <SegmentedControl.Item value="powershell">PowerShell</SegmentedControl.Item>
                    <SegmentedControl.Item value="cmd">cmd</SegmentedControl.Item>
                  </SegmentedControl.Root>
                  <TextButton leftIcon={UploadIcon} size="medium" underline={false} variant="standard" weight="bold">
                    Upload file
                  </TextButton>
                </div>
                <div className="ns-editor">
                  <CodeView className="ns-code" label="Script source" language={form.language} lines={sampleCode[form.language]} />
                </div>
              </section>

              <section className="ns-section" aria-labelledby="ns-params-title">
                <div className="ns-phead-row">
                  <h2 className="ns-sub" id="ns-params-title">
                    Parameters
                  </h2>
                  <div className="ns-pactions">
                    <TextButton leftIcon={Icons.Plus} onClick={addParameter} size="medium" underline={false} variant="standard" weight="bold">
                      Add parameter
                    </TextButton>
                  </div>
                </div>
                <div className="ns-ptable" role="table" aria-label="Parameters">
                  <div className="ns-prow ns-pcols" role="row">
                    <span role="columnheader">Name</span>
                    <span role="columnheader">Type</span>
                    <span role="columnheader">Default value</span>
                    <span className="ns-pcheck" role="columnheader">
                      Required
                    </span>
                    <span />
                  </div>
                  {form.parameters.map((parameter) => (
                    <div className="ns-prow" role="row" key={parameter.id}>
                      <PulseInput
                        aria-label="Parameter name"
                        placeholder="Name"
                        value={parameter.name}
                        onValueChange={(name: string) => changeParameter(parameter.id, { name })}
                      />
                      <div className="ns-select">
                        <PulseDefaultSelect
                          aria-label="Parameter type"
                          options={parameterTypes}
                          selectedOption={parameterTypes.find((type) => type.value === parameter.type) ?? parameterTypes[0]}
                          setSelectedOption={(type: (typeof parameterTypes)[number]) => changeParameter(parameter.id, { type: type.value })}
                        />
                      </div>
                      <PulseInput
                        aria-label="Default value"
                        placeholder="No default"
                        value={parameter.default}
                        onValueChange={(value: string) => changeParameter(parameter.id, { default: value })}
                      />
                      <div className="ns-pcheck">
                        <PulseCheckbox
                          aria-label="Required"
                          value={parameter.required}
                          onChange={(required: boolean) => changeParameter(parameter.id, { required: required === true })}
                        />
                      </div>
                      <PulseIconButton
                        aria-label="Delete parameter"
                        icon={Icons.Trash2}
                        onClick={() => change({ parameters: form.parameters.filter((other) => other.id !== parameter.id) })}
                        size="small"
                        variant="standard-ghost"
                      />
                    </div>
                  ))}
                  {form.parameters.length === 0 && <div className="ns-pempty">No parameters yet. Add one to let people set values when they run the script.</div>}
                </div>
              </section>

              <section className="ns-section" aria-labelledby="ns-execution-title">
                <h2 className="ns-sub" id="ns-execution-title">
                  Execution
                </h2>
                <div className="ns-row2">
                  <div className="ns-field">
                    <span className="ns-label" id="ns-runas-label">
                      Run as
                    </span>
                    <div className="ns-radios">
                      <RadioGroup aria-label="Run as" value={form.runAs} onChange={(runAs: string) => change({ runAs })}>
                        <label className="ns-radio" htmlFor="ns-runas-system">
                          <PulseRadioInput id="ns-runas-system" value="system" aria-label="System" />
                          <span>System</span>
                        </label>
                        <label className="ns-radio" htmlFor="ns-runas-user">
                          <PulseRadioInput id="ns-runas-user" value="user" aria-label="Logged-on user" />
                          <span>Logged-on user</span>
                        </label>
                      </RadioGroup>
                    </div>
                  </div>
                  <div className="ns-field">
                    <label className="ns-label" htmlFor="ns-timeout">
                      Timeout
                    </label>
                    <div className="ns-timeout">
                      <div className="ns-num">
                        <PulseInput
                          id="ns-timeout"
                          type="number"
                          value={form.timeoutSeconds}
                          onValueChange={(timeoutSeconds: string) => change({ timeoutSeconds })}
                        />
                      </div>
                      <span className="ns-unit">sec</span>
                    </div>
                  </div>
                </div>
                <div className="ns-field">
                  <span className="ns-label" id="ns-risk-label">
                    Risk
                  </span>
                  <div className="ns-select">
                    <PulseDefaultSelect
                      aria-labelledby="ns-risk-label"
                      getPrefix={riskPrefix}
                      options={RISK_OPTIONS}
                      selectedOption={form.risk}
                      setSelectedOption={(risk: SelectOption) => change({ risk })}
                    />
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
        <footer className="ns-footer">
          <div className="ns-footer-inner">
            <PulseButton onClick={backToScripts} variant="standard-secondary">
              Cancel
            </PulseButton>
            <PulseButton onClick={save} variant="standard-primary">
              Save
            </PulseButton>
          </div>
        </footer>
      </main>
      <ConfirmationModal
        isOpen={leavingTo !== null}
        title="Leave without saving?"
        description="Your changes to this script will be lost."
        confirmText="Discard changes"
        cancelText="Keep editing"
        variant="destructive"
        onConfirm={() => {
          const to = leavingTo ?? href.scripts()
          setLeavingTo(null)
          navigate(to, { force: true })
        }}
        onCancel={() => setLeavingTo(null)}
        onClose={() => setLeavingTo(null)}
      />
    </>
  )
}
