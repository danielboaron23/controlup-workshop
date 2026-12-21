# Step 11: Design and build concept 1 (A · Always in view)

Date: 2026-12-21 · Status: ✅ done

## 1. The prompt

Daniel approved step 10 with "מאשר, עדכן והמשך" (approve, update, continue). The spec and
the Notion card were updated from the research verdict (logged in
[10-design-research.md](10-design-research.md)), and the design step was started with
Daniel's existing skill, as decided in [step 8](08-skill-designer.md):

```
/senior-product-designer Design three concepts for the Flows tab under Workflows. The brief is the designer handoff in docs/specs/workflows-flows.md, and the three directions (A Always in view, B Devices first, C Prove it small) come from the design research in docs/research/workflows-flows/index.html. Build each concept in the product, on Pulse, so I can open it in the browser.
```

As in Guardio, the three concepts are built in two steps: concept 1 first, reviewed by
Daniel, then concepts 2 and 3. This file is concept 1.

## 2. Inputs

| Input | Where |
|---|---|
| The designer handoff | [docs/specs/workflows-flows.md](../docs/specs/workflows-flows.md), last section |
| The verdict and the three directions | [the research deck](../docs/research/workflows-flows/index.html) |
| The repo's rules | [CLAUDE.md](../CLAUDE.md) |
| Pulse | [packages/ui-kit/COMPONENTS.md](../packages/ui-kit/COMPONENTS.md), `tokens.json`, the Storybook |
| The pattern to be a sibling of | The Scripts tab: `apps/web/src/screens/library/` |

## 3. Clarifying questions and answers

| Question | Options | Daniel's answer |
|---|---|---|
| Which of the three directions is concept 1? | A · Always in view (recommended) / B · Devices first / C · Prove it small | **A · Always in view** |
| How do the three concepts live in the product? | One page with an A/B/C switcher (recommended) / three separate pages | **Three separate pages** ("שלושה עמודים נפרדים") |

The second answer was not the recommended one. So there is no switcher: each concept has
its own address (`#/workflows/flows/a`, `/b`, `/c`). The menu opens concept A. Concepts B
and C show a short "not built yet" note until step 12.

## 4. What was made

### How the skill ran

`senior-product-designer`, Flow tier (several screens, a new direction).

| Layer | What happened |
|---|---|
| 1. Product context | No context file existed. The repo was read and [apps/web/DESIGN_CONTEXT.md](../apps/web/DESIGN_CONTEXT.md) was written: pointers to Pulse and the tokens, the output contract, the patterns, the constraints, the gaps. Design system status: **CONNECTED**, so reuse comes first |
| 2. The gate | Before building, the Pulse parts the handoff listed as "not checked" were tried in a story. That changed the plan: the step card stopped being an invention (see §5). Every element got one of the five tags (the table below) |
| 3. Execution | States, the flow around each screen, keyboard and labels, real copy in the product's voice, and one moment that is more than a form: the summary marks what your last change did |

Context line the skill stated: `ControlUp workshop product · DS=CONNECTED · web desktop ·
English LTR · WCAG AA · scope apps/web · age 0d`. None of the skill's delegate skills were
called: the work was reuse on a connected system, which the skill does itself.

### The concept in one paragraph

**The flow's summary never leaves the builder.** Above the steps there is a strip with five
facts: what the flow runs, on how many devices today, how many are offline now, its highest
risk level, and when it starts. It is worked out again after every change. Switching a flow
on is one switch, with no review dialog, because the review was in front of the builder the
whole time. When something stands in the way, the switch is disabled and one message under
the summary says what, with one button that goes to the place to fix.

The risk of this direction, named in the research, is that a summary which is always there
is seen and not read. The answer in this concept: **the summary marks what the last change
did.** Pick a second device group and "On" shows `598 devices today · Changed · was 186
devices today`. The change is also announced to screen readers.

### The three screens

| Screen | Address | What it is |
|---|---|---|
| The list | `#/workflows/flows/a` | Shared by the three concepts. State, how it starts, highest risk, devices today, last run counted in devices, Run now |
| The builder | `#/workflows/flows/a/<flow id>` or `/new` | Concept A's own. Name, state, the Active switch, Save, Run now; the summary; one message; the steps on one line; a step's settings beside the flow; Run history |
| The run result | `#/workflows/flows/a/<flow id>/runs/<run id>` | Shared. One sentence, the counts by outcome, the steps in order, one row per device, "Run again on N failed" |

![The list](assets/11-flows-list.jpg)
![The builder, a step that is not finished](assets/11-builder-not-finished.jpg)
![The summary after a change](assets/11-builder-changed.jpg)
![A flow above the user's level](assets/11-builder-above-level.jpg)
![The result of a run](assets/11-run-result.jpg)

### Files

| File | What it is |
|---|---|
| `packages/data/src/flows.ts` | All the content: 6 device groups, 8 flows, the step types, the schedule options, 3 people who can approve, 7 runs, and the device rows of a run |
| `apps/web/src/router.ts`, `App.tsx` | The Flows addresses, and the builder and run result as full pages |
| `apps/web/src/components/StepCard.tsx`, `step-card.css` | One step on the line: Pulse `Card` + a numbered marker + a line |
| `apps/web/src/screens/flows/flow-model.ts` | What the screens work out: the summary, what stands in the way, a flow's state, a run just started |
| `…/flows/flows-store.ts` | The flows of this session: save, switch on and off, delete, ask someone |
| `…/flows/FlowsList.tsx` | The list, with empty, loading, error and no-match states |
| `…/flows/FlowSummaryStrip.tsx` | The summary and its "Changed · was …" marks |
| `…/flows/FlowSteps.tsx`, `StepSettings.tsx`, `step-kinds.ts` | The steps and each step's settings |
| `…/flows/AskDialog.tsx` | "Ask someone to switch it on" |
| `…/flows/RunHistory.tsx`, `RunResult.tsx` | The runs of a flow, and the result of one |
| `…/flows/flow-ui.tsx` | The badges for a flow's state and a run's outcome, and the lock |
| `…/flows/concept-a/BuilderA.tsx` | Concept A's builder |
| `…/flows/FlowsPage.tsx`, `concepts.ts`, `flows.css` | Which concept and screen an address shows; the styles |
| `apps/web/src/stories/pulse/FlowParts.stories.tsx` | The Pulse parts that were tried before building |
| `apps/web/src/stories/product/FlowComponents.stories.tsx` | Stories: StepCard, FlowSummaryStrip, the badges |
| `apps/web/src/stories/screens/Screens.stories.tsx` | 18 new screen stories, one per state |
| `packages/ui-kit/COMPONENTS.md` | What was learned about `Card`, `Banner`, `Alert`, `PulseSegmentedBar`, `PulseSkeleton`, `Spinner`, `Stepper` |
| `CLAUDE.md` | The Flows addresses |
| `apps/web/DESIGN_CONTEXT.md` | The product context for the designer skill |

### The gate: where every element comes from

| Element | Tag | From |
|---|---|---|
| Page header, tabs, breadcrumbs | REUSE | `PageHeader`, Pulse `Breadcrumbs` |
| List toolbar, table, row menu, delete confirmation | REUSE | The Scripts tab's pattern; Pulse `SearchInput`, `SegmentedControl`, multi-select, `Table`, `Menu`, `ConfirmationModal` |
| Risk level of a step and of a flow | REUSE | `RiskBadge` |
| Disabled action with the reason | REUSE | `HoverTooltip`, as on Run in the Scripts tab |
| Flow state badge, run outcome badge | COMPOSE | Pulse `PulseBadge` + an icon + a fixed word |
| Step card and the line between steps | COMPOSE | Pulse `Card` + a numbered marker + a CSS line |
| The summary strip | COMPOSE | Five labelled values, `RiskBadge`, `PulseBadge` for "Changed", tokens |
| The one message under the summary | REUSE | Pulse `Banner` |
| Start and step settings | COMPOSE | `RadioGroup`, `PulseDefaultSelect`, `Alert`, in a plain panel |
| The panel beside the flow | EXTEND | `PulseSidePanel` covers the page. Proposed back to Pulse as a variant that sits beside it |
| "Ask someone to switch it on" | COMPOSE | `PulseModal` + the summary + a select + a text area |
| Counts by outcome in a run | REUSE | Pulse `PulseSegmentedBar` |
| Loading rows, could-not-load | REUSE | Pulse `PulseSkeleton`, `Alert` |
| A canvas with nodes and connectors | not built | Decided in the spec |
| INVENT | none | |

## 5. Decisions and why

| Decision | Why | What was rejected |
|---|---|---|
| The step card is Pulse's `Card`, not a new component | The handoff called it an invention because `Card` had never been tried. A story showed `Card` already carries a step. The spec and the context file were corrected | Drawing a card by hand |
| No review dialog before switching on | That is direction A's bet: the summary is the review. A dialog would make it direction B | A "Review and switch on" modal |
| The summary marks what changed | It answers A's own risk. It is the one moment of delight, and it is information, not decoration | Animation (Pulse has no motion tokens); a toast |
| One message at a time, in one place | Three reasons at once are not read. Order: not finished, no device online, above your level, then the last run | A list of warnings |
| Above your level → "Ask someone to switch it on" | The research found that a disabled control with a reason is table stakes, and a way forward is rare. The person asked gets the summary as it is now | Only a tooltip |
| A flow that is on can only be changed by someone who could switch it on | Otherwise a user could edit a running L5 flow they may not run. They can still switch it **off**: stopping is always allowed | Hiding such flows; letting anyone edit |
| A flow that is on cannot be saved unfinished | It would run by itself in a broken shape. The message says: fix it, or switch it off first | Switching it off silently on save |
| Devices are a group with a rule, shown as today's count | From the research: a flow that runs by itself targets a rule, so the number can change. The count says "today" everywhere | A fixed list of devices |
| Offline devices are counted apart, never as failed | A device that was not reached did not fail. The run result says so in a sentence and in its own filter | One "failed" number |
| A step's settings open beside the flow | The summary has to stay in view while a step changes, or the "Changed" mark is never seen | `PulseSidePanel`, which covers the page |
| One "Add step" at the end, with Move up and Move down in each step's menu | Works with the keyboard and keeps the line clean | A "+" between every two steps; drag and drop |
| The list has no Active switch | Switching on belongs where the summary is. The list has "Switch off" in the row menu, because stopping is always safe | A switch in every row |
| "Next run" is a tooltip on Starts, not a column | With it the table did not fit beside the menu at 1600 wide, and Run now went out of view | A horizontal scroll |
| `Banner` variants by what they look like | Pulse's `warning` is solid red. `partial` (orange) is used for "fix this first", `notification` (light red) for a failed run, `informal` (blue) for a missing permission | `warning` for warnings |
| "Stop run" keeps what finished | Stopping does not undo. The confirmation and the result both say on how many devices the script already ran | A stop that looks like an undo |

## 6. Feedback rounds

Daniel looked at concept 1 and first asked what the other two are ("מה זה קונספטים b וc?").
The answer, in short: all three answer one question, what a builder must do before a flow
may run by itself. In A nothing: the summary is always in view. In B a fixed order that
starts with the devices and ends in a review that cannot be skipped. In C the flow has to
work on one device before it can be switched on for the rest.

He then approved: **"מאשר, המשך ל-B ו-C"**. No changes were asked for in concept 1.

## 7. Evidence

- `pnpm check` passes: types and lint, no warnings.
- Opened in the browser at 1600 × 900: the list, the builder (on, not finished, above the
  user's level, on and above the level, new), a step's settings, the ask dialog and the
  state after sending, run history, and the run result (failed on some, failed, waiting,
  running, stopped). **No console errors.**
- Clicked through: choosing a device group marks "On" and "Offline now" as changed; the
  switch turns a flow on; sending a request changes the message to "You asked Dana Levi…".
- Themes: the list, the builder and the run result were looked at in light and in dark.
  In pulse-dark: the list and the builder. In pulse-light: the builder and the run result.
- The list's empty, loading and could-not-load states, and stopping a run, were also opened
  in a window about 1050 wide, with the side menu collapsed.
- Storybook: the three component stories and a screen story render, no console errors.

## 8. What did not work

- **The spec called the step card an invention.** It was written before anyone tried
  Pulse's `Card`. Trying the unknown parts in a story first is now the first move of the
  design step, and it is written in the context file.
- **A `Card` with no body has no bottom padding.** The second line of a step sat on the
  card's edge. Fixed in `step-card.css`, and noted in `COMPONENTS.md`.
- **The first lock rule locked people out of their own edit.** It was worked out from the
  flow as it was being edited, so adding a risky script to a flow that is on made it
  read-only at once. It is now worked out from the flow as it was saved.
- **The list was wider than the screen** and Run now was out of view. The columns were
  tightened and "Next run" moved into a tooltip.
- **The run history's result ran into the next column.** Fixed with set widths.
- **In pulse-dark, the red message is light pink on a dark page.** It is Pulse's own color
  for `Banner variant="notification"` in that theme. Left as it is, and noted as a gap.
- **Not done:** concepts B and C; the keyboard path was built with labels and focusable
  controls but not walked end to end with a screen reader; the builder was not checked
  below 1600 wide; "Stop run" and "Run again" are simulated, as is everything else.

## Design System Impact

- **Reused as is:** table, buttons, badges, inputs, selects, switch, radio, segmented
  control, menu, breadcrumbs, tooltip, modal, confirmation modal, and for the first time in
  this product `Card`, `Banner`, `Alert`, `PulseSegmentedBar`, `PulseSkeleton`.
- **Composed in the product:** `StepCard`, `FlowSummaryStrip`, `FlowStateBadge`,
  `OutcomeBadge`. All from Pulse parts and tokens.
- **Proposed back to Pulse (one extend):** a side panel that sits beside the page instead
  of over it.
- **Findings for the Pulse team:** `Banner` and `Alert` variant names do not match their
  look (`warning` is solid red); a `Card` with a header only has no bottom padding;
  `notification` in pulse-dark is light on dark; there are no motion tokens.
- **Invented:** nothing.
