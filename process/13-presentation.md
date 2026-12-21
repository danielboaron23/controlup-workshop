# Step 13: The presentation

Date: 2026-12-21 · Status: ✅ done, approved by Daniel, and published

## 1. The prompts

Daniel approved concepts B and C and asked for the next step:

```
מאשר, שלב 13
```

(Approve, step 13.) While Claude was reading how the earlier presentation had been made,
he sent a second message that set what this one is:

```
אני רוצה מצגת באנגלית עם ראשי פרקים מסודרת ומחולקת נכון שמסבירה את כל תהליך העבודה שלי לא חופרת מדי וגם את כל הפרופמטים לדוגמא מחולקין בדיוק כמו שעשינו המצגת הזאת מאוד מאוד חשובה 1
```

In short: a presentation in English, with chapter headings, ordered and divided properly,
that explains the whole work process without going on too long, and with all the prompts as
examples, taken apart exactly the way we did it before. And: this presentation is very
important.

## 2. Inputs

- The process log, `process/00` to `12`: the prompts, the questions and answers, the
  decisions, the dead ends, the screenshots.
- The skills and the agent in `.claude/`, the spec in `docs/specs/`, the research deck and
  its references in `docs/research/workflows-flows/`.
- The three concepts in the product: `#/workflows/flows/a`, `/b`, `/c`.
- The presentation of Daniel's earlier workshop, as the reference for format and level. Its
  log says what worked there: a deck engine with steps inside a slide, and the slide he
  asked for by name, "one prompt, seven parameters".

## 3. Clarifying questions and answers

None were asked. Daniel's second message answered the two questions that were open:
English, and one ordered deck. Four things were decided without asking, and are listed in
section 5 so he can change them: where the deck lives, that it is one deck and not a hub of
several, that the concepts are shown live, and that the earlier workshop is not named.

## 4. What was made

**`docs/presentation/`**: one deck, 37 slides, seven chapters, in English, in Pulse's
colors and font.

![The chapters](assets/13-deck-chapters.jpg)

| # | Chapter | Slides | What it says |
|---|---|---|---|
| | Opening | 2 | The title, and the whole process on one slide |
| 01 | The foundation | 4 | The product from the export, Pulse in Storybook, the rules in `CLAUDE.md` |
| 02 | Choosing the feature | 2 | Four small ideas dropped, Workflows → Flows chosen, and why |
| 03 | Building the skills | 9 | How a skill is built, both skill prompts taken apart, the questions, what came out, why the third skill was not built |
| 04 | The PM run | 4 | The run prompt taken apart, the finding that changed the framing, the questions and the spec |
| 05 | Design research | 5 | The run prompt taken apart, the references, the verdict, the three directions |
| 06 | Three concepts | 9 | The design prompt taken apart, the gate, what is shared, A, B and C, side by side, and live |
| 07 | Takeaways | 2 | Six things to take, and the three commands to run on your own feature |

A rail at the top always shows the seven chapters and marks the one you are in. A click on
a chapter, or the keys 1 to 7, jump to it.

### The five prompts, taken apart

Every prompt that moved the process is on its own slide, word for word, with the same seven
parameters beside it: Persona, Purpose, Triggers, Context, Method, MCP & tools, and what
"done" is. Each press of → lights one parameter in the prompt and in the list, and a line
under the slide says what it is. The parameters the prompt did not have appear at the end
as green "+" lines, each with where it came from.

![A prompt, taken apart](assets/13-prompt-map.jpg)

| # | The prompt | In the prompt | Not in it, and where it came from |
|---|---|---|---|
| 1 | `/skill-creator`, the PM skill | Persona, purpose, triggers, context, method | Tools and "done": from Daniel's answers to questions 2 and 1 |
| 2 | `/skill-creator`, the research skill | Persona, purpose, tools, method, "done" | Triggers and context: not in the answers. Claude took them from the repo |
| 3 | `/controlup-pm`, the run | Persona and trigger (the command), purpose, method, "done" | Context and tools: already in the skill |
| 4 | `/controlup-design-research`, the run | Persona and trigger, purpose, context | Method, tools and "done": already in the skill |
| 5 | `/senior-product-designer`, the run | Persona and trigger, purpose, context, tools, "done" | Method: in the skill and in `CLAUDE.md` |

The point the five slides make together: the two skill prompts each missed two of the
seven, and the questions and the repo filled them in. Once a skill exists, a run prompt is
two or three sentences, because most of the seven moved into the skill.

### Files

| File | What it is |
|---|---|
| `docs/presentation/index.html` | The deck: the slides, in order, with the chapters marked |
| `docs/presentation/deck.css` | The styles. Pulse's token names with the light-theme values copied in; sizes in units of the slide's height, so it holds on any screen |
| `docs/presentation/deck.js` | The engine: moving between slides, steps inside a slide, the chapter rail, the prompt slides, the live previews |
| `docs/presentation/img/` | Nine screenshots copied from `process/assets/` |
| `docs/app/` | The product, built for static hosting, so the deck can show the three concepts live. Made by `pnpm --filter web build:docs`. 7 MB |
| `process/assets/13-*.jpg` | Three screenshots of the deck |
| `CLAUDE.md` | Where the deck is, how to open it, and that `docs/app` is generated |

To open it: the `setup-guide` entry in `.claude/launch.json` serves `docs/`, so the deck is
at http://localhost:9124/presentation/. Keys: → next, ← back, 1–7 chapters, N speaker
notes, Home and End.

## 5. Decisions and why

| Decision | Why | What was rejected |
|---|---|---|
| One deck with chapters | Daniel's second message asks for one ordered presentation with chapter headings | A hub of four tabs with two decks and two comparison pages, as in the earlier workshop |
| The chapters are always on screen | "Chapter headings" should hold while presenting, not only on divider slides. The rail also makes it easy to jump when someone asks a question | Divider slides only |
| Every prompt on its own slide, with the same seven parameters | His words: taken apart exactly the way we did it. The same seven on all five slides is what lets them be compared | A different breakdown for the run prompts |
| The run prompts light several parameters in one press | A run prompt has three or four parts. Seven presses each would be the "going on too long" he asked to avoid. The two skill prompts keep seven presses | Seven presses on every prompt slide |
| "From the skill" instead of "added" on the run prompts | In the skill prompts the missing parameters were added by answers. In the run prompts nothing was missing: the skill already had them. The label says which | One label for both |
| The prompts are checked against the log by a script | "Word for word" has to be true, typos and double spaces included | Checking by eye |
| What Daniel said in Hebrew is given in English, and marked as "in short" | The deck is in English. A translation in quotation marks would look like his words. Only the English prompts are quoted | Hebrew on the slides; unmarked English quotes |
| The concepts are shown live, from `docs/app` | "Not mockups" is the claim of chapter 6, and the last slide of the chapter proves it. The build script already existed in the repo | Screenshots only |
| The live slide shows previews that open in a new tab | A live app inside a slide takes the keyboard, and the arrows stop moving the deck | Clicking inside the slide |
| The earlier workshop and its client are not named | The deck is for ControlUp's team. It says "an earlier project" | Naming it |
| Short text, big type | "Not going on too long". Most slides are a title, three or four short things, and one picture | The level of detail of this log |
| In `docs/presentation/`, next to the setup guide | GitHub Pages already serves `docs/`, so one push publishes it at the same address as the guide | A separate repo |

## 6. Feedback rounds

**Mid-step:** the second message in section 1. It arrived before anything was built, and
changed the plan from a hub with several parts to one deck.

**After the deck was shown:** Daniel approved it as it is:

```
מאשר
```

(Approve.) No changes were asked for.

**Publishing:** Claude asked whether to commit steps 5 to 13 and push them, and said what
that makes public. Daniel:

```
כן, לפרסם
```

(Yes, publish.)

## 7. Evidence

- **The prompts:** a script took each of the five prompts out of the deck and compared it
  with the text in `process/06`, `07`, `09`, `10` and `11`. All five are the same, character
  for character.
- **Every slide was looked at** in the browser at 1600 × 900.
- **Fit:** a script walked all 37 slides, with every step of the prompt slides shown, and
  looked for anything outside the slide, anything cut inside a card, and any image that did
  not load. Nothing, at 1280 × 720, 1440 × 900, 1600 × 900, 1920 × 1080, 1024 × 768,
  2560 × 1080 and in the narrow browser pane (854 × 847).
- **Moving:** → and ← step through a prompt slide before the deck moves on. Going back into
  a prompt slide starts at its last step. 3 and 7 jump to those chapters, and so does a
  click on the rail. The first and last slides do not wrap. A click on the prompt card goes
  forward from either half. N shows the notes.
- **Live:** the three previews render the built product at concept A, B and C.

  ![The three concepts, live in the deck](assets/13-concepts-live.jpg)

- **No console errors.**
- `pnpm check` passes.
- A search of the deck for the earlier client's name finds nothing.

## 8. Published

Steps 5 to 13 went to `main` as four commits, one per stage of the process, and GitHub
Pages built them:

| What | Where |
|---|---|
| The presentation | https://danielboaron23.github.io/controlup-workshop/presentation/ |
| The three concepts, live | https://danielboaron23.github.io/controlup-workshop/app/#/workflows/flows/a |
| The research deck | https://danielboaron23.github.io/controlup-workshop/research/workflows-flows/ |
| The setup guide (as before) | https://danielboaron23.github.io/controlup-workshop/ |

Before the push, the files were searched for keys, passwords, private email addresses and
paths on Daniel's computer: none. `docs/BRIEF.md` stayed out, and its address answers "not
found".

After the push: every page and file of the deck answers at the public address, the deck has
its 37 slides there, the three live previews render the product, the font loads, no image
is broken, there are no console errors, and the links on the last slide to the spec and the
process log on GitHub open.

## 9. What did not work

- **The first layout was half empty.** Cards were stretched to fill the slide, with two
  lines of small text at the top of each. The content is now centered as one block under
  the title, and all the type is about 17% bigger.
- **The three research images had three heights.** They now share one frame, cut from the
  top left.
- **The browser kept the old stylesheet** after an edit, so one check showed the old sizes.
  Fixed by forcing a reload of the file.
- **One batch of screenshots came back in a different order than the calls.** The slide it
  missed was shot again.
- **A row of the comparison table had an empty cell** (concept B, above your risk level).
  Filled in.

**Not done, and not checked:**

- **`docs/app` is a copy.** It is the product as it was built today. After a change to the
  product, `pnpm --filter web build:docs` has to run again, or the deck shows the old one.
  It adds 7 MB of generated files to the repo.
- **Not seen on a projector**, and not presented out loud. The timing is a guess: about 30
  to 40 minutes.
- **Speaker notes are on five slides only**: the cover, the method slide and three of the
  prompt slides.
- **The font comes from Google Fonts.** Without a network the deck falls back to the
  system font.
- **One more public page with others' screenshots.** The research slide shows three
  reference images (ControlUp and Nexthink documentation, and Klaviyo by way of Mobbin),
  with a credit line. They are already public in the research deck.
- **The numbers on the slides are the log's numbers.** They were copied by hand from
  `process/`, and checked once against it.
