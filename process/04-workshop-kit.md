# Step 4: Workshop kit. CLAUDE.md, launch config, setup guide, GitHub

Date: 2026-12-20 · Status: ✅ done

## 1. The prompt

Part of the same instruction as steps 1 to 3. The line that shaped this step, from Daniel's
third message:

> כן ושהכל יהיה רשום שם מה שאתה מתעד באנגלית לא יודע כי הסדנא באנגלית

So everything a participant reads is in English, including the setup guide. In the Guardio
repo the setup guide was in Hebrew.

## 2. What was made

| File | What it is for |
|---|---|
| [`CLAUDE.md`](../CLAUDE.md) | The rules Claude follows in this repo: Pulse first, tokens only, every theme, a story for every new component, content lives in data. Also where things are, the address of every state, and what to check before saying a change is done |
| [`README.md`](../README.md) | For a person: what the repo is, what to install, how to run it, what is built, things to try |
| [`packages/ui-kit/COMPONENTS.md`](../packages/ui-kit/COMPONENTS.md) | How to use each Pulse component the product uses, with the props that were checked to work |
| [`.claude/launch.json`](../.claude/launch.json) | Three entries for the Claude app: `web` (5190), `storybook` (6026), `setup-guide` (9124) |
| [`docs/index.html`](../docs/index.html) | The setup guide for participants. One page, six steps, a tick box per step, progress kept in the browser |
| `pnpm check` | One command for types and lint |
| `docs/BRIEF.md` | Daniel's internal notes. Listed in `.gitignore`, so it is not in the public repo |

**Published**

| | |
|---|---|
| The repo, public | https://github.com/danielboaron23/controlup-workshop |
| The setup guide, on GitHub Pages from `docs/` | https://danielboaron23.github.io/controlup-workshop/ |

Publishing came last, after the checks in section 5.

**The setup guide's six steps:** install the Claude app, Node.js, pnpm and Git; get the
project by asking Claude; run the web app and Storybook by asking Claude. Each step ends
with "How do I know it worked?".

## 3. Decisions and why

**Six steps instead of Guardio's eight.** There is no mobile app here, so no Xcode and no
iOS Simulator. Guardio's two GitHub steps (create an account, connect the computer) are
left out: the repo is public, so cloning needs no account. See "open" below.

**Mac and Windows.** A switch at the top of the guide shows the instructions for one or
the other, and the guide guesses the right one on the first visit. Guardio's guide was Mac
only, because the iOS Simulator needs a Mac. Nothing here does.

**Git has its own step.** In Guardio, Git arrived with Xcode. Here it has to be installed:
one command on a Mac, an installer on Windows.

**No ControlUp logo on the guide.** The page is Daniel's, made for ControlUp's team. Its
header is the workshop's name, and its footer says it is not an official ControlUp page.

**The rules are written as reasons a designer can check**, not as code style. "A change is
done when it looks right in all four themes" can be verified by looking.

**`CLAUDE.md` lists what is not known.** The Pulse types accept any prop, so a wrong prop
name is not reported. `CLAUDE.md` says so and tells Claude to look at the result in the
browser.

## 4. Feedback rounds

None. Daniel has not seen this step yet.

## 5. Evidence

![The setup guide](assets/04-setup-guide.jpg)

Checked on this machine (a Mac):

- `pnpm check` passes: no type errors, no lint warnings.
- `pnpm build` and `storybook build` both complete.
- The setup guide was opened in the browser. The Mac and Windows switch shows the right
  commands for each. No errors in the console.
- **A clean copy works.** Before publishing, the repo was cloned from its first commit into
  an empty folder. `pnpm install`, `pnpm check`, `pnpm build` and `storybook build` all
  passed in that copy. This is what a participant's machine does in step 5 of the guide.
  The clone was made from the local repo, not from GitHub.
- **After publishing:** the setup guide loads from GitHub Pages, and `docs/BRIEF.md` is not
  served there.

## 6. What did not work, and what is open

- **Starting the servers through the Claude app was not tested.** The app reads
  `.claude/launch.json` from the folder a session is opened in, and this session was opened
  in the export folder. The three commands in the file were each run from a terminal and
  work. The file has the same shape as Guardio's, which works in the app. It still needs
  one real try: open `controlup-workshop` in the Code tab and ask "Run the web app and
  Storybook."
- **Nothing was tested on Windows.** The Windows instructions in the guide are the standard
  installers. The project itself has no Mac-only parts, but it has not been run on a
  Windows machine.
- **Which Claude account participants use is not known.** The guide says "the account you
  will use in the workshop" and to ask Daniel.
- **Pushing changes is not covered.** If participants are going to push branches or open
  pull requests, the guide needs Guardio's two GitHub steps back, and Daniel needs to
  invite them to the repo. That depends on how the workshop exercise is set up (step 5).
- **The production build is large** (about 6 MB of script), because the compiled Pulse kit
  is one file. It does not matter for a workshop that runs locally.
