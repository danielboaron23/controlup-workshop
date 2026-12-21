# Pulse components: how to use them

Pulse is ControlUp's design system. In this repo it is the package `@cu/ui-kit`, the same
name ControlUp uses, so code written here imports the way their code does.

```tsx
import { Icons, PulseButton } from '@cu/ui-kit'
```

**What is known, and how.** This repo has the compiled kit, not its source or its
documentation. Everything on this page was checked by running it: each snippet is a
shortened copy of a story in `apps/web/src/stories/pulse/` or of product code. For a
component that is not on this page, look in Storybook under
**Pulse components → Everything in Pulse** (names, parts and the prop names that could be
read from the compiled code), then try it in a story before relying on it.

The TypeScript types are loose on purpose (`PulseComponent` accepts any props), because
the real prop types are not in the export. A wrong prop name will not be reported: check
the result in the browser.

## Rules that apply to every component

- A component draws no label of its own. Give every control an `aria-label`, or wrap it
  with its text in a `<label>`.
- Icons are passed as the component itself, not as JSX: `leftIcon={Icons.Plus}`.
  To draw an icon on its own: `<Icons.Plus size={16} />`. The 463 icon names are in
  Storybook under **Foundations → Icons**.
- Colors, spacing and type come from tokens. See [tokens.json](tokens.json) and Storybook
  **Foundations**.

## Buttons

```tsx
<PulseButton variant="standard-primary" leftIcon={Icons.Plus} onClick={add}>Add script</PulseButton>
<PulseIconButton aria-label="More actions" icon={Icons.Ellipsis} size="small" variant="standard-ghost" />
<TextButton variant="neutral" underline onClick={open}>ENG-WS-0220</TextButton>
```

| Component | `variant` | `size` |
|---|---|---|
| `PulseButton` | `standard-primary` `standard-secondary` `standard-ghost` · `destructive-primary` `destructive-secondary` `destructive-ghost` · `transparent-primary` `transparent-secondary` `transparent-ghost` · `inverse-primary` `inverse-secondary` · `ai-primary` `ai-secondary` | `tiny` `small` `medium` (default) `large` |
| `PulseIconButton` | the same as `PulseButton` | `xtiny` `tiny` `small` `medium` `large` |
| `TextButton` | `standard` (default) `neutral` `inverse` `destructive` | `small` `medium` `large` |

Other props: `leftIcon`, `rightIcon`, `disabled`, `onClick`. `TextButton` also takes
`underline` and `weight="normal"`.

One primary button per view. Destructive is for actions that delete.

## Badge and avatar

```tsx
<PulseBadge variant="neutral-secondary" size="small">Compliance</PulseBadge>
<PulseBadge variant="success-secondary" prefixIcon={Icons.Check}>Succeeded</PulseBadge>
<PulseAvatar initials="JS" size="medium" />
```

- `PulseBadge` `variant` is a color family plus an emphasis:
  `standard` `neutral` `success` `warning` `urgent` `destructive` × `primary` `secondary` `outline` `ghost`,
  for example `warning-secondary`.
- `size`: `tiny` `small` `medium`. Also `rounded`, `prefixIcon`, `suffixIcon`.
- With `onClick` a badge becomes a button.
- `PulseAvatar` `size`: `tiny` `small` `medium` `large` `xLarge`.

The product's risk badge (L0 to L5) is `apps/web/src/components/RiskBadge.tsx`. Use it
instead of choosing a badge color for a risk level yourself.

## Text fields

```tsx
<PulseInput aria-label="Script name" value={name} onValueChange={setName} />
<PulseInput aria-label="Search" placeholder="Search scripts by name" prefixIcon={Icons.Search} value={q} onValueChange={setQ} />
<PulseTextarea aria-label="Description" minRows={3} value={text} onValueChange={setText} />
<SearchInput chipAriaLabel="Search scripts" clearDraftAriaLabel="Clear search" value={search} onChange={setSearch} />
```

- `onValueChange` gets the new text, not an event.
- `PulseInput` `size`: `small` `medium` `large`. Also `type="number"`, `disabled`.
- `SearchInput` is the search icon that opens into a field at the start of a toolbar.
  Typing and pressing Enter turns the text into a chip.

## Checkbox, radio, switch, segmented control

```tsx
<PulseCheckbox aria-label="Required" value={checked} onChange={(next: boolean) => setChecked(next === true)} />

<RadioGroup aria-label="Run as" value={runAs} onChange={setRunAs}>
  <label htmlFor="run-system"><PulseRadioInput aria-label="System" id="run-system" value="system" /> System</label>
  <label htmlFor="run-user"><PulseRadioInput aria-label="Logged-on user" id="run-user" value="user" /> Logged-on user</label>
</RadioGroup>

<PulseSwitch aria-label="Force" checked={on} onChange={(next: boolean) => setOn(next === true)} />

<SegmentedControl.Root aria-label="Script language" layout="hug" value={language} onValueChange={setLanguage}>
  <SegmentedControl.Item value="powershell">PowerShell</SegmentedControl.Item>
  <SegmentedControl.Item value="cmd">cmd</SegmentedControl.Item>
</SegmentedControl.Root>
```

- The checkbox uses `value`, the switch uses `checked`.
- Each `PulseRadioInput` needs an `id`.
- `SegmentedControl.Root`: `layout="hug"` or `"fill"`, `size="small"`. An item can take `prefixIcon`.

## Selects

Options are objects. You keep the selected option (or options) in state.

```tsx
// Pick one. Options are { value, label }.
<PulseDefaultSelect aria-label="Parameter type" options={TYPES} selectedOption={type} setSelectedOption={setType} />

// A filter button: pick several, the button shows what is picked.
<ButtonCheckboxMultiSelect
  aria-label="Tag" placeholder="Tag" variant="standard-secondary" placement="bottom-start" clearable
  options={TAGS} getId={(option) => option.id}
  selectedOptions={filter} setSelectedOptions={setFilter}
  getTriggerLabel={(selected, count) => `Tag: ${count === 1 ? selected[0].label : count}`}
/>

// Pick several and see them as tags inside the field.
<TagsInputCheckboxMultiSelect
  aria-label="Tags" placeholder="Add tag" size="medium"
  options={shownTags} getId={(option) => option.id}
  selectedOptions={tags} setSelectedOptions={(next) => setTags(next ?? [])}
  search={tagSearch} onSearchChange={setTagSearch}
/>
```

- `PulseDefaultSelect` also takes `getPrefix={(option) => …}` to draw something before each label.
- `TagsInputCheckboxMultiSelect` does not filter for you: keep the search text and pass the filtered `options`.

## Menu

```tsx
<Menu.Root>
  <Menu.IconButtonTrigger aria-label="More actions" icon={Icons.Ellipsis} size="small" variant="standard-ghost" />
  <Menu.Popover placement="bottom-start">
    <Menu.List aria-label="More actions">
      <Menu.Item id="copy-link" label="Copy link" onClick={copyLink} prefixIcon={Icons.Link} />
      <Menu.Divider />
      <Menu.Item id="delete" label="Delete script" onClick={remove} prefixIcon={Icons.Trash2} variant="destructive" />
    </Menu.List>
  </Menu.Popover>
</Menu.Root>
```

- `Menu.ButtonTrigger` takes the same props as `PulseButton`; `Menu.IconButtonTrigger` the same as `PulseIconButton`.
- Every `Menu.Item` needs `id`, `label` and `onClick`. Also `prefixIcon`, `suffixIcon`,
  `variant="destructive"`, and `closeOnClick={false}` to keep the menu open after a click.

## Tabs and breadcrumbs

```tsx
<PulseTabs.Root value={tab} onValueChange={setTab}>
  <PulseTabs.List>
    <PulseTabs.Tab value="scripts">Scripts</PulseTabs.Tab>
  </PulseTabs.List>
</PulseTabs.Root>

<Breadcrumbs.Root aria-label="Breadcrumb">
  <Breadcrumbs.Item onClick={goToLibrary}>Library</Breadcrumbs.Item>
  <Breadcrumbs.Separator />
  <Breadcrumbs.Item current>New script</Breadcrumbs.Item>
</Breadcrumbs.Root>
```

The tabs do not show content themselves: render the content for the selected tab.
In a page, use `apps/web/src/components/PageHeader.tsx`, which already combines the two.

## Tooltip and popover

```tsx
// The child is a function. Put the ref it gives you on the element the tooltip belongs to.
<HoverTooltip content="Risk level 2 of 5" placement="top">
  {(ref) => <span ref={ref}><PulseBadge variant="warning-secondary">L2</PulseBadge></span>}
</HoverTooltip>

// You keep the open state. reference is a ref to the element it opens next to.
<PulsePopover opened={open} onClose={() => setOpen(false)} placement="bottom-start" reference={anchor}>
  …anything…
</PulsePopover>
```

`placement`: `top` `right` `bottom` `left`, and with `-start` or `-end`, such as `bottom-start`.

## Modal

```tsx
<ConfirmationModal
  isOpen={open} onClose={close} onCancel={close} onConfirm={remove}
  title="Delete script?" description="This can’t be undone."
  confirmText="Delete script" cancelText="Cancel" variant="destructive"
/>

<PulseModal isOpen={open} onClose={close}>
  <PulseModal.Header title="Import from ControlUp library" />
  <PulseModal.Body>…</PulseModal.Body>
  <PulseModal.Footer>
    <PulseButton variant="standard-secondary" onClick={close}>Cancel</PulseButton>
    <PulseButton variant="standard-primary" onClick={save}>Import script</PulseButton>
  </PulseModal.Footer>
</PulseModal>
```

`ConfirmationModal` is the ready-made yes/no. `variant="destructive"` makes the confirm
button red. `PulseModal` is the empty frame; give it a `className` to set its size.
Full example: `apps/web/src/screens/library/ImportLibraryDialog.tsx`.

## Side panel

```tsx
<PulseSidePanel isOpen={open} onClose={close} overlay>
  <PulseSidePanel.Header title="Run Clear Teams cache" />
  <PulseSidePanel.Body>…</PulseSidePanel.Body>
  <PulseSidePanel.Footer>…</PulseSidePanel.Footer>
</PulseSidePanel>
```

Full example: `apps/web/src/screens/library/RunPanel.tsx`.

## Table

```tsx
// A cell is a function that gets a cell id and reads its value with Table.Hooks.useCell.
function NameCell(cellId: string) {
  const name: string | undefined = Table.Hooks.useCell(cellId)
  return name ? <TextButton variant="neutral" underline>{name}</TextButton> : null
}

const COLUMNS = [
  { key: 'name', name: 'Device', accessorFn: (row: Row) => row.name, cell: NameCell, isSortable: true, minWidth: 220 },
  { key: 'status', name: 'Status', accessorFn: (row: Row) => row.online, cell: StatusCell, width: 160 },
]

<Table.Component
  aria-label="Devices" columns={COLUMNS} data={rows} rowIdentifierFunc={(row) => row.id}
  initialState={{ sort: { columnKey: 'name', direction: 'asc' } }}
  stretching={TableTypes.StretchingStrategy.SMART}
>
  <Table.Plugins.SortListenerPlugin onChangeSort={(sort) => setSort(sort)} />
  <Table.TableBar position="bar-bottom-left">
    <Table.Plugins.PulsePaginationPlugin pageSizes={[10, 20, 50]} paginationConfiguration={{ initialPageSize: 10 }} showSummaryWhenUnpaginated />
  </Table.TableBar>
</Table.Component>
```

- Sorting does not reorder the rows for you. `SortListenerPlugin` tells you what was
  clicked; sort the data yourself and pass it back in.
- Define `COLUMNS`, the page sizes and the pagination configuration outside the component
  (or memoize them). New objects on every render make the table reset.
- The table needs a parent with a height.
- Full example, with a row menu and an empty state: `apps/web/src/screens/library/ScriptsTable.tsx`.

## Date picker

```tsx
<DatePicker
  period={period} onChangePeriod={setPeriod}                       // { startDate: Date, endDate: Date }
  selectedPredefinedPeriod={preset} onChangePredefinedPeriod={setPreset}   // for example '7d'
  maxDate={now} popoverAriaLabel="Time range"
/>
```

## Card, banner, alert

```tsx
<Card prefixIcon={Icons.SquareTerminal} titleText="Clear temp files" subtitleText="Sales laptops · 186 devices today"
  titleSuffix={<RiskBadge level={2} />} suffixContent={<PulseIconButton aria-label="Edit step 1" icon={Icons.Pencil} />} />

<Banner variant="partial">
  <Banner.Title>Step 3 is not finished</Banner.Title>
  <Banner.SubTitle>No devices chosen.</Banner.SubTitle>
  <Banner.Button onClick={open}>Go to step 3</Banner.Button>
</Banner>

<Alert size="sm" variant="informal" title="Above your risk level (L2)" subTitle="Someone allowed has to switch the flow on." />
```

`Card` is a framed block with a header row: an icon, a title, a second line, something
after the title (`titleSuffix`) and something at the end (`suffixContent`). Children become
its body, and `footerContent` its footer. `BaseCard.Root` + `.Header` / `.Body` / `.Footer`
is the empty frame. A `Card` with no children has no bottom padding of its own:
`apps/web/src/components/step-card.css` adds it.

`Banner` is one message across the width of a page, with a title, a line of text and one
button. `Alert` is the same idea inside a panel or a form (`size="sm"` for the small one,
`horizontal` to put the text on one line, `onClose` for a close button).

Variants of both, **by what they look like, which is not what their names say**:

| Variant | Looks like | Used here for |
|---|---|---|
| `informal` | light blue | information, and a permission the user does not have |
| `success` | light green | |
| `partial` | light orange | something to fix before going on |
| `notification` | light red | something that failed |
| `warning` | **solid red** | not used: it reads as an emergency |
| `interactive` | purple | |

Full examples: `apps/web/src/screens/flows/concept-a/BuilderA.tsx` (banner),
`apps/web/src/components/StepCard.tsx` (card).

## Segmented bar, skeleton, spinner, stepper

```tsx
<PulseSegmentedBar showLegend showLegendValues formatValue={count}
  segments={[
    { label: 'Succeeded', value: 366, count: 366, color: '--color-fill-success-primary' },
    { label: 'Failed', value: 8, count: 8, color: '--color-fill-destructive-primary' },
  ]} />

<PulseSkeleton width="100%" height={20} borderRadius={4} />
<Spinner />

<Stepper.Wrapper current={1} onChange={go}>
  <Stepper.BaseStep index={0} label="Devices · 412" />
  <Stepper.BaseStep index={1} label="What runs" />
</Stepper.Wrapper>
```

`PulseSegmentedBar` draws parts of a whole. `color` is the **name of a token**, with its
two dashes and without `var()`. Full example: `apps/web/src/screens/flows/RunResult.tsx`.
`Stepper`, as it was checked in the Flows builders:

- `current` is the step the user is at, counted from 0. Every step before it is drawn as
  done (a green check), with no prop on the step. `current` one past the last step draws
  all of them as done.
- With `onChange` every step is a button, and `onChange` gets the index that was clicked.
  It does not stop a click on a later step: the screen decides whether to follow it
  (`concept-b/BuilderB.tsx` ignores a step whose earlier steps are not finished).
- With no `onChange` the steps can't be clicked or reached with the keyboard. That makes it
  a display of a state (`concept-c/BuilderC.tsx`).
- `label` is plain text, so it can carry what was chosen: `Devices · 412`.
- There is no failed or warning look for a step. Say it in the label and beside it.
- `Wizard` and `WizardSteps` are in the kit and were not tried: concept B needed the page's
  own top bar and a settings panel beside one of its steps, so it uses `Stepper` in the
  page instead.

## Side navigation

The product's menu is `apps/web/src/shell/MainNav.tsx`, built on Pulse's `SideNav`. Its
items come from `packages/data/src/nav.ts`. To add a page to the menu, add it to the data,
not to the component.

## Themes

Pulse has four themes: `light`, `dark`, `pulse-light`, `pulse-dark`. The theme is the
`data-theme` attribute on `<html>`, and `<body>` carries the kit's host classes. Both are
set by `usePulseDocument` in `apps/web/src/shell/theme.ts`; you do not set them by hand.
