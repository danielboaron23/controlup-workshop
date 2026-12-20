// The Run side panel: pick devices, fill the script's parameters, choose who it runs as.
// In the design this screen is marked "Not final".
import { defaultRunDeviceIds, devices, riskLevels, type Script, type ScriptParameter } from '@controlup/data'
import { HoverTooltip, Icons, PulseIconButton, PulseInput, PulseRadioInput, PulseSidePanel, PulseSwitch, PulseButton, RadioGroup, TagsInputCheckboxMultiSelect } from '@cu/ui-kit'
import { type Ref, useEffect, useState } from 'react'
import { RiskBadge } from '../../components/RiskBadge'
import './run-panel.css'

interface DeviceOption {
  id: string
  label: string
  online: boolean
}

const DEVICE_OPTIONS: DeviceOption[] = devices.map((device) => ({ id: device.id, label: device.name, online: device.online }))
const optionId = (option: DeviceOption) => option.id
const isOffline = (option: DeviceOption) => !option.online

/** The green or grey dot before a device name. */
function StatusDot(option: DeviceOption) {
  const label = option.online ? 'Online' : 'Offline'
  return (
    <HoverTooltip content={label} placement="top">
      {(ref: Ref<HTMLSpanElement>) => (
        <span ref={ref} className="run-dotwrap">
          <span className={`run-dot ${option.online ? 'is-on' : 'is-off'}`} role="img" aria-label={label} />
        </span>
      )}
    </HoverTooltip>
  )
}

type Values = Record<string, string | boolean>

const startingState = (script: Script) => ({
  scriptId: script.id,
  selectedDevices: DEVICE_OPTIONS.filter((device) => defaultRunDeviceIds.includes(device.id)),
  deviceSearch: '',
  values: {} as Values,
  removed: [] as string[],
  // Low-risk scripts run as the signed-in user; anything that changes the device runs as System.
  runAs: script.risk <= 1 ? 'user' : 'system',
})

export function RunPanel({ script, onClose }: { script: Script | null; onClose: () => void }) {
  // Keep showing the last script while the panel slides out.
  const [shown, setShown] = useState(script)
  if (script && script !== shown) setShown(script)

  // Start over whenever the panel opens for a different script.
  const [form, setForm] = useState(() => (script ? startingState(script) : null))
  if (script && form?.scriptId !== script.id) setForm(startingState(script))
  const update = (patch: Partial<NonNullable<typeof form>>) => setForm((current) => (current ? { ...current, ...patch } : current))

  // The device picker opens on focus. Clicking anywhere else in the panel should close it.
  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Element | null
      if (!target?.closest || target.closest('.run-dev') || target.closest('[class*="uiKitPortalContainer"]')) return
      const focused = document.activeElement as HTMLElement | null
      if (focused?.closest?.('.run-dev')) focused.blur()
    }
    document.addEventListener('mousedown', onMouseDown, true)
    return () => document.removeEventListener('mousedown', onMouseDown, true)
  }, [])

  const search = form?.deviceSearch.trim().toLowerCase() ?? ''
  const deviceOptions = DEVICE_OPTIONS.filter((device) => device.label.toLowerCase().includes(search)).sort(
    (a, b) => Number(b.online) - Number(a.online) || a.label.localeCompare(b.label),
  )
  const selected = form?.selectedDevices ?? []
  const parameters = (shown?.parameters ?? []).filter((parameter) => !form?.removed.includes(parameter.name))
  const valueOf = (parameter: ScriptParameter) => form?.values[parameter.name] ?? parameter.default
  const setValue = (name: string, value: string | boolean) => update({ values: { ...form?.values, [name]: value } })

  return (
    <PulseSidePanel isOpen={!!script} onClose={onClose} overlay>
      <PulseSidePanel.Header title={shown ? `Run ${shown.name}` : ''} />
      <PulseSidePanel.Body>
        <div className="run-body">
          <div className="run-risk">
            {shown && <RiskBadge level={shown.risk} />}
            <span className="run-risk-name">{shown ? riskLevels[shown.risk].label : ''}</span>
          </div>

          <div className="run-sec">
            <span className="run-label" id="run-dev-label">
              Devices{' '}
              <span className="run-count">
                ({selected.length}/{DEVICE_OPTIONS.length})
              </span>
            </span>
            <div className="run-dev">
              <TagsInputCheckboxMultiSelect
                aria-labelledby="run-dev-label"
                openOnFocus
                getOptionDisabled={isOffline}
                getId={optionId}
                getPrefix={StatusDot}
                options={deviceOptions}
                placeholder="Add devices"
                search={form?.deviceSearch ?? ''}
                onSearchChange={(deviceSearch: string) => update({ deviceSearch })}
                selectedOptions={selected}
                setSelectedOptions={(next: DeviceOption[] | null) => update({ selectedDevices: (next ?? []).filter((device) => device.online) })}
                size="medium"
              />
            </div>
          </div>

          <div className="run-sec">
            <span className="run-label">Parameters</span>
            {parameters.length > 0 ? (
              <div className="run-params" role="table" aria-label="Parameters">
                {parameters.map((parameter) => {
                  const value = valueOf(parameter)
                  return (
                    <div className="run-prow" role="row" key={parameter.name}>
                      <div className="run-pnamecell">
                        {parameter.type === 'switch' && (
                          <PulseSwitch aria-label={parameter.name} checked={value === true} onChange={(on: boolean) => setValue(parameter.name, on === true)} />
                        )}
                        <span className="run-pname">
                          {parameter.name}
                          {parameter.required && ' *'}
                        </span>
                      </div>
                      {/* Left empty for a switch: the stylesheet then gives the name the full width. */}
                      <div className="run-pval">
                        {parameter.type !== 'switch' && (
                          <PulseInput
                            aria-label={`${parameter.name} value`}
                            type={parameter.type === 'number' ? 'number' : 'text'}
                            value={value === undefined ? '' : String(value)}
                            onValueChange={(next: string) => setValue(parameter.name, next)}
                          />
                        )}
                      </div>
                      <div className="run-pact">
                        {!parameter.required && (
                          <PulseIconButton
                            aria-label="Remove parameter"
                            icon={Icons.Trash2}
                            onClick={() => update({ removed: [...(form?.removed ?? []), parameter.name] })}
                            size="small"
                            variant="standard-ghost"
                          />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <span className="run-hint">This script has no parameters.</span>
            )}
          </div>

          <div className="run-sec">
            <span className="run-label" id="run-as-label">
              Run as
            </span>
            <div className="run-radios">
              <RadioGroup aria-label="Run as" value={form?.runAs ?? 'user'} onChange={(runAs: string) => update({ runAs })}>
                <label className="run-radio" htmlFor="run-as-system">
                  <PulseRadioInput id="run-as-system" value="system" aria-label="System" />
                  <span>System</span>
                </label>
                <label className="run-radio" htmlFor="run-as-user">
                  <PulseRadioInput id="run-as-user" value="user" aria-label="Logged-on user" />
                  <span>Logged-on user</span>
                </label>
              </RadioGroup>
            </div>
          </div>
        </div>
      </PulseSidePanel.Body>
      <PulseSidePanel.Footer>
        <div className="run-foot">
          <PulseButton onClick={onClose} variant="standard-secondary">
            Cancel
          </PulseButton>
          <PulseButton disabled={selected.length === 0} onClick={onClose} variant="standard-primary">
            Run
          </PulseButton>
        </div>
      </PulseSidePanel.Footer>
    </PulseSidePanel>
  )
}
