# Pass 68: the improvement loop

**To run it:** open this repo in a coding agent and say:

> Read `prompts/pass-68-loop.md` and run it. Use multi-agent workflows.

The agent can stop at any commit. To carry on later, say the same line again: section 10 tells it where to pick up.

## 1. The job

The prototype in `site/` is clean. Pass 67 ran ten review rounds and fixed 128 confirmed defects. Every measure the repo has is at its ceiling: Lighthouse mobile performance 99 to 100, accessibility 100, layout shift 0 in Lighthouse, no axe violations, `npm run check` and the audit clean.

So stop hunting defects. Rounds 7 to 10 still confirmed 11 to 19 findings each, because the reviewers kept digging new corners: print, forced colours, 200% text on a 320 px phone. The fixes were real, and most sat where few customers go. A scan of the finished site, eight scouts each checked by a skeptic, found that what is left to win is of a different kind:

- questions the pages never answer (no page mentions rain; "cancel" and "refund" appear on none of the eight pages that take a booking);
- a calendar more than twelve phone screens down the packages page;
- lead photos with the screen blurred;
- a desktop that pass 67 protected and never designed;
- link previews with no picture (none of the ten share images exists);
- about 130 questions only the owner can answer.

This pass makes the site better at its three jobs:

1. A parent on a phone chooses a package and pays the $100 deposit.
2. A school, an OSHC service, a company or a council asks for a quote, and has what they need to get a yes from a committee or a manager.
3. A WordPress/Elementor developer rebuilds the site without guessing.

Work as a loop: measure, change one thing, try to show it did not help, keep it or revert it, commit, repeat.

## 2. Read these first

- `AGENTS.md`: the rules and the commands. They all still hold, with the changes in section 6.
- `prompts/pass-68-backlog.md`: the index of things to improve. The detail is in `prompts/backlog/`, one file per round. Each item says what a visitor meets today, the change, the numbers that should move, what it waits on and what not to do. Read the index now and each round's file as you start the round.
- `prompts/ledger.json`: the loop's memory. It holds the decisions made, the findings refuted with the reason, and the 140 defect signatures already handled. Do not reopen any of them without new evidence. Add to it; never delete from it.
- `prompts/progress.md`: what the owner reads. Section 4 says what goes in it.

## 3. How to tell better from different

Every existing measure is at its ceiling, so the loop cannot yet tell "better" from "different". `npm run scorecard` will. It does not exist yet: round 0 builds it with its first rows and saves them in `tools/scorecard-baseline.json`. Each later row is built in the round that first needs it, before that round's first edit, so that it records a "before".

Every row carries three values: before, now and target. "Before" is the value at the start of the pass and never changes. Rows:

- **Journey.** From each landing page to its goal (the calendar slot, or the button that opens the quote form), on a phone screen and in a laptop window: taps, and how many screens down the goal starts, with every fold in its default state. FOUND-3 names the sizes and the landings.
- **Questions** (the questions row). Two fixed lists of buyer questions: FOUND-3's for the party pages, QUOTE-1's six for the quote pages. Is each answered inside the booking or quote block, or in the list directly under it? It counts as answered only when a skeptic reading the rendered block finds the answer in a sentence there, not by keyword match. One that waits on the owner reads "waits", and no round targets it.
- **Length and repetition.** Phone screens per page, words behind closed folds per page, footer height, and how many times one page says "$100", "48 hours" and "set-up and pack-down".
- **Pictures.** The photo's share of the first phone screen, the longest run of screens with no photo, lead photos that carry a "Screen blurred" label, video tiles that show a logo card.
- **Composition** (`npm run compose`, which DESK-1 builds in round 3). Where each page's first-screen target sits and whether the header fits on one line. Four windows decide a layout question (1366x657, 1440x789, 768x1024, 1024x768), and a phone on its side (844x390) is checked too. DESK-1's other windows are for the DESK items only.
- **The pay box.** The width the calendar is offered on a 360 px screen (212 to 280 px today). Booking placeholders left: 8. It stays 8 here, because Amelia exists only in WordPress: a reminder for go-live, not a target.
- **Search and sharing.** Share images that exist, structured data that equals the visible page, titles and H1s that carry the page's search phrase. A phrase counts once per page, in the title or the H1, and only where it is plainly true.
- **The ratchet.** The mutation score: of twelve pass 67 defects replayed as scripted edits, how many the gate stops. GUARD-1 lists the twelve.
- **Owner queue.** Distinct open questions, and answers applied. It falls only when the owner answers: report it, never target it.

What can only be read after launch (visits that reach the calendar, deposits paid, quote forms sent, calls) is not a scorecard row. It is a short list in `prompts/backlog/waits-on-developer.md`, "What to measure after launch". Never estimate it.

Five rules keep the scorecard honest:

- Before trusting a new row, check that it reproduces the backlog's hand-measured number, to within a tenth of a screen or 8 px. If the two still differ after one look at both, record both, use the tool's number as the "before" and go on.
- Once a row has a "before", do not change how it is measured. Otherwise the loop tunes the measure instead of the site. If you must change it, measure the before again in a commit of its own.
- These are lab numbers. Report them as "the calendar starts 6 screens down", never as a conversion gain.
- Read rows in pairs, so that one cannot be gamed: screens per page with words behind closed folds and with what stays on the first screen; repetition with the questions answered. A fact moved behind a closed fold is still counted.
- Check twice that the numbers still mean something. After rounds 3 and 6, a fresh agent who has not seen the scorecard gets unlabelled phone screenshots of three journeys (a parent booking, a school and a company each asking for a quote) from commit e82e52d and from now, in random order, and says which is better for that visitor and why. If it prefers the old one for a journey the scorecard says improved, stop and find out which is wrong. Then fix the measure or revert the change.

## 4. Every round

One theme per round, in section 5's order. Inside a round, take the items one at a time, in the round file's order. Only one builder edits `site/` at a time; tools can be built side by side.

The tools serve the change. Build the smallest probe that answers this round's question. A round spends at most about a third of its effort on tools, and two rounds in a row never both ship nothing a visitor can see.

For each item:

1. **Predict.** Where the backlog gives a target, it stands. Where it says "set in the round's Predict step", write the target into the item's Number row and the ledger. It must make at least one sentence of the item's **Today** line false. A row that only real traffic, the owner or the WordPress build can move gets no target: write "after launch" or "waits". Commit this before the first edit to `site/` and do not change it afterwards: a target set after the result proves nothing. Then shoot the "before": `npm run shots -- --label r1-pay1-before --widths 390,1440`, with 768, 1024 and 1366 added when the item touches tablet or desktop.
2. **Explore, for five items only:** PICK-1, PICK-2, PHOTO-2, DESK-2 and QUOTE-1. Every other item has one builder: the backlog already says what to build. For these five, three builders in separate git worktrees (link the main checkout's `node_modules` into each; git ignores the link) work from different briefs: the smallest change that meets the target; the boldest inside the item's **Do not** list; the one that starts from the content. Three judges compare unlabelled screenshots of the three and of the current page, and say which serves the named visitor best and why. Two votes win. If no two agree, or the current page wins, build the smallest.
3. **Build.** Mark non-obvious changes `pass 68: why`. A subagent reads `AGENTS.md` and never this file, so give each one the full text of its item, section 6 and the ledger entries the item names.
4. **Try to refute it.** Independent skeptics, one lens each, each reading the before and after screenshots:
   - the visitor the item is for, walking the journey on a 390x664 screen;
   - another visitor who may be worse off: the laptop user, the quote buyer, someone who lands half-way down the page from a link;
   - rules and facts: prices, markers, no invented claims, voice, the item's **Do not** list;
   - robustness, on what the item changed and nothing else: large text, keyboard, reduced motion, the page without JavaScript. Forced colours and print only where the item's **Check** asks;
   - regression: screenshot diffs of the pages the item did not mean to change.

   A change to one block of text needs only the rules and regression skeptics. A step that changes no page skips them all: a tool's test is that it reproduces the hand-measured number and catches a deliberate break.

   Nobody holds a bare veto. An objection counts only with evidence: a screenshot region, a measured number, a quoted rule or fact, or a failed gate. "Unsure" is reported as "no evidence" and does not count. A change is refuted when a skeptic shows that a named visitor's journey got worse (with the measurement), a rule or fact was broken, an untouched page changed, or a gate failed. An evidenced objection gets one fix attempt. If it still stands, revert.
5. **Measure.** One agent runs this step, after every builder and skeptic has stopped, because Lighthouse reads low under load: `npm run scorecard`, `owner`, `check`, `audit`, `stickybar` and `build`; `largetext` and `lighthouse` on the touched pages. The gates: `npm run check` passes; `npm run owner` prints 0 errors; the audit has 0 errors and layout shift of 0.02 or less; Lighthouse accessibility and best practices are 100; Lighthouse performance is within 2 points of the baseline in `tools/scorecard-baseline.json` when run alone (re-run once before judging).
6. **Keep or revert, item by item.** Keep the item when its main row (the first under **Number**) gets at least half way from where it stood before the edit to its target, no paired row and no row an earlier item moved gets worse, no gate fails and no evidenced objection stands. Otherwise make one more attempt, then revert. Record a change kept short of its target as "kept, part way", with both numbers. Some items serve the developer and their rows count structure or papers (PAY-3, the hand-off items): keep one when its own counts moved and no visitor row got worse. An item built in parts is kept part by part: its **Number** line names the row each part is kept by, so a later part is never read against a row an earlier part moved; a part that builds a tool is kept by the tools test of step 4. A step that adds only `OWNER TO CONFIRM` comments (the part of an OWNER item that needs no answer) is kept when its marker row reaches its target, `npm run owner` maps every new marker, the facts baseline holds the new marker count and no page looks different. It is then done: never judge it low or skip it, because the marker is what carries the question to the owner. A revert takes the change out of `site/` and keeps the measure. Record it and its reason in the ledger, so that nobody tries it again.
7. **Ratchet, with a limit.** Fix a defect met on the way only if a visitor would meet it on a phone or a laptop at normal text size, or it breaks a gate. Note the others in the ledger's `leftAsIs` list as "seen, left". When a class of defect appears a second time, write a check for the class and prove it with a deliberate break.
8. **Record and commit.** One commit per item, or per step where the round file lists steps: `Pass 68 round N (ID): <row> <before> to <after>`. Each is kept or reverted by itself. In the same commit, update the item's status line, add an entry to the ledger's `pass68` list and save the scorecard's "now" (`npm run scorecard -- --save`). A reverted item still gets its commit: the ledger entry and the status line. A step that adds an `npm run` command adds its one line to the Commands block of `AGENTS.md` in the same commit: that block is the only place a subagent learns a command. Push after each commit, to the branch the ledger names in `pass68branch`. Open no pull request and merge nothing unless the person asks.

Round 0 and any other step that changes no file in `site/`: skip the "before" shots, step 2 and step 4's skeptics, and in step 5 run only `npm run check`, `npm run owner` and the item's own Check line. The tools test that closes step 4 still applies to a step that builds a tool: step 6 keeps the tool by it. Step 0c also runs `npm run audit` and `npm run lighthouse` once, with nothing else running, because the baseline saves their numbers per page. A step that edits only comments in `site/` (steps 1f and 3g) is run the same way, with one difference: it shoots a "before" and an "after" and shows with `npm run vdiff` that no page looks different, because step 6 keeps it only then.

After each round, update `prompts/progress.md` for the owner, in plain words, newest first: what changed, the numbers before and after, which pages to look at, what was reverted and why, and what waits on the owner. Each shipped item that changes what a visitor sees gets one before-and-after pair in `prompts/progress/`: phone width, JPEG, at most 150 KB each. Every other image stays out of git. If the person has given an artifact link for the site, republish it after a round that kept a change, never with the test calendar in it.

If you have no subagents, run the same steps yourself, one role at a time. Judge only from fresh screenshots, and say in `prompts/progress.md` that the review was a self-review.

## 5. The order of work

What a visitor can see comes early. Round 0 still goes first, because the owner's answers take the longest to arrive. The right-hand column gives the hand-measured "before" values; the backlog gives the targets in full.

| Round | Theme | Items | The number that should move |
|---|---|---|---|
| 0 | **Foundations.** Small on purpose: the ledger, two rule changes in `AGENTS.md`, the owner sheet, a first scorecard, one test of the three live hosts. No edits to `site/`. | FOUND-1 to 3 | Nothing a visitor sees. 81 markers and the backlog's Ask lines become one owner sheet: about 130 owner questions |
| 1 | **The pay moment.** What happens to the $100 if plans change, who comes to the house, a calendar box that fits a calendar. The round file gives the order: tools first. | PAY-1, PAY-2; PAY-3 part 1; PAY-4 parts 1 and 2 | "Cancel" answered at the pay box: 0 of 8, to 8 of 8. Calendar width at 360 px: 212–280 px, to 320 px or more |
| 2 | **Pictures.** Lead photos where the screen looks like a screen, pages that open on a picture, a footer that fits one screen. | PHOTO-1 to 4 | Blurred lead photos: 9 pages, to 0. Phone footer: 1,130 px, to 700 px or less |
| 3 | **Choosing a package.** Choose by what a parent knows (children, pool, indoors), and a packages page that reaches the calendar. | PICK-1 to 3; PAY-4 part 4; DESK-1's two tools | Packages on a phone: calendar 12.6 screens down, to about 6. On a laptop: first package name at 1,993 px, to 1,250 px or less (the second screen at 1366x657; the first holds the hero, "From $350" and both buttons) |
| 4 | **The ratchet.** Four cheap checks for defect classes that kept coming back, and the mutation replay. | GUARD-1 | Mutation score: 0 of 12 stopped, to 5 of 12. The other seven are listed as known gaps |
| 5 | **Desktop and tablet.** The first screens, the header and a tablet tier. | DESK-1 to 6 | Book Now's first laptop screen shows the package list or the calendar. Six menu links hidden between 1,000 and 1,239 px, to shown |
| 6 | **The quote lane.** A schools page for a reader with ten minutes, a quote hand-off that keeps the buyer's brief, a paper for the committee. | QUOTE-1 to 4; PAY-3 parts 2 and 3 | Schools on a phone: the buyer's six questions with a link from the hero to the answer, 1 of 6, to 6 of 6. The 23.1 screens and the quote button 19 screens down are reported, not targeted: only a new section order or a split moves them, and both wait on the owner |
| 7 | **Found and shared.** Share pictures, real addresses in `dist/`, structured data that cannot drift, the words parents search for. | FIND-1 to 6 | Share images that exist: 0 of 10, to 10 of 10. FAQ answers that differ from their structured data: 3, to 0 |
| 8 | **Answers.** How the night ends, the Dive-In "or indoors" answers, an FAQ search that does not dead-end. | ANSWER-1 to 3 | Questions row for each answer, to "answered" |
| 9 | **Hand-off.** One generated hand-off pack, the build-route decision sheet, a tested events table, tools that can measure any address, the chat bubble. | HAND-1 to 4; PAY-4 parts 3, 5 and 6 | A fresh agent given only `handoff/` and `dist/` answers 18 of 20 questions written before the pack was built (`tools/handoff-questions.json`) |

At the end of round 0, show the owner sheet's first ten questions in your message and go straight on to round 1. Never wait for an answer: the parts that need one are marked.

OWNER-1 to OWNER-8 have no round of their own. The part of each that can go now rides with the round that touches the same block, and that round's file names it in its order of work: OWNER-1's markers in round 1, OWNER-3's markers in round 3, OWNER-4's break-even line in round 6, OWNER-2's pre-filled email in round 7. The rest lands when the answer arrives.

If an item turns out to be wrong when you look closely, say so in the ledger with the evidence and move on. The ideas in `prompts/backlog/unverified-ideas.md` were checked by nobody. They are optional and never hold up the end of the pass: measure one before you build it.

## 6. Rules

`AGENTS.md` holds them. Two change for this pass. Round 0 writes both into `AGENTS.md` itself, because that is the file subagents read (FOUND-1 has the wording).

- **Desktop and tablet are designed on purpose.** A desktop or tablet change is now a planned item from the backlog, reviewed at 768, 1024, 1366 and 1440. An item whose name or **Do not** says desktop, laptop or tablet only must leave phones as they are. The phone lock proves it: a saved fingerprint of each page's layout at 360, 390 and 430. DESK-1 builds the lock in round 3. Until then, prove it with `npm run vdiff`.
- **Comments say `pass 68`.**

These matter more than they did in a defect loop:

- **Never fill a gap with invented content.** No new prices, ranges, reviews, review counts, client names, guest numbers, policies, reply times or legal wording. If a change needs one, it waits on the owner (section 7). Moving what the site already says is allowed. Rewording it is allowed when the meaning stays the same. Sentences about money, refunds, safety and legal terms are copied, never reworded.
- **Delete nothing that is not said elsewhere on the same page or one tap away.** Shortening a page means removing repetition and moving detail behind a fold, never dropping a fact. Hide nothing at phone widths to shorten a page: phone and desktop carry the same content.
- **Read once.** Pass 67 cut repeated price and deposit lines. A booking block gains no rows: a new line takes the place of one the same block already says elsewhere. PAY-1 names the one exception.
- **New pages and new menu items wait for the owner's yes.** Do not build them: a page built on a guess costs a round and can leak into `dist/`. Write a half-page outline in `prompts/progress.md` (the sections, and the page each sentence would come from) and put the yes-or-no question on the owner sheet.
- **When two things disagree,** the higher of these wins: the rules in `AGENTS.md`; the owner's recorded answers; ledger decisions; this prompt; the backlog item; an unverified idea. A ledger decision gives way to a backlog item only when the item states new evidence. When two backlog items disagree, the one that shipped first stands and the later one adapts. Write the choice in the ledger.

## 7. Work that waits on the owner

About half the value in the backlog needs a fact, a photo, a review or a decision that only the owner has. The person running this loop is very likely the owner, or works with the owner. Handle it the same way every time:

1. `npm run owner` (FOUND-2 builds it in round 0) merges every `OWNER TO CONFIRM` marker, its unmarked cousins, the backlog's "Owner:" **Ask** lines and the ledger's `ownerQuestions` into one sheet, `owner/questions.md`, and gives each question an id. It changes no page. The sheet has two tiers: "The first ten minutes", the ten questions that unblock the most, with the wet-weather rule first; and "The rest", which opens with a "Start here" block and is then grouped by topic. It never suggests an answer.
2. Mark the place the answer will go with an `OWNER TO CONFIRM` comment. In the same commit, add each new marker and each new or changed "Owner:" Ask line to one question's `covers` in `owner/question-map.json`, or `npm run owner` fails. Fix the map, never the tool; write a new question by FOUND-2's rules (a plain question, the why from the item's Today line, the form of answer, no suggested answer). Build no hidden element and no empty slot for an answer that has not arrived, and show nothing unanswered as visible text. Words the site already publishes may be repeated elsewhere on the site word for word: the cancel sentences from `faq.html` beside the pay box, for example. An open owner question about them blocks rewording, not repeating.
3. The owner answers in any form: in the chat, in an email pasted in, or in plain words in `owner/answers.md`. Look for new answers at the start of every round. Copy the owner's words exactly into `owner/answers.json` (round 0 starts it as an empty list), with the question id, the date and where the words came from. Agents never compose, complete, tidy or suggest an answer. If an answer is unclear, ask again.
4. Apply an answer before any other item, on every page the question lists, and take the matching markers out. A sentence goes in word for word. A yes, a no or a figure goes into the sentence the page already has; where the page has none, ask the owner for the words. Then make `npm run check` guard it: a figure goes in `tools/facts.json`, a policy sentence that several pages repeat in `tools/policies.json` (round 1 starts that file, in step 1a). Copying in an owner's answer is the one edit an agent makes to `tools/facts.json`. `tools/policies.json` takes two more: a sentence the site already publishes, copied word for word with its source and marked unconfirmed while an owner question on it is open, and the empty "weather" entry of step 1f. No agent words an entry in either file. Then run `node tools/facts.mjs --update-baseline`. An applied answer is kept by the **Number** row that names its fact, once the gates pass: a row that waits on another answer does not count against it, and the loop never reverts an owner's words for a number.

## 8. What the loop cannot see

Do not guess at these. `prompts/backlog/waits-on-developer.md` lists them, with exactly what to ask for. Every round adds what it could not settle.

- **The real Amelia booking form**: its steps, its size on a phone, how a taken date looks, card errors, what it passes to the thank-you page. Until the developer sends phone screenshots of every step, measure the slot with the labelled test calendar that PAY-4 builds in `tools/`. It never ships in `site/` or `dist/`.
- **The real Sophiie quote form and chat bubble**: the form's fields, whether a link can prefill it, where it sends the visitor afterwards, where the bubble sits against the phone bar.
- **The live site.** Round 0 tests once whether the sandbox can reach `brisbanemovienights.com.au`, `forms.sophiie.ai` and `cdn.sophiie.ai`: one read-only request each. If a host answers, look only: photograph the real calendar, form and bubble at 360 and 390. Never type into or submit a form on the live site. If a host is blocked, say so in `prompts/progress.md` and ask there for it to be allowed. Do not stop, and do not work around the block.
- **Real phones**: Safari, the share sheet, printing, the keyboard over a form, link previews in Messages and WhatsApp. HAND-4 writes a 15-minute script of yes-or-no steps for one iPhone and one Android phone.
- **Real visitors**: where they land, where they leave, which device quote buyers use.
- **Google**: Search Console queries, the Rich Results Test, the Business Profile. Title changes stay drafts until there is Search Console data.

## 9. When to stop, and what to hand back

- **An item** stops when it is kept, or after two attempts. An attempt is one build that reached step 5. The three proposals of step 2 count as one.
- **The pass** stops when every part that needs no answer from the owner or the developer is done. Done means shipped, reverted, waiting or judged low. Judge a part low only with a number: its **Today** line is no longer true, or the change cannot move its main row.
- **Then one defect review, one round,** of what pass 68 changed, with pass 67's lenses: conversion and content, phone layout, accessibility, desktop regression, large text, performance, consistency. Fix at most the 15 highest-severity confirmed findings and list the rest. There is no second round. Run GUARD-1's mutation replay (`npm run mutate`) once more first, for the final score.
- **Stop early and report** if three items in a row are reverted: the backlog or the measures are wrong.

Hand back `prompts/progress.md`, brought up to date, and say in your last message, in plain words the owner can read: the scorecard, before and after; what shipped, by theme, with its numbers; what was reverted, and why; the owner sheet, first ten questions first; what still waits on the developer; what you could not verify.

## 10. Picking up where the last session stopped

0. If `prompts/HANDOVER.md` exists, read its first lines: unless they say its steps were done, read the handover first. It says what to fix in this prompt and the backlog before the first run, and where the round 0 rehearsal left its work.
1. Work on the branch the ledger names in `pass68branch`: it has the latest pass 68 commit. If your session names a different branch to push to, start it from that branch's tip, write the new name in `pass68branch` in your first commit, push only to it, and say in `prompts/progress.md` and in your last message which branch now holds the pass. A worktree branch that the harness makes for a subagent is not the pass's branch: its commits are merged into the branch the ledger names, and its own name never goes in the ledger.
2. Run `git status` and `git worktree list`. Uncommitted edits or leftover worktrees mean the last session stopped mid-item. Throw them away and start that item again from the last commit.
3. Read the ledger. Its `pass68` list has one entry per commit: round, item, part, prediction, result, rows, commit. The last entry is where the pass stands. Its `state` block is pass 67's closing record, the site at e82e52d where this pass began, and is never updated.
4. List where every item stands: `grep -h "^## [A-Z]*-[0-9]\|Status:" prompts/backlog/*.md`. An item built in parts carries one status per part. Go down section 5's order and start at the first part that is still `open`.
5. If `npm run scorecard` does not exist yet, you are in round 0. If it does, run it. A "now" that differs from the one in `tools/scorecard-baseline.json` means something changed outside a commit: find out what before you edit.
6. `.loop/` is not in git. For a "before" picture, check out that commit into a scratch worktree and shoot it with `--root`.
7. If the owner has answered since the last session, apply the answers first (section 7).
