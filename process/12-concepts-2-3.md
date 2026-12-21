# Step 12: Design and build concepts 2 and 3 (B · Devices first, C · Prove it small)

Date: 2026-12-21 · Status: ✅ done

## 1. The prompt

Daniel looked at concept 1, asked what the other two are, and approved:

```
מאשר, המשך ל-B ו-C
```

(Approve, go on to B and C.) The design step is the same one that started in
[step 11](11-concept-1.md), with Daniel's `senior-product-designer` skill and the same
prompt. This file is its second half: concepts 2 and 3.

## 2. Inputs

| Input | Where |
|---|---|
| Concept 1, approved with no changes | [11-concept-1.md](11-concept-1.md), `#/workflows/flows/a` |
| The designer handoff | [docs/specs/workflows-flows.md](../docs/specs/workflows-flows.md), last section |
| Directions B and C, and the risk the research named for each | [the research deck](../docs/research/workflows-flows/index.html) |
| The product context | [apps/web/DESIGN_CONTEXT.md](../apps/web/DESIGN_CONTEXT.md) |
| Pulse | [packages/ui-kit/COMPONENTS.md](../packages/ui-kit/COMPONENTS.md), the Storybook |

## 3. Clarifying questions and answers

None were asked. Both open questions were answered in step 11: which direction is which
concept, and that the three live as **three separate pages** with no switcher. So B is at
`#/workflows/flows/b` and C at `#/workflows/flows/c`.

## 4. What was made

### How the skill ran

`senior-product-designer`, Flow tier, the same run as step 11.

| Layer | What happened |
|---|---|
| 1. Product context | Loaded from `apps/web/DESIGN_CONTEXT.md` (written in step 11, same day). Updated at the end with the new patterns, gaps and decisions |
| 2. The gate | The context file said: "Concept B needs a fixed order of steps: try `Stepper` and `Wizard` before building one". `Stepper` was tried further in the story, and its behaviour written down. Every element got a tag (the table below). Nothing was invented |
| 3. Execution | States, the flow around each screen, labels and keyboard, real copy, and one moment per concept that answers that concept's own risk (see §5) |

No delegate skills were called.

### The three concepts, side by side

All three answer one question: **what does a builder have to do before a flow may run by
itself?** They share the list of flows and the run result. They differ in the builder.

| | A · Always in view | B · Devices first | C · Prove it small |
|---|---|---|---|
| The answer | Nothing. The summary is always on the page | Go through four steps in order, and end in a review | Run it on one device and see that it works |
| The shape | One open page: summary, steps, a step's settings beside them | Four steps: Devices → What runs → Start → Review | A's open page, plus a state between off and on |
| Switching on | One switch in the top bar | Only the button at the end of the review | The switch, which works only after a try that worked |
| Devices | Chosen per step | Chosen once, first, for the whole flow | Chosen per step |
| The risk the research named | The summary becomes wallpaper | The review becomes "next, next, approve" | It is slower, and one device is not 400 |
| What the concept does about it | Marks what your last change did to the summary | The button says what it does, and from L3 or 1,000 devices the number has to be typed | The try is tied to the steps: change them and it no longer counts |

### Concept B · Devices first

![B: the devices step](assets/12-b-devices.jpg)

A fixed order that starts with the question that decides how far a mistake reaches.

1. **Devices.** One device group for the whole flow, picked from a list that shows each
   group's rule, how many devices it has today and how many are offline now.
2. **What runs.** The same steps as in A, without the Start step and without a devices
   field: the heading says where they run.
3. **Start.** By hand, or on a schedule.
4. **Review.** One sentence that says what will happen, the summary, the steps, and the
   only button that switches the flow on: "Switch on for 412 devices".

![B: the review, with the number to type](assets/12-b-review.jpg)

The steps of the stepper carry what was chosen ("Devices · 96", "What runs · 1 script",
"Start · Every day at 22:00"), so the top of the page is a summary too. A step opens only
when the ones before it are finished. Going back is always allowed.

A flow that is on opens at its review, with "Switch off" in the top bar. Changing it means
going back to a step, and the change is saved from the review ("Save changes · stays on for
96 devices"). A flow above the user's level reaches the review, and its button becomes "Ask
someone to switch it on".

### Concept C · Prove it small

![C: a flow whose try worked](assets/12-c-tried.jpg)

The builder is A's. One thing is added: **the switch does not work until the flow ran on
one device and the builder saw the result.**

- "Try on one device" takes the place of Run now while the flow is off. It opens a dialog
  that picks one device that is online, and says what will run and that the rest are not
  touched.
- The result of a try is the same run page as any run, for one device, with a message that
  says what it means: it worked and the flow can be switched on for the other 95, or it
  failed and the flow stays off.
- A row under the summary shows where the flow is: Built → Tried on one device → On for 96
  devices.
- The try is about the steps that ran. Change a step, and the message becomes "You changed
  the flow since the try". A flow that is on cannot be saved with changed steps: it is
  switched off, tried, and switched on again.

![C: choosing the one device](assets/12-c-try-dialog.jpg)

![C: the result of a try](assets/12-c-try-result.jpg)

### Files

| File | What it is |
|---|---|
| `apps/web/src/screens/flows/useFlowDraft.ts` | New. The flow that is open in a builder: the copy being edited, its summary, saving, the changes to its steps, the warning before leaving. All three builders start from it |
| `…/flows/BuilderParts.tsx` | New. What every builder has around its own part: the top bar, "this flow doesn't exist", the leave dialog, a disabled control with its reason |
| `…/flows/OpenBuilder.tsx` | New. The open builder that was concept A's page. It takes an optional gate: what a concept asks before a flow is switched on |
| `…/flows/concept-a/BuilderA.tsx` | Now a few lines: the open builder with no gate |
| `…/flows/concept-b/BuilderB.tsx` | New. The four steps and the review |
| `…/flows/concept-c/BuilderC.tsx` | New. The try gate and the "Try on one device" dialog |
| `…/flows/RunResult.tsx` | A run that was a try: one device, and what it means for switching on |
| `…/flows/flow-model.ts` | `trialState`, `trialRun`, and `resolveRun` knows the run id `try` |
| `…/flows/flows-store.ts` | The tries of this session |
| `…/flows/FlowSteps.tsx`, `StepSettings.tsx` | Two options for B: no Start step, no devices field |
| `…/flows/FlowsPage.tsx`, `concepts.ts`, `flows.css` | Which builder a concept opens; the styles of B and C |
| `apps/web/src/router.ts` | `?try=1` |
| `packages/data/src/flows.ts` | A ninth flow (FLW-1077, off, with a failed try), the tries, and the devices a try can pick |
| `apps/web/src/stories/screens/Screens.stories.tsx` | 21 new screen stories: 11 for B, 8 for C, 2 for the try result |
| `apps/web/src/stories/pulse/FlowParts.stories.tsx` | `Stepper` with labels that carry a value, and with no `onChange` |
| `packages/ui-kit/COMPONENTS.md` | What was learned about `Stepper` |
| `CLAUDE.md`, `apps/web/DESIGN_CONTEXT.md` | The new addresses; the new patterns, gaps and decisions |

### The gate: where every element comes from

| Element | Tag | From |
|---|---|---|
| Top bar, breadcrumbs, name, state badge, Workflow / Run history | REUSE | Concept A, now in `BuilderParts.tsx` |
| The four steps of B | REUSE | Pulse `Stepper`, with labels that carry what was chosen |
| The list of device groups in B | COMPOSE | Pulse `RadioGroup` + `PulseRadioInput` in rows, with tokens |
| What runs, the settings of a step, Start | REUSE | `FlowSteps`, `StepSettings`, `StartSettings` from concept A |
| The review of B | COMPOSE | A sentence + `FlowSummaryStrip` + `Alert` + read-only `FlowSteps` |
| Typing the number of devices | COMPOSE | Pulse `PulseInput` + a label, in a card made of tokens |
| Back / Next footer | COMPOSE | Pulse `PulseButton`s in a bar |
| The way of C: built, tried, on | REUSE | Pulse `Stepper` with no `onChange`, so it shows a state |
| C's messages | REUSE | Pulse `Banner`: `informal`, `success`, `partial`, `notification` |
| "Try on one device" | COMPOSE | `PulseModal` + the dialog's summary + `PulseDefaultSelect` + `Alert` |
| The result of a try | REUSE | `RunResult` from concept A, plus one `Banner` |
| A wizard as its own component | not used | Pulse has `Wizard`. Not tried: see §8 |
| INVENT | none | |

## 5. Decisions and why

| Decision | Why | What was rejected |
|---|---|---|
| The three concepts share one model of an open flow (`useFlowDraft`) | So they differ only in what they ask before a flow is on, which is the question being compared. A flow built in one concept opens in the others | Three builders written apart |
| B: one device group for the whole flow | "Devices first" has no meaning if every step picks its own. It is also the shape that most flows in the data already have | Devices per step, chosen first |
| B: a flow built elsewhere with uneven devices opens at Devices, with a button that sets one group for every step | The builder says what does not fit and offers the fix, and does not change the flow by itself | Changing the flow silently on open |
| B: the review is the only place to switch on, and there is no switch in the top bar | That is direction B's bet. A switch beside the review would make it concept A | Both |
| B: more at stake, more asked. From L3, or from 1,000 devices, the number of devices is typed | It is the answer to "next, next, approve". A check that is always asked is not read; one that appears only for a heavy flow is. The number is the one fact the builder most needs to have seen | A checkbox; asking every time; typing the flow's name |
| B: the button says what it does: "Switch on for 412 devices" | The last click carries the consequence | "Confirm", "Finish" |
| B: the stepper's labels carry the choices | The top of the page becomes the summary of what was decided so far | A separate summary on every step |
| B: `Stepper` in the page, not Pulse's `Wizard` | B needs the page's own top bar (name, state, Run history) and a settings panel beside one of its steps | A wizard in a modal |
| B: messages in the review are `Alert`, not `Banner` | `Banner` keeps its text on one line and cuts it in a column this narrow | `Banner` |
| C: the builder is A's, with a gate | Direction C is not another layout. It is a rule: prove it first. Building it on A shows exactly what the rule adds | A third layout |
| C: the try is tied to the steps that ran | Otherwise a builder tries a harmless flow, then adds a restart and switches on. This is the answer to "one device is not 400": the proof is small, but it is always about what will run | A try that counts forever; a try that expires with time |
| C: changing the start (by hand, schedule) does not ask for a new try | The try proves what runs, not when | Any change asks for a new try |
| C: a flow that is on cannot be saved with changed steps | The new steps would run on every device without having run on one. The message says: switch it off, then try | Saving and switching off silently |
| C: an approval step is skipped in a try, and the dialog says so | A try is one device, run by a person who may run that script by hand. Waiting for an approver would make trying too slow to be used | Asking the approver for every try |
| C: a user below the flow's level cannot try it | A try runs the script. The same ceiling applies as for running it by hand | Letting anyone try on one device |
| C: "Try on one device" takes the place of Run now while the flow is off | Run now is disabled for a flow that is off anyway. One button in that place, and it is the next thing to do | Two buttons, one of them always disabled |
| C: the result of a try is the normal run page | One device is a run of one. The builder learns one result page | A result inside the dialog |
| The list stays shared, with no switch | The list never switched a flow on, so it does not get around B's review or C's try | A list per concept |

## 6. Feedback rounds

Daniel looked at B and C and approved: **"מאשר, שלב 13"** (approve, step 13). No changes
were asked for.

## 7. Evidence

- `pnpm check` passes: types and lint, no warnings.
- **Concept A was opened again** after its page moved to `OpenBuilder`: the builder with a
  step's settings open (`/a/FLW-1080?step=s3`) looks and works as before.
- **Concept B, clicked through** at 1600 × 900: a new flow from nothing → All Windows 11
  devices → add "Clear Teams cache" → by hand → review → the button stays disabled until
  2860 is typed → switched on → the address becomes the new flow's, the state is Active,
  "Switch off" and Run now appear. Also opened: a flow with a step that has no devices (the
  stepper does not follow a click on Review until the devices are set), a flow above the
  user's level (the button asks someone), a flow that is on and above the level (read-only).
- **Concept C, clicked through:** a flow that was never tried → "Try on one device" → run
  on SUP-DT-0012 → the result of the try → "Switch on for 96 devices" → the builder, Active,
  all three states done. Then a step was removed from the flow that is on: the message says
  the steps changed, and Save is disabled. Also opened: a try that worked, a try that
  failed and its result page, a flow above the user's level.
- **No console errors** in any of these.
- Themes: B's review, B's devices step, C's builder and the try result in light and in dark.
  In pulse-dark: B's review and C's builder. In pulse-light: B's review and C's builder.
- Storybook: two of the new screen stories and the Pulse parts story render, no console
  errors. The other new screen stories are addresses that were opened in the product.

## 8. What did not work

- **Pulse's `Stepper` was white on a dark page** in the two "Pulse colors" themes. It is
  drawn with the kit's older color variables, which those themes do not set. `flows.css`
  points them at semantic tokens, for the stepper only. Noted as a gap for Pulse.
- **`Banner` cut its text** inside B's review, which is a narrow column. The review uses
  `Alert`, and its action moved to the footer button, which is where B wants it anyway.
- **The box for typing the number was below the fold.** It sat under the steps. It moved
  up, right under the summary.
- **The placeholder of that box was the number itself**, so the field looked filled in.
  It now says "Number of devices".
- **A flow built in A with a step that had no devices** showed "Devices · 186" as done in
  B's stepper while it was not. The label now appears only when every step has the group.
- **`Wizard` was not tried.** B was built on `Stepper` because it needs the page's top bar
  and a panel beside a step. Whether `Wizard` could carry that is not known.
- **A try cannot fail in a new flow.** The data is made up, so a try works, unless it is the
  seeded failed one (FLW-1077), which keeps failing until its steps change.
- **Not done:** "You changed the flow since the try" has no address of its own, so it has
  no story: it is reached by changing a step. The keyboard path was not walked with a
  screen reader. The builders were not checked below 1600 wide. In C, a user below the
  flow's level asks someone to switch it on, and who then tries it is an open question.

## Design System Impact

- **Reused as is, new in this product:** `Stepper`, in two ways: as the steps of a page
  (B), and with no `onChange` as a display of a state (C).
- **Reused as is:** `RadioGroup`, `PulseRadioInput`, `PulseInput`, `PulseModal`,
  `PulseDefaultSelect`, `Alert`, `Banner`, `PulseButton`, and every part of concept A.
- **Composed in the product:** the device group list, the review, the typed confirmation,
  the try dialog. All from Pulse parts and tokens.
- **Invented:** nothing.
- **Proposed back to Pulse:** `Stepper` should use the semantic color tokens, so it follows
  all four themes. A failed or warning look for a step would let C show a failed try in the
  stepper itself. Still open from step 11: a side panel that sits beside the page.
