# ControlUp workshop repo

A practice repo for the **Claude Code for Designers** workshop with ControlUp's design team.
It holds a working copy of one area of the ControlUp product (Operations → Library → Scripts)
and ControlUp's design system, **Pulse**, in Storybook.

It is a workshop demo built from ControlUp's design files. It is not ControlUp production
code, and all the data is made up.

The people working here are product designers, not engineers. Explain what you did in plain
words, and show the result in the browser rather than describing code.

**Language: everything in this repo is in English.** UI text, code comments, docs, the
process log and commit messages.

## Run it

| What | Command | Where |
|---|---|---|
| The product | `pnpm web` | http://localhost:5190 |
| Storybook (Pulse + the product's screens) | `pnpm storybook` | http://localhost:6026 |
| The setup guide and the workshop presentation | `python3 -m http.server 9124 --directory docs` | http://localhost:9124 and http://localhost:9124/presentation/ |

In the Claude desktop app they are set up in `.claude/launch.json` as `web`, `storybook` and
`setup-guide`.

## Where things live

```
apps/web/src/
  screens/        The pages. library/ is the Scripts tab, new-script/ is the New script page,
                  flows/ is Workflows → Flows (list, builder, run result)
  components/     Small pieces built for this product from Pulse (RiskBadge, TagOverflow, CodeView, PageHeader, StepCard)
  shell/          The frame around every page: top bar, side menu, account menu, AI Assistant panel, themes
  stories/        Storybook pages: foundations/, pulse/, product/, screens/
  router.ts       Which address shows which screen
packages/
  ui-kit/         Pulse. Imported as @cu/ui-kit. Tokens are in tokens.json
  data/           All the content: scripts, devices, the menu, risk levels (mock data)
reference/canvas-export/   The original design export. Read it, never change it
.claude/skills/   Project skills. controlup-pm: topic research and specs for a new page.
                  controlup-design-research: competitor and inspiration references, as a deck
.claude/agents/   competitive-analyst: reads the references for the research skill
process/          The log of how this repo was made, step by step
docs/             The setup guide for participants (GitHub Pages), plus specs/ and research/ written by the skills,
                  presentation/ (the workshop deck) and app/ (the product, built for the deck's live previews)
```

## Rules for any UI work

1. **Pulse first.** If Pulse has the component, use it. Never rebuild a button, input, menu,
   modal, table or badge. Read [packages/ui-kit/COMPONENTS.md](packages/ui-kit/COMPONENTS.md)
   before using a Pulse component: it has the props that were checked to work.
2. **Reuse before building.** Look in `apps/web/src/components` and in the screen you are
   changing before making something new.
3. **Tokens only.** No hex colors, no pixel font sizes, no made-up spacing. Use the CSS
   variables from Pulse: `var(--color-text-standard-primary)`, `var(--spacing-space-400)`,
   `var(--border-radius-200)`, `font: var(--font-text-body-medium-normal)`. The full list is
   `packages/ui-kit/tokens.json` and Storybook **Foundations**.
4. **Semantic color tokens, not primitives.** `--color-text-standard-secondary`, not
   `--color-gray-750`. Only semantic tokens follow the theme.
5. **Every theme.** There are four: light, dark, and the two "Pulse colors" themes. A change
   is done when it looks right in all four. Switch in the account menu (top right) or in the
   Storybook toolbar.
6. **Every new component gets a story** in `apps/web/src/stories/product/`, with all its
   states. A new screen or state gets a story in `apps/web/src/stories/screens/`.
7. **Content is data.** Text in a table, a list of options, a new script: add it in
   `packages/data/src`, not inside a component.
8. **Styling is plain CSS**, in a `.css` file next to the screen or component. No Tailwind,
   no CSS-in-JS, no inline styles except for a value that is computed.
9. **Accessibility.** Every control has a label (`aria-label` or a `<label>`). Everything
   works with the keyboard. Color is never the only way a state is shown.

## Pulse, in short

```tsx
import { Icons, PulseButton } from '@cu/ui-kit'

<PulseButton variant="standard-primary" leftIcon={Icons.Plus} onClick={add}>Add script</PulseButton>
```

- The repo has the compiled kit only: no source and no documentation. The types accept any
  prop, so a wrong prop name is not reported. Check the result in the browser.
- For a component that is not in `COMPONENTS.md`: Storybook → **Pulse components →
  Everything in Pulse** lists all of them. Try it in a story first.
- `packages/ui-kit/vendor/`, `packages/ui-kit/src/index.*` and `src/props.json` are generated.
  Do not edit them.

## Tokens

- The source is `packages/ui-kit/tokens.json`. After editing it run `pnpm tokens`, which
  rewrites `packages/ui-kit/dist/tokens.css`. The product and Storybook pick it up.
- A token change touches every screen. Do it only when the request is about the system
  itself, and say so.

## Addresses that open each state

The product uses the part of the address after `#`. These open a screen in a given state,
which is useful for checking and for screenshots:

| Address | Shows |
|---|---|
| `#/library/scripts` | The scripts table |
| `#/library/scripts?data=empty` | The empty state |
| `#/library/scripts?delete=GSL-100231` | The delete confirmation |
| `#/library/scripts?import=1` | Import from ControlUp library |
| `#/library/scripts?run=GSL-100231` | The Run side panel |
| `#/library/scripts?ceiling=5` | A user who may run scripts up to risk level 5 |
| `#/library/scripts/new` | New script |
| `#/workflows/flows/a` | Workflows → Flows: the list (concept A) |
| `#/workflows/flows/a?data=empty` | Flows: no flows yet. Also `loading` and `error` |
| `#/workflows/flows/a/FLW-1042` | The builder of one flow. `new` in place of the id is a new flow |
| `#/workflows/flows/a/FLW-1080?step=s3` | The builder with a step's settings open |
| `#/workflows/flows/a/FLW-1071?ask=1` | A flow above the user's level, with "Ask someone to switch it on" open |
| `#/workflows/flows/a/FLW-1042?view=history` | The runs of one flow |
| `#/workflows/flows/a/FLW-1042/runs/RUN-88231` | The result of one run. `now` in place of the run id is a run that just started |
| `#/workflows/flows/b/FLW-1077?step=review` | Concept B's builder at one of its four steps: `devices`, `steps`, `start`, `review` |
| `#/workflows/flows/b/FLW-1071?step=review&ceiling=5` | Concept B's review where the number of devices has to be typed |
| `#/workflows/flows/c/FLW-1055` | Concept C's builder: a flow whose try worked. `FLW-1077` is one whose try failed |
| `#/workflows/flows/c/FLW-1071?try=1&ceiling=5` | Concept C with "Try on one device" open |
| `#/workflows/flows/c/FLW-1055/runs/try` | The result of a flow's try on one device |

The Flows tab is designed as three concepts, each at its own address. They share the list
and the run result, and differ in the builder and in what it asks before a flow is on:
`a` (Always in view) asks nothing, the summary is always there; `b` (Devices first) is four
steps in a fixed order that end in a review; `c` (Prove it small) wants the flow to work on
one device first. The menu opens `a`. `?ceiling=` works on every Flows address too.

Any other page in the menu shows a placeholder: it is not designed yet. The defaults for
`data` and `ceiling` are in `packages/data/src/current-state.ts`.

## Before saying a change is done

1. `pnpm check` passes (types and lint).
2. You looked at it in the browser, in the state you changed, in light and dark.
3. No errors in the browser console.
4. If you added a component or a state, it has a story.

## What not to touch

- `reference/canvas-export/`: the original design export, kept as the reference.
- `apps/web/src/shell/vendor/`: the AI Assistant panel, compiled code from the export.
- Generated files in `packages/ui-kit` (see above).
- `docs/app/`: the product built for the presentation's live previews. It is generated: after
  changing the product, run `pnpm --filter web build:docs` to make it again.

## Known gaps

- The Run side panel and the New script page are marked "Not final" in the design file.
- The AI Assistant panel is compiled code and greets "Lee", while the signed-in user is
  Joe Smith. It came that way in the export.
- Pulse prop names are known only where they were tried. See `COMPONENTS.md`.
