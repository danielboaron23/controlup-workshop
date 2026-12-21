# PM frameworks, distilled

Condensed from **Lenny's Product Skills 2.0** by Refound AI (MIT licence),
https://github.com/RefoundAI/lenny-skills — skills `writing-prds`,
`evaluating-trade-offs`, `roadmap-prioritization`, `shipping-velocity`,
`ai-native-ux`, `competitive-strategy`, `positioning`, `idea-validation`,
`product-experiments`. Named frameworks keep their authors' names. Read the lens
the decision calls for; you do not need all four every time.

## Contents
1. PRD core — the problem, success, and just enough direction
2. Scoping and prioritization — appetite, cutting, sequencing
3. Trust, control and differentiation — automation people can rely on, and why ours
4. Idea validation — the riskiest assumption and how to test it
5. Choosing between options (concepts, directions)

---

## 1. PRD core

Use for every spec.

**Five elements of a great 1-pager/PRD** (Lenny): problem-oriented (the problem in a
few strong sentences near the top) · clear success criteria · just enough direction
(constraints, not the solution) · urgency (a proposed timeline) · short (extra
context goes to an appendix).

**A strong problem statement** is short (one sentence), focused (one problem one
team can solve; say what you are *not* solving), names an unfulfilled need, has a
*what* and a *why*, and is agnostic of a solution.
- Good: "An admin who fixes the same problem every week still runs the script by
  hand each time, because nothing connects the problem to the fix."
- Bad: "Build a flow builder." (a solution) · "Automation is hard." (too broad) ·
  "Admins don't automate." (no why — go one level deeper)

**Framing before shaping** (Ryan Singer): turn the raw request ("build the Flows
tab") into a bounded problem ("an admin can't make a fix run by itself without
fearing it will run on the wrong devices").

**Business problem or customer problem?** (Christopher Miller): label it. If it is a
business problem, ask "why hasn't this solved itself?" to find the customer problem
under it, so the page does not solve a business need in a user-hostile way.

**Drawing the perimeter** (Kevin Yien): the PM sets the sandbox — the user, the job
to be done, the principles and trade-offs (e.g. safe over fast, visible over
automatic) — and leaves the solution to design.

**Fewer than 10 moving pieces** (Ryan Singer): if the solution needs more than ~10
parts to describe, it is too big or not clear yet.

**Breadboarding** (Ryan Singer): describe the flow as text — "Flows → New flow →
pick what starts it → pick the script → see which devices it will touch → turn it
on → back to the list, one more row" — before any picture. Test: could a designer
say "I know what to build"?

**Second-order effects** (Nickey Skarstad): "what first principles do we care about
here?" and "how does this change cascade through the rest of the product?"

**Name the outcome for the IT team**: time to fix, fewer manual runs, fewer
mistakes on devices, fewer tickets. Design goals are sub-goals of it: consistency →
fewer mistakes; clarity before running → trust → more automation.

**PRD review checklist:** problem crystal clear at the top · a few specific success
criteria · a directional solution · says why this direction · requirements concrete
enough to build · extra context in an appendix · clean and short.

**Mistakes to flag:** premature high-fidelity mocks that anchor on one solution ·
no non-goals (scope creep) · over-specifying every button (micromanaging design) ·
the word "just" ("just add a schedule").

## 2. Scoping and prioritization

Use when the idea is big, when there are many candidate features, or before
handing off.

- **Fixed appetite, not estimates:** decide how much time the page is worth (a
  week? two?) and shape the scope to fit, rather than asking how long it takes.
- **Ruthless cut:** "if this had to ship in one week, what would we cut?" Keep the
  smallest version that still solves the problem.
- **Circuit breaker** (Ryan Singer): if work will not fit the time box, stop and
  re-shape; do not just extend.
- **Prototype in the first 10%:** aim for something clickable early, to learn from
  it rather than from documents.
- **Balance the portfolio:** small wins, big bets, table stakes. Common requests
  are usually table stakes, not differentiation.
- **RICE** (reach, impact, confidence, effort) when ranking several features.
- **"What are we optimizing for?"** (Nikita Miller), per time horizon: this
  release, this quarter, this year.

**Mistakes to flag:** building for the reporting needs of managers at the cost of
the primary user's flow · padding timelines · reacting only to user requests.

## 3. Trust, control and differentiation

Use for anything that runs by itself, runs on many devices, or exists in other
products too. In ControlUp that is most of what touches scripts and automation.

**Trust and control**

- **The agency–control trade-off** (Aishwarya Naresh Reganti, Kiriti Badam): every
  bit of autonomy given to the system is control taken from the person. Decide it
  per step, not per feature: the system *suggests* · the system *prepares and a
  person approves* · the system *acts and reports*.
- **Autonomy is earned, one step at a time.** Version 1 is high control and low
  autonomy; raise it only after it has proved itself where little can go wrong.
  For an automation: run it by hand → run it with an approval → let it run on its
  own. Tie the steps to the risk level: what is fine at L0 is not fine at L4.
- **Decision boundaries** (Adriel Frederick): the PM's job is to say what the
  automation is responsible for and what people stay responsible for. Write it down.
- **Low-downside patterns:** recommend instead of decide · prepare instead of run ·
  add instead of overwrite · and limit with hard permissions rather than warnings
  (here: the risk ceiling).
- **Correcting must be as easy as starting** (Gustav Söderström): stop, undo and
  retry are part of the feature, not an edge case.
- **Design for the failure rate** (fault-tolerant interfaces): if one device in ten
  fails, the result view is built around the failures, not around the nine.
- **No blank canvas:** an empty builder paralyses. Offer starting points
  (templates, examples, the user's own last run).

**Mistakes to flag:** black-box automation (it ran, nobody can see what or where;
trust is gone at the first error) · full autonomy in version 1 · a warning where a
permission should be · treating partial failure as an error page.

**Differentiation**

- **Competition from the demand side** (Bob Moesta): what would the admin use if
  this page did not exist? Often a script run by hand, a scheduled task, a ticket
  to a colleague. That is the real alternative, more than another vendor.
- **Name the foil** (Arielle Jackson): the old way this page replaces. The spec
  should let a designer say "instead of …, now …".
- **The better trap** (Christopher Lochhead): "the same builder as X, but nicer"
  is not a direction. Say the one thing this page does differently, and why it
  matters to the user (Ayo Omojola: different *in a way that matters*).
- **Adopt the primitives users expect** (Robby Stein): when a format has become
  the standard, matching it serves the user. Withholding it to be original does
  not. Decide per element: match the standard, or differ on purpose.
- **The competitor iceberg** (Tanguy Crusson): a competitor's screen is the visible
  tip of a decision made a year ago for their users. Do not copy a feature without
  the reason behind it.
- **The customer's own rules are the value** (Shaun Clowes): in B2B software the
  lasting value is the rules and configuration a team builds up. What a team
  automates is exactly that, so make it easy to read, reuse and trust.
- **True switching costs:** habit, fear of change, "it works well enough", nobody's
  top priority. The page competes with doing nothing.
- **User or buyer?** Say who is frustrated: the person doing the job, or the person
  who pays. The best opportunities frustrate both.

**Questions:** What does the user do today instead? Which step would they never
let run without looking? If a competitor already has this, what is ours for? What
has to be visible for an admin to trust it on a thousand devices?

## 4. Idea validation

Use when the idea rests on a guess about users, or before a big bet.

- **The riskiest assumption:** "what must be true for this to work?" Name it and
  say how the concept tests it.
- **Founding hypothesis scorecard:** right customer? right problem? right approach?
- **Cheap tests first:** fake door (a button that measures interest before the
  feature exists), Wizard of Oz (fake the backend by hand), a clickable prototype.
- **Workflow compression:** the solution should visibly remove steps from what the
  user does today.
- **Politeness is not validation:** "looks nice" is not "I would use it". Look for
  effortful behavior.
- **Experiments** (when there is traffic): a falsifiable hypothesis, one success
  metric plus guardrail metrics (what must not get worse), and a kill / iterate /
  ship decision ahead of time. Skip testing low-risk best practices; distrust
  results that look too good (Twyman's law).

**Mistakes to flag:** building before testing · averaging feedback from skeptics
and early adopters into a product for nobody.

## 5. Choosing between options

Use when there are several concepts or directions on the table.

- **Traffic light matrix** (Naomi Gleit): options as rows, criteria as columns,
  each cell red/yellow/green with one line of reasoning. Better than pros/cons.
- **Magic lenses** (Foundation Sprint): plot the options on several 2×2s — customer
  (how much they want it × how well it solves the problem), pragmatic (feasible ×
  quick to test), and a lens of your own (e.g. control × speed).
- **Cost of inaction:** compare doing it now with the cost and risk of not doing it.
- **"Under what conditions would the other option win?"** Ask it before deciding.
- Radical redesigns fail more often than incremental ones; say which one this is.
