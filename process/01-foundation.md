# Step 1: Foundation. Pulse loads, the first screen runs

Date: 2026-12-20 · Status: ✅ done

## 1. The prompt

There was no separate prompt for this step. It is the first of the steps Daniel approved in
[step 0](00-decisions.md):

> תתחיל עם כל השלבים שעשית ותעצור בשלב 5

## 2. The risk this step had to clear

Before starting, Claude told Daniel that this step was the technical risk of the whole
project. Pulse arrives in the export as one compiled script, made to be loaded by the
canvas tool's own runtime. Nobody had shown that it runs inside an ordinary React project.
If it did not, there would be no "real Pulse" in the repo, only an imitation.

It runs. The rest of this file is how.

## 3. What was made

**The workspace**

| Path | What |
|---|---|
| `package.json`, `pnpm-workspace.yaml`, `.npmrc`, `.gitignore` | The pnpm workspace. Scripts: `pnpm web`, `pnpm storybook`, `pnpm tokens`, `pnpm build`, `pnpm check` |
| `reference/canvas-export/` | The export, copied as it is |

**Pulse as a package: `packages/ui-kit`**

| Path | What |
|---|---|
| `scripts/build-vendor.mjs` | Joins the two parts of the compiled kit from the export into `vendor/cu-ui-kit.js` and copies its stylesheet |
| `src/react-globals.js` | The kit expects React on `window`. This puts it there before the kit loads |
| `scripts/build-exports.mjs` | Loads the kit once and writes `src/index.js` (310 named exports), `src/index.d.ts`, and `src/props.json` (every component, its parts, the 463 icon names, and the prop names that could be read out of the compiled code) |
| `scripts/extract-tokens.mjs`, `scripts/build-tokens.mjs`, `tokens.json`, `dist/tokens.css` | The tokens. See section 4 |

**Content: `packages/data`**

Scripts, devices, the library of importable scripts, risk levels, the menu, the account, and
the defaults for the New script form. All of it is taken from the export.

**The app: `apps/web`**

| Path | What |
|---|---|
| `src/shell/` | The frame around every page: top bar, side menu, account menu with the theme switch, the AI Assistant panel |
| `src/router.ts` | Which address shows which screen |
| `src/components/` | `PageHeader`, `RiskBadge`, `TagOverflow`, `CodeView` |
| `src/screens/library/` | The Scripts tab: the table, its toolbar, its row menu |

## 4. Decisions and why

**Generated files are committed.** `vendor/`, `dist/tokens.css`, `src/index.*` and
`props.json` are produced by scripts, and they are in git anyway. A participant runs
`pnpm install` and `pnpm web`, and it works. There is no build step to forget.

**The types are loose on purpose.** The export has no type definitions for Pulse. Inventing
them would look precise and be wrong. Every component is typed as "accepts any props", and
`COMPONENTS.md` lists the props that were actually tried.

**The AI Assistant panel is not rebuilt.** In the export it is compiled code with no
readable source. It is wrapped as it is (`src/shell/vendor/`). If the feature Daniel chooses
touches the assistant, it will have to be rebuilt then.

**The tokens: the export's file was not the source of truth.** This was the main finding of
the step, and it did not go right the first time.

1. The plan was: read the export's `ds/pulse/tokens.json`, generate a stylesheet of CSS
   variables from it, and load it after the kit's own stylesheet, so that editing
   `tokens.json` changes the product.
2. The first version did that. The screen changed color. A check of every token in the
   browser showed that between 109 and 131 values per theme no longer matched what the
   export renders. The whole slate palette was among them.
3. The cause: the export's `tokens.json` is out of date compared with the compiled kit. In
   the export this does not show, because the file's values are loaded at the lowest
   priority and the kit's own values win. Loading them at a higher priority made the stale
   values win.
4. The fix: `extract-tokens.mjs` rebuilds `tokens.json` from the kit's stylesheet, which is
   what the product is really drawn with. It keeps the names, groups and usage notes from
   the export's file. `build-tokens.mjs` then writes `dist/tokens.css` from it.
5. The check after the fix: 776 tokens in 4 themes, the computed value with the generated
   layer against the kit alone. **0 differences.** The layer changes nothing until someone
   edits `tokens.json`, and then exactly that token changes.

What the rebuilt `tokens.json` holds: 663 colors, 31 spacing values, 7 radii, 13 border
widths, 43 shadows, 19 text styles. Twelve token names from the export's file do not exist
in the kit at all and were dropped.

## 5. Feedback rounds

None. Daniel has not seen this step yet.

## 6. Evidence

![Library / Scripts](assets/01-library-scripts.jpg)

- The product at `#/library/scripts` and the export's artboard were opened side by side at
  1920 × 1080. Position, size, font and color of about 45 landmarks were read from both.
  They are identical, apart from a 2-pixel difference in the page width of the export's own
  frame.
- No errors in the browser console.
- `tsc` reports no type errors.

## 7. What did not work, and what is open

- **The first token layer was wrong**, as described above.
- **The Claude app could not start the servers in this session.** The app reads
  `.claude/launch.json` from the folder the session was opened in. This session was opened
  in the export folder, which must stay untouched. The servers were started from the
  terminal instead. The same commands are in `.claude/launch.json`; starting them through
  the app is still to be tried in a session opened in the repo folder.
- **Things that are the same as the export, and look like bugs:**
  - The date range in the toolbar reads "Dec 13 - Now" and changes to an explicit end time
    if the page stays open. The export does the same.
  - The AI Assistant greets "Lee", while the signed-in user is Joe Smith.
- **One deliberate difference from the export.** Line numbers in code blocks use the token
  `--color-text-standard-tertiary` in the export. That token does not exist in the kit, so
  the color silently fell back to the surrounding text color. The repo uses
  `--color-text-standard-secondary`, which exists.
- **Prop names are partial.** They are read from compiled code. Some components show none.
