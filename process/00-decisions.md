# Step 0: Decisions and setup

Date: 2026-12-20 · Status: ✅ done

## Where this came from

Daniel runs "Claude Code for Designers" workshops. For Guardio he had a practice repo
(`guardio-workshop`): the product, its design system in Storybook, and a documented process
that ended in a presentation. He received a folder of design files from ControlUp and wants
the same thing for them.

## 1. The prompts

Daniel's first message, with the export folder open:

> אתה מבין מה יש פה בתייקיה הזאת ? זאת חברה שאני צריך לבנות לה פרויקט כמו שעשינו לחברת
> guardio בתייקית guardio-workshop בוא תעבור על הכל בלי לעשות כלום כרגע ותראה מה אתה מבין
> ומה אנחנו צריכים להתחיל לעשות לפני

Claude read the folder and the Guardio repo without changing anything, and came back with
what the folder is, what the Guardio project had, and two layers of work: the workshop repo,
and then the process (skills → feature → concepts → presentation). Daniel's second message:

> אנחנו נעשה את שניהם אבל לאט לאט שלב שלב לדעתי. הריפו יהיה public הכל טוב אני רוצה לבנות
> את הrepo שלב שלב בדיוק כמוש עשינו .. יהיה את המוצר + הדיזיין סיסטם שלהם בסטורי בוק.
> הפיצ׳ר שנבנה אני יראה איפה זה אחרי שהמוצר יעלה האם אתה מבין?

Claude answered with five steps (foundation, the rest of the screens, Storybook, workshop
kit, then the feature). Daniel's third message:

> כן ושהכל יהיה רשום שם מה שאתה מתעד באנגלית לא יודע כי הסדנא באנגלית תתחיל עם כל השלבים
> שעשית ותעצור בשלב 5 נראה לי זה הגיוני מה אתה חושב?

## 2. What the source is

The folder `Scripts (Tal's original file design)-project` is an export from a design canvas.
It is kept untouched in [`reference/canvas-export/`](../reference/canvas-export/).

| In the export | What it is |
|---|---|
| Six `.dc.html` files | Six artboards, each 1920 × 1080, each a working page |
| `canvas.json` | Where each artboard sits on the canvas, and the designer's notes |
| `ds/pulse/` | **Pulse**, ControlUp's design system: the compiled component kit (one 5.9 MB script, split in two parts), its stylesheet, and `tokens.json` |
| `inner-page/`, `script-library-app/`, `run-panel-proto/`, `failed-runs-proto/` | Compiled code and stylesheets the artboards use |
| `_runtime/` | The code that runs the artboards in a browser. Not part of the design |

The six artboards and the designer's status note on each:

| Artboard | Note in `canvas.json` |
|---|---|
| Library / Scripts | ✅ Ready for dev |
| Library / Scripts, empty | ✅ Ready for dev |
| Delete confirmation | ✅ Ready for dev |
| Import from ControlUp library | ✅ Ready for dev |
| Run side panel | Not final |
| New script | Not final |

The artboards are not plain HTML. They are written in the canvas tool's own template
language and are run by `_runtime/support.js` on top of React 18.3.1. So they could not be
copied into a project as they are. The screens had to be rebuilt as ordinary React code that
uses the same Pulse kit.

## 3. Decisions

| Decision | Chosen | Why |
|---|---|---|
| Scope | Both layers: the repo first, then the process and presentation | Daniel: "אנחנו נעשה את שניהם אבל לאט לאט שלב שלב" |
| Order | Step by step, the same as Guardio | Daniel: "בדיוק כמו שעשינו" |
| What the repo holds | The product, and ControlUp's design system in Storybook | Daniel's words |
| The feature | Chosen by Daniel **after** the product is running | Daniel: "אני יראה איפה זה אחרי שהמוצר יעלה". Claude does not propose one before then |
| Visibility | A public GitHub repo | Daniel: "הריפו יהיה public" |
| Language | English everywhere: UI, code comments, docs, this log, the setup guide | Daniel: the workshop is in English. This differs from Guardio, where the setup guide was in Hebrew |
| Where to stop | After step 4, before step 5 | Daniel's third message |
| The export | Copied into `reference/canvas-export/` and never edited | It is the reference every screen is compared against |
| When to publish | The GitHub repo is created last, after everything is checked locally | Claude's proposal. A public push is hard to take back, so it comes after the checks |

## 4. Architecture

The Guardio repo was the model, without the mobile app.

| Choice | What | Why |
|---|---|---|
| Layout | A pnpm workspace: `apps/web`, `packages/ui-kit`, `packages/data` | Same as Guardio. Product, design system and content are separate folders, so a change is easy to place |
| App | Vite, React 18.3.1, TypeScript | React 18.3.1 exactly, because the compiled Pulse kit was built against it |
| Pulse | A package named `@cu/ui-kit` | The export's own code imports Pulse under that name. Using the same name means code written in the workshop imports the way ControlUp's code does |
| Styling | Plain CSS with Pulse's CSS variables. No Tailwind | Pulse already ships its tokens as CSS variables. A second styling system would compete with it |
| Content | A `@controlup/data` package of mock data | Same as Guardio. Designers change content without touching components |
| Addresses | A small hash router with no library | Six screens. Every state has an address, so it can be opened directly and shown in Storybook |
| Storybook | In `apps/web`, version 10 | Same as Guardio. It reads the same components and tokens as the product |
| Ports | Product 5190, Storybook 6026, setup guide 9124 | Different from Guardio's (5180, 6016, 9123), so both projects can run on one machine |

## 5. Open

- The feature was chosen on 2026-12-21: Workflows → the Flows tab. See [05-feature.md](05-feature.md).
- Whether participants only clone the repo, or also push branches and open pull requests.
  The setup guide covers cloning only. See [04-workshop-kit.md](04-workshop-kit.md).
- Which Claude account participants sign in with.
