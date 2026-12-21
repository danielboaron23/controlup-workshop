# The deck

Built from [../assets/slide-template.html](../assets/slide-template.html), saved as
`docs/research/<kebab-feature>/index.html`. One self-contained HTML file plus the
`refs/` images next to it: open it in a browser, present it full screen, or copy
slides into the project presentation.

## Principles

Adapted from designer-skills `presentation-deck` (MIT):
- One idea per slide. A headline that states the finding, not the topic
  ("Nobody shows what a flow will touch before it runs", not "Previews").
- Show, don't tell: a reference image on every finding and pattern slide.
- Large type, high contrast: it will be projected.
- The audience is product designers who know the real product: show the
  references, the reasoning and the fit with Pulse.

## Slides, in order

| # | Slide | Content |
|---|---|---|
| 1 | Title | Feature name, the research question, date |
| 2 | What we set out to learn | The research questions from the PM, as a short list |
| 3 | Who we looked at | Direct / nearby / best-in-class, product names. Name the competitors that showed nothing in public |
| | **Chapter 1 divider** | "How the market does it" |
| | Comparison matrix | The analyst's matrix for the competitors, trimmed to fit one slide |
| | One slide per competitor finding | 1–2 images, each with the product name and a link to the source page; what to notice |
| | What an IT team already expects | The conventions and table stakes from chapter 1 |
| | **Chapter 2 divider** | "Who does it best" |
| | One slide per pattern | 1–3 reference images, each with the app name and a link to its `mobbin_url`; what to notice; fit with Pulse |
| | Fit with Pulse | One table: each pattern, and whether it is reuse as-is, extend, or not in Pulse |
| | Opportunity map | Gaps nobody fills well, placed as quick win / strategic bet / fill-in / skip |
| | Verdict | The PM's hypothesis, and the verdict: holds / holds with changes / should change, with the deciding evidence |
| | Three directions | One slide with three columns: name, idea, what the user does, inspiring references, what it needs beyond Pulse, risk |
| | Gaps | What the references could not answer, and the questions for the ControlUp team |
| | Sources | Every reference as a link, the Mobbin collection link, and the credit line |

## Filling the template

- Duplicate the slide blocks you need; delete the ones you do not.
- Images: `<img src="refs/<chapter>/<file>.jpg" alt="<product> — <what it shows>">`,
  inside a `.ref` card with the product name and a link to the source. Use the
  `.pill` next to the name to mark `seen` references that are marketing mock-ups.
- A reference that was only *read* has no image: put it as a line of text with its
  link, never as a card.
- Use the CSS variables already in the template. They are Pulse's light-theme
  values, copied from `packages/ui-kit/dist/tokens.css`, because the deck is served
  from `docs/` and cannot load the product's stylesheet. If Pulse's tokens change,
  update the `:root` block.
- Keep text short. The full analysis lives in the speaker notes
  (`<aside class="notes">`), not on the slide.
- Check the deck in a browser before handing it off: every image loads, arrows
  and keys move between slides, nothing overflows at 1440×900.
