# DESIGN_CONTEXT — ControlUp workshop product (Operations)

_Last detected: 2026-12-21 · Scope: `apps/web` (with `packages/ui-kit` and `packages/data`) · Source of truth: this repo. There is no Figma file; the original design export is in `reference/canvas-export/`_

This file is a map and a set of judgments for the designer skill. It holds pointers and
names, never token values or component definitions: read those live from the files named
here. The rules for any UI work are in [`CLAUDE.md`](../../CLAUDE.md) at the repo root, and
they win over this file.

## Product (things the code does not contain)

- **What it is:** a workshop copy of one area of ControlUp, a product IT teams use to watch
  and fix employee devices. Built: Operations → Library → Scripts. Being designed:
  Workflows → Flows ([spec](../../docs/specs/workflows-flows.md),
  [design research](../../docs/research/workflows-flows/index.html)).
- **Primary users and their context:** IT admins at a desk, on a large monitor, doing work
  that touches other people's computers. They are careful, not rushed. A mistake reaches
  hundreds of devices.
- **Platform:** web, desktop only. Designed at 1920 × 1080; must still work in a narrower
  window. No mobile.
- **Language and text direction:** English, LTR. Nothing is translated.
  - Numbers and dates: the format already used in the scripts table (read
    `apps/web/src/screens/library/ScriptsTable.tsx`).
- **Voice:** plain, exact, calm, operational. It says what will happen and to how many
  devices. No exclamation marks, no jokes, no "Oops".

## Design System — status: CONNECTED

Pulse, ControlUp's own system. Compiled kit only: no source, no documentation, loose types.

- **Source of truth (read live):**
  - Components that were checked to work, with their props:
    [`packages/ui-kit/COMPONENTS.md`](../../packages/ui-kit/COMPONENTS.md)
  - Every export of the kit: `packages/ui-kit/src/index.d.ts`, and Storybook → Pulse
    components → Everything in Pulse
  - Tokens: `packages/ui-kit/tokens.json` → `packages/ui-kit/dist/tokens.css`
- **Tokens, by name only:**
  - Color roles: `--color-text-*`, `--color-fill-*`, `--color-border-*`, each with the
    families standard, neutral, success, warning, urgent, destructive, surface. Use these.
    The primitives (`--color-gray-*`, `--color-blue-*` …) do not follow the theme.
  - Type: `--font-heading-*` and `--font-text-*` shorthands, used as `font: var(...)`
  - Spacing: `--spacing-space-*`
  - Radius and borders: `--border-radius-*`, `--border-width-*`
  - Shadow: `--shadow-fill-*`, `--shadow-focus-*`
  - Motion: **no motion tokens.** `apps/web/src/index.css` turns transitions off for
    `prefers-reduced-motion`
- **Themes:** four, set by `apps/web/src/shell/theme.ts`: `light`, `dark`, `pulse-light`,
  `pulse-dark`.
- **Core components** (checked, in `COMPONENTS.md`): `PulseButton`, `PulseIconButton`,
  `TextButton`, `PulseBadge`, `PulseAvatar`, `PulseInput`, `PulseTextarea`, `SearchInput`,
  `PulseCheckbox`, `RadioGroup` + `PulseRadioInput`, `PulseSwitch`, `SegmentedControl`,
  `PulseDefaultSelect`, `ButtonCheckboxMultiSelect`, `TagsInputCheckboxMultiSelect`, `Menu`,
  `PulseTabs`, `Breadcrumbs`, `HoverTooltip`, `PulsePopover`, `ConfirmationModal`,
  `PulseModal`, `PulseSidePanel`, `Table`, `DatePicker`, `SideNav`, `Card` and `BaseCard`,
  `Banner`, `Alert`, `PulseSegmentedBar`, `PulseSkeleton`, `Spinner`, `Stepper`.
- **Variant names of `Banner` and `Alert` do not say what they look like:** `warning` is
  solid red. Use `partial` for "fix this first", `notification` for a failure, `informal`
  for information and for a missing permission. The table is in `COMPONENTS.md`.
- **In the kit, not checked** (try in a story before a design depends on one): `Wizard`,
  `Timeline`, `Accordion`, `Notification`, `ProgressBar`, `Drawer`, `Tag`, `Chips`,
  `Divider`, the chart components, row selection in `Table`.
- **Product components** (`apps/web/src/components/`): `PageHeader`, `RiskBadge`,
  `TagOverflow`, `CodeView`.
  <!-- Accepted extends and invents are appended here and count as REUSE from then on. -->
  - `StepCard` + `StepList` (`components/StepCard.tsx`): one step on the line that joins the
    steps. COMPOSE: Pulse `Card` + a numbered marker + a line. Accepted 2026-12-21.
  - In `screens/flows/`, shared by the three concepts: `FlowSummaryStrip` (what a flow will
    do, with a mark on what the last change did), `FlowStateBadge`, `OutcomeBadge`,
    `AboveLevelLock`, `SettingsPanel` (a panel beside the page, not over it), `AskDialog`
    ("Ask someone to switch it on"), `RunHistory`, and the screens `FlowsList` and
    `RunResult`. Stories: `stories/product/FlowComponents.stories.tsx`.
- **Naming and files:** a screen is a folder in `apps/web/src/screens/<area>/` with a plain
  `.css` file next to it; class names are prefixed by the screen. Components are PascalCase
  files in `apps/web/src/components/`.
- **Icons:** `Icons.*` from `@cu/ui-kit` only, passed as the component
  (`leftIcon={Icons.Plus}`). The names are in Storybook → Foundations → Icons. LTR only, so
  nothing mirrors.

## Output contract

- **Stories:** every new component gets a story with all its states in
  `apps/web/src/stories/product/`; every new screen or state gets one in
  `apps/web/src/stories/screens/`.
- **Content is data:** table rows, option lists and sample items go in `packages/data/src`,
  never inside a component.
- **Every state has an address** (`?data=empty`, `?ceiling=5`, `?run=<id>`), added in
  `apps/web/src/router.ts`, so it can be opened directly and shown in Storybook.
- **Styling:** plain CSS with Pulse variables. No Tailwind, no CSS-in-JS, no inline style
  except for a computed value.
- **Rationale:** a short comment at the top of a file that says what the screen is. The
  step-by-step reasoning goes in `process/`.
- **Done means:** `pnpm check` passes; looked at in the browser in light and dark; no
  console errors; the story exists.
- **Never touch:** `reference/canvas-export/`, `apps/web/src/shell/vendor/`, the generated
  files in `packages/ui-kit`.

## Patterns and conventions

Read the screen before copying the pattern.

- **A list page:** `PageHeader` with the page's tabs, a toolbar (search, filter buttons, one
  primary button with a menu), the table, row actions in a menu →
  `screens/library/ScriptsTab.tsx`, `ScriptsTable.tsx`
- **A task that keeps the list in view:** a side panel → `screens/library/RunPanel.tsx`
- **A longer form:** a full page with its own header and a leave guard →
  `screens/new-script/NewScriptPage.tsx`
- **A destructive confirmation:** `ConfirmationModal` → `screens/library/ScriptsOverlays.tsx`
- **A picker in a dialog:** `PulseModal` → `screens/library/ImportLibraryDialog.tsx`
- **Not allowed:** the control stays, disabled, with a `HoverTooltip` that says why (Run on
  a script above the user's risk ceiling). In Flows there is also a way forward: a `Banner`
  with "Ask someone to switch it on" → `screens/flows/AskDialog.tsx`
- **Something to fix before going on:** one `Banner` under the summary, with one button
  that goes to the place to fix → `screens/flows/concept-a/BuilderA.tsx`
- **A fixed order of steps that ends in a review:** Pulse `Stepper` under the page's top
  bar, one question per step, Back and Next in a footer, and the labels of the stepper
  carry what was chosen → `screens/flows/concept-b/BuilderB.tsx`
- **More at stake, more asked:** a confirmation asks for the number of devices to be typed
  only from L3, or from 1,000 devices → the review in `concept-b/BuilderB.tsx`
- **Something to prove before going on:** a state between off and on, shown as a `Stepper`
  with no `onChange`, and a result page that offers the next step →
  `screens/flows/concept-c/BuilderC.tsx`, the try in `RunResult.tsx`
- **One builder, several concepts:** `useFlowDraft` holds the open flow; `OpenBuilder` is
  the page, and takes a `useGate` for what a concept asks before switching on
- **Settings that keep the page in view:** a panel beside the page →
  `SettingsPanel` in `screens/flows/StepSettings.tsx`
- **A result counted in devices:** one sentence, `PulseSegmentedBar`, then a table filtered
  by outcome → `screens/flows/RunResult.tsx`
- **Empty state:** one sentence and one clear next step (`#/library/scripts?data=empty`)
- **Density:** data-dense and quiet. Tables, small badges, little decoration.
- **Loading and error:** rows of `PulseSkeleton` while a list loads; an `Alert` with
  "Try again" when it could not load → `screens/flows/FlowsList.tsx`
  (`#/workflows/flows/a?data=loading`, `?data=error`)

## Constraints (override taste)

- **Accessibility:** WCAG AA. Every control has a label. Everything works with the keyboard.
  Color is never the only way a state is shown: every badge carries a word.
- **Risk levels are the backbone.** A script has a level L0–L5
  (`packages/data/src/risk.ts`); the signed-in user has a ceiling
  (`packages/data/src/current-state.ts`). Anything that runs a script shows its level with
  `RiskBadge` and respects the ceiling.
- **The five must-covers** of every page: permission, scale (one device to thousands),
  safety before and after a run, states including partial failure, and the four themes.
- **Trust:** show what will run, where and how risky before it runs. Count in devices. Never
  call a run a success when some devices failed or were offline.
- **Data is made up.** Nothing here is ControlUp production code or customer data.

## Aesthetic direction

- **Current taste:** enterprise and restrained. Neutral surfaces, one accent for the primary
  action, color reserved for status and risk. It should look like the Scripts tab's sibling.
- **Where boldness is welcome:** in what the screen computes and says (a number, a plain
  sentence about the consequence), not in decoration.
- **Where restraint is required:** color, motion, illustration. No gradients, no cards for
  their own sake.

## Do-not-ship tripwires

- A hex color, a pixel font size or a made-up spacing value
- A primitive color token where a semantic one exists
- A button, input, menu, modal, table or badge rebuilt by hand
- An emoji or a hand-drawn SVG where `Icons.*` has the icon
- A risk level shown without `RiskBadge`, or a status shown by color alone
- A new component or state without a story
- Content written inside a component instead of `packages/data/src`
- A screen that looks right in light only
- A partly failed run shown as "succeeded" or as one status word
- A screenshot of a competitor copied into the product

## Common moves

- **A new page under an existing menu item:** the tab already exists in
  `packages/data/src/nav.ts` → add what it needs to `Route` and `href` in `router.ts` →
  render it in `App.tsx` instead of `PlaceholderPage` → a new folder in `screens/`.
- **A new table:** copy the shape of `ScriptsTable.tsx` and `table-model.ts`. Columns are
  defined outside the component; sorting is done by hand; the table needs a parent with a
  height.
- **A not-allowed action:** `disabled` plus `HoverTooltip` with the reason, as on Run.
- **A Pulse component that is not in `COMPONENTS.md`:** try it in a story under
  `stories/pulse/`, then add what worked to `COMPONENTS.md`.

## Gaps and opportunities

- No canvas, node or connector component in Pulse.
- `PulseSidePanel` always covers the page. A panel that sits beside the page is built in
  the product (`SettingsPanel`) and proposed back to Pulse as a variant.
- No motion tokens.
- In the `pulse-dark` theme, `Banner variant="notification"` is drawn light pink on a dark
  page. It is Pulse's own color for that theme; the product does not override it.
- In the Scripts tab a disabled action still has a reason and no way forward, and pressing
  Run shows no result. Flows has both ("Ask someone to switch it on", the run result).
- `Wizard` and `Timeline` are untested. Concept B uses `Stepper` inside the page, because it
  needs the page's own top bar and a settings panel beside one of its steps.
- `Stepper` is drawn with the kit's older color variables (`--base-0`, `--base-20`,
  `--base-50`). The two "Pulse colors" themes do not set them, so a step is white on a dark
  page. `flows.css` points them at semantic tokens for the stepper only. Worth fixing in
  Pulse.
- `Stepper` has no failed or warning look for a step.
- `Banner` keeps its text on one line and cuts it. In a narrow column use `Alert`.

## Decisions log

- 2026-12-21 — Context written by `senior-product-designer` at the start of the Flows
  design step. DS status set to CONNECTED: Pulse is mature, so reuse comes first and a new
  component is a last resort that is flagged.
- 2026-12-21 — INVENT approved in the spec (Daniel, after design research): **the step
  card** and the line between cards, for a flow built as ordered steps. Composed from
  `RiskBadge`, `PulseBadge`, `PulseIconButton` and `Menu`. To be proposed back to Pulse. Not
  built yet.
- 2026-12-21 — **Corrected: the step card is COMPOSE, not INVENT.** Pulse's `Card`, `Banner`,
  `Alert`, `PulseSegmentedBar`, `PulseSkeleton`, `Spinner` and `Stepper` were tried in a
  story before building, and `Card` carries a step. `StepCard` = `Card` + a marker + a line.
  Nothing was invented in concept A. One EXTEND is proposed back to Pulse: a side panel
  beside the page.
- 2026-12-21 — Concept A (Always in view) built at `#/workflows/flows/a`. Daniel chose A as
  concept 1 and asked for the three concepts as three separate pages, with no switcher.
- 2026-12-21 — Daniel approved concept A with no changes. Concepts B (Devices first) and C
  (Prove it small) built at `/b` and `/c`. Nothing invented: B is Pulse `Stepper`,
  `RadioGroup`, `Alert` and the parts of A; C is A's builder plus a gate, a `PulseModal` and
  a `Stepper` used as a display. The builder's logic moved to `useFlowDraft` and
  `OpenBuilder`, so the three concepts differ only in what they ask before a flow is on.
