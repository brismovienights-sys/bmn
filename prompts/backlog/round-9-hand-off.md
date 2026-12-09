# Round 9. Hand-off

The build-route decision sheet is part of HAND-1.

## HAND-1. One generated hand-off pack, and the build-route decision
*Waits on: the developer, in part (the route record and the pack generator can be built now, after FOUND-2; the route choice needs the owner and the developer together; step 3 waits for route A). Impact: high. Effort: medium. Status: open.*

- **Today:** `AGENTS.md` calls the prototype "the design reference for the production build in WordPress/Elementor" and names no build route. `design-system.css` is 204,526 bytes, 87,755 of them in 369 comment blocks. Inline page CSS is 270 KB and styles 394 class names, 349 without the bmn- prefix. 49 of 50 breakpoints are in em or rem. 81 owner notes (41 distinct) can be read only in the HTML source.
- **Change:** 1. A one-page route record for the owner and developer to decide. Route A: a child theme loads `design-system.css` and `bmn.js` and the pages keep this markup, with Elementor for header, footer and editable text. Route B: rebuild in Elementor widgets. Or a named hybrid. It states what each keeps and loses, with measured facts. 2. `npm run handoff` generates `handoff/` from the source and one browser run: tokens with the values that win; component inventory; template map; mount points; the tools' hook contract; the events table; an image manifest; the address map; the breakpoints that must stay in em; what must stay hand-written CSS; the open questions, merged, for owner and developer. 3. Only after route A is chosen: prefix or scope page classes and move the five package pages' shared 16 KB style block into one package-template stylesheet.
- **Number:**
  - Build route on record: none, to one: route A, route B or a named hybrid.
  - Cold-read test, set questions answered from `handoff/` and `dist/` alone: not run (no pack exists), to 18 of 20.
  - Open questions the developer and owner can read in one place: 81 notes in the HTML source, 41 distinct, to one merged list of 41, split into owner and developer.
  - Hooks the tools rely on, named as a contract: 0 of about a dozen (`.bmn-stickybar`, `#book`, `#quote`, `[data-stickybar-hide]`, `.bmn-nav__toggle`, `#mobile-menu`, `.bmn-slot`, `.bmn-booking`, `.bmn-btn`), to all named in the pack.
  - Mount points recorded: nowhere (8 Amelia slots, 6 quote-form links on 5 pages, `#sophiie-call` on 2 pages, the loader on 21), to all listed in the pack.
  - Header main-button variants recorded in the template map: 4, unrecorded ("Pick a date"; "Get a school quote" on schools; "Get a quote" on corporate and large-events; "Call us" on the two thank-you pages), with a footer that differs only by aria-current, to all 4, plus the one footer.
  - Component inventory: none (Elementor notes sit per part in `bmn.js` and in scattered page and CSS comments), to each component with class, pages, cropped screenshot and the existing Elementor note.
  - Image manifest: none (79 JPEGs in `site/assets`: 71 photos, 36 of them "-sm", and 8 video posters; 40 img tags, 2 srcsets; photos mostly CSS backgrounds through `--bg`, `--bg-sm`, `--bg-strip` and `--bg-2x`), to each slot with file per breakpoint, shown size at 390 and 1440, eager, lazy or preloaded, and alt.
  - Changed pixels at 390 and 1440 on all 21 pages after step 3: step 3 not started, to 0, with an unchanged audit.
- **Do not:**
  - Decide the route before any more hand-off work.
  - Do not leave the measured facts out of the route record: 49 of 50 breakpoints in em or rem; large-text tiers at 22em, 19.9375em and 12.5em; forced colours, print and the dark theme are hand-written CSS.
  - Do not reorder `design-system.css`: it can change which rule wins on every page for no visitor gain. The generated sheet of the values that win does that job.
  - Do not prefix or scope page classes, or merge the package style block, until route A is chosen.
  - Do not fail `npm run check` when `handoff/` is stale: generate it in the build.
  - Do not build a second owner question sheet: the merged list comes from `npm run owner` (FOUND-2).
  - Do not write the pack by hand: it is generated, so it cannot go stale.
  - FOUND-3's go-live report (`npm run golive`) is first needed here. Build it in this round.
- **Check:** An agent given only `handoff/` and `dist/` answers 20 set questions (which file is the Dive-In phone hero, how it loads; what Escape does with the menu open; which button the schools header shows). It rebuilds one section from the pack; vdiff stays under an agreed threshold (not yet set).
- **Ask:**
  - Owner: Can you and the developer set aside thirty minutes to choose how the site will be built in WordPress?
  - Developer: Is Elementor the free version or Pro?
  - Developer: Which theme will the site use?
  - Developer: Which host and which cache plugin?
  - Developer: Is the automatic dark theme in scope for the build?

## HAND-2. A tested events table
*Waits on: the developer, in part (steps 1 to 3 wait on nothing for `site/` and `dist/`; the staging run needs HAND-3's `--url` switch and a staging site). Impact: medium. Effort: medium. Status: open.*

- **Today:** The pages push nine named events to window.dataLayer: six from a block that is byte-identical on all 21 pages (3,724 bytes each), three from page scripts. No tool reads the dataLayer, so the rebuild can drop an event unnoticed. Sticky-bar taps are logged with location "page", because the bar sits after `</footer>`. `package_select` is pushed only by `site/book-now.html`. `deposit_paid` carries only the page title. The copies have drifted once before.
- **Change:** 1. One copy of the measurement script in `bmn.js` as part 11, driven by a small table (event, trigger, payload, the question it answers). Event names and payloads stay unchanged. 2. A data-track name on the sticky bar, so its taps can be told apart. Push `package_select` from the home and packages pickers as well as book-now. 3. `npm run events`: Playwright performs each trigger on the right page and asserts the push and its payload. It runs on `site/`, `dist/` and, through `--url` (the `lib.mjs` switch from HAND-3), staging. 4. Short notes for the developer: the two conversions are `deposit_paid` and `quote_submitted`; the form's domain and the payment provider must not break the visit's source.
- **Number:**
  - Events covered by a test: 0 of 9, to every event in the table, on `site/` and `dist/`, before and after the move.
  - Copies of the measurement script: 21 (3,724 bytes each), to 1, as part 11 of `bmn.js`.
  - Location logged for a sticky-bar tap: "page", to its own location.
  - Places that push `package_select`: 1 (the package picker script in `site/book-now.html`), to book-now plus the home and packages pickers.
  - Conversions seen in the analytics debug view on staging: no data (no staging site), to both, from one test booking and one test quote.
- **Do not:**
  - Do not change event names or payloads in the move: prove it with the test before and after.
  - Do not record FAQ search, the calculator, the lightbox, folds or video plays: add only what a scorecard row uses.
  - Do not state consent as a legal need: it is the owner's question.
  - Do not type a package or an amount into `deposit_paid`: any amount comes from `tools/facts.json`, and what Amelia can pass is a developer question.
  - Nothing the events measure exists until launch. The test that the events survive the rebuild is the part with value now.
  - FOUND-3 lists the same new events (chip use, the photo check, the missing-date help). Add each to the table here and test it once.
- **Check:** `npm run events`: every event in the table fires with the expected payload before and after the move, on `site/` and `dist/`. A sticky-bar tap logs its own location. On staging: the analytics debug view shows both conversions from one test booking and one test quote.
- **Ask:**
  - Owner: Who manages the analytics account?
  - Owner: Do you want a consent banner on the site?
  - Developer: Can Amelia send people to /booking-confirmed/ with the package named?
  - Developer: Can the Sophiie form return people to /quote-received/ and carry a hidden value that says which page they came from?

## HAND-3. Tools that can measure any address
*Waits on: the developer, in part (build steps 1 and 2 now, after HAND-1 and GUARD-1, because the dry run is cheap; step 3 and every staging run wait for a staging address, asked for in FIND-6, and for that host to be allowed). Impact: medium. Effort: medium. Status: open.*

- **Today:** Every tool measures a local folder: `tools/lib.mjs` serve() and siteRoot() take `site/` or `dist/` only. The WordPress build will add Elementor's CSS and scripts, the Amelia bundle, WordPress image sizes and a cache plugin. The phone and large-text work lives in hand-written CSS with 50 width breakpoints, 49 in em or rem. Nothing can say whether staging kept it, or the 99-100 speed scores. The repo holds no staging checklist.
- **Change:** 1. In `lib.mjs` add `--url <base>` beside `--root`. The page map comes from each page's canonical link; a `--map` file overrides it. check, audit, stickybar, shots, lighthouse, a short largetext set and facts (on the fetched HTML) accept it. 2. `npm run parity -- --url <base>` runs them and prints, per page, each number for the prototype beside the other site; then GUARD-1's text-snapshot diffs; then vdiff sheets at 390 and 1440. 3. A staging checklist for what needs hands: a test booking to the payment screen and a failed payment; Amelia's emails; the quote form's return to /quote-received/; the chat bubble against the sticky bar; both conversion events in the analytics debug view; redirects from today's addresses; noindex removed only at launch; the cache plugin leaves `bmn.js` deferred and the lazy-photo script at the end of the body.
- **Number:**
  - Tools that can measure a deployed address: 0, to check, audit, stickybar, shots, lighthouse, a short largetext set and facts.
  - Dry run, parity numbers for `dist/` on a local port against `site/`: no harness, to every number equal.
  - Staging, per page, facts errors and audit errors at 360, 390 and 1440: no staging site (the live host answers 403), to 0 and 0.
  - Staging, per page, sticky-bar probe at 390x664: no staging site, to passes.
  - Staging, per page, phone-tier large-text defects: no staging site, to no higher than the prototype's.
  - Staging, per page, LCP: no staging site, to inside the agreed margin; the margin is the developer's answer to the question below.
  - Staging checklist in the repo: none, to written once a staging address exists.
- **Do not:**
  - The hook list goes into the hand-off contract (HAND-1) first: a WordPress build that renames the hooks blinds the harness.
  - Do not assume staging keeps the live paths: the `--map` file covers that.
  - Compare structure and numbers before pixels: fonts and the real widget make early pixel diffs noisy.
  - Do not claim a staging result yet: only the dry run can be proved now.
  - If staging sits behind a login, handle the credentials safely.
  - `facts.mjs` reads `site/` directly today: it needs a mode that takes fetched HTML.
  - FIND-6's `tools/seo.mjs --against` also reads a deployed address. Decide whether the two share code before writing a second fetcher.
- **Check:** Now: build `dist/`, serve it on a local port and run parity with `--url` against it. Every number must equal `site/`'s. On staging, per page: facts 0 errors; audit 0 errors at 360, 390 and 1440; sticky-bar probe passes at 390x664; LCP inside the agreed margin.
- **Ask:**
  - Owner: May the loop's network be allowed to reach the staging site?
  - Developer: Do you agree that the parity report is the acceptance test for the build?
  - Developer: What speed margin should the real build be held to, given the prototype was measured without Elementor or Amelia?

## HAND-4. The chat bubble, Safari and two real phones
*Waits on: the owner, in part (the census and the WebKit install attempt wait on nothing, after GUARD-1; the bubble stand-in waits on the owner's screenshot or on the live host being allowed; the phone test waits on the owner's phones and the OK for a private preview). Impact: high. Effort: medium. Status: open.*

- **Today:** Every screenshot and score came from Chromium in phone emulation; `/opt/pw-browsers` holds nothing else. The loop has never run WebKit, iPhone Safari's engine. The Sophiie chat bubble loads as an overlay on all 21 pages, but only on the live domain (`bmn-sophiie-js`), so no screenshot shows it. The sticky bar's "Pick a date" button sits at x 214-344, y 578-632 on a 360x640 screen, where chat launchers usually sit.
- **Change:** 1. Chat bubble: size a stand-in circle from one phone screenshot of the live site; add it to the sticky-bar probe and shots. Measure how much of the bar's button and each first-screen button it covers at 360x640 and 390x664. Write the rule into the design system: lift the bubble by `--stickybar-h`, move it, or hide it while the bar shows. 2. Feature census, no install: a script lists each CSS and script feature the site uses with the oldest Safari that supports it. A layout-carrying feature above the chosen floor gets a fallback or written acceptance. 3. Try installing Playwright's WebKit; add an engine flag to check, audit, shots and the sticky-bar probe. 4. A 15-minute real-phone script of 12 yes-or-no steps: one iPhone in Safari, one Android phone, a private noindex preview of `dist/`, a recording sent back.
- **Number:**
  - Pixels of the bar's button, and of any first-screen button, covered by the bubble stand-in at 360x640 and 390x664: unknown, because no screenshot shows the bubble (button at x 214-344, y 578-632 at 360x640; x 244-374, y 602-656 at 390x664), to 0px.
  - Census features above the support floor with no fallback or sign-off: not counted (:has() 119 uses, color-mix() 8, container queries 4, text-wrap 21, plus dvh and inert), to 0.
  - WebKit at 390, audit errors and sticky-bar probe on 21 pages: never run (only Chromium is installed), to 0 errors and a passing probe.
  - Frames that differ between WebKit and Chromium at 390: never compared, to every one explained or fixed.
  - Real-phone script steps that pass: not run, to 12 of 12 on both phones.
- **Do not:**
  - Do not report the bubble collision as shown: it is likely, not shown, until a screenshot exists.
  - Do not treat Playwright's WebKit as an iPhone: it is today's WebKit on Linux and cannot show an older iPhone, the address bar, safe areas or iOS text size.
  - Do not run WebKit on all 21 pages every round: one full baseline at 390, then changed pages.
  - Do not count the dark theme here: it is in GUARD-1.
  - The preview of `dist/` for the phone test stays private and noindex.
  - Check `body:has(.bmn-stickybar)` in the census: the bar's bottom padding hangs on it.
  - The loop's network policy may block the WebKit download. If it does, say so in the report and do not work around it.
- **Check:** Stand-in on: 0px of the bar's button and of any first-screen button covered. Each census feature above the floor has a fallback or sign-off. WebKit: 0 audit errors and a passing sticky-bar probe on 21 pages. Real phones: 12 of 12 steps on both; each failure becomes a `tools/regress.json` line.
- **Ask:**
  - Owner: Can you send a phone screenshot of the live site with the chat bubble showing?
  - Owner: Which phones can you, or someone you know, test on?
  - Owner: Is it all right to put the prototype on a private preview address for that test?
  - Owner or developer: What is the oldest iPhone software version the site must work on?
