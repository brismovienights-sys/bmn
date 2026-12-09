# Round 2. The ratchet

## GUARD-1. Checks for the classes that keep coming back
*Waits on: nothing. Impact: high. Effort: medium. Status: open.*

- **Today:** Ten rounds confirmed 128 of 140 findings, each proved by a throwaway script. `npm run check` covers facts, links, sideways scroll and console errors at 360 and 1440. Nothing watches the classes that return. "48 hours" breaking across lines was fixed in round 8, in three more places in round 9 and 15 more strings in round 10. The phone-menu script has 6 versions (8 raw). JSON-LD prices are unchecked.
- **Change:** 1. Keep-together check in the audit's in-page pass at 360/390/430: a number and its unit, the phone number and a "$" amount never split; short allow-list. 2. `facts.mjs`, no browser: every JSON-LD price equals `tools/facts.json`; `--root` accepted. 3. Same-copy check: named inline blocks hash alike on every page or are listed as page-specific. 4. Audit: one dark-theme axe contrast pass per page; 1440 added to the layout-shift widths; the expected LCP element per template. 5. `tools/regress.json`, a declarative runner (page, width, text size, selector, assertion): each later fix adds one line. 6. Committed text snapshots per page at 390 and 1440: heading outline; role, name and state of every control; Tab order. 7. `shoot.mjs` flags for dark theme, forced colours and print, vdiffed against the last accepted set. AGENTS.md rule: no fix without a guard or a written reason.
- **Number:**
  - Mutation score, past defects the gate stops when replayed on a scratch copy: 0 of the 6 replays the scan named (the four in Check, an arrow put back in a link name, a font-swap shift at 1440), to at least 10 of 12.
  - Time of the second CI job: not measured by the scan (two-page probes cost 1.5-2.2 s per page and width), to under about 3 minutes.
  - Repeat-class rate, the share of a round's confirmed findings in a class already fixed earlier: not measured by the scan, to under 10% within two rounds.
  - JSON-LD prices held by a check: none (`facts.mjs` reads "$" amounts in visible text only), to every JSON-LD price equals `tools/facts.json`.
  - Versions of the phone-menu script across the 21 pages: 6 once comments and spacing are stripped (8 raw; four pages carry page-specific code in the same block), target: set in the round's Predict step; each copy matches or is listed as page-specific.
  - Tools that emulate the dark theme, forced colours or print: 0, to the audit (dark-theme contrast) and `shoot.mjs` (dark, forced colours, print).
- **Do not:**
  - Land the checks in the numbered order, not all at once.
  - The keep-together check starts as a warning for one round, then becomes an error.
  - Define the keep-together rule tightly, as written: units are hours, metres, m, minutes, years and km; a "$" amount is checked only for a split inside itself. The scout's probe flagged "$100 deposit" and "10 years"; a loose rule will cry wolf.
  - Keep `npm run check` fast (AGENTS.md promises about 15 s): browser guards go in the audit and in a second CI job on changed pages.
  - Forced colours by screenshot only: axe contrast numbers are unreliable in that mode.
  - Static lint is limited to a warning for comments that name a file, class or id that no longer exists.
  - Snapshots get an explicit update command, so nobody regenerates them unread.
  - The mutation test needs `facts.mjs` to accept `--root`, because it reads `site/` directly today.
  - The JSON-LD price check here is the one FIND-3 names. Build it once, here.
- **Check:** Mutation score: on a scratch copy served with `--root`, replay 12 past defects from the round files as scripted edits ("48 hours" loses its no-break space, a JSON-LD price becomes 560, one menu-script copy changes, a heading level drops, eight more). Count how many the gate stops.
