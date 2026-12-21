# Topic research — Workflows → Flows

> Date: 2026-12-21 · For the spec: `docs/specs/workflows-flows.md` · Checked online: yes
> Labels: `Published by ControlUp` · `Domain` · `This repo` · `From the team` · `Assumption`

**The short version.** ControlUp already has this feature. Workflows was released in 2025,
it has a Flows tab with a list of flows and a drag-and-drop builder, and it is documented in
public. This repo has the menu item and nothing behind it. So the job is not to invent a
workflow tool. It is to design this repo's Flows tab on top of what is published, and to
decide where it should be better.

## 1. The topic in plain words

An IT team repeats the same chains of work: something happens (a new employee, a full disk,
a ticket), then a few steps follow in a fixed order, some of them on people's computers and
some in other systems. A workflow tool lets the team draw that chain once and have it run by
itself, every time, the same way. The team cares because a chain done by hand is slow and is
done differently by each person, and because a chain that runs by itself can also go wrong by
itself, on many computers at once.

**Words to know**
| Term | What it means |
|---|---|
| Flow | One automated chain: a start, then steps in order |
| Trigger | What starts a flow: a person, a time, an event, a form, another system |
| Node | One box in the flow: an action ("run a script") or logic ("if… else") |
| Start node | The first node. It holds the trigger and the flow's settings |
| Integration | A connection to another system (ServiceNow, Entra ID, Slack) that gives the flow its actions |
| Run (execution) | One time the flow ran, with its result |
| Remediation | Fixing a problem on a device, usually with a script |
| Script | A small program that runs on a device. In this repo every script has a risk level, L0 to L5 |
| DEX | Digital employee experience: the market ControlUp is in (how well employees' computers and apps work) |

## 2. Who does this job

| Who | What they are trying to get done | What they are afraid of |
|---|---|---|
| The builder (an IT admin) | Turn a repeated chain into a flow that runs without them | A flow that does the wrong thing on many devices before anyone notices |
| The person who starts it (help desk, level 1; with forms, also HR or a manager) | Get a known task done without knowing how it works inside | Starting something they do not understand and cannot stop |
| The person who approves | Say yes or no at the sensitive step | Approving without seeing what will run and where |
| The person who fixes it when it fails | Find which run failed, at which step, on which devices | A failure nobody was told about, and no record of what ran |

`Published by ControlUp` names IT admins, level 1 support, HR, managers and "non-technical"
staff as users. The fears are `Domain` and `Assumption`: no source states them.

## 3. How it is done today

`Domain` Without a workflow tool, the chain is done by hand from a runbook, or as a
scheduled task or a long script that one person wrote and only they understand, or as a
ticket passed between teams.

`Published by ControlUp` ControlUp had automation before Workflows: a trigger (an event or a
schedule) could run a script as a follow-up action ("Automated Actions"). One trigger, one
script, no branching, set up in the older console. Workflows is presented as the extension
of that: several steps, logic between them, and other systems in the chain.

Where it usually goes wrong (`Domain`): the flow runs on more devices than intended; a step
fails halfway and leaves devices in different states; some devices were offline; nobody knows
a scheduled flow has been failing for a week; the person who built it has left.

## 4. What ControlUp has published

Read on 2026-12-21. "Docs" is support.controlup.com.

**What it is**
| Finding | Source |
|---|---|
| Workflows was first released in February 2025 as a low-code automation tool. It needs an Advanced-tier licence or ControlUp ONE | [Blog, May 2025](https://www.controlup.com/blog/step-up-your-automation-and-improve-it-team-operations-with-controlup-workflows/) · [Docs: overview](https://support.controlup.com/docs/workflows-overview-and-features) |
| The Workflows area has the tabs this repo's menu has: Overview, Flows, Templates, Forms | [Docs: overview](https://support.controlup.com/docs/workflows-overview-and-features) · [templates](https://support.controlup.com/docs/use-templates) · [forms](https://support.controlup.com/docs/forms) |
| A flow is a set of connected nodes on a free-form drag-and-drop canvas. Every flow begins with a Start node | [Docs: create a flow](https://support.controlup.com/docs/create-workflows) |
| Five trigger types: Schedule, API, Manual, Listener (an event from ControlUp or from 14 other services), Form | [Docs: trigger types](https://support.controlup.com/docs/trigger-types) |
| Node groups: ControlUp Products, Applications, AI, Flow Control (if/else, loop, sleep), Data & Transformations, HTTP, plus the actions of each integration | [Docs: create a flow](https://support.controlup.com/docs/create-workflows) |

**The Flows tab (the list)**
| Finding | Source |
|---|---|
| Columns: Name, Last Run Status, Last Run, Trigger Type, Creator, Tags, Active (yes/no), Last Editor, Last Modified, Actions | [Docs: create a flow](https://support.controlup.com/docs/create-workflows) |
| Row actions: Run manually, Disable, Export, Clone, Generate template, Delete | same |
| "Create new flow" is at the top right, with "Import a flow" beside it | same |
| The Overview tab is the dashboard: running, completed and "need attention", a table of runs, and an AI summary | [Docs: overview](https://support.controlup.com/docs/workflows-overview-and-features) |

**The builder**
| Finding | Source |
|---|---|
| Left: a searchable library of nodes, with favourites. Centre: the canvas, with zoom controls and a minimap. Right: a settings panel for the selected node | [Docs: create a flow](https://support.controlup.com/docs/create-workflows) · [release notes 2025](https://support.controlup.com/docs/controlup-workflows) |
| Top: the flow's name, a Workflow / Run history switch, version history, Run now, Save, Enable/Disable, and a menu (Export, Import, Clone, Clear, Generate template, Delete) | [Docs: create a flow](https://support.controlup.com/docs/create-workflows) |
| A node that is not set up yet shows an exclamation mark | same |
| One node can be tested on the canvas. Start nodes and nodes with irreversible actions cannot | same |
| Every Save makes a version, with the time and who saved it. An old version can be previewed and restored. Each run records which version it used | [Docs: version control](https://support.controlup.com/docs/flow-version-control) |

**Running, failing, and devices**
| Finding | Source |
|---|---|
| A flow is on or off ("Active"). No "published" state is described for flows. Flows can be saved while incomplete | [Docs: create a flow](https://support.controlup.com/docs/create-workflows) · [release notes 2025](https://support.controlup.com/docs/controlup-workflows) |
| A running flow can be stopped. A node times out after 60 minutes, a flow after 24 hours | same |
| "Ignore error" on a node lets the flow continue past a failure | [Docs: create a flow](https://support.controlup.com/docs/create-workflows) |
| Notifications on failure or success (email, Teams, Slack) are set in the Start node and are **off by default** | same |
| After a failed run, "Explain with AI" marks the failed node and explains it | same |
| A Decision node pauses the flow and waits for a person's reply in Slack, Teams or email: for confirmations and approvals | [Release notes, October 2025](https://support.controlup.com/docs/october-2025) |
| There is a "Run Script" action for devices. It can run as all users, a given session, or the system, and devices can be filtered by whether they are online | same |
| Roles: viewers see flows; editors edit and run them; only admins create, delete, enable or disable. *Read as a summary of a long page, not word for word: check before relying on it* | [Docs: permissions reference](https://support.controlup.com/docs/permissions-reference) |

**Not found in what was read** (it may exist): how a flow chooses its target devices; what a
script step shows per device when it works on some and fails on others; whether a script's
risk level appears anywhere in a flow; an approval before a flow is switched on; an audit
log for Workflows; what a Decision node does when nobody replies.

Two pages disagree: the 2025 release notes say long flows run with no timeout, the current
page says 24 hours. The current page is the newer one.

## 5. What this repo shows

- `packages/data/src/nav.ts`: the menu item **Workflows** with five tabs, `Overview`,
  `Flows`, `Templates`, `Forms`, `Scripts (Future)`, and a Settings item for workflows. All
  open the placeholder page.
- The design export (`reference/canvas-export/`) has no Workflows design.
- `packages/data` has no flow data. It has 13 scripts, each with a risk level L0–L5
  (`risk.ts`), 14 devices (4 offline), and a user whose risk ceiling is L2 by default.
- The closest screen is Library → Scripts (`apps/web/src/screens/library/`): a table with
  status, tags, row actions, an empty state, a delete confirmation and a Run side panel.
- Pulse has no canvas, node or connector component. It has `Stepper`, `Wizard`, `Timeline`,
  `Card` and `Accordion`, none checked yet.
- The tab `Scripts (Future)` under Workflows suggests scripts are meant to move closer to
  flows. `Assumption`: nothing published explains it.

## 6. The landscape

> Names only. Design research looks at the screens. Read as search summaries, not page by page.

| Product | Direct or nearby | What it does, in one line | Link |
|---|---|---|---|
| Nexthink Workflows | Direct | A visual designer where steps ("thinklets") run remote actions, campaigns and API calls | [docs](https://docs.nexthink.com/platform/user-guide/workflows/creating-workflows) |
| Ivanti Neurons Bots | Direct | A bot is built from stages on a work area, with a trigger, test mode, and versions on publish | [docs](https://help.ivanti.com/ht/help/en_US/CLOUD/vNow/bots-creation.htm) |
| Tanium Automate | Direct | Playbooks of steps, targeted at endpoints, with staged rollout from a small group to all | [product page](https://www.tanium.com/products/tanium-automate) |
| Omnissa Workspace ONE Freestyle Orchestrator | Direct | Workflows that sequence installs, scripts and conditions on devices | [docs](https://docs.omnissa.com/Intelligence/IntelFreestyle) |
| Microsoft Intune Remediations | Direct | No builder: a detection script and a fix script as a pair, on a schedule | [docs](https://learn.microsoft.com/en-us/mem/intune/fundamentals/remediations) |
| ServiceNow Flow Designer, Okta Workflows, Microsoft Power Automate | Nearby | Flow builders for IT and identity, without devices | — |
| n8n, Zapier, Make, Tines | Nearby | General flow builders: the best-known canvas and step-list patterns | — |

ControlUp's own documentation has screenshots of the Flows tab and the builder. They are the
first reference for design research, before any competitor.

## 7. What we do not know

| Question for the team | Why the answer matters |
|---|---|
| Is the repo's Flows tab a redesign of the live one in Pulse, or a new take? | It decides whether the published columns, words and layout are a constraint or a starting point |
| How does a flow choose devices for a script step: one device from the trigger, a list, a filter, a group? | Scale and safety depend on it: one device and five thousand are different screens |
| Do script risk levels and a user's risk ceiling apply inside a flow? Whose permission counts: the builder's or the person who starts it? | The Permission must-cover. Published roles are admin/editor/viewer, with no mention of risk |
| What does a run show when a script step works on some devices and fails on others? | The partial-failure state has no published answer |
| What is `Scripts (Future)` meant to be? | It may change where "run a script" belongs: in Library or in Workflows |
| What do customers complain about in Workflows today? | It tells us where the design should be better, not just equal |
| Is the canvas a fixed decision? Pulse has no canvas component | It is the largest thing to invent, or the largest thing to cut |

## 8. Implications for the spec

1. Because the real product has a Flows tab with published columns, actions and words, the
   spec must start from them (flow, node, Start node, trigger, Active, run history) and name
   each place where it departs, with a reason.
2. Because a flow runs by itself (on a schedule, on an event), the safety moment moves from
   "before I click Run" to "before I switch it on". The spec must say what a person sees
   before enabling: what will run, on which devices, at which risk level.
3. Because nothing published connects a script's risk level to a flow, and this repo's
   Scripts library is built around risk levels, a flow that contains a script step must show
   that risk in the list and in the builder, and say what happens above the user's ceiling.
   This is where the repo can be better than what is published.
4. Because failure notifications are off by default and the list has only "Last Run
   Status", the list must make "needs attention" visible without opening a flow, including
   partial failure and offline devices.
5. Because Pulse has no canvas, the builder is the expensive part. The spec must decide the
   v1 shape of the builder (free canvas, or an ordered list of steps) before design starts,
   and flag anything new as a proposal back to Pulse.

## Sources

Read on 2026-12-21.

1. Workflows Overview and Features — https://support.controlup.com/docs/workflows-overview-and-features — updated 2026-12-03 — `Published by ControlUp`
2. Create a Flow — https://support.controlup.com/docs/create-workflows — updated 2026-11-05 — `Published by ControlUp`
3. ControlUp Workflows (release notes, February to June 2025) — https://support.controlup.com/docs/controlup-workflows — updated 2025-07-31 — `Published by ControlUp`
4. Trigger types — https://support.controlup.com/docs/trigger-types — updated 2026-12-03 — `Published by ControlUp`
5. Flow version control — https://support.controlup.com/docs/flow-version-control — updated 2025-10-30 — `Published by ControlUp`
6. Permissions reference — https://support.controlup.com/docs/permissions-reference — updated 2026-12-17 — `Published by ControlUp` (the Workflows rows were read as a summary)
7. Use Templates — https://support.controlup.com/docs/use-templates — updated 2026-08-20 — `Published by ControlUp`
8. Forms — https://support.controlup.com/docs/forms — updated 2026-10-13 — `Published by ControlUp`
9. Release notes, October 2025 — https://support.controlup.com/docs/october-2025 — `Published by ControlUp`
10. Release notes, April 2026 — https://support.controlup.com/docs/april-2026 — `Published by ControlUp`
11. "Step up Your Automation…" (blog, 21 May 2025) — https://www.controlup.com/blog/step-up-your-automation-and-improve-it-team-operations-with-controlup-workflows/ — `Published by ControlUp` (marketing)
12. "Supercharge IT Automation with ControlUp Workflows" (blog, 27 January 2026) — https://www.controlup.com/blog/supercharge-it-automation-controlup-workflows/ — `Published by ControlUp` (marketing)
13. "IT Admins: Empower Other Teams…" (blog, 2 April 2026) — https://www.controlup.com/blog/it-admins-empower-other-teams-to-drive-their-own-tasks-with-controlup-automated-workflows-and-forms/ — `Published by ControlUp` (marketing)
14. Automation & Workflows (product page) — https://www.controlup.com/platform/automation/ — `Published by ControlUp` (marketing)
15. Automated Actions, user guide — https://support.controlup.com/docs/automated-actions-user-guide — `Published by ControlUp` (search summary only)
16. The landscape pages in section 6 — search summaries only — `Domain`
