# Process log: the ControlUp workshop repo

This folder documents, step by step, how this repo was made: from a folder of exported
design files to a running product with ControlUp's design system in Storybook.
Everything here is what actually happened: real prompts, real decisions, real dead ends.

It is the raw material the workshop presentation was made from
([docs/presentation/](../docs/presentation/index.html), step 13).

## What we are making

| Part | What it is |
|---|---|
| The product | One area of ControlUp (Operations → Library → Scripts) as a running web app, built from the design export |
| Pulse in Storybook | ControlUp's design system: tokens, components, and the product's screens |
| Workshop kit | `CLAUDE.md`, the launch config for the Claude app, and a setup guide for participants |
| A feature | **Workflows → the Flows tab**: the list of flows, and building one flow that runs a script. The page is a placeholder today |
| Skills | Project skills in `.claude/skills/`, built one at a time. So far: a PM (`controlup-pm`) and a design researcher (`controlup-design-research`, with the `competitive-analyst` agent). The design step uses Daniel's existing `senior-product-designer` |
| The process | The skills run on the feature: topic research, competitor research, inspiration, design, three concepts |
| Presentation | One deck in seven chapters, assembled from this log: [docs/presentation/](../docs/presentation/index.html). It takes apart the five prompts that moved the process, and shows the three concepts live |

## The steps

Each step gets its own file. Status: ⬜ not started · 🟡 in progress · ✅ done.

| # | Step | File | Status |
|---|---|---|---|
| 0 | Decisions and setup | [00-decisions.md](00-decisions.md) | ✅ |
| 1 | Foundation: Pulse loads, the first screen runs | [01-foundation.md](01-foundation.md) | ✅ |
| 2 | The rest of the screens and states | [02-screens.md](02-screens.md) | ✅ |
| 3 | Storybook: Pulse tokens and components | [03-storybook.md](03-storybook.md) | ✅ |
| 4 | Workshop kit: CLAUDE.md, launch config, setup guide, GitHub | [04-workshop-kit.md](04-workshop-kit.md) | ✅ |
| 5 | Choose the feature | [05-feature.md](05-feature.md) | ✅ |
| 6 | Build the PM skill | [06-skill-pm.md](06-skill-pm.md) | ✅ |
| 7 | Build the design research skill | [07-skill-design-research.md](07-skill-design-research.md) | ✅ |
| 8 | The designer skill — decided not to build; use the existing `senior-product-designer` | [08-skill-designer.md](08-skill-designer.md) | ✅ |
| 9 | Run the PM skill on the Flows tab: topic research and the spec | [09-pm-run.md](09-pm-run.md) | ✅ |
| 10 | Run design research: competitors and inspiration | [10-design-research.md](10-design-research.md) | ✅ |
| 11 | Design and build concept 1: A · Always in view | [11-concept-1.md](11-concept-1.md) | ✅ |
| 12 | Design and build concepts 2 and 3: B · Devices first, C · Prove it small | [12-concepts-2-3.md](12-concepts-2-3.md) | ✅ |
| 13 | The presentation | [13-presentation.md](13-presentation.md) | ✅ |

Steps 6 to 13 follow the order used for Guardio. The three concepts are built in two steps,
as they were there: concept 1, a review, then concepts 2 and 3. The order and the number of skills can
change as we go; when they do, this table is updated.

## What every step file records

1. **The prompt.** Daniel's words, verbatim, in the language he typed them (Hebrew).
2. **Clarifying questions and answers**, when there were any.
3. **What was made.** Files created or changed, with paths.
4. **Decisions and why**, including what was rejected.
5. **Feedback rounds.** What Daniel asked to change, and what changed.
6. **Evidence.** Screenshots in `assets/`, and what was checked.
7. **What did not work.** Errors, dead ends, things left open.

Nothing is tidied up after the fact. If a step went wrong first, the log says so.

The log is in English because the workshop is in English. Daniel's prompts stay in Hebrew,
as he wrote them.
