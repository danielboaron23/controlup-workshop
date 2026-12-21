# Repo map: what to read before shaping a page

Read the files named here before proposing anything. Quote what exists; do not
describe the product from memory. If a path below has moved, find it again and
say so in the spec. Start with `CLAUDE.md` at the root: it has the rules for any UI
work in this repo.

## Contents
1. The product in one paragraph
2. Where things live
3. Design system: what to reuse
4. Data and risk levels
5. Addresses and navigation (how a new page gets in)
6. The original design export
7. Known gaps and dead ends

## 1. The product in one paragraph

This repo is a workshop copy of one area of the ControlUp product, **Operations →
Library → Scripts**, built from ControlUp's design files. What it shows: an IT team
keeps a library of **scripts**, each with a risk level, and runs a script on one
device or on many. It is not production code. Everything else in the menu is a
placeholder. There is no analytics, backend or real customer data here: success
criteria are hypotheses to state, not numbers to look up. What the real product
does outside this area is not in the repo. Find it in the topic research or ask
the team.

## 2. Where things live

| What | Path |
|---|---|
| The product (Vite, React, TypeScript, plain CSS) | `apps/web/src` |
| Screens | `apps/web/src/screens/library/` (the Scripts tab, Run panel, import dialog, delete confirmation), `screens/new-script/`, `screens/PlaceholderPage.tsx` |
| Product components | `apps/web/src/components/`: `PageHeader`, `RiskBadge`, `TagOverflow`, `CodeView` |
| The frame around every page | `apps/web/src/shell/`: top bar, side menu, account menu, themes, AI Assistant panel |
| Pulse, the design system | `packages/ui-kit`, imported as `@cu/ui-kit` |
| How to use Pulse components | `packages/ui-kit/COMPONENTS.md` |
| Tokens | `packages/ui-kit/tokens.json` |
| All content (mock data) | `packages/data/src/`, imported as `@controlup/data` |
| Storybook pages | `apps/web/src/stories/`: `foundations/`, `pulse/`, `product/`, `screens/` |
| The original design export | `reference/canvas-export/` (read only) |
| How this repo was made | `process/` |
| Topic research written by this skill | `docs/research/<kebab-feature>/topic.md` |
| Specs written by this skill | `docs/specs/<kebab-feature>.md` |

Run: `pnpm web` (http://localhost:5190), `pnpm storybook` (http://localhost:6026).
In the Claude app both are set up in `.claude/launch.json`.

## 3. Design system: what to reuse

**Pulse** is ControlUp's own design system. The repo has the compiled kit only: no
source and no documentation. `COMPONENTS.md` lists the components whose props were
checked to work. Read it before naming a component in a spec. Storybook → **Pulse
components → Everything in Pulse** lists all of them.

Checked and documented in `COMPONENTS.md`: buttons, badge and avatar, text fields,
checkbox, radio, switch, segmented control, selects, menu, tabs and breadcrumbs,
tooltip and popover, modal (including the confirmation modal), side panel, table,
date picker, side navigation, themes.

In the kit but **not checked yet** (try in a story before promising it in a spec):
`Stepper`, `Wizard`, `Timeline`, `Accordion`, `Card`, the chart components, tree
selects. The kit has **no canvas, node or connector component**.

Product components (in `apps/web/src/components`):

| Component | What it is |
|---|---|
| `PageHeader` | Breadcrumb with a page switcher, title, and the page's tabs |
| `RiskBadge` | The L0–L5 risk badge, colored by level, with its label |
| `TagOverflow` | A row of tags that collapses into "+N" |
| `CodeView` | A read-only code block with line numbers |

Patterns in the Scripts screens worth reusing: a table with a toolbar (search,
filters, a primary "Add" button with a menu), row actions in a menu, a disabled
action with a tooltip that says why, a side panel for a task that keeps the list
visible (Run), a full page for a longer form (New script), a confirmation modal
for a destructive action, an empty state with one clear next step.

Tokens: semantic CSS variables only, for example `var(--color-text-standard-primary)`,
`var(--spacing-space-400)`, `var(--border-radius-200)`,
`font: var(--font-text-body-medium-normal)`. Rule of the repo: **no raw colors, no
pixel font sizes, no made-up spacing.** Four themes: light, dark, and the two Pulse
colors themes.

Reuse → extend → invent, in that order. An extension is described in the system's
own terms ("the scripts table with a status column", "a `RiskBadge` on each step").
A new component is flagged as a proposal back to Pulse, with the reason nothing
existing fits.

## 4. Data and risk levels

All in `packages/data/src`, exported from `index.ts`:

- `scripts.ts` — the organization's 13 scripts. Type `Script`: `id`, `name`,
  `description`, `type` (built-in or organization), `language`, `risk`, `tags`,
  `author`, `lastUpdated`, `lastRun`, `runs` (running, succeeded, failed, queued in
  the last 7 days), `parameters`.
- `library-scripts.ts` — the ControlUp library that "Import from ControlUp library"
  lists. Each has a language, who it runs as, a timeout and a risk level.
- `devices.ts` — 14 devices, 10 online and 4 offline. Offline devices are listed
  but cannot be selected.
- `risk.ts` — **the risk ladder**, the backbone of this product:

| Level | Label | What the script can do |
|---|---|---|
| L0 | Inspects only | Read-only collection |
| L1 | User context | User-context changes (caches, profiles) |
| L2 | Service restart | Service restarts and cleanup |
| L3 | Disruptive | Network or disruptive changes |
| L4 | Device restart | Device restart, user-visible disruption |
| L5 | Security-sensitive | Credentials, policy |

- `current-state.ts` — `runCeiling`: the highest level the signed-in user may run
  (2 by default). Scripts above it show a disabled Run button with a tooltip.
  `dataState`: a tenant with scripts, or an empty one.
- `nav.ts` — the whole menu and every page's tabs.
- `account.ts`, `new-script.ts` — the signed-in user (Joe Smith), and what the New
  script form starts with.

New content for a page goes in `packages/data/src`, not inside a component. Note in
the spec what data the page needs that does not exist yet.

## 5. Addresses and navigation (how a new page gets in)

The product uses a tiny hash router, no library. A page and its tabs come from the
menu data, so most pages already have an address: `#/<page-id>/<tab>`, for example
`#/workflows/flows`.

1. `packages/data/src/nav.ts` — the page and its tabs. Change it only if the spec
   adds or renames one.
2. `apps/web/src/router.ts` — add what the page needs to the `Route` type and to
   `href` (a sub-page, an open panel, a state for checking).
3. `apps/web/src/App.tsx` — render the new screen for that page and tab instead of
   `PlaceholderPage`.
4. A new folder in `apps/web/src/screens/`, with its `.css` next to it, and a story
   for every state in `apps/web/src/stories/screens/`.

Every state gets an address, so it can be opened directly and shown in Storybook
(`?data=empty`, `?run=<id>`, `?ceiling=5` are the existing examples).

Always name the entry points (which links lead here) and the exits (where the page
sends the user next).

## 6. The original design export

`reference/canvas-export/` is what ControlUp's designer exported: six artboards and
the compiled code behind them. `canvas.json` holds the designer's notes: the
scripts table, empty state, delete confirmation and import dialog are "Ready for
dev"; the Run side panel and New script are "Not final". Two folders are used by no
artboard and show work in progress: `failed-runs-proto/` and `run-panel-proto/`.
Read it for intent. Never change it.

## 7. Known gaps and dead ends

- Every page other than Library → Scripts shows `PlaceholderPage`: Home,
  Dashboards, Devices, **Workflows** (tabs: Overview, Flows, Templates, Forms,
  Scripts (Future)), Integrations, Agents, Policies, Events, Audit logs, and all of
  Settings.
- In Library, **App Catalog** and **Bundles (future)** are placeholders.
- The Results links in the scripts table ("9 succeeded, 1 failed") open Events →
  Details, a placeholder.
- After pressing Run in the side panel, nothing shows progress or a result.
- A script above the user's risk ceiling has a disabled Run button and no way
  forward.
- The AI Assistant panel is compiled code from the export
  (`apps/web/src/shell/vendor/`). It cannot be changed, and it greets "Lee" while
  the signed-in user is Joe Smith.
