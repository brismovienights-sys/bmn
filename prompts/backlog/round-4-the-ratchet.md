# Round 4. The ratchet

The checks in this round change no page, so no screenshot skeptics run for them (loop prompt, section 4, step 4). Each check is kept by the tools test: it stops its own replay and raises nothing on today's site. If a step does edit `site/` (a split that a visitor meets, fixed under the ratchet rule), that edit is a commit of its own and gets the rules and regression skeptics.

**Order of work.** Each step is one commit.

- 4a. The mutation replay: `tools/mutate.mjs`, run as `npm run mutate`, promoted from `tools/scratch/replay.mjs`. It must reproduce "0 of 12 stopped" before any check is written. `facts.mjs` learns `--root` in this step.
- 4b. Check 1, keep-together.
- 4c. Check 2, structured-data prices.
- 4d. Check 3, same copy.
- 4e. Check 4, mount markers.
- 4f. Run `npm run mutate` again and record the score.

## GUARD-1. Checks for the classes that keep coming back
*Waits on: nothing. Impact: high. Effort: medium. Status: open.*

- **Today:** Ten rounds confirmed 128 of 140 findings, each proved by a throwaway script. `npm run check` covers facts, links, sideways scroll and console errors at 360 and 1440. Nothing watches the classes that return. "48 hours" breaking across lines was fixed in round 8, in three more places in round 9 and 15 more strings in round 10. The phone-menu script has 6 versions (8 raw). JSON-LD prices are unchecked. Replayed today, none of the twelve defects below is stopped by the gate.
- **Change:** Four checks and the replay. No more in this round.
  1. Keep-together, in the audit's in-page pass at 360, 390 and 430: a number and its unit, the phone number and a "$" amount never split across lines. It is an error from its first day, because a warning does not stop the gate. So that it can be: save the list of splits the site has today, each with a reason, and fail only on a new one.
  2. Structured-data prices, in `facts.mjs` with no browser: every JSON-LD price equals `tools/facts.json`. `facts.mjs` accepts `--root`, because the replay runs on a copy.
  3. Same copy: each named inline block (start with the phone-menu script) hashes the same on every page, or the page is listed as carrying its own version. A copy that changes without the list changing fails.
  4. Mount markers, in `facts.mjs` with no browser: on each page the counts of `data-integration="amelia"`, `[AMELIA BOOKING WIDGET]`, `id="sophiie-call"` and `bmn-sophiie-js` equal the counts saved beside the facts baseline. This is the marker rule in `AGENTS.md`, which no check holds today. A count changes only with `--update-baseline`, after an owner's or a developer's answer.
  5. The mutation replay, `npm run mutate`: it copies `site/`, `tools/` and `package.json` to a scratch folder, applies one replay, runs the gate there and counts how many replays the gate stops. It never edits `site/`.
- **The gate, for this score:** `npm run check`, then `npm run audit` on the pages the edit touches. A replay is stopped when either exits with an error.
- **The twelve replays.** Each is one scripted edit to a copy of the site. "Replace" means the text occurs once in the file. "Delete the line" means the one line that holds the text. If a later round changes a page so that the text is gone, write the edit again so that it brings back the same defect, and say so in the ledger.

  | # | Class | File | The edit | What a visitor meets |
  |---|---|---|---|---|
  | 1 | A unit splits from its number | `site/contact.html` | Replace `balance 48&nbsp;hours before` with `balance 48 hours before` | "48" ends one line and "hours" starts the next, at 360 and 390 |
  | 2 | A structured-data price drifts | `site/package-detail.html` | Replace `"price": "550",` with `"price": "560",` | Google is told $560; the page says $550 |
  | 3 | One copy of a shared script changes | `site/faq.html` | Replace `if (e.target.closest && e.target.closest('a')) {` with `if (e.target.tagName === 'A') {` | The phone menu behaves differently on one page |
  | 4 | A heading is lost from the outline | `site/book-now.html` | Replace `<legend><h2 class="bk-picks__h">1. Choose a package</h2></legend>` with `<legend>1. Choose a package</legend>` | A screen-reader user loses step 1 from the heading list |
  | 5 | A drawn arrow joins a link's name | `site/design-system.css` | Replace `content: " \2192"; content: " \2192" / "";` with `content: " \2192";` | The submenu link is read out with "right arrow" on every page |
  | 6 | A desktop hero shifts when the font arrives | `site/package-dive-in.html` | Delete the line `.pd-hero .bmn-btn-row { flex-direction: column; align-items: flex-start; }` | The hero buttons jump at 1440 as the page loads |
  | 7 | The phone number splits | `site/design-system.css` | Delete the line `:is(p, li) a[href^="tel:"]:not(.bmn-btn) { white-space: nowrap; }` | "1800 560" and "823" on two lines: booking-confirmed at 360, terms at 390 and 430, areas and testimonials at 430 |
  | 8 | An icon vanishes in forced colours | `site/design-system.css` | Delete the two lines that hold `:root .bmn-faq__q::after { forced-color-adjust: none;` and `:root .bmn-faq__item[open] .bmn-faq__q::after {` | The FAQ's plus and minus cannot be seen in Windows high contrast |
  | 9 | A keyboard focus ring is clipped | `site/home-a.html` | Delete the two lines that hold `.feature:has(.bmn-vid__link:focus-visible), .feature:has(.bmn-vid__link > iframe:focus-visible) {` and `.feature__media .bmn-vid__link:focus-visible, .feature__media .bmn-vid__link:has(> iframe:focus-visible) { outline: none; }` | Below 900 px the film's focus ring is cut off |
  | 10 | A fact is hidden on phones | `site/home-a.html` | Delete the line `.pkg-grid .pkg-byo { display: inline; }` | Luxury Picnic's bring-your-own-food note is missing at 360, 390 and 430 |
  | 11 | A mount point loses its marker | `site/packages.html` | Replace `<div class="bmn-slot" id="ameliaSlot" data-integration="amelia">` with `<div class="bmn-slot" id="ameliaSlot">` | Nothing today; the developer's build finds no place for the calendar |
  | 12 | A chosen state vanishes in the dark theme | `site/packages.html` | Delete the line that holds `:root:not([data-theme="light"]) .pk-picker button[aria-pressed="true"] {` | On a phone in dark mode the chosen chip looks like the others |

  Replays 1 to 6 are the ones the scan named. Replays 7 to 12 were chosen from pass 67's confirmed findings (review rounds 2, 10, 1, 10, 4 and 4), one from each of six classes that no tool watches. This round's checks aim at replays 1 and 7 (check 1), 2 (check 2), 3 (check 3) and 11 (check 4).
- **Number:**
  - Mutation score, past defects the gate stops when replayed on a scratch copy: 0 of 12 stopped (measured 9 Dec 2026 with `tools/scratch/replay.mjs`), to 5 of 12: replays 1, 2, 3, 7 and 11. The other seven stay "not stopped" on purpose and the scorecard lists them by name, so that the gaps are known. Each gets a check only under the ratchet rule (see Do not). The final score is taken once more before the pass's defect review.
  - Splits of a number from its unit, of the phone number or inside a "$" amount at 360, 390 and 430: not counted by the scan, to counted by check 1, each either fixed or on the saved list with its reason. Fix one in this round only if a visitor meets it at normal text size.
  - JSON-LD prices held by a check: none (`facts.mjs` reads "$" amounts in visible text only), to every JSON-LD price equals `tools/facts.json`.
  - Versions of the phone-menu script across the 21 pages: 6 once comments and spacing are stripped (8 raw; four pages carry page-specific code in the same block), target: set in the round's Predict step; each copy matches or is listed as page-specific.
  - `npm run check` run time: about 8 seconds, to under about 15 seconds.
- **Do not:**
  - Land the checks in the numbered order, one commit each, not all at once.
  - Define the keep-together rule tightly, as written: units are hours, metres, m, minutes, years and km; a "$" amount is checked only for a split inside itself. The scout's probe flagged "$100 deposit" and "10 years"; a loose rule will cry wolf.
  - Keep `npm run check` fast (AGENTS.md promises about 15 s): a check that needs a browser goes in the audit.
  - Do not write a check only to raise the score. The rest of the scan's list waits for the ratchet rule (loop prompt, section 4, step 7): a check is written when its class of defect turns up a second time in this pass. That list is: a dark-theme contrast pass in the audit; 1440 added to the layout-shift widths; the expected largest-paint element per template; a declarative runner (`tools/regress.json`); committed text snapshots of headings, controls and Tab order; `shoot.mjs` flags for dark theme, forced colours and print; a second CI job; a lint for comments that name a file, class or id that no longer exists.
  - Do not change the twelve replays to suit the checks. A replay may be rewritten only when its text has gone from the page, and then it must bring back the same defect.
  - Do not edit `site/` to merge the script versions in this round unless the Predict step sets that as the target. If it does, the regression skeptic reads all 21 pages.
  - The JSON-LD price check here is the one FIND-3 names. Build it once, here.
- **Check:** `npm run mutate` reproduces 0 of 12 before check 1 is written. After each check: its replay is stopped, and `npm run check` and `npm run audit` pass on the untouched site. After the round: the score is recorded in the scorecard and the ledger. `npm run check` stays under about 15 seconds.
