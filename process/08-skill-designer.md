# Step 8: The designer skill

Date: 2026-12-21 · Status: ✅ decided — not built; the existing `senior-product-designer` is used

## What happened

Daniel approved step 7 with:

> מאשר, שלב 8

The plan had a third skill: a designer. In Guardio none was built, and the design steps
used Daniel's existing `senior-product-designer`. Before asking, Claude read that skill
again, to say exactly what choosing it means for this repo.

`senior-product-designer` lives in Daniel's user folder (`~/.claude/skills/`), not in this
repo. What it does:

- **Layer 1, product context:** reads `DESIGN_CONTEXT.md`, or scans the code and writes one.
- **Layer 2, the gate:** every element is tagged REUSE, COMPOSE, EXTEND, INVENT or
  PLACEHOLDER, with no silent invention.
- **Layer 3, senior execution:** all states, the flow around the screen, accessibility,
  responsive, real copy, one moment of delight.
- **Output:** working code in a repo, always with a "Design System Impact" block, and the
  result must be rendered and looked at.
- It is a conductor: for the craft it calls about 15 other skills (`ui-ux-pro-max`,
  `frontend-design`, the `interaction-*` and `design-systems:*` skills), which are also
  installed on Daniel's machine only. When one is missing it falls back to its own
  checklists.
- It has a path to "graduate" a product into its own thin skill in the repo. That thin
  skill still calls the generic one as its engine.

## The question

| Question | Options offered | Daniel chose |
|---|---|---|
| In Guardio we did not build a designer skill; we used your `senior-product-designer`. It is installed only on your machine and leans on about 15 other skills there, so ControlUp's participants will have no design step in the repo. What do we do this time? | Build a skill in the repo, `controlup-product-designer`, that stands on its own (recommended) · Use the existing skill, no build · A thin skill that calls the existing one | **Use the existing skill, no build** |

Claude recommended building, because here the participants are ControlUp's own designers
and Pulse needs rules of its own (a compiled kit, checked components, four themes).
Daniel chose to keep it the same as Guardio.

## Decision and what follows from it

- No designer skill is built. Step 8 is closed, and the next step is the PM run (step 9).
- The design step (11) uses `/senior-product-designer`. Both project skills already point
  to it: the PM's designer handoff is written to be pasted into it, and the research hands
  its three directions to "the design step".
- On its first run in this repo, `senior-product-designer` will write `DESIGN_CONTEXT.md`
  (it does not exist yet). That file will be part of step 11. The Pulse rules it needs are
  already in the repo, in `CLAUDE.md` and `packages/ui-kit/COMPONENTS.md`.
- This matches the Guardio pipeline: two custom skills and one existing designer skill.

## Open

- Participants: the repo has no designer skill, so a participant's clone has the PM and
  the research steps and not the design step. Without a design skill, Claude still follows
  the rules in `CLAUDE.md` (Pulse first, tokens only, every theme, a story per component),
  but not the gate and the checklists. If that matters for the workshop, a project skill
  can still be built later.
