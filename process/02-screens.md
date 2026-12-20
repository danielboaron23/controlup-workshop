# Step 2: The rest of the screens and states

Date: 2026-12-20 · Status: ✅ done

## 1. The prompt

Part of the same instruction as step 1:

> תתחיל עם כל השלבים שעשית ותעצור בשלב 5

## 2. What was made

Five more screens and states, each rebuilt from its artboard in the export, each with its
own address.

| Screen | Address | Code |
|---|---|---|
| Empty state | `#/library/scripts?data=empty` | `EmptyScriptsTable` in `src/screens/library/ScriptsTable.tsx` |
| Delete confirmation | `#/library/scripts?delete=GSL-100231` | `src/screens/library/ScriptsOverlays.tsx` |
| Import from ControlUp library | `#/library/scripts?import=1` | `src/screens/library/ImportLibraryDialog.tsx` |
| Run side panel | `#/library/scripts?run=GSL-100231` | `src/screens/library/RunPanel.tsx` |
| New script | `#/library/scripts/new` | `src/screens/new-script/NewScriptPage.tsx` |

Also:

- `?ceiling=5` shows the table for a user who may run scripts up to risk level 5. By default
  the user may run up to level 2, and the Run button is disabled on riskier scripts.
- Every other page in the side menu opens `PlaceholderPage`: "not designed yet".
- The four themes, switched from the account menu and remembered between visits.

## 3. Decisions and why

**The screens do things, they are not pictures.** Deleting a script removes the row and the
count changes. The filters filter. Sorting sorts. "Copy link" shows "Copied!". The New
script form keeps what you type. A feature built in the workshop has to sit next to working
behavior, or it will look fake beside it.

**Nothing is saved.** There is no server. A reload brings back the original 13 scripts.

**Leaving New script with unsaved changes asks first.** The export has a "Leave without
saving?" dialog. In the product it appears when you have typed something and click anywhere
that leaves the page, including the side menu.

**The CSS was moved, not rewritten.** The export's stylesheets were split by screen into
`scripts.css`, `import-library.css`, `run-panel.css` and `new-script.css`. Where the
designer had typed a value straight onto an element, it was replaced by the token with that
value.

**"Not final" screens are built as they are.** The Run side panel and New script are marked
"Not final" in the design file. They are built to match what is there, and the README says
so.

## 4. Feedback rounds

None. Daniel has not seen this step yet.

## 5. Evidence

| | |
|---|---|
| ![Empty state](assets/02-empty-state.jpg) | ![Delete confirmation](assets/02-delete-confirmation.jpg) |
| ![Import from ControlUp library](assets/02-import-from-library.jpg) | ![Run side panel](assets/02-run-panel.jpg) |
| ![New script](assets/02-new-script.jpg) | ![Dark theme with Pulse colors](assets/02-theme-pulse-dark.jpg) |

Compared with the export at 1920 × 1080:

- **Run side panel and New script:** measured, like the Scripts screen in step 1. All
  landmarks match (40 on New script).
- **Empty state, delete confirmation, import dialog:** compared by eye, screenshot against
  screenshot. They were not measured.

Tried by hand in the browser:

- New script: change the name, click Devices in the side menu → "Leave without saving?" →
  Discard → the Devices placeholder page.
- Row menu → Delete script → confirm → the row is gone and the footer reads "Showing 12
  Results".
- Account menu → Dark, then Pulse colors → the theme changes and is still there after a
  reload.
- The AI Assistant panel opens, in a dark theme too.
- No errors in the browser console during any of it.

## 6. What did not work, and what is open

- **Tag order on New script.** The first version showed the default tags as "Cache, Teams".
  The export shows "Teams, Cache". Fixed.
- **The screenshots above are 1280 pixels wide**, scaled down from 1920. The in-app browser
  returns them at that size.
- **Not compared in every theme.** The measurements against the export were done in the
  light theme. The other three themes were looked at, not measured.
- **Keyboard and screen-reader use were not tested** beyond what Pulse's own components
  already do.
