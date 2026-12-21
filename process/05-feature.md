# Step 5: Choosing the feature

Date: 2026-12-21 · Status: ✅ done

The feature for the workshop is **Workflows → the Flows tab**: the list of flows, and
building one flow that runs a script.

## 1. The prompts

After step 4 Claude asked whether Daniel wanted to pick the feature himself or get
proposals. Daniel:

> תציע לי כיוונים

Claude proposed four directions (section 2). Daniel:

> אני לא מבין מה הצעת תחשוב שאנחנו צריכים להראות מהלך שלם של מחקר הנושא + מחקר מתחרים +
> השראות + עיצובי + קונספטים.
>
> אני אולי חשבתי על טאב wotkflows לבנות אותו אבל לא בטוח מה אתה חושב?

Claude agreed that Workflows is the better choice and proposed one slice of it (section 3).
Daniel:

> כן הולכים על Workflows טאב Flows

## 2. What Claude proposed first, and why it was dropped

Claude looked for a dead end in the product, because that is how the Guardio feature was
found (a "To do" menu item that led nowhere).

| # | Direction | What it was based on |
|---|---|---|
| 1 | Run results: which devices a script failed on, why, and running it again on those only | The Results links in the scripts table ("9 succeeded, 1 failed") open an empty page. The export also holds an unused `failed-runs-proto` folder |
| 2 | What happens after pressing Run | The Run side panel is marked "Not final", and Run shows no progress or result |
| 3 | Asking for approval to run a script above your risk level | Scripts above the user's allowed level have a disabled Run button and no way forward |
| 4 | Bundles | The "Bundles (future)" tab is empty |

Claude recommended direction 1. Daniel's answer was that the proposals were not clear, and
that the feature has to carry a whole process: topic research, competitor research,
inspiration, design, and concepts. All four directions are small pieces of one screen.
There is little to research about competitors for "a run results view". They were dropped.

## 3. Decision

| Decision | Chosen | Why |
|---|---|---|
| Area | Workflows | Daniel's idea. It has material for every stage of the process: a real topic to study (automation for IT teams), many products that build automated flows, many well-known and different ways to build one, and room for concepts that differ in kind |
| Slice | The **Flows** tab only: the list of flows, and building one flow that runs a script | Workflows is five tabs. That is a product area, too much for a workshop. The other four tabs stay placeholders |
| Tie to what exists | A flow runs a script from the Scripts library | The repo already has scripts, devices and risk levels. ControlUp's own menu has a "Scripts (Future)" tab under Workflows, so scripts are meant to connect there |

## 4. What the repo holds for Workflows today

- The side menu has **Workflows** with five tabs: Overview, Flows, Templates, Forms and
  Scripts (Future) (`packages/data/src/nav.ts`). An older menu inside the export's compiled
  code has four, without Scripts (Future). All five open the placeholder page.
- Settings has a "Workflows" item under Product Setting. It is a placeholder too.
- The export has **no design** for any Workflows page. Everything on the Flows tab will be
  made here.
- Pulse has **no canvas or node-and-connector component**. It has `Stepper`, `Wizard`,
  `Timeline`, `Card`, `Accordion`, and icons named `Workflows` and `GraphNodes`. A concept
  that uses a canvas would have to build it; a concept made of steps can be made from Pulse.
- There is no flow data in `packages/data/src`. It will be added there.

## 5. Open

- How Workflows works in ControlUp's real product is not known from the files. The research
  step will check what is published. Daniel can also ask the ControlUp designer what a flow
  is for them and whether a design already exists.
- The steps that follow mirror Guardio: build the skills, run them on the feature, three
  concepts, the presentation. The list is in [README.md](README.md) and can change as we go.
