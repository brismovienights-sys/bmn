# Round 0. Foundations

This round makes no edits to `site/`. It is small on purpose: the tools serve the change, and nothing here is seen by a visitor.

**Order of work.** Each step is one commit.

- 0a. FOUND-1: the ledger, the two rule changes in `AGENTS.md`, the test of the three live hosts.
- 0b. FOUND-2: the owner's sheet.
- 0c. FOUND-3's round 0 part: the first scorecard.

Then show the sheet's first ten questions in your message and go straight on to round 1 (loop prompt, section 5).

## FOUND-1. Memory in the repo
*Waits on: nothing. Impact: medium. Effort: small. Status: shipped.*

- **Today:** Most of what the loop knows lives outside git. Pass 67's review files (`round1..round10.json`) sit in a session scratchpad that a restart can clear. `.loop/` (9.3 GB) and `dist/` are git-ignored. At the scan git tracked 162 files: of the loop's memory, only `prompts/ledger.json` (15 decisions, 13 refuted findings, 140 handled signatures, 16 owner questions). `AGENTS.md` has rules 1-8 and points to the ledger. Rule 6 still says "desktop intact" and rule 7 still says `pass 67`. No baseline is tracked. The probes the scan wrote are now raw copies in `tools/scratch/`, and the twelve defects GUARD-1 replays are written into GUARD-1 as scripted edits, so the loop no longer needs the scratchpad.
- **Change:** Make this the first commit of the pass.
  1. The ledger. `prompts/ledger.json` already has a `pass68` list (empty) and a `pass68branch` field. Check that `pass68branch` names the branch you are on; if your session was given another branch, write its name there. From now on step 8 of the loop adds one `pass68` entry per commit, by hand, in the same commit as the change. The ledger's `howToAdd` gives the entry's shape. Leave the 140 `seen` strings as they are.
  2. `AGENTS.md`. Subagents read `AGENTS.md` and never the loop prompt, so the pass's two rule changes go there. Replace rule 6 with: "6. **Mobile first.** Check 360, 390 and 430 px phones and a 1440 px laptop. Desktop and tablet layouts change only as a planned item in `prompts/pass-68-backlog.md`, reviewed at 768, 1024, 1366 and 1440. Otherwise leave them as they are. No sideways scroll, tap targets at least 44 px, form fields at least 16 px, reading text at least 15 px, works with reduced motion." In rule 7 change `pass 67` to `pass 68` in both places. Change the file tree's `facts.json` line to: "prices and terms the site must keep. An agent changes it only to copy in an answer from `owner/answers.json`." Under "The improvement loop", add one line each for `tools/scorecard-baseline.json` (the scorecard's numbers), `prompts/progress.md` (what the owner reads) and `tools/scratch/` (raw probe copies; not tools). Add there too: "Pass 68 lives on one branch, named in the ledger's `pass68branch`. It opens no pull request until the person asks."
  3. The live hosts. Test once whether the sandbox can reach `brisbanemovienights.com.au`, `forms.sophiie.ai` and `cdn.sophiie.ai`: one request each, read-only. Record the three results in this step's `pass68` entry in the ledger and in `prompts/backlog/waits-on-developer.md`. If a host answers, look only: load the page and photograph the calendar, the form and the bubble at 360 and 390. Never type into, submit or pay on a live form, and do not go past the first step that asks for a name. If a host is blocked, say so in `prompts/progress.md` and ask there for it to be allowed. Do not stop, and do not work around the block.
- **Number:**
  - Rules a subagent reads in `AGENTS.md` that match this pass: rule 6 says "desktop intact" and rule 7 says `pass 67`, to both changed as written above.
  - Loop memory tracked in git: the ledger only, with no baseline (one of 162 tracked files at the scan), to the ledger with its `pass68` list, `tools/scorecard-baseline.json` (FOUND-3) and the raw probe copies in `tools/scratch/`.
  - Live hosts tested: 0 of 3, to 3 of 3, each recorded as reached or blocked.
  - Scratch probes the later rounds lean on, saved in the repo: `tools/scratch/` holds raw copies of `journeys.mjs`, `photo_screens.py`, `box_classes.py`, `visual-probe.mjs`, `standin.mjs`, `faqparity.mjs` and `replay.mjs`, to each one promoted into `tools/` in the round that first needs it. The scan's desktop probes, the skeptic's desktop probe and the hand-off probes were not saved: write each again from its item's Check line.
- **Do not:**
  - No images or screenshots in git, with one exception: the before-and-after pairs in `prompts/progress/` (loop prompt, section 4).
  - The files in `tools/scratch/` are raw copies, saved so that a restart cannot lose them. They are not tools and no check may call them. Promote one into `tools/` only in the round that first needs it, after it reproduces its hand-measured number. If one is missing or will not run, write the probe again from the item's Check line, note that in the ledger and carry on. Do not stop.
  - Do not turn the 140 `seen` strings into records, and do not label them with classes or guards. It would cost a round and no later step reads the labels.
  - Do not run a cold-start review of the site here. The one defect review of the pass comes at the end (loop prompt, section 9).
  - Do not edit `AGENTS.md` beyond the lines named above and FOUND-2's "Decided by the owner" list.
- **Check:** `python3 -c "import json;json.load(open('prompts/ledger.json'))"` passes. `grep -c "pass 67" AGENTS.md` prints 0 and rule 6 names the four review widths. The three host results are in the ledger. `npm run check` passes.

## FOUND-2. The owner's question sheet
*Waits on: nothing (the answers it collects are what the owner items wait on). Impact: high. Effort: medium. Status: shipped.*

- **Today:** Open owner questions sit in 81 `OWNER TO CONFIRM` comments across 21 files (43 distinct texts, 41 distinct openings), four "To be completed" boxes in `terms.html` and at least nine unmarked variants. The ABN and menu notes each repeat on 21 pages. The backlog's Ask lines hold more owner questions, many of them the same question asked by two items. The owner's decisions live in comments and partly in the ledger (not the client names or trading name). No question sheet exists; `tools/facts.mjs` only counts markers per page.
- **Change:** Add `tools/owner-questions.mjs`, run as `npm run owner`. It writes `owner/questions.md` from two sources, merged: what it finds in `site/` (every `OWNER TO CONFIRM`, "To be completed" box and unmarked variant: "confirm with owner", "owner to decide", "owner to confirm", "NOT claimed, because unconfirmed") and every "Owner:" Ask line in `prompts/backlog/`.
  - A tool cannot write a plain question from an HTML comment. So the questions are hand-written once, in `owner/question-map.json`: an id, the question in plain words, why a customer needs it, the form of answer wanted, the marker texts and Ask lines it covers, and the pages it changes. The form is tick boxes where a yes, a no or a figure will go into a sentence the page already has. Where the answer will be published and the page has no sentence for it, the form is "a sentence or two in your own words", because an agent may not write that sentence. The tool joins that map to what it finds and fails if a marker or an "Owner:" Ask line has no question.
  - The sheet has two tiers. "The first ten minutes": the ten questions that unblock the most items in rounds 1 to 3, with the wet-weather rule first. Photos are round 2, so the photo questions that PHOTO-1 and PHOTO-2 ask belong among them. "The rest": every other question, grouped by topic: identity, money, timing, paperwork, film licence, site and power, OSHC, proof assets, enquiry tools.
  - Developer questions do not go on this sheet. They go in `prompts/backlog/waits-on-developer.md`.
  - Commit `owner/answers.json` as an empty list. The owner answers in any form: in the chat, in an email pasted in, or in plain words in `owner/answers.md`. Copy the owner's words exactly into `owner/answers.json`, one entry per answer: `{ id, answer, date, source, applied }`. `source` says where the words came from ("chat", "email pasted in", "owner/answers.md"). `applied` is empty until the answer is on the pages; then it holds the commit.
  - Add a "Decided by the owner" list to `AGENTS.md`. Print the open-question count each round.
- **Number:**
  - Sources the sheet covers, against a plain grep: 81 `OWNER TO CONFIRM` comments, 4 "To be completed" boxes, at least 9 unmarked variants and the backlog's "Owner:" Ask lines, with no sheet, to every one mapped to exactly one question. Write the exact grep and its counts into this row when the tool is built. Built in round 0, `npm run owner` reports the same counts as these greps: `grep -ro "OWNER TO CONFIRM" site | wc -l` gives 81 (21 files, 43 distinct texts); `grep -c "<b>To be completed</b>" site/terms.html` gives 4; `grep -rniE "confirm( [a-z-]+){0,3} with owner|owner to (decide|confirm)|not claimed( [a-z]+)?, because unconfirmed" site | grep -vc "OWNER TO CONFIRM"` gives 9; `cat prompts/backlog/*.md | grep -c "^  - Owner:"` gives 122; the ledger's `ownerQuestions` hold 16. Of these 232, 230 map to exactly one of 133 questions and the ledger's two hero-film lines map to the "Already decided" list.
  - Distinct owner questions covered by the sheet: 0 of 41 distinct openings in `site/`, to 41 of 41, plus the Ask lines that are not already among them.
  - `OWNER TO CONFIRM` comments on schools, corporate, large-events, contact and quote-received mapped to exactly one question: 0 of 29 (no mapping exists; the 29 hold about 17 distinct questions), to 29 of 29.
  - Order of the sheet: no sheet, to "The first ten minutes" then "The rest". The first tier is chosen by what each answer lets rounds 1 to 3 build: weather first, then cancelling inside 7 days and the date-change limits (PAY-1), the photo questions (PHOTO-1, PHOTO-2) and guests per bed (PICK-1). In "The rest", the four "To be completed" points in `terms.html` (the `.tc-todo` boxes in `#balance`, `#site`, `#changes` and `#cancellation`) come first, then collection and overnight, ABN and GST, phone hours and who answers, quote reply time, payment terms, licences, documents on request, reviews supply, names and photo.
  - Open-question count printed each round: not printed, to printed; it falls only when answers arrive.
  - Pages with "insurance" in visible text: 0 of 21 with no check, to 0 of 21, held by a check (a few lines in `tools/facts.mjs`).
  - `npm run check` run time: about 8 seconds measured (`AGENTS.md` allows about 15), to still under about 15 seconds.
- **Do not:**
  - The tool is read-only over `site/`. Do not write ids into the 81 comments: the tool keys each question by file plus normalised text. The id lives in the map and the sheet, never in a comment.
  - Remove a marker only when `owner/answers.json` holds the owner's reply. Run `npm run check` first, then `node tools/facts.mjs --update-baseline` (AGENTS.md rule 2): that command also accepts every dollar amount now on the site, so check the amounts before you run it. Comments stay in the HTML until then.
  - No suggested answer. A tick box names a form of answer. It never offers a figure, a time or a policy the site does not state, and the sheet does not print the sentence an answer would publish.
  - Agents never compose, complete or tidy an answer. If an answer is unclear, ask again.
  - Do not drop a question, or merge two that differ, to make the first tier fit. A question that does not fit goes in "The rest".
  - List insurance under "Decided 4 Oct 2026, not reopened". Ask the weather question once and write no wording for it.
  - The "Decided by the owner" list holds: insurance not mentioned; no review count; approved client names, Somerville House excluded; hero films hidden; Blue Cards and trading name confirmed. No scan proposes these again. A new check keeps "insurance" out of visible text (now 0 of 21 pages).
  - Build one sheet. The merged question list in HAND-1's pack is this tool's output, not a second tool.
- **Check:** Every marker the grep finds in `site/` and every "Owner:" Ask line maps to exactly one question; adding a marker with no question makes `npm run owner` fail. All 29 quote-page comments map to one question each. The first tier holds ten questions and the weather question is first. The open count prints. For each answered question, every listed page contains the stored sentence. `npm run check` stays under about 15 seconds.
- **Ask:**
  - Owner: Who signs off the four open clauses in the terms?
  - Owner: What does OSHC "gaming" include? (The marker is in `schools.html#oshc`, under "What an OSHC day can look like".)
  - Owner: How many children does one OSHC set-up suit?
  - Owner: What does the room need for an OSHC day?
  - Owner: How do you handle film ratings when the children are of mixed ages?

## FOUND-3. Scorecard and journeys
*Waits on: the owner, in part (two answers fill the after-launch list). Built in parts, after FOUND-1. Impact: high. Effort: medium. Status: round 0 part (the first scorecard) open; round 1 part (questions row, policy check, FAQ twin check, proof probe) open; round 6 part (reviews check) open; round 9 part (go-live report, events) open.*

- **Today:** The loop's report (`.loop/report.md`) is at its ceiling: 0 errors on 21 pages, 3 warnings, Lighthouse 99-100 / 100 / 100, layout shift 0.017 or less. Only screens per page (schools 23.1, packages 17.1, corporate 14.6, home 13.4) and weight still have range. `tools/` has no journey measure; a throwaway `journeys.mjs` was written six times. Nothing checks reviews or policy sentences. An owner cannot read "19 verified fixes".
- **Change:** Round 0 builds one thing from this item and no more: `npm run scorecard` (`tools/scorecard.mjs`) with the rows that need only a simple probe. Every other row prints "not built: round N".
  - **Round 0.** (a) Journey: `tools/journeys.mjs` (`npm run journeys`, which the scorecard runs), promoted from `tools/scratch/journeys.mjs`. For each landing it records taps, screens and words passed to the goal, with every fold in its default state. Booking landings: home, packages, the five package pages and book-now; the goal is the calendar slot on screen. Quote landings: schools, corporate, large-events and contact; the goal is the button that opens the quote form. One screen is one window height. Sizes: 360x640, 390x844 and 1440x789. The hand numbers were taken at 390x844: reproduce them at that size. Taps are the fewest taps, from the top of the landing, that bring the goal on screen. Words passed are the words of main text above the goal. (b) Length and repetition: phone screens per page, words behind closed folds per page, footer height, and how many times a page says "$100", "48 hours" and "set-up and pack-down", counted in the text of `<main>` with folds and hidden panels included and a no-break space read as a space, so that folding a repeat does not lower the count. (c) Pictures, the two counts: lead slots that show a photo whose screen is blurred, and video tiles that show a logo card. A photo is blurred by its file, not by its label: keep the list of blurred files in `tools/`, so that taking a label off never moves the row. (d) Owner queue: distinct open questions and answers applied, read from `npm run owner`.
  - `npm run scorecard` prints every row as before, now and target. `npm run scorecard -- --save` writes `tools/scorecard-baseline.json`: each row's before (set the first time the row is measured, and never changed), now and target, plus the gate numbers per page that the loop's Measure step compares with (Lighthouse performance and the audit's layout shift, each measured with nothing else running).
  - **Round 1**, before PAY-1's first edit. The questions row: for each booking surface and each question in the fixed list, the tool cuts out the rendered text of the booking block and of the list directly under it; a skeptic who did not build the change reads it and marks the question answered only when a sentence there answers it, quoting the sentence. A keyword match does not count. A question that waits on the owner reads "waits". The policy check in `npm run check`: every copy of a policy sentence equals `tools/policies.json` (PAY-1 starts that file). The FAQ twin check (FIND-3 describes it; round 1 needs it before PAY-1 adds a question). The smallest proof probe that answers PAY-1 and PAY-2: screens from each booking block to the nearest Blue Card line, cancel sentence and terms link.
  - **Round 3**, before PICK-2's first edit: the picker flight (see Number).
  - **Round 6**, before QUOTE-4's first edit: customer blockquotes match `tools/reviews.json`; the proof probe gains reviews and the Google chip.
  - **Round 9**: `npm run golive`, which reports what must go before launch, beside HAND-1; the new page events, tested in HAND-2.
- **Number:**
  - Journey measure in `tools/`: none (a throwaway `journeys.mjs` was written in scratch six times), to `npm run journeys`, run by `npm run scorecard`, in under 30 seconds.
  - packages `#book` at 390 x 844, as the tool reports it: 12.57 screens (hand probe), to reproduced within 0.1 screen.
  - Dive-In `#book` at 390 x 844, as the tool reports it: 6.35 screens (hand probe), to reproduced within 0.1 screen.
  - schools at 390 x 844, the button that opens the quote form: about 19 screens down (the scan's figure), to reproduced within 0.1 screen once the tool's own number is recorded.
  - packages picker flight at 390: 11.4 screens (scout's hand probe), to reproduced within 0.1 screen in round 3. The picker flight is how far the page scrolls, in 844 px screens, when a parent taps a chip in the ten-second guide (`.pk-picker button`) and then its "Pick a date" link (`[data-picker-book]`).
  - Scorecard rows built in round 0: no scorecard, to Journey, Length and repetition, the two Pictures counts and Owner queue, each with a "before" saved in `tools/scorecard-baseline.json`.
  - Gate numbers saved for the loop's Measure step: none tracked (`.loop/` is git-ignored), to Lighthouse performance and audit layout shift per page in `tools/scorecard-baseline.json`.
  - Controls that fire `package_select`: book-now only (the `pick-form` change handler in `book-now.html`; grep `event: 'package_select'`), not home's cards, the packages cards, the table or the chips, to every choosing control, with where it was chosen; each appears once in dataLayer (round 9, with HAND-2).
  - Events for chip use, the photo check and the missing-date help: none, to each appears once in dataLayer in a Playwright run (round 9).
  - Review and policy copies checked by `npm run check`: none (`facts.mjs` covers prices, markers, links and CTA wording only), to every copy of a policy sentence matches `tools/policies.json` (round 1) and every customer blockquote matches `tools/reviews.json` (round 6).
  - `npm run check` run time: about 8 seconds measured (`AGENTS.md` allows about 15), to stays under about 15 seconds.
  - Proof probe baseline: no probe in `tools/` (scratch numbers: schools Blue Cards at about screen 15, cancel terms absent on package pages), to the round 1 probe reproduces these, then shows each change moving its own number.
  - Go-live report: none (`dist/terms.html` shows the "Draft" box and 8 `dist/` pages show `[AMELIA BOOKING WIDGET]`), to `npm run golive` lists by page the `.bmn-review-note` boxes, "To be completed" text, noindex tags, unfilled widget placeholders and open owner questions, and prints the question sheet (round 9). Today that is `terms.html` and the 8 placeholder pages.
  - Scorecard row, booking placeholders left: 8, to 8. Amelia exists only in WordPress, so the count is a reminder for go-live and no round targets it.
  - Scorecard row, width offered to the calendar at a 360px screen: 212-280px, to at least 320px (the target set in PAY-4; built in round 1).
  - Scorecard row, distinct open owner questions: 41 distinct openings in `site/` before the Ask lines are merged in; record the sheet's own count as the "before". Reported, never targeted: it falls only when the owner answers.
  - Scorecard row, mutation score: 0 of 12 stopped, to 5 of 12 (GUARD-1 lists the twelve; built in round 4).
- **Do not:**
  - Do not build a tool before the round that first needs it. Build it before that round's first edit, so that it records a "before".
  - Add each new event with the control that fires it (PICK-1's chips and photo control, PAY-4's missing-date line). `package_select` from the home and packages pickers is also in HAND-2: build it once.
  - Do not fail the run because a journey got longer in screens or words. Fail only on a lost answer, a wording mismatch or more taps to the calendar. Report screens and words.
  - Agree the question list once and freeze it: price for my head count, my suburb's travel fee, rain, cancel, move the date, space, power, start time, how the film is played, who stays, what the form asks. Otherwise the loop tunes the list instead of the site.
  - The proof probe reports and compares with a baseline. It does not gate.
  - Cap proof at one review, one pill and one policy block per ask. Look at the 390 and 1440 screenshots before accepting any move.
  - `npm run golive` is a report, not a failing build. Amelia mounts only in WordPress, so a build that refuses placeholders can never pass in this repo.
  - Keep policy sentences out of `tools/facts.json`. They go in `tools/policies.json`.
  - About's team statement (`blockquote.bmn-quote` in `about.html#how`) is a blockquote but not a review. Register it as the business's own words.
  - No page carries a tag manager snippet, so the new events can only be tested in dataLayer.
  - What can only be read after launch is not a scorecard row. Of 100 visits to a package page, how many reach the calendar and how many pay; quote forms opened and sent; calls: these go in `prompts/backlog/waits-on-developer.md`, under "What to measure after launch", and are never filled with an estimate. The owner's own monthly figures, if the owner gives them, go there too, marked as the owner's estimate with the date.
  - Do not present lab journey numbers as conversions: label them as lab numbers.
  - Do not let one number stand alone. Keep rows paired so that one cannot be gamed: screens per page with words behind closed folds and with what stays on the first screen.
  - Do not build a second scorecard: this builds the one the loop prompt plans (section 3).
  - Do not trust the journeys probe (raw copy: `tools/scratch/journeys.mjs`) until it reproduces the earlier hand-measured numbers.
- **Check:** Round 0: `npm run journeys` reproduces 12.57 and 6.35 within 0.1 screen in under 30 seconds; `npm run scorecard` prints, and `--save` writes `tools/scorecard-baseline.json`; closing a fold that is open today raises that page's words behind closed folds; `npm run check` still passes. Round 1: deleting one answer changes the questions row; a policy sentence changed on one page fails `npm run check`; the proof probe reproduces today's numbers. Round 3: the picker flight reproduces 11.4. Round 9: each new event appears once in dataLayer.
- **Ask:**
  - Owner: Which outcome matters most to you this quarter: deposits, school quotes, corporate quotes or calls?
  - Owner: Roughly how many of each do you get in a month now?
