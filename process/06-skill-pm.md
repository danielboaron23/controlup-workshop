# Step 6: Build the PM skill

Date: 2026-12-21 · Status: ✅ done

## Reference: how the Guardio PM skill was made

Before starting, Claude read the Guardio build so this one matches it in method and level.

- Built with `/skill-creator`: clarify → study the source → scaffold → write → validate
  and package → install in `.claude/skills/`.
- Daniel's prompt asked for a PM that writes specs and PRDs, helps think through new
  features and screens, is connected to the code, the design system and the repo, and
  asks questions first. Source to learn from: https://github.com/RefoundAI/lenny-skills
- Result: `guardio-pm/` with `SKILL.md`, `references/` (repo-map, frameworks,
  notion-board) and `assets/` (PRD, 1-pager brief, research direction, designer handoff).
- Its fixed rule was "every page covers the four user states". Its Notion board was
  "Guardio · Product Specs".

## What the ControlUp PM skill has to connect to

- The product: `apps/web` (Vite, React, plain CSS). One built area, Library → Scripts.
  Every other page is a placeholder.
- Pulse: the compiled kit in `packages/ui-kit`, with `COMPONENTS.md` as the list of
  components whose props were checked.
- Data: `packages/data/src`: scripts, devices, the menu, and the risk ladder (L0–L5)
  with the user's risk ceiling.
- The original design export in `reference/canvas-export/`, with the designer's notes.
- `CLAUDE.md`, which did not exist in Guardio when its PM skill was built.
- Not in the repo: how the real ControlUp product works outside the Scripts area.

## 1. The prompt

Claude asked whether to start from the prompt Daniel wrote for Guardio or from a new one.
Daniel:

> תתחיל עם הפרומפט מ-Guardio

So `/skill-creator` ran with the Guardio prompt, word for word:

> i want to be a product manager that will help me create specs or PRDs and help me think about new features and new screens I want to build in this project. It will be connected to the code structure, the design system, and every context we have in this  repo. The main reason: help me characterize and make better decisions about the pages I want to create.  the method will be taken from this repo https://github.com/RefoundAI/lenny-skills.git Ask me questions to clarify my idea. This skill will live on this project.

## 2. Clarifying questions and answers

Before asking, Claude:

- Read the whole Guardio PM skill (670 lines in 8 files).
- Cloned lenny-skills. It is the same version used for Guardio: 2.0, 76 skills, commit
  `13598cc`, 2026-07-15, MIT.
- Searched Daniel's Notion for "ControlUp". There was no board.

Three questions, asked together (in Hebrew):

| # | Question | Options offered | Daniel chose |
|---|---|---|---|
| 1 | In Guardio the PM produced four things. This time you also asked for "topic research". Who does it? | The PM, before the spec (recommended) · The design research skill · No topic research | **The PM, before the spec** |
| 2 | In Guardio every spec also went to a private Notion board. There is no ControlUp board. What do we do? | A new private board (recommended) · No Notion · I have an existing board | **A new private board** |
| 3 | In Guardio you chose four lenses, and one was "consumer behavior", which does not fit a product for IT teams. Which lenses go into the ControlUp skill? (multi-select) | PRD core (writing-prds, evaluating-trade-offs) · Scoping and prioritization (roadmap-prioritization, shipping-velocity) · Idea validation (idea-validation, product-experiments) · Trust, control and differentiation (ai-native-ux, competitive-strategy, positioning) | **All four** |

Question 1 exists because of what Daniel said when choosing the feature: the process has
to show topic research, competitor research, inspiration, design and concepts. Guardio
had no topic research step.

Three things Claude decided without asking, because Guardio already answered them: the
skill is written for Daniel and for participants; it talks in the user's language and
writes files in English; it does not design pixels.

## 3. What was made

**The skill**, `.claude/skills/controlup-pm/`, scaffolded with the skill-creator's
`init_skill.py`:

```
controlup-pm/
├─ SKILL.md                       when it triggers, who it talks to, 8 rules, the five must-covers, 9-step workflow
├─ references/
│  ├─ repo-map.md                 what to read in this repo: screens, Pulse, tokens, data, risk levels, addresses, the export, dead ends
│  ├─ topic-research.md           how to research a topic: sources in order, labels, citing, what is left to design research
│  ├─ frameworks.md               lenny-skills 2.0 distilled into 4 lenses + "choosing between options", with credit
│  └─ notion-board.md             the board: schema, read / create / update, what to do without access
└─ assets/
   ├─ topic-research.md           new: the one-page topic research
   ├─ prd-template.md
   ├─ brief-1pager.md
   ├─ research-direction.md
   └─ designer-handoff.md
```

895 lines in 10 files.

**The Notion board**, "ControlUp · Product Specs", a private database at the top of
Daniel's workspace: https://app.notion.com/p/43df0d817dc481f58571e49d89d9f564
Fields: Name, ID (`CUP-n`), Stage (Idea → Topic research → Shaping → Design research →
Design → Done), Area, Risk levels, Priority, Success, Spec file, Created. It is empty.

## 4. Decisions and why

| Decision | Why |
|---|---|
| Name `controlup-pm` | Same pattern as `guardio-pm` |
| Topic research is step 3 of the workflow, before the clarifying questions | Daniel's answer to question 1. The questions are better once the topic is understood |
| Topic research is its own file, `docs/research/<feature>/topic.md` | It has sources and can be long. The spec carries only its implications. The design research step will write into the same folder |
| Every finding has a label: Published by ControlUp, Domain, This repo, From the team, Assumption | The repo shows one area of the product. Without labels, a guess about the real product reads like a fact |
| "Never describe the real ControlUp product from memory" | Same reason. What is not in a source becomes a question for the team |
| "A participant knows the real product better than you do" | In Guardio the participants were also the product's designers, but the repo covered the whole app. Here it covers one tab |
| Unpublished things the user says are not written to a file or a card without asking | The repo is public |
| The topic research lists other products by name only | Looking at their screens is the design research step. This keeps the two steps from doing the same work |
| The fixed rule is "five must-covers": permission, scale, safety, states with partial failure, themes | Guardio's rule was the four user states. This product has no user states. Its backbone is the risk ladder and the fact that an action runs on other people's computers |
| The third lens is new: trust, control and differentiation | Daniel's answer to question 3. Distilled from three lenny-skills that were not used in Guardio |
| The other three lenses keep Guardio's content, with ControlUp examples | Same source version. Only the examples had to change |
| No mobile section in the templates | The repo is desktop only |
| The PRD has a "Not checked in Pulse yet" line | Pulse is a compiled kit. A component that is not in `COMPONENTS.md` may not work the way a spec assumes |
| Notion: same rules as Guardio | The repo file is the source, the card is the copy, writing happens after approval, and a participant without access skips it |

## 5. Feedback rounds

None. Daniel approved the skill as built ("מאשר, שלב 7"). Changes may still come after the
first real run in step 9; they will be logged there.

## 6. Evidence

- Source: https://github.com/RefoundAI/lenny-skills (version 2.0, commit `13598cc`,
  2026-07-15), MIT
- Board: https://app.notion.com/p/43df0d817dc481f58571e49d89d9f564
- `quick_validate.py`: "Skill is valid!"
- `package_skill.py` built `controlup-pm.skill`. It was written to the session
  scratchpad, not to the repo, because the skill already lives in `.claude/skills/`.
- All links between the skill's files were checked by script: none missing.
- Board read check: a search of the board by its data source address works and returns
  nothing, as expected for an empty board.

## 7. What did not work

- The first validation failed: the description was 1,095 characters and the limit is
  1,024. It was shortened to 945 by removing repeated triggers.
- The first draft of the repo map described what ControlUp is in general terms. That
  came from memory, not from the repo, which is what the skill's own rule forbids. The
  paragraph was rewritten to say only what the repo shows.
- The skill has not been run yet. Whether it triggers on the right words and whether the
  topic research step works with the web tools a participant has is tested in step 9.
