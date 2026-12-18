# Handover: the Brisbane Movie Nights site, 18 December 2026

**Steps 0 to 3 were done at 8b3b1ae (18 December, evening). Start later sessions with the loop prompt's own line: "Read `prompts/pass-68-loop.md` and run it. Use multi-agent workflows."** The same evening the owner asked for the look of the site to come first: the ledger decision `owner-18-dec-look-first` says how that night's work was ordered, and `prompts/progress.md` says what shipped. The owner stopped that run the same night and had three items merged (PHOTO-1, PICK-3, DESK-3): the decision `owner-18-dec-stopped` says what is on the branch and what is not. On 19 December the owner had DESK-1's two tools merged too (`npm run compose`, `npm run phonelock`); a re-test found nine gaps that are still open: see the decision `owner-19-dec-tools-merged`. Do not start an overnight run unless the owner asks for one.

For the next coding-agent session. It says where the work stands, what is finished, what is half done, and what to do first. Read this file first, then `AGENTS.md`, then `prompts/pass-68-loop.md`.

**To start the next session, paste this line:**

> Read `prompts/HANDOVER.md` and do what its section 6 says, in order. Use multi-agent workflows.

## 1. In short

- The prototype in `site/` is clean. Pass 67 ran ten review rounds and fixed 128 confirmed defects; every measure the repo has is at its ceiling (section 2). The last change to `site/` is commit `e82e52d`.
- Pass 68, the improvement loop, is written and has not run: `prompts/pass-68-loop.md` (the method, about 4,400 words), `prompts/pass-68-backlog.md` and `prompts/backlog/` (46 items: 38 in rounds 0 to 9 and the eight owner items in `waits-on-owner.md`), `prompts/ledger.json` (the memory). Nothing has shipped. Every item's status is `open`, except OWNER-6, OWNER-7 and OWNER-8 (`waiting`). FOUND-3, PAY-3, PAY-4 and DESK-1 carry one status per part, all `open`, with PAY-3's calendar sizing and PAY-4's "Later" rows marked waiting. The ledger's `pass68` list is empty.
- The prompt is not ready to run as it stands. A rehearsal of round 0 found 29 places where it is unclear or contradicts the backlog (`prompts/rehearsal/rehearsal-log.md`), and a tidy pass over the backlog left 12 open points (section 5). A second critique of the prompt never ran: the session hit its model usage limit. Fix these first (section 6, step 2).
- The rehearsal's two commits (round 0 steps 0a and 0b: the memory changes and the owner sheet with 133 questions) are saved as patches in `prompts/rehearsal/`. They were made on a worktree branch that was never pushed. Apply them rather than redo the work (section 6, step 3).
- The person has a claude.ai artifact of the site and a zip of `site/`, both made from `e82e52d` (section 7).

## 2. The repo

- GitHub `brismovienights-sys/bmn`. The remote has one branch, `claude/modest-rubin-fivsqk`; there is no `main` yet, although `AGENTS.md` speaks of pull requests into it. Work on that branch. Open no pull request and merge nothing unless the person asks.
- Last commits before this handover: `8a08c19` (the backlog brought into line with the revised prompt) on top of `e82e52d` (pass 67 round 10, the last `site/` change). After `8a08c19` come `d9871d1` (this handover, `prompts/rehearsal/`, and a new step 0 in section 10 of `prompts/pass-68-loop.md` that points here) and one fix-up of this file after three checkers read it.
- `npm run check` passes at `8a08c19` (run on 18 December: facts 0 errors, 81 owner notes kept; 21 pages at 360 and 1440 px, 0 problems).
- Layout: `site/` (21 pages; `home-a.html` is the home page; `design-system.css`; `assets/` with photos, posters, video, fonts and `js/bmn.js`), `tools/` (the check loop; `facts.json` holds the owner's prices and terms), `prompts/` (the loop and this file), `tools/scratch/` (eight raw probes from the pass 68 scan, not tools, see its README), `prompts/rehearsal/` (section 4). `.loop/`, `dist/` and `node_modules/` are not in git.
- Markers that must stay: 81 `OWNER TO CONFIRM` comments, 8 `[AMELIA BOOKING WIDGET]` mounts, `#sophiie-call` and the `bmn-sophiie-js` loader. `npm run check` fails if a marker, a price or a term changes.

Pass 67's measurements, 21 pages, before the pass and at `e82e52d`:

| Measure | Before | After |
|---|---|---|
| Audit errors | 9 | 0 |
| Audit warnings | 87 | 3 |
| Tap targets under 44 px | 54 | 0 |
| Small text | 10 | 0 |
| Lighthouse mobile performance, lowest page | 87 | 99 |
| Lighthouse accessibility | 97 | 100 |
| Lighthouse best practices | 96 | 100 |
| Layout shift, worst page | 0.25 | 0 |
| Worst LCP | 2.6 s | 2.1 s |
| Pages with axe violations | 1 | 0 |

## 3. What pass 68 is, in six lines

1. It stops hunting defects and makes the site better at three jobs: a parent on a phone pays the $100 deposit; a school, OSHC service, company or council gets what it needs for a quote; a WordPress/Elementor developer rebuilds the site without guessing.
2. Ten rounds, one theme each (section 5 of the loop prompt): foundations, the pay moment, pictures, choosing a package, the ratchet, desktop and tablet, the quote lane, found and shared, answers, hand-off. Round 0 changes nothing a visitor sees.
3. Each item: predict a target and commit it, shoot the before, build, let skeptics try to refute it with evidence, measure, keep or revert, record in the ledger, one commit per item, push after each.
4. `npm run scorecard` (built in round 0, FOUND-3) is how the loop tells better from different; `tools/scorecard-baseline.json` holds the "before" values and they never change.
5. About half the backlog waits on facts only the owner has. `npm run owner` (round 0, FOUND-2) turns every marker and Ask line into one sheet, `owner/questions.md`. Agents never write, complete or suggest an answer; the owner's words go into `owner/answers.json` word for word.
6. The ledger is read before any finding or change and is never trimmed. Section 10 of the loop prompt says how to pick up after any stop.

## 4. The rehearsal of round 0 (9 December)

An agent ran round 0 for real in a git worktree, to find where the prompt breaks. It finished step 0a (FOUND-1) and step 0b (FOUND-2), one commit each, and wrote a friction log as it went. Its branch was never pushed. Everything is now in `prompts/rehearsal/`:

- `rehearsal-log.md`: 29 points, 27 with the fix wording (points 10 and 11 need no change; point 22 is about `site/`, not the prompt). The ones that change how the loop behaves: `.gitignore` does not ignore a `node_modules` symlink (1); what to do when a session runs on another branch (2); round 0 should skip the before shots and the skeptics (3); the ledger entry needs a `note` field (4); the live-host test needs an exact command (5); each new `npm run` command needs its line in `AGENTS.md` (8); the sheet has about 130 questions, not "about forty" (24); nothing runs `npm run owner` after round 0 (28).
- `0001-FOUND-1-memory-in-the-repo.patch` and `0002-FOUND-2-the-owner-sheet.patch`: the two commits. They apply with `git am -3` on `d9871d1` and on later commits, as long as none of the files they touch has changed (checked in a fresh clone on 18 December). `prompts/rehearsal/README.md` lists what to put right after applying them: the ledger's `pass68branch` and two `commit` fields, two extra ledger fields, two `AGENTS.md` lines, the `.gitignore` line, then `npm run owner` and `npm run check`.
- `journeys.mjs`: a started FOUND-3 tool (step 0c), never finished or promoted. It differs from the scan's probe in `tools/scratch/journeys.mjs`.

The three live hosts (`brisbanemovienights.com.au`, `forms.sophiie.ai`, `cdn.sophiie.ai`) were all blocked by the sandbox network on 9 December; the FOUND-1 patch records that in the ledger, in `waits-on-developer.md` and in `prompts/progress.md` under "Something we need from you". Every calendar and form measurement is taken on a stand-in until the person allows those hosts.

## 5. Open points on the prompt and the backlog

From the tidy pass (24 changes made, 17 main rows moved or checked). Each needs a decision and an edit before the loop runs:

1. The index says rounds 0 to 6 open with an order of work and rounds 7 to 9 take items in file order. Round 9 now opens with an order of work (HAND-1 in three commits, 9a to 9c). Update the index.
2. The loop prompt's round 3 line says the first package name goes "to the first screen"; PICK-3's row says "to 1,250 px or less", which is about two screens down in a 657 px window. Pick one.
3. Three rows still read "target: set in the round's Predict step" although only the owner can move them: QUOTE-4 "Cards under the Corporate filter", FIND-4 "Pages that use the word backyard", FIND-5 "Pages whose review link goes to a business.google.com address". Each should read "waits".
4. Items built in parts (PAY-3, PAY-4, FOUND-3, DESK-1) have one first row and it belongs to the first part. The keep rule (loop prompt section 4, step 6) does not say which row a later part is kept by. Round 9's PAY-4 parts would be read against the calendar-width row that round 1 already moved.
5. QUOTE-1: stage 1 as written (a section menu, four links, one new section, the fork card) moves none of the four "screen at which" rows; only folding or reordering does, and the order of the schools sections is an open owner question. As written, the item would be reverted.
6. No round file lists the OWNER parts that need no answer. Still unlisted in any order of work: OWNER-1's markers and its `tools/policies.json` entry (round 1, after PAY-1) and OWNER-3's two markers.
7. For OWNER-1 and OWNER-3 the part that needs no answer is HTML comments only, and every visitor row waits. The keep rule does not say how a marker-only step is kept; "judged low" could be read as a reason to skip it.
8. "What to measure after launch" in `waits-on-developer.md` has no line for the share of enquiries that need a call back (ANSWER-3) or for video plays per page view (OWNER-7).
9. `tools/handoff-questions.json` is a path the tidy agent chose for HAND-1's 20 questions; nothing in the prompt names one. The rebuilt-section vdiff now has no pass mark, only a reported share.
10. Additions beyond the asked-for edits, to keep or cut: HAND-1's reworded Do-not line on the route; the second paragraph of the `waits-on-owner.md` introduction; the Do-not line that tells the bubble stand-in from PAY-4's stand-in; HAND-4's blocked-download line; a sentence at the opening of `unverified-ideas.md`; the replacement sentence in `not-doing.md`.
11. OWNER-1 expects the FAQ count to go from 36 to 37; ANSWER-2 adds a question to the same page, so the count depends on which lands first.
12. OWNER-1 puts the weather questions at the top of the sheet "with the four open boxes on terms.html"; FOUND-2 puts those four boxes first in "The rest". The rehearsal did it FOUND-2's way.

Main rows the tidy agent doubted: QUOTE-1 (point 5), HAND-4 (its row moves only if the WebKit download is allowed; every other row waits on a person), OWNER-5 (the reply-time row has an equal claim to the ABN row), OWNER-3 and OWNER-7 (no row can move before the owner answers), PICK-3 (point 2).

Also open: the second critique of the prompt never ran. The first critique's findings were applied in `2cd5293`; the rehearsal is a better critique than any panel, so fold in its 29 points and these 12, then give the changed sections one adversarial read.

## 6. What to do first, in order

**Already done?** If a line at the top of this file says steps 0 to 3 were done, skip them: go to section 10 of the loop prompt.

0. **Set up.** `npm install`, `npm run check`. If `git worktree list` shows `.claude/worktrees/agent-ad0e268baee31004f` (branch `worktree-agent-ad0e268baee31004f`, commits `786e54c` and `6d7e703`), that is the rehearsal itself; its content is in the patches, so remove the worktree and the branch rather than restart FOUND-1 as section 10 step 2 of the loop prompt would have you do. Add `.claude/worktrees/` to `.git/info/exclude` if it is not there (the harness puts agent worktrees there, and a Stop hook refuses to end a turn with untracked files). Node 22 and Chromium are in the container; do not run `playwright install`.
   The branch: if your session names `claude/modest-rubin-fivsqk`, work there. If it names another branch, create that branch from `origin/claude/modest-rubin-fivsqk`, set the ledger's `pass68branch` to it in your first commit, push only to it, and say in `prompts/progress.md` and in your last message which branch now holds the pass. Never push to a branch your session does not name.
1. **Read** `AGENTS.md`, `prompts/pass-68-loop.md`, `prompts/pass-68-backlog.md`, `prompts/rehearsal/README.md`, `prompts/rehearsal/rehearsal-log.md` and section 5 above.
2. **Apply the rehearsal patches first, before any other edit:** `git am -3 prompts/rehearsal/0001-FOUND-1-memory-in-the-repo.patch prompts/rehearsal/0002-FOUND-2-the-owner-sheet.patch`. They apply as long as nothing has changed in `AGENTS.md`, `package.json`, `tools/facts.mjs`, `prompts/ledger.json`, `prompts/progress.md`, `prompts/backlog/round-0-foundations.md` or `prompts/backlog/waits-on-developer.md`. A fresh clone cannot three-way-merge the second patch, because its base version of `round-0-foundations.md` was never pushed: if `git am` stops, run `git am --abort` and apply the hunks by hand from the patch file. Then put right what `prompts/rehearsal/README.md` lists, run `npm run owner` and `npm run check`, commit and push. The status grep then shows FOUND-1 and FOUND-2 `shipped` and FOUND-3's round 0 part `open`. If you decide to redo round 0 instead, record why as a `decisions` entry in the ledger and keep the folder.
3. **Fix the prompt and the backlog**, one commit. Of the 29 rehearsal points, 3 to 10, 12, 13 and 15 to 29 are edits to the prompt or the backlog; point 1 was done in step 2; point 14 edits the ledger's `ownerQuestions` and the question map together; points 11 and 22 need no edit now (note 22 in the ledger's `leftAsIs`). For each of the 12 tidy points in section 5 and the six doubted main rows, make the edit and record the choice as one `decisions` entry in the ledger with `pass: 68, round: 0` (shape in `howToAdd.decisions`); for a doubted main row, either move the better row first or write why the current row stands. The 29 rehearsal points need no ledger entry when done as the log says. Also decide what the ledger's `state` block is, pass 67's closing record left as it is or a block updated in every commit that keeps a `site/` change, and write that into `howToAdd`.
   `npm run owner` fails on every "Owner:" Ask line or ledger `ownerQuestions` text you change, add or delete (points 14, 15 and 23 at least). Fix the map, not the tool: in `owner/question-map.json` move or add the text under one question's `covers`, and write any new question by FOUND-2's rules (a plain question, the why from the Today line, the form of answer, no suggested answer). It must print 0 errors before you commit.
   Then one adversarial read of the changed sections by an agent that has not seen the edits: give it the changed sections and the backlog, not the diff. Apply what it shows with evidence in a second commit, then push. Neither commit gets a `pass68` entry: they are not loop steps.
   When steps 0 to 3 are done, put one line at the top of this file: "Steps 0 to 3 were done at <commit>. Start later sessions with the loop prompt's own line." From then on the launcher is the loop prompt's: "Read `prompts/pass-68-loop.md` and run it. Use multi-agent workflows."
4. **Run the loop.** Follow section 10 of the loop prompt. Its step 4 grep must show FOUND-1 and FOUND-2 `shipped` and FOUND-3's round 0 part `open`; `npm run scorecard` does not exist yet. So you start at round 0 step 0c (FOUND-3: the scorecard and journeys), then round 1. Compare `prompts/rehearsal/journeys.mjs` with `tools/scratch/journeys.mjs` and promote the one that reproduces the hand-measured numbers (packages 12.57 and Dive-In 6.35 screens at 390x844).
5. **At the end of round 0**, show the person the owner sheet's first ten questions in your message, then go straight on to round 1. Never wait for an answer.
6. **After any round that keeps a change**, republish the artifact (section 7) and bring `prompts/progress.md` up to date for the owner.

Commit after every step: the previous session lost two workflows to the model usage limit mid-run, and small commits plus section 10 of the loop prompt are the recovery.

## 7. The artifact and the zip

- The person owns a claude.ai artifact of the site: `home-a.html` as its index page with the title "BMN Site Prototype", the other 20 pages, `design-system.css`, `favicon.ico`, the fonts, the brand icons and the photos, published from `e82e52d` as version 56, and updated on 18 December 2026 with PHOTO-1, PICK-3 and DESK-3 in it (the nine changed pages, `design-system.css`, `assets/js/bmn.js` and six new photo files). From a cloud session the tools are named differently: find it with `list_artifacts`, call `list_files` before the first update, and send the changed files with `publish_files` and the version you last read; the index page is `home-a.html` with its `<title>` changed to "BMN Site Prototype", written to a file outside git (`.loop/publish/index.html`). Find it with the Artifact tool's `list` action. Before the first republish from a new session, `read` the artifact and then read the saved file it names in full, or the publish is refused. Publish with `root` set to `site/` and the changed files in `files`; files left out are kept. Never write the artifact's link into the repo, and never publish a page with the test calendar in it.
- A zip of `site/` (124 files, 11.8 MB) was sent to the person in chat on 12 December. It is not in the repo. To make another: `git archive --format=zip --prefix=brisbane-movie-nights/ HEAD:site -o brisbane-movie-nights-site.zip`; the person unzips it and opens `home-a.html`.

## 8. Rules for every session

`AGENTS.md` holds the rules of the repo. These come from the harness and the person, and hold as well:

- Push only to the branch your session names, with `git push -u origin <branch>`; section 6 step 0 says what to do when that is not `claude/modest-rubin-fivsqk`. Open no pull request unless the person asks. If a push is refused because the remote has commits you lack, fetch and merge; never force-push.
- End every commit message with the attribution lines your session's instructions give you (a `Co-Authored-By` line and a `Claude-Session` line). Put no model name anywhere else in the repo; the one exception is the two patch files in `prompts/rehearsal/`, which carry their own commit messages and stay as they are.
- Run `npm run check` before every commit. For a visual change, look at `npm run shots -- --pages <page> --widths 390,1440`.
- Never change a price, the deposit, the balance terms, the phone number, an `OWNER TO CONFIRM` comment, a widget marker or the voice. Invent no claim. Copy an owner's words exactly or leave the gap marked.
- Never write the person's email address, the artifact link or any other private detail into the repo. Treat the person's details as private in every request to an outside service.
- `git add` your own files by name. Never commit a subagent's half-applied edits, a `node_modules` symlink or a worktree.
- The person reads `prompts/progress.md`. Write it in plain words; lab numbers are "the calendar starts 6 screens down", never a conversion gain.

## 9. The environment the last session ran in

- A cloud container, fresh each session: Node 22, Chromium and Playwright at `/opt/pw-browsers`, `zip`, Python 3. `npm run check` takes about 10 s; `npm run largetext` about 15 min.
- Outbound network is an allowlist. The three live hosts in section 4 are blocked (HTTP 403 from the proxy). Only the person can allow them, in the environment's network settings; ask once in `prompts/progress.md` and do not work around the block.
- GitHub is reached through `gh api` (REST only) or git over HTTPS. No pull request was opened in the previous sessions.
- Model usage limits can stop a workflow part way. Nothing is lost if every step is a pushed commit.

## 10. The owner's facts, for the reader

Packages: Cushioned Comfort $350, Dive-In $450, Luxury Big Bed $550, Platinum $650, Luxury Picnic $650. Deposit $100; the balance is due 48 hours before. Phone 1800 560 823. Add-ons and the markers are in `tools/facts.json`. Brand: navy `#111C5C`, red `#DD0000`, page `#F5F5F5`, body text `#4B4F58`; Fraunces for display, Source Sans 3 for text; the ticket device, whose stub is the $100 deposit. "Pick a date" is the main call to action.
