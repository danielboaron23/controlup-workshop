# ControlUp Workshop

A practice repo for the **Claude Code for Designers** workshop.

It contains one area of the ControlUp product, built from the design files, and ControlUp's
design system:

| | What it is | Where you see it |
|---|---|---|
| **The product** | Operations → Library → Scripts, as a web app (React) | The browser / the Preview pane in the Claude app |
| **Pulse** | ControlUp's design system, in Storybook: tokens, components, and the product's screens | The browser / the Preview pane |

The product and Storybook are built from **the same Pulse components and the same tokens**,
so a change in one shows up in the other.

> This is a workshop demo built from ControlUp's design files. It is not ControlUp's
> production code, and all the data in it is made up.

---

## 1. Before the workshop: install these

> **Step-by-step guide for participants:** https://danielboaron23.github.io/controlup-workshop/

| # | What | How | Check it worked |
|---|---|---|---|
| 1 | **Claude desktop app** | https://claude.com/download and sign in. We work in the **Code** tab. | The app opens |
| 2 | **Node.js 22.18 or newer** | https://nodejs.org (the LTS installer) | `node -v` |
| 3 | **pnpm** | `npm install -g pnpm` | `pnpm -v` |
| 4 | **Git** | Mac: `xcode-select --install`. Windows: https://git-scm.com/download/win | `git --version` |

---

## 2. Get the project

```bash
git clone https://github.com/danielboaron23/controlup-workshop.git
```

```bash
cd controlup-workshop
```

```bash
pnpm install
```

---

## 3. Run it

### In the Claude desktop app (how we work in the workshop)

1. Open the **Code** tab and choose the `controlup-workshop` folder.
2. Ask Claude: **"Run the web app and Storybook."**
   Both are already set up in `.claude/launch.json`.
3. They open in the Preview pane.

### From a terminal

```bash
pnpm web
```
The product → http://localhost:5190

```bash
pnpm storybook
```
Pulse and the product's screens → http://localhost:6026

---

## 4. Find your way around

```
controlup-workshop/
├── apps/web/          The product (React) and Storybook
│   └── src/
│       ├── screens/      The pages
│       ├── components/   Small pieces built for this product from Pulse
│       ├── shell/        The frame around every page: top bar, side menu, themes
│       └── stories/      The Storybook pages
├── packages/
│   ├── ui-kit/        Pulse, imported as @cu/ui-kit. Tokens are in tokens.json
│   └── data/          Mock data: scripts, devices, the menu, risk levels
├── reference/         The original design export, untouched
├── process/           How this repo was made, step by step
└── docs/              The setup guide for participants
```

**What is built**

| Screen | Status in the design file | Address |
|---|---|---|
| Library / Scripts | Ready for dev | `#/library/scripts` |
| Empty state | Ready for dev | `#/library/scripts?data=empty` |
| Delete confirmation | Ready for dev | `#/library/scripts?delete=GSL-100231` |
| Import from ControlUp library | Ready for dev | `#/library/scripts?import=1` |
| Run side panel | Not final | `#/library/scripts?run=GSL-100231` |
| New script | Not final | `#/library/scripts/new` |

Add the address after `http://localhost:5190/`. Every other page in the side menu shows a
placeholder: it is not designed yet.

**Themes.** Click the avatar at the top right to switch between light and dark, and to turn
"Pulse colors" on. In Storybook the same switch is in the toolbar.

---

## 5. Things to try

**Change what the product shows.** Open `packages/data/src/current-state.ts` and change
`'scripts'` to `'empty'`. The table is replaced by the empty state.

**Change the content.** Edit a script in `packages/data/src/scripts.ts`. The product and
Storybook reload.

**Change a design token.** Edit a color in `packages/ui-kit/tokens.json`, then run:

```bash
pnpm tokens
```

The product and Storybook both pick it up.

---

## 6. Working with Claude in this repo

`CLAUDE.md` holds the rules Claude follows here: use Pulse components, use tokens, check
every theme, add a story for every new component. Storybook has the same rules for people
under **How to work with the system**.

---

## 7. If something does not work

| Problem | Fix |
|---|---|
| "Port … is in use" | Another project is using the port. Stop it, or ask Claude to "free the port". |
| `pnpm install` fails | Check `node -v` is 22.18 or newer, then run `pnpm install` again. |
| `git` is not found | Install Git (step 4 in the table above), close the terminal, open it again. |
| The page is blank | Open the browser console, copy the red message, and give it to Claude. |
