# Pass 68: the improvement loop

**To run it:** open this repo in a coding agent and say:

> Read `prompts/pass-68-loop.md` and run it. Use multi-agent workflows.

The agent can stop at any commit. To carry on later, say the same line again: section 10 tells it how to pick up where the last session stopped.

## 1. The job

The prototype in `site/` is clean. Pass 67 ran ten review rounds and fixed 128 confirmed defects. Every measure the repo has is at its ceiling: Lighthouse mobile performance 99 to 100, accessibility 100, layout shift 0, no axe violations, `npm run check` and the audit clean.

So stop hunting defects. Rounds 7 to 10 still confirmed 11 to 19 findings each, because the reviewers kept digging new corners: print, forced colours, 200% text on a 320 px phone. The fixes were real, and most sat where few customers go. A scan of the finished site, eight scouts each checked by a skeptic, found that what is left to win is of a different kind:

- questions the pages never answer (no page mentions rain; "cancel" and "refund" appear on none of the eight pages that take a booking);
- a calendar more than twelve phone screens down the packages page;
- lead photos with the screen blurred;
- a desktop that pass 67 protected and never designed;
- link previews with no picture (none of the ten share images exists);
- about forty facts only the owner has.

This pass makes the site better at its three jobs:

1. A parent on a phone chooses a package and pays the $100 deposit.
2. A school, an OSHC service, a company or a council asks for a quote, and has what they need to get a yes from a committee or a manager.
3. A WordPress/Elementor developer rebuilds the site without guessing.

Work as a loop: measure, change one thing, try to show it did not help, keep it or revert it, commit, repeat.

## 2. Read these first

- `AGENTS.md`: the rules and the commands. They all still hold, with the changes in section 6.
- `prompts/pass-68-backlog.md`: the index of things to improve. The detail is in `prompts/backlog/`, one file per round. Each item says what a visitor meets today, the change, the numbers that should move, what it waits on and what not to do. Read the index now, and each round's file when you start that round.
- `prompts/ledger.json`: the loop's memory. It holds the decisions already made, the findings already refuted with the reason, and the 140 defect signatures already handled. Do not reopen any of them without new evidence. Add to it; never delete from it.

## 3. How to tell better from different

Every existing measure is at its ceiling, so the loop cannot yet tell "better" from "different". `npm run scorecard` fixes that. Round 0 builds its first rows; later rounds add the rest.

A row is built in the round that first needs it, before that round's first edit, so it records a "before". Every row carries three values: before, now and target. Rows:

- **Journey.** From each landing page to its goal (the calendar slot, or the button that opens the quote form), on a phone screen and in a laptop window: taps, and how many screens down the goal starts. FOUND-3 names the sizes.
- **Questions.** For the buyer questions listed in the backlog (rain, cancelling, moving the date, the travel fee, how many children, what a school night costs, when a quote comes back and the rest): is each answered inside the booking or quote block, or in the FAQ directly under it?
- **Length and repetition.** Phone screens per page, footer height, and how many times one rendered page says "$100", "48 hours" and "set-up and pack-down".
- **Pictures.** The photo's share of the first phone screen, the longest run of screens with no photo, lead photos that carry a "Screen blurred" label, video tiles that show a logo card.
- **Composition** (`npm run compose`). In real browser windows (1366x657, 1536x730, 1440x789, 1920x953, 1280x593), on touch tablets (768x1024, 820x1180, 1024x768, 1180x820) and on a phone on its side (844x390): where each page's first-screen target sits, how much of each band's width is used, whether the header fits on one line.
- **The pay box.** Booking placeholders left (8 today), and the width the calendar is offered on a 360 px screen (212 to 280 px today).
- **Search and sharing.** Share images that exist, structured data that equals the visible page, titles and H1s that carry the page's search phrase.
- **The ratchet.** Mutation score (section 4, step 7) and the share of a round's findings that belong to a class already fixed once.
- **Owner queue.** Distinct open questions, and answers applied.
- **After launch.** Of 100 visits to a package page, how many reach the calendar and how many pay; quote forms opened and sent; calls. These rows say "no data until launch". Never fill them with an estimate.

Three rules keep the scorecard honest:

- Before trusting a new row, check that it reproduces the hand-measured number in the backlog. Where the two disagree, find out which is wrong.
- These are lab numbers. Report them as "the calendar starts 6 screens down", never as a conversion gain.
- Read rows in pairs, so that one cannot be gamed: screens per page with what stays on the first screen; repetition with the questions answered.

## 4. Every round

One theme per round, in the order of section 5.

1. **Predict.** Before any edit, write down which scorecard rows this theme should move and by how much. Shoot the "before" at 390 and 1440, and at 768 and 1024 when the theme touches tablet or desktop.
2. **Explore, when the theme is a design.** For a new layout, component or page structure, get three independent proposals from three builders in separate git worktrees, each with a different brief: the smallest change that meets the target; the boldest; the one that starts from the content. Three judges compare unlabelled screenshots of the three and of the current page, and say which serves the named visitor best and why. Build on the winner and graft in the best ideas of the others. For a content fix or a tool, skip this step.
3. **Build.** One builder owns each file for the round. `site/design-system.css` and `site/assets/js/bmn.js` have a single owner. Mark non-obvious changes `pass 68: why`.
4. **Try to refute it.** Independent skeptics, each with a different lens, each looking at the before and after screenshots for themselves, each told to answer "revert" when unsure:
   - the visitor the theme is for, walking the journey on a 390x664 screen;
   - another visitor who may be worse off: the laptop user, the quote buyer, someone who lands half-way down the page from a link;
   - rules and facts: prices, markers, no invented claims, voice;
   - robustness: 200% text and zoom, keyboard and screen reader, reduced motion, forced colours, the page without JavaScript, print where the page prints;
   - regression: screenshot diffs of the pages the round did not mean to change.
5. **Measure.** `npm run scorecard`, `check`, `audit`, `stickybar` and `build`; `largetext` and `lighthouse` on the touched pages. Run Lighthouse with no other browser job running, because it reads low under load.
6. **Keep or revert.** Keep the change only if the predicted rows moved, no gate fell and no skeptic refuted it. Revert a change that only looks different. Record every revert and its reason in the ledger, so that nobody tries it again. A round that moves no row is reported as "no visitor-facing change".
7. **Ratchet.** No fix without a guard, or a written reason why not. Fix any defect met on the way; when it is the second of its kind, add a check for the kind. Prove each new check with a deliberate break. The measure is the mutation score: replay 12 of pass 67's defects as scripted edits on a scratch copy and count how many the gate stops.
8. **Record and commit.** Update the item's status line in its round file, the ledger and the scorecard baseline. One commit per theme: `Pass 68 round N (ID): <row> <before> to <after>`. Push.

If you have no subagents, run the same steps yourself, one role at a time: build, then re-read the result as each skeptic in turn, with fresh screenshots.

## 5. The order of work

Value first, with one exception: the owner's question sheet goes out in round 0, because the owner's answers take the longest to arrive. Ids match the backlog. The numbers in the right-hand column are the hand-measured "before" values; the backlog gives the targets in full.

| Round | Theme | Items | The number that should move |
|---|---|---|---|
| 0 | **Foundations.** The ledger and a numbers-only baseline in the repo, the owner sheet, the first scorecard rows. No edits to `site/`. | FOUND-1 to 3 | Nothing a visitor sees. Owner questions: 81 markers become one sheet of about 40 distinct questions |
| 1 | **The pay moment.** What happens to the $100 if plans change, who comes to the house, and a calendar box that fits a calendar. Build FIND-3's check (a visible FAQ answer equals its structured-data twin) before PAY-1 adds a question. | PAY-1 to 4 | "Cancel" answered at the pay box: 0 of 8, to 8 of 8. Calendar width at 360 px: 212–280 px, to 320 px or more |
| 2 | **The ratchet.** The cheapest checks for the defect classes that kept coming back. | GUARD-1 | Mutation score: 0 of 12, to 10 of 12 or more |
| 3 | **Choosing a package.** Choose by what a parent knows (children, pool, indoors), and a packages page that reaches the calendar. Build DESK-1's measure and phone lock before PICK-3's first edit. | PICK-1 to 3 | Packages on a phone: calendar 12.6 screens down, to about 6. On a laptop: first package name at 1,993 px, to the first screen |
| 4 | **Pictures.** Lead photos where the screen looks like a screen, pages that open on a picture, a footer that fits one screen. | PHOTO-1 to 4 | Blurred lead photos: 4 pages, to 0. Phone footer: 1,130 px, to 700 px or less |
| 5 | **Desktop and tablet.** A measure for them, a phone lock, then the first screens, the header and a tablet tier. | DESK-1 to 6 | Book Now's first laptop screen shows the package list or the calendar. Six menu links hidden between 1,000 and 1,239 px, to shown |
| 6 | **The quote lane.** A schools page for a reader with ten minutes, a quote hand-off that keeps the buyer's brief, a paper for the committee. | QUOTE-1 to 4 | Schools on a phone: 23.1 screens with the quote button 19 screens down. The scan set no target: the round's Predict step does |
| 7 | **Found and shared.** Share pictures, real addresses in `dist/`, structured data that cannot drift, the words parents search for. | FIND-1 to 6 | Share images that exist: 0 of 10, to 10 of 10. FAQ answers that differ from their structured data: 3, to 0 |
| 8 | **Answers.** How the night ends, the Dive-In "or indoors" answers, an FAQ search that does not dead-end. | ANSWER-1 to 3 | Questions row for each answer, to "answered" |
| 9 | **Hand-off.** One generated hand-off pack, the build-route decision sheet, a tested events table, tools that can measure any address, the chat bubble. | HAND-1 to 4 | A fresh agent given only `handoff/` and `dist/` answers 18 of 20 set questions |

After round 9, do what section 9 says.

An item may turn out to be wrong when you look closely. Then say so in the ledger with the evidence and move on. An item marked "unverified idea" in the backlog was raised by a skeptic and checked by nobody: measure it before you build it.

## 6. Rules

`AGENTS.md` holds them. Two change for this pass:

- **Desktop and tablet are in scope.** Rule 6 said "desktop intact". For pass 68 a desktop or tablet change is a deliberate design move from the backlog, reviewed at 768, 1024, 1366 and 1440. Phone layouts stay as they are unless the theme is a phone theme. The phone lock proves it: a saved fingerprint of each page's layout at 360, 390 and 430 (where each block sits and how big it is) that a desktop round must leave unchanged. DESK-1 builds it.
- **Comments say `pass 68`.**

Four matter more than they did in a defect loop:

- **Never fill a gap with invented content.** No new prices, ranges, reviews, review counts, client names, guest numbers, policies, reply times or legal wording. If a change needs one, it waits on the owner (section 7). Rewording and moving what the site already says is always allowed.
- **Delete nothing that is not said elsewhere on the same page or one tap away.** Shortening a page means removing repetition and moving detail behind a fold, never dropping a fact.
- **Read once.** Pass 67 cut repeated price and deposit lines. A booking block gains no rows: a new line takes the place of one the same block already says elsewhere.
- **New pages and new menu items wait for the owner's yes.** Build them on the branch, link them from nowhere and list them in the report.

## 7. Work that waits on the owner

About half the value in the backlog needs a fact, a photo, a review or a decision that only the owner has. Handle it the same way every time:

1. `npm run owner` (round 0) collects every `OWNER TO CONFIRM` and its unmarked cousins ("owner to decide", "To be completed"), merges duplicates, gives each question an id and writes `owner/questions.md`. The tool only reads `site/`: it changes no page. Each entry has the question in plain words, why a customer needs it, the pages it changes and the form of answer wanted. It never suggests an answer. Put the questions that unblock the most first: the wet-weather rule leads. Aim for a sheet the owner can answer in half an hour.
2. Build the place the answer will go, so that it drops in when it arrives. Nothing unanswered appears as visible text. `npm run build` prints what is still a placeholder (today: "8 booking slots hold a placeholder: preview only"), so that nobody takes a preview for a finished site.
3. When `owner/answers.json` holds an answer, apply it word for word on every page the question lists and remove the matching markers (the owner has now said so). Then make `npm run check` guard it: a figure goes in `tools/facts.json`, and a policy sentence that several pages repeat goes in `tools/policies.json`.
4. Agents never write an answer, a "suggested" answer or a default. Only the owner fills `owner/answers.json`, or a person pasting the owner's own words.

## 8. What the loop cannot see

Do not guess at these. Round 0 starts `prompts/handoff-checklist.md`; every round adds what it could not settle, with exactly what to ask for.

- **The real Amelia booking form**: its steps and their order, its height and width on a phone, how a taken date looks, card errors, and what it can pass to the thank-you page. Ask the developer for phone screenshots of every step. Until they arrive, design around a labelled stand-in calendar that lives in `tools/` and never ships in `site/` or `dist/`.
- **The real Sophiie quote form and chat bubble**: the form's fields, whether a link can prefill it, where it sends the visitor afterwards, and where the bubble sits against the phone bar.
- **The live site.** First test whether the sandbox can reach `brisbanemovienights.com.au`, `forms.sophiie.ai` and `cdn.sophiie.ai`. If it can, photograph the real calendar, form and bubble at 360 and 390, and measure the live site with the same tools, so that the owner gets "new site against current site". If it cannot, say so in the report and ask for those three hosts to be allowed. Do not work around a blocked host.
- **Real phones**: Safari, the share sheet, printing, the keyboard over a form, link previews in Messages and WhatsApp. Write a 15-minute script of yes-or-no steps for one iPhone and one Android phone.
- **Real visitors**: where they land, where they leave, which device quote buyers use. The pages already push named events (`package_select`, `booking_view`, `deposit_paid`, `quote_view`, `cta_click`).
- **Google**: Search Console queries, the Rich Results Test, the Business Profile. Title changes stay drafts until there is Search Console data.

## 9. When to stop, and what to hand back

- **A theme** stops when it meets its target, or after two attempts that fail to move its number. Record it and move on.
- **The pass** stops when every backlog item that does not wait on the owner or the developer is shipped, reverted or judged low.
- **Then one defect review**, over the files pass 68 changed, with pass 67's lenses. Fix what it confirms. A lens that finds nothing medium or higher for two rounds is rested, not retired: it runs on changed files only. Run no other full-site defect sweep.
- **Stop early and report** if three themes in a row are reverted: the backlog or the measures are wrong.

Hand back, in plain words the owner can read:

- the scorecard, before and after;
- what shipped, by theme, with its numbers;
- what was reverted, and why;
- the owner sheet, shortest path first;
- the hand-off checklist;
- what you could not verify.

## 10. Picking up where the last session stopped

Read the ledger. List where every backlog item stands with `grep -h "^## [A-Z]*-[0-9]\|Status:" prompts/backlog/*.md`. Run `npm run scorecard` and compare it with the committed baseline. Start at the first round whose items are not all shipped, reverted or waiting. If `owner/answers.json` has new answers, apply them first (section 7, step 3): an owner's answer outranks every other item.
