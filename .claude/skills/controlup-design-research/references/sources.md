# Sources: who to look at, where to find them, how to save them

## Contents
1. Who to look at
2. Chapter 1: competitors, from the web
3. Chapter 2: inspiration, from Mobbin
4. Saving the images and their sources
5. The Mobbin collection
6. Without Mobbin, or without web access

## 1. Who to look at

Start from the landscape in `docs/research/<feature>/topic.md` §6. Sort the
products into three kinds, in two chapters:

| Chapter | Kind | Who | Where they are found |
|---|---|---|---|
| 1 · Competitors | **Direct** | Same job, same market as ControlUp: products an IT team would buy instead | Their public web pages. Rarely on Mobbin |
| 2 · Inspiration | **Nearby** | Same job, another market: any product where a person builds something that then runs by itself | Mobbin |
| 2 · Inspiration | **Best-in-class** | One moment done very well, from anywhere: a preview before a risky action, a clear result after a bulk action, a good empty state | Mobbin |

Candidates only. Check what each source actually has, and say when a product is
missing. Do not add a competitor that is not in the topic research without saying
where the name came from.

## 2. Chapter 1: competitors, from the web

Enterprise IT products keep their screens behind a login. What is public:

- **Documentation.** The richest source: how-to pages with screenshots of the real
  product. Search `<product> <feature> documentation`.
- **Product and feature pages.** Marketing screenshots: polished, sometimes mocked
  up. Say so when a screenshot looks like an illustration, not the product.
- **Release notes and blog posts.** What changed and when.
- **Public demo videos.** Give the link and the time in the video.

For each competitor:

1. Search the web for the feature by name with the product's name. Use the
   session's web search and page-reading tools.
2. Open the page and find the images that show the feature. Keep the ones that
   answer a research question.
3. Save each kept image (§4). Use the image file the page itself serves. If the
   session has a browser tool, a screenshot of the public page works too.
4. Write down, next to the image: the page address, the date it was read, and what
   the page says about the feature in one or two lines of your own words.

Mark each reference:

- **seen** — there is an image, and the observation comes from the image.
- **read** — the page describes it in text only. It can support a finding, and it
  is never described as a screen.

Limits: public pages only. No trial sign-ups, no logins, no forms, unless the user
asks. If a competitor shows nothing in public, list it under gaps: "no public
screens found" is a finding.

## 3. Chapter 2: inspiration, from Mobbin

The Mobbin MCP. If its tools are deferred, load them all at once (ToolSearch query
`mobbin`).

| Tool | For | Key arguments |
|---|---|---|
| `search_screens` | one screen | `query`, `platform: "web"`, `limit` ≤ 30, `mode` (`deep` default) |
| `search_flows` | a multi-step journey | `query`, `platform: "web"`, `limit` ≤ 10 |
| `list_collections` | what is already saved | — |
| `create_collection` | a new private collection | `name`, `description` |
| `save_content` | add items to a collection | `collection_id`, `contents: [{id, content_type}]` |
| `add_comment` | a note on a saved item | `content_id`, `content_type`, `comment` |

The product is desktop only: search `platform: "web"`.

On every call send the same `task_intent` (one English sentence, e.g. "Design
research on how products let people build automations that run by themselves") and
`output_destination: "doc"`. Use `image_format: "jpg"` so the saved files open
everywhere.

Every result has inline low-res previews (for you to read), a high-res `image_url`
(expires after 30 days, so download it) and a `mobbin_url` (the link to cite).
**Look at the previews** before keeping or describing a result. If a result carries
an `ai_usage_notice`, show its text to the user word for word, as its own block.

**Writing queries.** One screen or one journey per query, in plain words, with the
kind of app:

- Good: `"automation builder with trigger and action steps"` · `"workflow run
  history with failed runs"` · `"confirm bulk action on many items"` · `"n8n
  executions"` (an app name filters to it)
- Avoid: two screens in one query, style words ("modern", "clean"), negations,
  keyword lists, details nobody asked for.

Run several narrow queries (per question, per pattern) rather than one broad one.
Start with `limit` 10–15; widen only if the results are thin. If a query returns
little, say so and try a broader wording or a nearby category. Never fill the gap
with references from memory.

## 4. Saving the images and their sources

The deck must still work after links expire or pages change, so every kept
reference is downloaded into the research folder:

```
docs/research/<kebab-feature>/
├─ topic.md            the PM's topic research
├─ index.html          the deck
└─ refs/
   ├─ SOURCES.md       every file, where it came from, and when
   ├─ competitors/
   │  └─ <product>-<what>.jpg
   └─ inspiration/
      └─ <app>-<what>.jpg
```

Download with `curl -sSL "<image address>" -o <path>` (one per kept item; for a
flow, the 2–4 steps that matter, numbered `-1`, `-2`…). Check each file is a real
image (`file refs/*/*`) before using it. Keep images at a readable size, at most
1920 px wide.

`refs/SOURCES.md` has one row per file:

| File | Product | Chapter | Seen or read | Source | Read on |
|---|---|---|---|---|---|

For Mobbin the source is the `mobbin_url`; for the web it is the page address.

Screenshots belong to the products' owners. They are kept here with their source,
for research and commentary. Say this once at the top of `SOURCES.md` and on the
deck's sources slide.

## 5. The Mobbin collection

After the references are chosen. Only Mobbin items can be saved to it; the
competitor references from the web stay in the repo.

1. `list_collections` — reuse a collection with the same name if one exists.
2. Otherwise `create_collection` named `ControlUp · <Feature> research`, with the
   research question as its description.
3. `save_content` with every kept Mobbin item (all in one call).
4. `add_comment` on each item: one or two lines on why it is here (the pattern it
   shows, the direction it inspires). Post each comment once.
5. Put the collection link on the deck's sources slide. Say it is private to the
   user and their Mobbin team.

## 6. Without Mobbin, or without web access

A participant may have no Mobbin account, or a session with no web tools.

- **No Mobbin:** say so in one line. Do chapter 1 from the web, and look in
  `docs/research/` for an earlier deck on the same or a close topic to build
  chapter 2 on. Skip the collection.
- **No web tools:** say so in one line. Do chapter 2 from Mobbin, and list the
  competitors from the topic research as "not looked at".
- **Neither:** stop and tell the user. Never invent references or describe screens
  from memory. Do not switch to other sources of screenshots without asking.
