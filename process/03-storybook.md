# Step 3: Storybook. Pulse tokens and components

Date: 2026-12-20 · Status: ✅ done

## 1. The prompt

Part of the same instruction as steps 1 and 2. What Daniel asked for, from his second
message:

> יהיה את המוצר + הדיזיין סיסטם שלהם בסטורי בוק

## 2. What was made

Storybook 10 in `apps/web`, on port 6026. It has 41 pages in four sections.

| Section | Pages | Code |
|---|---|---|
| Introduction, How to work with the system | Two written pages: what is here, the three layers, the rules, good prompts | `src/stories/*.mdx` |
| **Foundations** | Colors (semantic and primitives), Typography, Spacing, Radius and borders, Shadows, Icons | `src/stories/foundations/` |
| **Pulse components** | Everything in Pulse, Buttons, Badge and avatar, Text fields, Checkbox / radio / switch, Selects, Tabs and breadcrumbs, Menu, Tooltip and popover, Modal, Side panel, Table, Date picker, Side navigation | `src/stories/pulse/` |
| **Product** | Components (RiskBadge, TagOverflow, CodeView, PageHeader, PlaceholderPage) and Screens (each screen in each state from step 2) | `src/stories/product/`, `src/stories/screens/` |

- A **Theme** button in the toolbar switches all four themes, for every page.
- The Foundations pages are drawn from `packages/ui-kit/tokens.json`. Nothing is typed by
  hand, so they cannot drift from the tokens.
- The Icons page has a search and copies a name on click.
- The Screens pages render the real app at the address for that state.
- [`packages/ui-kit/COMPONENTS.md`](../packages/ui-kit/COMPONENTS.md) is the same
  information as the Pulse pages, written for Claude to read before using a component.

## 3. Decisions and why

**Examples come from use, not from documentation.** The export has no documentation for
Pulse. Every example in the Pulse section is a component used the way the design files use
it, then run and looked at. The variants and sizes listed (for example the 13 button
variants) were found by trying values in the browser and seeing which ones the kit has
styles for.

**One honest page for everything else.** Pulse has 176 components and the product uses 27
of them. "Everything in Pulse" lists all of them, marks the ones the product uses, and says
plainly that prop names are read from compiled code and are partial. A component with no
example page should be tried in a story before it is relied on.

**Pages, not one story per variant.** Each component page shows its variants together with
a line on when to use each. A designer scans a page. Only Buttons and Badge also have a
Playground with controls.

**The screens are in Storybook too.** A new state for a feature gets a story next to the
existing ones, and can be reviewed in four themes without clicking through the app.

**The same rules twice.** "How to work with the system" in Storybook is for people.
`CLAUDE.md` holds the same rules for Claude.

## 4. Feedback rounds

None. Daniel has not seen this step yet.

## 5. Evidence

| | |
|---|---|
| ![Foundations: colors](assets/03-storybook-colors.jpg) | ![Pulse components: buttons](assets/03-storybook-buttons.jpg) |

![A product screen inside Storybook, dark theme with Pulse colors](assets/03-storybook-screen-run-panel.jpg)

- All 41 pages were loaded one after another by a script in the browser. None showed
  Storybook's error screen. The script also checks that a page has text on it; the two
  Playground pages hold a single button or badge, so those two were confirmed separately.
- Looked at by eye: Introduction, Colors, Buttons, Badge (dark theme with Pulse colors),
  Selects, Table, Everything in Pulse, and two Screens pages in dark themes.
- `tsc` and the linter pass. `storybook build` completes.

## 6. What did not work, and what is open

- **The table in the Introduction page did not render.** It was written as a Markdown
  table, and this Storybook setup shows that as raw text. It was replaced by a list.
- **The overlay examples were first filed under one title.** Tooltip, Modal and Side panel
  all appeared under "Tooltip and popover". They were split into three pages.
- **The swatch grid was one column wide** on the Colors page, because of a layout rule
  added for another page. Fixed.
- **Product components and Screens were first two top-level sections.** They are now one
  section, Product, to match how the Introduction describes the layers.
- **Lint warnings that were fixed by moving code**, not by silencing them: the table's row
  and sort types moved to `table-model.ts`, and the Storybook theme wrapper moved to its
  own file. The compiled AI Assistant panel is excluded from linting, since it is not
  source code.
- **Not every page was looked at in every theme.** The automatic check loads each page in
  the light theme only.
- **The accessibility panel is installed and was not reviewed** page by page.
- **Prop tables are empty.** Storybook cannot read prop types from a compiled kit. The
  written notes on each page stand in for them.
