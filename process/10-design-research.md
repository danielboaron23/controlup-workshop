# Step 10: Run design research on the Flows tab

Date: 2026-12-21 · Status: ✅ done

## The prompt

Daniel approved step 9 and asked for the next one ("כן, שלב 10"). The skill was started
with:

```
/controlup-design-research Run the design research for Workflows → Flows. The research direction is in docs/specs/workflows-flows.md and the landscape is in docs/research/workflows-flows/topic.md.
```

## What the skill did

| Skill step | What happened |
|---|---|
| 1. Scope | The five research questions and the hypothesis from the spec, restated. Chapter 1: ControlUp's own documentation as the baseline, then Nexthink, Ivanti, Tanium, Omnissa and Intune. Chapter 2: Mobbin |
| 2. Chapter 1, competitors | Three reading passes over the vendors' public pages. 26 screenshots downloaded, each one looked at, 22 kept |
| 3. Chapter 2, inspiration | Six Mobbin searches, one per question. 14 screens kept. Two more searches after the analysis added 2 |
| 4. Save | Images in `docs/research/workflows-flows/refs/`, every one listed with its link in [refs/SOURCES.md](../docs/research/workflows-flows/refs/SOURCES.md) |
| 5. Analyze | The `competitive-analyst` agent read all 36 images. Its brief had the questions, the reading lens and the reference list. The hypothesis came last, and none of our own conclusions were in it |
| 6. Check the analysis | Every claim points at a file that was kept. The three directions differ in what the builder does. Two source links were corrected (below) |
| 7. Build the deck | [docs/research/workflows-flows/index.html](../docs/research/workflows-flows/index.html), 32 slides, from the skill's template. Opened in the browser at 1440×900: 33 images load, nothing overflows |
| 8. Mobbin collection | "ControlUp · Workflows Flows research", private, 16 screens, a note on each: https://mobbin.com/collections/98f7bcb4-3c03-4a03-b053-caaa7c428292/mobile/screens |
| 9. Hand off | The verdict, the three directions, the deck and the collection, reported to Daniel |

## Chapter 1: what the competitors' public pages gave

| Product | What was found | How solid |
|---|---|---|
| ControlUp Workflows (the baseline) | 7 documentation screenshots: the list, the builder, the Start panel, three runs on the canvas, the Overview tab | Seen |
| Nexthink Workflows | 8 documentation screenshots: the list, the designer, targets, the errors panel, a time-out path, running on selected devices, sharing, the executions dashboard | Seen. The strongest set |
| Ivanti Neurons Bots | 1 screenshot. The list, the targeting settings and the results are described in text and shown as icons only | Mostly read |
| Tanium Automate | 3 images from the product page | Seen, but marketing images. The playbook editor is not shown |
| Microsoft Intune Remediations | 3 documentation screenshots: the form, the report, the device table | Seen |
| Omnissa Freestyle Orchestrator | Both public pages refused to load (HTTP 403) | Nothing. Named as a gap |

Four of the 26 downloads were dropped because they answered no question: three small
ControlUp images (the "Explain with AI" button, a node menu, the test-node button) and a
Nexthink image that repeated another.

## Chapter 2: what Mobbin gave

Eight searches, all on the web platform:

| Query | Kept |
|---|---|
| automation builder with a trigger and a list of action steps | Pipedrive, Airtable, Remote |
| workflow run details showing which steps failed | Zapier, Railway |
| review summary before sending a campaign showing number of recipients | Klaviyo, Customer.io, Deel |
| list of automations with status and last run result | Mailchimp, n8n, Gumloop |
| bulk action results with some items failed and a retry failed option | Buffer, Klaviyo |
| action disabled because the user has no permission, with a request access option | Asana |
| CI pipeline run page with failed jobs and a re-run failed jobs button (second pass) | Databricks |
| disabled button with a tooltip explaining the user's role cannot do this (second pass) | Kajabi |

Mobbin showed this notice with every search:

> **Your Mobbin AI usage is high this month**
>
> Usage is unlimited during beta. If your usage stays at this level, you may need to
> purchase more credits once limits take effect.

## The verdict

**The hypothesis holds with changes.**

- **After the run: proven.** Counting the result in devices by outcome, with a table of one
  row per device, is what Nexthink and Intune already do, and Ivanti by its text. The
  ControlUp baseline is the outlier, with one status word per flow.
- **Before the run: a bet.** No device product, as seen, shows what a flow will touch at the
  moment it is switched on. Switching on is one click everywhere. The number comes first
  only outside this market, in the review step of messaging products.
- **Change 1.** A flow's devices are a rule, not a list. Show the rule and today's count,
  and say it is a snapshot.
- **Change 2.** Add "waiting" to what a flow shows: an approval step stops a run.
- **Assumption 1** (builders want the summary and a check): holds with changes. The summary
  belongs on the builder at all times. The moment of switching on shows only what is new,
  and blocks when something is wrong. Extending the confirmation modal, as the spec planned,
  is the form most likely to be clicked through.
- **Assumption 2** (flows are short and mostly linear): holds with changes. True for the
  three step types of the first version, which are gates. Not shown for real customers'
  flows: only ControlUp can say.
- **The builder's shape:** ordered steps on one vertical spine, not a free canvas, inside
  the baseline's frame (the Start step first; Active, Save and Run now in the top bar).

## The three directions

They differ in what a builder must do before a flow may run by itself.

| | Idea | What the builder does |
|---|---|---|
| **A · Always in view** | The summary is part of the builder. Switching on stays one action | Adds steps on a spine and watches a strip recompute: scripts, devices today, offline now, highest risk, next run |
| **B · Devices first** | A flow is set up like a run, in a fixed order that ends in a review | Starts from a device group or from "Repeat this run", picks scripts and a time, and lands on a review that cannot be skipped |
| **C · Prove it small** | A flow earns its switch by running once on one device | Builds a draft, presses "Try on one device", reads the real result, then switches on for the rest |

The list and the run result are shared by all three.

## The comparison, in full

The deck shows a shorter version of this table.

| | Build the steps | Choose what it runs on | See what it will touch, before | Turn it on | List: which need attention | See what happened |
|---|---|---|---|---|---|---|
| **ControlUp** | Free canvas, nodes dragged from a library of six groups | Not seen. The Start panel has trigger type, variables and a description | Nothing seen | Active switch in the builder's top bar. One click | Last Run Status as an icon and a word, a filter by status. No partial failure | Status on each node, "Status: Failed", an AI summary. Per device: not seen |
| **Nexthink** | Free canvas, Toolbox on the right, "Valid / Invalid workflow" in the footer | A target type on the workflow; the devices are picked at run time from a table | Only a count of the selection: "2.4k devices" | Active switch in the list row. One click | Active, Valid, Triggers. No run outcome | Executions by five outcomes, one row per device, a side panel with one execution's steps |
| **Ivanti** | A chain of stages under a trigger card. The editor is not seen | Read: groups, a 10–100% random scope, online only or queue up to 28 days, a device limit | A count on every stage (seen). Read: test stages on one device | "Trigger Status: Inactive" on the trigger card. How it is switched: not seen | Read: five statuses and two alert icons | Read: In scope, Unavailable, Targeted, Successful, With error, In progress |
| **Tanium** (marketing) | "Add a Step" catalogue. The editor is not seen | Read: dynamic criteria | Not seen | Not seen | A table of runs with status icons and no words | Numbered steps, a bar per step, Pause · Resume · End |
| **Intune** | No builder: a detection script and a remediation script | An Assignments step, its content not seen | A "Review + create" step, its content not seen. A banner states the consequence | Creating it is switching it on | Not seen | Counts by outcome, then a device table with status filters. No action on failed devices |

## What did not work

- **Two questions have no reference.** "Run again on the failed ones" and "may view but not
  run, with a way to ask" appear in none of the 38 references. Two extra searches did not
  find them either. They will be designed without a precedent, and the deck says so.
- **Omnissa** could not be read at all, and **Ivanti** and **Tanium** are thin: the most
  relevant facts in the whole set (Ivanti's device limit, percentage scope and test on one
  device) were read and never seen.
- **The nearby IT builders** named in the research direction (Okta Workflows, ServiceNow
  Flow Designer, Power Automate, Tines) were not looked at. The competitors' own pages and
  Mobbin took the whole pass.
- **Two source links were wrong in the first draft of the sources file** and were corrected
  before the deck was built: the Intune page (the screenshots come from the "deploy
  remediations" page) and the link to the Mobbin collection (now the one Mobbin returned).
- **The two second-pass references** (Databricks, Kajabi) were read by the skill itself,
  not by the analyst. They are marked "Added after the analysis" in the deck and in the
  sources file.

## Review

Claude showed the verdict, the three directions, the weak spots and the deck, and asked
whether to update the spec and the Notion card from the verdict. Daniel:

> מאשר, עדכן והמשך

## What the verdict changed in the spec

The spec and the Notion card were updated after Daniel's approval:

- The builder's shape, an open decision in the spec, became "ordered steps", with the
  departure from the published canvas and from the word "node" added to the appendix.
- "A check before switching on" became "a summary that is always on the builder, and a
  switch that blocks when something is wrong".
- "Which devices" became "which rule, and how many devices today".
- A "waiting" state was added.
- Two questions were added for the ControlUp team: how long customers' flows are, and whether
  a device limit or a trial on one device would be accepted.
- The designer handoff now carries what the research said and the three directions.

## Notes on the skill, for a later pass

- The template's reference card assumes `.jpg`; competitor screenshots are usually `.png`.
- The template has one sources slide. With 38 references it had to become two.
- The deck needed three layouts the template does not have: two images stacked, three
  images with a note under each, and a compact table. They were added to this deck only.
- The analyst asked for a second search on one question. The skill has no step for that
  between "analyze" and "build the deck"; it was done anyway and marked.
- The analyst's full report lives in the session only. The deck carries its findings and
  this page carries the full comparison. A place for the full report could be added.

## Next

Step 11: design and build three concepts from directions A, B and C, with Daniel's existing
`senior-product-designer` skill.
