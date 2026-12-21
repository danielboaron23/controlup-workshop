# Step 9: Run the PM skill on the Flows tab

Date: 2026-12-21 · Status: ✅ done

## The prompt

In Guardio, Daniel typed the opening prompt himself. Here Claude offered one and Daniel
chose to use it ("תריץ עם ההצעה שלך"):

```
/controlup-pm I want to build the Flows tab under Workflows and I need your help with it. First help me understand the topic and how it works in ControlUp today, then how the competitors do it, and what is the best way to build it.
```

## What the skill did

| Skill step | What happened |
|---|---|
| 1. Frame | The idea in one line: a Flows tab with the list of flows and a way to build a flow that runs a script. The Notion board was empty, so there was no earlier card |
| 2. Ground | The repo has the Workflows menu item with five tabs and a placeholder behind each; no flow data; no Workflows design in the export; no canvas component in Pulse |
| 3. Research the topic | 5 web searches on ControlUp, 5 on other products, and 3 reading passes over 13 ControlUp pages (documentation, release notes, blog posts). Saved to [docs/research/workflows-flows/topic.md](../docs/research/workflows-flows/topic.md) |

## The finding that changed the framing

**ControlUp already has this feature, and it is documented in public.** Workflows was
released in February 2025. Its Flows tab has a list with ten published columns and a
drag-and-drop builder with a node library, a canvas and a settings panel. Until this step
the repo's view was "the menu item exists and nothing is designed". The feature is therefore
not an invention: it is this repo's version of a tab that exists, and the question is where
it should be better.

What was **not** found in anything published: how a flow picks its devices, what a run
shows when a script works on some devices and fails on others, and any link between a
script's risk level and a flow. The repo's Scripts library is built around risk levels, so
this is the likely place for the workshop's design to add something.

## What did not work

- The permissions page is long, and the reading tool returned its Workflows rows as a
  summary. They are marked in the topic page as not checked word for word.
- No page that was read explains how a flow chooses its target devices. It is listed as a
  question for the team.
- The landscape (Nexthink, Ivanti, Tanium, Omnissa, Intune) was read as search summaries
  only. That is by design: looking at their screens is step 10.

## The decision after the research

Claude asked how to treat the fact that the tab exists, and recommended building on it.
Daniel:

> בונים על הקיים

## The clarifying questions

| Question | Options offered | Daniel chose |
|---|---|---|
| Who is the Flows tab designed for first? | The person who builds the flow (recommended) · the person who fixes it when it fails · the person who starts a ready flow | **The person who builds the flow** |
| What goes into the first version? | List, builder and run result (recommended) · list and builder only · list and run result, no builder | **List, builder and run result** |
| The real product builds a flow on a free canvas, and Pulse has no canvas. What does the spec assume? | Open, research decides (recommended) · a free canvas as in the product · an ordered list of steps | **Open, research decides** |
| Which ways to start a flow are in the first version? | Manual and schedule (recommended) · manual, schedule and event · all five | **Manual and schedule** |

## The spec

Saved as a draft to [docs/specs/workflows-flows.md](../docs/specs/workflows-flows.md): the
PRD, the brief, the research direction and the designer handoff in one file.

- **The problem:** an IT admin who makes a script run by itself cannot see, before
  switching it on, which devices it will touch and how risky it is, and cannot see
  afterwards on which devices it failed.
- **The point of view:** a flow is a script run that learned to repeat itself, so it shows
  what a script run shows: scripts, devices and risk before it is switched on, and the
  result device by device after.
- **Seven places where the spec departs from the published product**, each with a reason,
  in the spec's appendix. The main ones: a risk level on every flow, a device count, the
  last run counted in devices, and a check before switching on.
- **Left open on purpose:** the builder's shape, and the way forward for a user below the
  flow's risk level.

## Review and save

Claude showed the brief, the key decisions and the fields of the Notion card together, so
one approval covered both. Daniel:

> מאשר, צור כרטיס

- The spec is marked approved in the repo.
- The card **Workflows · Flows** was created on the board "ControlUp · Product Specs":
  https://app.notion.com/p/43df0d817dc481b4acf2f3f3c2cb9a4c — Stage `Design research`, Area `Workflows`, Risk levels `L0`–`L5`, Priority
  `Medium`, with the brief, the implications, the research direction, the designer handoff
  and the questions for the team inside it.

## Feedback after the first run

No changes to the skill were asked for. Things noticed while running it, for a later pass:

- The skill's first step says to ask the user what they know about the real product.
  Daniel does not work at ControlUp, so the web was the only source. With a participant in
  the room, that question comes first.
- Six questions can be answered only by the ControlUp team. They are in the spec, in the
  topic page and on the card.

## Next

Step 10: run `controlup-design-research` with the research direction from the spec.
