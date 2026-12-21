# PRD — Workflows → Flows

> Status: Approved by Daniel · Date: 2026-12-21 · Updated after design research, 2026-12-21 · Area: Workflows
> Address: `#/workflows/flows` (exists, shows a placeholder) · Topic research: [`docs/research/workflows-flows/topic.md`](../research/workflows-flows/topic.md) · Design research: [`docs/research/workflows-flows/index.html`](../research/workflows-flows/index.html) · Notion: [CUP card](https://app.notion.com/p/43df0d817dc481b4acf2f3f3c2cb9a4c)

This file holds four things: the PRD, then the [brief](#brief--workflows--flows), the
[research direction](#research-direction--workflows--flows) and the
[designer handoff](#designer-handoff--workflows--flows).

## 1. Problem and why now

**An IT admin who makes a script run by itself cannot see, before switching it on, which
devices it will touch and how risky it is, and cannot see afterwards on which devices it
failed.**

- `This repo` The Scripts library is built around that exact knowledge for a run by hand:
  every script has a risk level (L0–L5), the Run panel shows the devices, and a user cannot
  run above their risk ceiling. The Flows tab is a placeholder.
- `Published by ControlUp` The real Flows tab exists (since 2025). Its list shows a name, a
  last-run status, the trigger and who edited the flow. Nothing published shows a script's
  risk level in a flow, how a flow chooses its devices, or what a run shows when it worked
  on some devices and failed on others. Failure notifications are off by default.
- This is a customer problem: a flow runs without a person watching, so the knowledge a
  person had at the moment of clicking Run must be on the screen at the moment of switching
  the flow on.

**Not solved here:** connecting flows to other systems (ServiceNow, Entra ID, Slack), forms,
templates, and the Overview dashboard.

## 2. Who and the job

**The builder: an IT admin** who already runs scripts from the library by hand and wants a
repeated fix to run by itself, on a schedule or on demand, on the right devices.

Today they run the script by hand each time, or keep a scheduled task that only they
understand. In the real product they build a flow on a canvas.

Two other people use the tab and are not the main user of v1: the person who starts a flow
someone else built, and the person who fixes things after a failure. v1 serves the second
one through the run result.

## 3. What we learned about the topic

Full page: [topic research](../research/workflows-flows/topic.md).

1. `Published by ControlUp` The Flows tab, its columns, its row actions and its words
   (flow, node, Start node, trigger, Active, run history) are public. **Decision
   (Daniel, 2026-12-21): build on what exists.** Each place this spec departs from the
   published product is listed in the appendix, with its reason.
2. `Domain` A flow runs by itself, so the safety moment moves from "before I click Run" to
   "before I switch it on".
3. `This repo` + `Published by ControlUp` Nothing published connects risk levels to flows.
   The repo's Scripts library is built on them. This is where the design can add something.
4. `Published by ControlUp` The list has one "Last Run Status" and notifications are off by
   default, so a flow that has been failing can go unnoticed.
5. `This repo` Pulse has no canvas component. The builder is the expensive part.

**Still unknown about the real product** (questions for the team, section 10).

## 4. Point of view

**A flow is a script run that learned to repeat itself.** So a flow must carry what a script
run carries: which scripts, on which devices, at which risk level. The product should
compute these from the flow's steps and show them in three places: on the row in the list,
at the top of the builder, and at the moment of switching on. After a run, the result is
counted in devices, not in one status word.

Instead of *"switch the flow on and learn from its status what it did"*, now *"see what it
will touch and how risky it is before switching it on, and see device by device what
happened after"*.

**The riskiest assumption:** that a builder reads a summary before switching on and trusts
it, and does not experience it as one more dialog to click through. A concept proves it
wrong if the summary can be confirmed without reading it, or if it repeats what the builder
just set up one screen earlier.

**The second assumption:** that most flows which run scripts are short and mostly linear
(a start, one to four steps, perhaps one condition). If that is true, a free canvas is more
than v1 needs.

**After design research (2026-12-21, accepted by Daniel): the point of view holds, with
changes.** Full deck: [design research](../research/workflows-flows/index.html).

- **After the run** is proven: Nexthink and Intune already count a result in devices, with
  one row per device. Here it closes a gap, it is not a bet.
- **Before the run** is the bet: no product in this market shows what a flow will touch at
  the moment it is switched on. Everywhere it is one click.
- **A flow's devices are a rule, not a list.** A script run touches the devices picked at
  the click. A flow touches whatever the rule matches at each run. Show the rule and today's
  count, and say it is a snapshot: "Finance laptops · 412 devices today · 38 offline now".
- **The summary lives on the builder at all times**, not in a dialog. The moment of
  switching on shows only what is new, and blocks when something is wrong. A dialog that
  repeats what the builder just set up is the form most likely to be clicked through.
- **"Waiting" is a state of a flow.** An Approval step stops a run until a person answers.
- **The builder's shape is ordered steps on one vertical line**, not a free canvas. The
  three step types of v1 are gates, so order is enough. Not shown: how long real customers'
  flows are. Only ControlUp can say.

## 5. Success criteria

There is no analytics in this repo. Each line is a hypothesis that a review of a concept can
check; the last sentence says what production would measure.

1. **Before switching on:** on the builder screen, without opening another page, a builder
   can say which scripts the flow runs, on how many devices, and its highest risk level.
2. **In the list:** without opening a flow, a builder can say which flows need attention
   and why: failed, failed on some devices, waiting for approval, cannot be switched on by
   this user, or not finished.
3. **After a partial failure:** from the list, a builder reaches the devices that failed in
   two steps at most, and can run again on those devices only.

In production: fewer scripts run by hand every week, fewer flows switched off after a bad
first run, and less time from a failed run to a fix.

## 6. Scope

**Appetite:** a workshop feature. Three concepts of three screens, built in this repo on
Pulse with made-up data. Not a production plan.

**In (v1):**
- **The list of flows**: search, filters, the row actions, the empty state.
- **Building one flow**: a start (Manual or Schedule), then steps in order. Step types:
  **Run a script** (from Library → Scripts, on a device group or a picked list),
  **Condition** (continue only if the step before succeeded or failed), **Approval** (wait
  for a person before going on). A Condition that is not met, or an Approval that is
  rejected, stops the flow and notifies: that is a setting on the step, not a second path.
- **Switching on and off.** The flow's summary is always on the builder, and the switch is
  blocked, with the reason, when something is wrong. What more a builder must do before a
  flow may run by itself is where the three concepts differ.
- **The result of one run**: step by step, and device by device for a script step,
  including partial failure and offline devices, with a way to stop a run in progress and to
  run again on the devices that failed.

**Out of scope:**
- The other Workflows tabs: Overview, Templates, Forms, Scripts (Future).
- Triggers: Listener (events), Form, API.
- Integrations with other systems, and every node group other than the three step types.
- Version history, export and import, "Generate template", the AI features (naming,
  summary, "Explain with AI").
- Editing notification channels. v1 has one switch, "Notify me when a run fails", on by
  default.
- Changes to Library → Scripts (see section 10 for the effect on it).

**Open decisions:**
- ~~**The builder's shape**~~ — settled by design research (2026-12-21): ordered steps on
  one vertical line, inside the published builder's frame.
- **What a builder must do before a flow may run by itself** — (A) nothing more: the summary
  is always in view; (B) a fixed order that ends in a review that cannot be skipped; (C) one
  real run on one device first — settled by the three concepts.
- **The way forward above the risk ceiling** — (a) nothing, the control is disabled with a
  reason, as in Scripts today; (b) save the flow and ask someone with a higher ceiling to
  switch it on; (c) the Approval step covers it — a question for the ControlUp team, and a
  good place for the concepts to differ.
- **Whose permission counts when a schedule runs the flow** — the person who switched it on
  (assumed here) or the flow itself — a question for the team.
- ~~**"Node" or "step"**~~ — "step", following the builder's shape. The published word is
  node; a question for the team asks whether it is fixed.

## 7. Experience

**Entry points and exits:** the side menu, Workflows → Flows. Exits: from a script step to
that script in Library → Scripts; from the run result to a device (Devices is a
placeholder). Later, the Results links in the scripts table could lead to a run result.

**Flow (breadboard):**

```
Flows (list) → Create new flow
  → name it → choose what starts it: Manual or Schedule (when, how often)
  → add a step: Run a script → pick the script (risk level shown) → pick the devices:
       a group or a picked list (today's count is shown, and how many are offline now)
  → add more steps in order: Condition, Approval, another script
  → the flow's summary updates after every change: scripts, devices today, offline now,
       highest risk, next run
  → Save (the flow is off) → Switch on: blocked, with the reason, if a step is not
       finished, the flow is above this user's ceiling, or no device is online
       (what more is asked here differs per concept: nothing, a review, a trial)
  → back to the list, one more row, Active
Flows (list) → a row that needs attention → the last run
  → steps in order → the script step: 8 succeeded, 1 failed, 1 offline
  → the devices that failed, with the reason → Run again on these
```

**Who decides what:**

| Step | Who decides |
|---|---|
| Summary of scripts, devices and risk | The product computes it. The person never types it |
| Switching a flow on | The product keeps the summary current and blocks when something is wrong. A person switches on |
| A scheduled run | The product acts and reports. It notifies on failure by default |
| An Approval step | The product stops and waits. A person approves or rejects |
| Offline devices | The product skips them and says so. It does not retry by itself in v1 |
| Running again on failed devices | The product prepares the list, a person confirms |

**The five must-covers:**

| | What the page shows / does |
|---|---|
| **Permission** (risk ceiling, L0–L5) | A flow's risk is the highest risk among its script steps, shown with `RiskBadge`. A user below it can open, read and edit the flow, but cannot switch it on or run it: the control is disabled and says why, as in Scripts. The way forward is an open decision (section 6). In the builder, a script above the ceiling can be added, and the summary says at once that this user will not be able to switch the flow on |
| **Scale** | Devices: one device, a picked list, or a group. A group is a rule, so the count is today's, and a run result says how many devices were in scope at that run. The count is always shown, never a list of names only. The list: built for hundreds of flows, with search, filters (status, trigger, risk, tags) and sorting. The run result: built for thousands of devices, grouped by outcome, failed first |
| **Safety** | Before: the summary on the builder at all times, with scripts, devices today, offline now, highest risk and the next run; and a switch that blocks when something is wrong. While: progress by step and by device, and Stop. After: the result by device, who switched the flow on, when it ran, and a notification on failure, on by default |
| **States** | List: empty (no flows yet, one clear next step), loading, error, no search results. Flow: not finished (a step is missing its script or its devices; cannot be switched on), off, on, waiting for approval, cannot be switched on by this user. Run: queued, running, waiting for approval, succeeded, failed, **failed on some devices**, stopped, with offline devices counted apart from failures |
| **Themes** | Light, dark and the two Pulse colors themes. Semantic tokens only. Risk and status are never shown by color alone: every badge has its label |

## 8. Layout intent

Desktop only, designed at 1920 × 1080, and it must still work in a narrower window.

- **The list** follows the Scripts tab: `PageHeader` with the Workflows tabs, a toolbar,
  the table, row actions in a menu. Risk, devices and the last run's outcome are readable
  in the row.
- **The builder** is a full page, like New script. The flow is ordered steps on one
  vertical line, inside the published builder's frame: the Start step first; the name on the
  left of the top bar; Active, Save and Run now on the right; the Workflow / Run history
  switch. The flow's summary (scripts, devices,
  highest risk, what starts it) stays visible while the flow is edited. The settings of one
  step open beside the flow, not instead of it. In a narrower window the step settings may
  cover part of the flow, but the summary stays.
- **The run result** keeps the steps and the devices of the selected step in view together.

## 9. Build mapping

- **Reuse as-is:** `PageHeader`, `RiskBadge`, `TagOverflow`; from Pulse the table, buttons,
  badge, text fields, selects, switch, menu, tabs, tooltip, side panel, modal and
  confirmation modal, date picker, segmented control. The patterns of the Scripts tab: the
  toolbar, row actions in a menu, a disabled action with a tooltip that says why, the empty
  state, the delete confirmation.
- **Extend (in the system's terms):** the scripts table with flow columns; `RiskBadge` on a
  flow, showing the highest level among its steps; the device picker of the Run panel
  (`screens/library/RunPanel.tsx`) as the target of a script step, with a device group and a
  count (it picks single devices today). `ConfirmationModal` is too small for a review: it
  takes a title and a description. A review, if a concept has one, is a `PulseModal` with its
  own body or a page.
- **Compose (corrected in the design step, 2026-12-21):** the **step card** is not an
  invention. Pulse's `Card` was tried in a story and it carries a step: an icon, a title, a
  second line, a badge after the title and buttons at the end. The product component
  `StepCard` is `Card` plus a numbered marker and the line between steps (plain CSS). The
  same card, read-only with a status badge, shows a step in a run result. In the run result
  the counts by outcome are Pulse's `PulseSegmentedBar`. A free canvas is not built.
- **Extend, proposed back to Pulse:** a side panel that sits beside the page instead of
  over it. `PulseSidePanel` covers what is behind it, and a step's settings have to keep
  the flow and its summary in view, so the builder uses a plain panel of its own.
- **Fit of every pattern from the research:** the "Fit with Pulse" slide of the
  [deck](../research/workflows-flows/index.html).
- **Not checked in Pulse yet:** `Stepper`, `Wizard`, `Timeline`, `Card`, `Accordion`. Try
  each in a story before a concept depends on it.
- **Data** (`packages/data/src`): exists: `scripts.ts`, `devices.ts`, `risk.ts`,
  `current-state.ts` (`runCeiling`). To add: `flows.ts` (about ten flows: name, description,
  what starts it, on or off, steps, tags, creator, last edited; among them one above the
  default ceiling, one never run, one not finished, one switched off, one that failed on
  some devices); `flow-runs.ts` (runs with a result per step and per device, including
  offline devices); device groups, if the target can be a group; a state for an empty
  tenant.
- **Address and files:** `nav.ts` needs no change. `router.ts`: `#/workflows/flows`,
  `#/workflows/flows/new`, `#/workflows/flows/<id>`, `#/workflows/flows/<id>/runs/<run>`,
  and states for checking (`?data=empty`, `?ceiling=5`, the open check before switching on).
  `App.tsx`: render the new screens for Workflows → Flows. New folder
  `apps/web/src/screens/flows/`, with stories for every state in
  `apps/web/src/stories/screens/` and for every new component in `stories/product/`.

## 10. Risks

- **The riskiest unknown:** how the real product chooses devices for a script step, and
  whose permission a scheduled run uses. This spec assumes "a list or a group, chosen in the
  step" and "the person who switched it on". If the team says otherwise, sections 4 and 7
  change.
- **Ordered steps depart from the published canvas.** ControlUp's customers drag nodes
  today. A flow whose rejected or failed path does something of its own (the published
  Decision node sends a message on Reject) cannot be drawn in v1. It is a setting on the
  step: stop, and notify.
- **Two research questions found no reference:** "run again on the failed devices only" and
  "may view but not run, with a way to ask". Both are designed here without a precedent.
- **Effects on other pages:** deleting a script that a flow uses needs a warning in
  Library → Scripts ("used in 2 flows"). Not in v1, but the delete confirmation there is
  wrong without it once flows exist. The tab `Scripts (Future)` under Workflows may mean
  scripts move here; nothing published explains it.
- **Differences from the real product** are deliberate and listed in the appendix. The roles
  read in the documentation (admin, editor, viewer) say nothing of risk levels; this spec
  uses the repo's risk ceiling.

**Questions for the ControlUp team**
1. How does a flow choose the devices for a script step?
2. Do risk levels and the risk ceiling apply inside a flow? Whose permission counts on a
   scheduled run?
3. What does a run show today when a script works on some devices and fails on others?
4. What is `Scripts (Future)` meant to be?
5. What do customers ask for, or complain about, in Workflows today?
6. Is the free canvas a fixed decision? Is "node" a fixed word?
7. How long are customers' flows, and how many use a fork with two different paths?
8. Would a device limit, or a trial on one device, be accepted as part of switching on?

## 11. Hand-offs

- Research direction → [below](#research-direction--workflows--flows).
- Designer handoff → [below](#designer-handoff--workflows--flows).

## Appendix

**Where this spec departs from the published product, and why**

| Published | This spec | Why |
|---|---|---|
| No risk level on a flow | A risk badge on the row, in the builder and in the check | The repo's scripts all carry a risk level; a flow that runs them should too |
| Nothing on which devices a flow touches | A device count in the row, the builder and the check | Scale and safety: the number is what the builder is afraid of |
| One "Last Run Status" | The last run's outcome counted in devices ("8 of 10") | Partial failure must be visible without opening the flow |
| Failure notifications off by default | On by default | A flow nobody watches should not fail silently |
| Enable is one click | The switch is blocked, with the reason, when something is wrong. What more is asked differs per concept | The safety moment of a flow. A dialog that repeats the setup gets clicked through (design research) |
| A free canvas with nodes and connectors | Ordered steps on one vertical line | The v1 step types are gates, so order is enough; the summary gets a fixed place; Pulse has no canvas (design research) |
| The word "node" | "Step" | It is the word most references use for ordered steps |
| Devices: not published | A group or a picked list, shown as a rule with today's count | A flow's devices are matched at every run, not fixed at the click (design research) |
| Ten columns, three about who edited | Fewer columns; who edited moves into the flow | Room for risk, devices and outcome |
| Five triggers, many node groups | Two triggers, three step types | v1 scope |

**Rejected for v1:** all five triggers (forms and API are features of their own); a list
with no builder (it drops the part worth designing); a list and a builder with no run result
(partial failure would have no screen).

**Decisions by Daniel, 2026-12-21:** build on the existing product; the main user is the
builder; v1 is the list, the builder and the run result; the builder's shape is open until
research; triggers are Manual and Schedule. After design research, the same day: the verdict
is accepted and this spec is updated from it ("מאשר, עדכן והמשך").

---

# Brief — Workflows → Flows

**Problem**
An IT admin who makes a script run by itself cannot see, before switching it on, which
devices it will touch and how risky it is, and cannot see afterwards on which devices it
failed.

**Task**
Design and build the Flows tab on top of the published ControlUp Workflows: the list of
flows, building a flow that runs scripts from the library, and the result of a run, with
risk and devices visible before a flow is switched on.

**Success criteria**
1. Before switching on, on the builder screen alone, a builder can say which scripts the
   flow runs, on how many devices, and its highest risk level.
2. In the list, without opening a flow, a builder can say which flows need attention and why.
3. After a partial failure, a builder reaches the failed devices in two steps at most and
   can run again on those only.

---

**For:** the IT admin who builds flows · **Instead of:** running the script by hand each
time, or switching a flow on and learning from its status what it did · **Appetite:** a
workshop feature, three concepts · **Reuse anchor:** Library → Scripts (the table, the Run
panel, `RiskBadge`) · **Risk levels:** L0–L5 · **Out of scope:** the other Workflows tabs,
event, form and API triggers, integrations, version history, AI features

---

# Research direction — Workflows → Flows

> For the design research step (competitor screens and inspiration).
> A research direction is a point of view to test, not a list of keywords.
> **Done on 2026-12-21.** The result is the [deck](../research/workflows-flows/index.html);
> the verdict is in section 4 above and in the designer handoff below. This section is kept
> as it was written, as the input of that step.

## The PM's hypothesis

A flow is a script run that learned to repeat itself, so it should show what a script run
shows: which scripts, on which devices, at which risk, before it is switched on, and the
result device by device after it runs.

Two assumptions would change the design if they are wrong:
1. Builders want that summary and a check at switching on, and do not treat it as a dialog
   to click through.
2. Flows that run scripts on devices are short and mostly linear, so v1 may not need a free
   canvas.

## Questions the research must answer

1. **Before it runs:** how do products show what an automation will touch (how many
   devices, which ones, how risky) before it is switched on or run? Is it a step, a
   summary that is always there, or nothing?
2. **The builder's shape:** canvas or ordered steps? What do the products that automate
   devices use, and what do the best general builders use for short flows? Where does each
   break?
3. **The list's health:** how does a list of automations show which ones need attention:
   last run, partial failure, switched off, not finished?
4. **The run result:** how is one run shown when it worked on some targets and failed on
   others? Is there "run again on the failed ones"? How are offline or skipped targets
   shown?
5. **Not allowed:** what does a user see when they may view an automation but not run it or
   switch it on? Is there a way to ask for it?

## Where to look

Start from the landscape in `docs/research/workflows-flows/topic.md`.

| Look at | Kind | Why it is relevant | What to notice |
|---|---|---|---|
| ControlUp Workflows (its own documentation screenshots) | The baseline | It is the product we build on | The Flows list, the builder's three areas, the run history, the Decision node |
| Nexthink Workflows | Direct competitor | A designer for device actions in the same market | How a remote action step chooses its targets; the run view |
| Ivanti Neurons Bots | Direct competitor | Stages on a work area, with test mode and versions | How devices move through stages; filtering devices between stages |
| Tanium Automate | Direct competitor | Playbooks with staged rollout | "A small group first, then everyone" as a safety pattern |
| Omnissa Freestyle Orchestrator | Direct competitor | Sequenced steps on devices | Ordered steps and conditions instead of a free canvas |
| Microsoft Intune Remediations | Direct competitor | No builder at all: detect and fix as a pair | The per-device status table of a remediation |
| Okta Workflows, ServiceNow Flow Designer, Power Automate | Nearby | IT flow builders without devices | Ordered-step builders, run history, a failed step |
| n8n, Zapier, Make, Tines | Nearby | The best-known builders | Canvas against step list for short flows; testing one step |
| CI and deploy products (run results with jobs, "re-run failed") | Inspiration | The clearest partial-failure pattern | Grouping by outcome, re-running only what failed |
| Marketing automation builders (journeys with audience counts) | Inspiration | "This will reach 12,400 people" before sending | A live count of the audience while building |

Platform: web, desktop screens and flows.

## How to read each reference

- Does it show what will happen before it happens, and in numbers?
- Who decides at each step: the product or the person?
- What does it do when part of the run fails, and when targets are offline?
- What does someone see who is not allowed to run it?
- Would it fit Pulse, or does it need something Pulse does not have (a canvas, connectors)?
- Was the screen seen, or only read about? Say which.

## What a good result looks like

Ten to fifteen references in two chapters (competitors, inspiration), grouped by pattern,
each with a one-line verdict; a clear call on the hypothesis and on both assumptions (it
holds, or it should change to …); a recommendation on the builder's shape; and three
directions that differ in what the builder does, not in how the screen is styled.

---

# Designer handoff — Workflows → Flows

> Paste into the design skill (`/senior-product-designer`). It is a brief, not a design: it
> sets the perimeter and leaves the solution to the designer.

**Problem** — An IT admin who makes a script run by itself cannot see, before switching it
on, which devices it will touch and how risky it is, and cannot see afterwards on which
devices it failed.

**Task** — Design three concepts for Workflows → Flows, on top of the published ControlUp
Workflows. Each concept has three screens: the list of flows, building one flow, and the
result of one run. The list and the run result are shared; the concepts differ in the
builder.

**Success criteria** — the three lines in the brief above.

**Point of view** — A flow is a script run that learned to repeat itself. Instead of
switching a flow on and learning from its status what it did, the builder sees what it will
touch and how risky it is before switching it on, and sees device by device what happened
after.

**What the design research said** ([deck](../research/workflows-flows/index.html), 38
references) — The point of view holds, with changes:
- After the run, device by device is what the market already does. Before the run, nobody in
  this market shows anything: that half is the bet.
- A flow's devices are a rule. Show the rule and today's count, as a snapshot.
- The summary lives on the builder at all times. A dialog that repeats the setup is clicked
  through.
- "Waiting for approval" is a state of a flow.
- The builder is ordered steps on one vertical line, not a canvas, inside the published
  builder's frame (Start first; Active, Save, Run now in the top bar).

**The three directions** — they differ in what a builder must do before a flow may run by
itself:

| | Idea | What the builder does | Above the risk ceiling |
|---|---|---|---|
| **A · Always in view** | The summary is part of the builder. Switching on stays one action | Adds steps and watches a strip recompute: scripts, devices today, offline now, highest risk, next run. If something is wrong the switch is disabled and says why | Disabled with the reason, and "Ask someone to switch it on" |
| **B · Devices first** | A flow is set up like a run, in a fixed order that ends in a review | Starts from a device group, or from "Repeat this run" on a script; picks scripts and a time; lands on a review that opens with the number and cannot be skipped | The last step becomes "Send for switching on" |
| **C · Prove it small** | A flow earns its switch by running once on one device | Builds a draft, presses "Try on one device", reads the real result, then "Switch on for the other 411 devices". Required from a set risk level up | "Ask someone to run the trial" |

Shared by all three: the list, and a run result with counts by outcome, the steps in order,
a device table filtered by outcome, and "Run again on N failed".

**Perimeter**
- For: the IT admin who builds flows. The person who fixes a failure is served by the run
  result.
- Principles and trade-offs: safe over fast; show before run; count in devices, not in
  status words; match the published product unless the appendix gives a reason not to.
- Who decides what: the product computes the summary; a person confirms switching on; the
  product runs on schedule and reports; an Approval step waits for a person.
- Must cover: permission (risk ceiling) · scale · safety · states including partial failure
  · the four themes.
- Out of scope: the other Workflows tabs, event, form and API triggers, integrations,
  version history, AI features.

**Build on**
- Reuse: `PageHeader`, `RiskBadge`, `TagOverflow`; Pulse table, buttons, badge, text fields,
  selects, switch, menu, tabs, tooltip, side panel, modal, date picker, segmented control.
- Extend: the scripts table as the flows table; `RiskBadge` for a flow's highest risk; the
  Run panel's device picker as a step's target, with a group and a count. A review is a
  `PulseModal` with its own body or a page: `ConfirmationModal` is too small.
- Composed from Pulse (tried in a story on 2026-12-21, and in `COMPONENTS.md`): the step
  card is Pulse's `Card` with a numbered marker and a line; messages are `Banner` and
  `Alert`; the counts of a run are `PulseSegmentedBar`; loading is `PulseSkeleton`.
- Proposed back to Pulse: a side panel that sits beside the page instead of over it.
- Not built: a canvas with nodes and connectors.
- Not checked in Pulse: `Wizard`, `Timeline`, `Accordion`, `Progress`, and row selection in
  the table. `Stepper` renders in a story but is not used yet. Try each in a story first.
- Tokens only: semantic CSS variables, no raw colors or sizes.
- Address: `#/workflows/flows`, reached from the side menu, Workflows → Flows.
- Data: `flows.ts`, `flow-runs.ts` and device groups in `packages/data/src`.

**Open questions for the designer** — what a builder must do before a flow may run by
itself (the three directions); the way forward for a user below the flow's risk level;
"run again on the failed devices" and "may view but not run", which no reference shows.

**Unknown about the real product** — how a flow chooses devices; whose permission a
scheduled run uses; what a partly failed run shows today; what `Scripts (Future)` means; how
long customers' flows are; whether a device limit or a trial on one device would be accepted.

**Spec** — `docs/specs/workflows-flows.md` · Topic research:
`docs/research/workflows-flows/topic.md` · https://app.notion.com/p/43df0d817dc481b4acf2f3f3c2cb9a4c
