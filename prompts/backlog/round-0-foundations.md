# Round 0. Foundations

This round makes no edits to `site/`.

## FOUND-1. Memory in the repo
*Waits on: nothing. Impact: medium. Effort: small. Status: open.*

- **Today:** Most of what the loop knows lives outside git. `round1..round10.json` and the probes sit in a session scratchpad that a restart can clear. `.loop/` (9.3 GB) and `dist/` are git-ignored. Git tracks 162 files: of the loop's memory, only `prompts/ledger.json` (15 decisions, 13 refuted findings, 140 handled signatures, 16 owner questions). `AGENTS.md` has rules 1-8 and points to the ledger. No entry names a guard; no baseline is tracked.
- **Change:** Make this the first commit of the pass. The ledger is already committed as `prompts/ledger.json`: decisions, refuted findings with reasons, handled signatures. Add what it lacks: a class and a guard id, or "none", on each fixed entry. Add a numbers-only baseline. Promote the probes worth keeping from the scratch folders into `tools/`, each in the round that first needs it: the journeys probe (FOUND-3), the Amelia stand-in (PAY-4), the mutation replay (GUARD-1). `AGENTS.md` already points to the ledger and says to read it before raising a finding: add a pointer to the baseline. The round script writes the ledger, so it cannot fall behind.
- **Number:**
  - Findings a fresh agent raises that the ledger already lists as fixed or refuted (cold start, two pages): not measured by the scan, to 0.
  - Share of fixed ledger entries that have a guard: near 0 (none of the 140 handled signatures names a guard yet), target: set in the round's Predict step (it rises as GUARD-1 lands).
  - Loop decisions, findings and baseline tracked in git: the ledger only (`prompts/ledger.json`, one of 162 tracked files), with no baseline and no probes, to the ledger, a numbers-only baseline and the kept probes committed.
  - Scratch probes that later checks rely on, kept in `tools/`: none, to each one copied in before the round that uses it. They are `photo_screens.py`, `probe.mjs` and `box_classes.py` under `/tmp/claude-0/s/025426619972/scratchpad/opp-visual/`, the desktop probes under `/tmp/claude-0/s/025426619972/scratchpad/scan-desktop/`, the skeptic's probe under `/tmp/claude-0/s/025426619972/scratchpad/skeptic-desk/` and the hand-off probes under `/tmp/claude-0/s/025426619972/scratchpad/opp-handoff/`. The scratchpad can be cleared.
- **Do not:**
  - No images or screenshots in git: the baseline is numbers only.
  - Do not keep the ledger by hand: the round script writes it.
  - Do not promote every scratch probe at once: each tool is built in the round that first needs it, before that round's first edit.
- **Check:** Cold-start test: a fresh agent given only the repo reviews two pages. Count its findings that the ledger already lists as fixed or refuted; the count must be 0. Each round, report the share of fixed entries that have a guard.

## FOUND-2. The owner's question sheet
*Waits on: nothing (the answers it collects are what the owner items wait on). Impact: high. Effort: medium. Status: open.*

- **Today:** Open owner questions sit in 81 `OWNER TO CONFIRM` comments across 21 files (43 distinct texts, 41 distinct openings), four "To be completed" boxes in `terms.html` and at least nine unmarked variants. The ABN and menu notes each repeat on 21 pages. The owner's decisions live in comments and partly in the ledger (not the client names or trading name). No question sheet exists; `tools/facts.mjs` only counts markers per page.
- **Change:** Add `tools/owner-questions.mjs`, run as `npm run owner`. It collects every `OWNER TO CONFIRM`, "To be completed" box and unmarked variant ("confirm with owner", "owner to decide", "owner to confirm", "NOT claimed, because unconfirmed"), keys each by file plus normalised text, maps every comment to exactly one question and writes `owner/questions.md`. Each question appears once, with why a customer needs it, the spots it updates and the form of answer wanted, as tick boxes. Quote-lane questions sit in the same sheet, grouped: identity, money, timing, paperwork, film licence, site and power, OSHC, proof assets, enquiry tools. Append every owner question from this backlog's Ask lines. The owner's replies go into `owner/answers.json`, word for word with a date. Add a "Decided by the owner" list to `AGENTS.md`. Print the open-question count each round.
- **Number:**
  - Open questions the sheet collects, against a plain grep: 81 `OWNER TO CONFIRM` comments, 4 "To be completed" boxes, at least 9 unmarked variants and no sheet, to the sheet's source count equals the grep.
  - Distinct owner questions covered by the sheet: 0 of 41 distinct openings, to 41 of 41.
  - `OWNER TO CONFIRM` comments on schools, corporate, large-events, contact and quote-received mapped to exactly one question: 0 of 29 (no mapping exists; the 29 hold about 17 distinct questions), to 29 of 29.
  - Order of the sheet: no sheet, to ordered by what each answer lets the loop build. Weather comes first. Then the four "To be completed" points in `terms.html` (the `.tc-todo` boxes in `#balance`, `#site`, `#changes` and `#cancellation`), cancellation inside 7 days and date-change limits, collection and overnight, guests per bed, ABN and GST, phone hours and who answers, quote reply time, payment terms, licences, documents on request, reviews supply, names and photo. Developer items come last.
  - Open-question count printed each round: not printed, to printed; it falls only when answers arrive.
  - Pages with "insurance" in visible text: 0 of 21 with no check, to 0 of 21, held by a check.
  - `npm run check` run time: about 8 seconds measured (`AGENTS.md` allows about 15), to still under about 15 seconds.
- **Do not:**
  - The tool is read-only over `site/`. Do not write ids into the 81 comments: the tool keys each question without touching the pages. Section 7, step 1 of the loop prompt gives each question an id: the id lives in the sheet, never in a comment.
  - Remove a marker only when `owner/answers.json` holds the owner's reply, then run `facts.mjs --update-baseline` (AGENTS.md rule 2). Comments stay in the HTML until then.
  - No suggested answer. A tick box names a form of answer. It never offers a figure, a time or a policy the site does not state, and the sheet does not print the sentence an answer would publish.
  - List insurance under "Decided 4 Oct 2026, not reopened". Ask the weather question once and write no wording for it.
  - The "Decided by the owner" list holds: insurance not mentioned; no review count; approved client names, Somerville House excluded; hero films hidden; Blue Cards and trading name confirmed. No scan proposes these again. A new check keeps "insurance" out of visible text (now 0 of 21 pages).
  - Build one sheet. The merged question list in HAND-1's pack is this tool's output, not a second tool.
  - Aim for a sheet the owner can answer in half an hour (loop prompt, section 7).
- **Check:** The sheet's count equals a plain grep (81 markers, 4 terms boxes, at least 9 unmarked). All 29 quote-page comments map to one question each. The open count prints each round. For each answered question, every listed page contains the stored sentence. `npm run check` stays under about 15 seconds.
- **Ask:**
  - Owner: Who signs off the four open clauses in the terms?
  - Owner: What does OSHC "gaming" include? (The marker is in `schools.html#oshc`, under "What an OSHC day can look like".)
  - Owner: How many children does one OSHC set-up suit?
  - Owner: What does the room need for an OSHC day?
  - Owner: How do you handle film ratings when the children are of mixed ages?

## FOUND-3. Scorecard and journeys
*Waits on: the owner, in part (two answers fill the baseline; the tools and rules can be built now, after FOUND-1). Impact: high. Effort: medium. Status: open.*

- **Today:** The loop's report (`.loop/report.md`) is at its ceiling: 0 errors on 21 pages, 3 warnings, Lighthouse 99-100 / 100 / 100, layout shift 0.017 or less. Only screens per page (schools 23.1, packages 17.1, corporate 14.6, home 13.4) and weight still have range. `tools/` has no journey measure; a throwaway `journeys.mjs` was written six times. Nothing checks reviews or policy sentences. An owner cannot read "19 verified fixes".
- **Change:** Round 0 builds the first scorecard rows and the journey tool. Build every other tool in its own round. (1) `npm run scorecard`: the rows under Number, each with before, now and target, read in pairs. (2) `tools/journeys.mjs` (`npm run journeys`, inside `npm run loop`): for each landing (home, packages, five package pages, book-now) and goal (calendar on screen; calendar with package X chosen) at 360, 390 and 1440, record taps, screens and words passed. A questions ledger records per booking surface: answered or not, screens from the booking block, wording equal to the source clause. It writes `.loop/journeys.json` against a baseline. (3) `npm run check`: customer blockquotes match `tools/reviews.json`; policy sentences match `tools/policies.json`. (4) `tools/probe-proof.mjs` (`npm run proof`), modelled on `probe-stickybar.mjs`, writes `.loop/proof.json`. (5) `npm run golive` reports what must go before launch. (6) New page events.
- **Number:**
  - Journey measure in `tools/`: none (a throwaway `journeys.mjs` was written in scratch six times), to `npm run journeys`, part of `npm run loop`, runs in under 30 seconds.
  - packages `#book` at 390 x 844, as the tool reports it: 12.57 screens (hand probe), to reproduced within 0.1 screen.
  - Dive-In `#book` at 390 x 844, as the tool reports it: 6.35 screens (hand probe), to reproduced within 0.1 screen.
  - packages picker flight at 390: 11.4 screens (scout's hand probe), to reproduced within 0.1 screen.
  - Controls that fire `package_select`: book-now only (the `pick-form` change handler in `book-now.html`; grep `event: 'package_select'`), not home's cards, the packages cards, the table or the chips, to every choosing control, with where it was chosen; each appears once in dataLayer.
  - Events for chip use, the photo check and the missing-date help: none, to each appears once in dataLayer in a Playwright run.
  - Review and policy copies checked by `npm run check`: none (`facts.mjs` covers prices, markers, links and CTA wording only), to every customer blockquote matches `tools/reviews.json` and every copy of a policy sentence matches `tools/policies.json`.
  - `npm run check` run time: about 8 seconds measured (`AGENTS.md` allows about 15), to stays under about 15 seconds.
  - Proof probe baseline: no probe in `tools/` (scratch numbers: schools Blue Cards at about screen 15, cancel terms absent on package pages), to `npm run proof` reproduces these, then shows each change moving its own number. It reports the screens from each ask to the nearest review, Google pill, Blue Card line, cancel terms and terms link.
  - Go-live report: none (`dist/terms.html` shows the "Draft" box and 8 `dist/` pages show `[AMELIA BOOKING WIDGET]`), to `npm run golive` lists by page the `.bmn-review-note` boxes, "To be completed" text, noindex tags, unfilled widget placeholders and open owner questions, and prints the question sheet. Today that is `terms.html` and the 8 placeholder pages.
  - Scorecard row, booking placeholders left: 8, target: set in the round's Predict step.
  - Scorecard row, width offered to the calendar at a 360px screen: 212-280px, to at least 320px (the target set in PAY-4).
  - Scorecard row, distinct open owner questions: 41, target: set in the round's Predict step.
  - Scorecard row, mutation score: 0 of the 6 replays named in GUARD-1 are stopped today, to at least 10 of 12 (set in GUARD-1).
  - Scorecard row, repeat-class rate: not measured by the scan, to under 10% within two rounds (set in GUARD-1).
  - Scorecard rows after launch (of 100 visits to a package page, how many reach the calendar and how many pay; quote forms opened and sent; calls): no data until launch, to still marked "no data until launch" and never filled with an estimate.
  - Medium-or-higher findings the lens rule would have lost, rounds 1-10 replayed: 6 medium (and 17 low) lost under a rule that retires a lens, to 0 under the rest rule.
- **Do not:**
  - Do not build a tool before the round that first needs it. Build it before that round's first edit. First uses: the questions ledger, the policy check and the proof probe in round 1 (PAY-1, PAY-2); the reviews check in round 6 (QUOTE-4); the go-live report beside HAND-1 and the events test in HAND-2, in round 9.
  - Add each new event with the control that fires it (PICK-1's chips and photo control, PAY-4's missing-date line). `package_select` from the home and packages pickers is also in HAND-2: build it once.
  - Do not fail the run because a journey got longer in screens or words. Fail only on a lost answer, a wording mismatch or more taps to the calendar. Report screens and words against a budget a person sets.
  - Agree the question list once and freeze it: price for my head count, my suburb's travel fee, rain, cancel, move the date, space, power, start time, how the film is played, who stays, what the form asks. Otherwise the loop tunes the list instead of the site.
  - The proof probe reports and compares with a baseline. It does not gate.
  - Cap proof at one review, one pill and one policy block per ask. Look at the 390 and 1440 screenshots before accepting any move.
  - `npm run golive` is a report, not a failing build. Amelia mounts only in WordPress, so a build that refuses placeholders can never pass in this repo.
  - Keep policy sentences out of `tools/facts.json`, which is the owner-approved file. They go in `tools/policies.json`.
  - About's team statement (`blockquote.bmn-quote` in `about.html#how`) is a blockquote but not a review. Register it as the business's own words.
  - No page carries a tag manager snippet, so the new events can only be tested in dataLayer.
  - Do not retire a lens. Rest it: a lens with nothing medium or higher for two rounds runs on changed files only, and in full every third round. Replayed over rounds 1-10, a retire rule would have removed desktop after round 3, content after round 4, code after round 7 and accessibility after round 8.
  - Every round names the row it means to move and by how much. A round that moves none reports "no visitor-facing change". Add a new lens only with its instrument.
  - Do not present lab journey numbers as conversions: label them as lab numbers.
  - Do not let one number stand alone. Keep rows paired so that one cannot be gamed: screens per page with what stays on the first screen.
  - Do not build a second scorecard: this adds rows to the one the loop prompt plans (section 3).
  - Do not trust the journeys probe (scratch copy: `/tmp/claude-0/s/025426619972/scratchpad/audit/convert/journeys.mjs`) until it reproduces the earlier hand-measured numbers.
  - Do not claim the lenses have run dry: round 10 confirmed 1 high and 7 medium of 11 findings.
- **Check:** `npm run journeys` reproduces 12.57, 6.35 and 11.4 within 0.1 screen, under 30 seconds. Deleting one answer or adding one tap fails `npm run loop`. Each new event appears once in dataLayer. `npm run proof` reproduces today's numbers. Replayed over rounds 1-10, the rest rule loses 0 medium-or-higher findings.
- **Ask:**
  - Owner: Which outcome matters most to you this quarter: deposits, school quotes, corporate quotes or calls?
  - Owner: Roughly how many of each do you get in a month now?
