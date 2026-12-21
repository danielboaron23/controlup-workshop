# PRD — <Page / feature name>

> Status: Draft · Date: <YYYY-MM-DD> · Area: <Home / Dashboards / Devices / Workflows / Library / Events / …>
> Address: <new `#/…` or existing> · Topic research: `docs/research/<feature>/topic.md` · Notion: <card URL or "repo only">

## 1. Problem and why now
<One-sentence problem statement: short, focused, a what and a why, no solution.
Then 2–3 lines of evidence: what exists in the repo today, what is broken or
missing, and what the topic research found. Say whether it is a customer or a
business problem. Name what this does **not** solve.>

## 2. Who and the job
<The user this is for, and what they are trying to get done on this page. Say
which role: the one who builds, the one who approves, the one who fixes. Rarely
"all users". What they do today instead.>

## 3. What we learned about the topic
<The three to five implications from the topic research, each with its label
(Published by ControlUp / Domain / This repo / From the team / Assumption). Link to
the full page. List what is still unknown about the real product.>

## 4. Point of view
<The PM's hypothesis: what we believe the page should be and why. The riskiest
assumption behind it, and how a concept or test would prove it wrong. In one line:
"instead of <the old way>, now <the new way>".>

## 5. Success criteria
<1–3 measurable criteria, phrased so a review can check them, e.g. "an admin can
tell which devices a flow will touch before turning it on, without opening another
page". There is no analytics in this repo: state each as a hypothesis and say what
would be measured in production. Name the outcome for the IT team (time to fix,
fewer manual runs, fewer mistakes, fewer tickets).>

## 6. Scope
**Appetite:** <how much time this is worth>

**In (v1):**
- <…>

**Out of scope:**
- <…>

**Open decisions:**
- <decision> — <options> — <who decides / what would settle it>

## 7. Experience
**Entry points and exits:** <which links lead here; where the page sends the user next>

**Flow (breadboard):** <text flow: action → screen → result → next choice>

**Who decides what:** <for each step that acts on devices: the product suggests /
the product prepares and a person approves / the product acts and reports>

**The five must-covers:**
| | What the page shows / does |
|---|---|
| Permission (risk ceiling, L0–L5) | |
| Scale (one device · many · thousands; one item · hundreds) | |
| Safety (before it runs · while it runs · after) | |
| States (empty · loading · error · success · partial failure) | |
| Themes (light · dark · Pulse colors light · Pulse colors dark) | |

## 8. Layout intent
<Desktop only. The product is designed at 1920 × 1080: describe the layout intent,
not pixels, and what must still work in a narrower window.>

## 9. Build mapping
- **Reuse as-is:** <Pulse components and product components, by name, from repo-map.md and COMPONENTS.md>
- **Extend (in the system's terms):** <…>
- **Invent (only if nothing fits, flagged back to Pulse):** <… and why>
- **Not checked in Pulse yet:** <components the spec counts on that are not in COMPONENTS.md>
- **Data:** <what exists in `packages/data/src`, what needs adding>
- **Address and files:** <nav.ts, router.ts, App.tsx, new screen + stories>

## 10. Risks
<The riskiest unknown, second-order effects on other pages, dependencies, and what
could differ from the real product.>

## 11. Hand-offs
- Research direction → see the research direction (separate file or section).
- Designer handoff → see the designer handoff.

## Appendix
<Extra context, rejected options and why, sources.>
