# Round 5. Desktop and tablet

DESK-1 is listed here, but PICK-3 needs its two tools in round 3: `npm run compose` and the phone lock are built there (step 3e), before PICK-3's first edit.

**Order of work.** Each step is one commit.

- 5a. The rest of DESK-1: parts (d), (e) and (f), and the extra windows the items below name.
- 5b. DESK-2.
- 5c. DESK-3.
- 5d. DESK-4.
- 5e. DESK-5.
- 5f. DESK-6.

## DESK-1. A measure for desktop and tablet, and a phone lock
*Waits on: nothing. Built in parts. Impact: high. Effort: medium. Status: round 3 part (compose and the phone lock: parts a, b and c) shipped, part way (19 December 2026: merged at the owner's word; it reproduces the hand-measured figures and catches 21 of 21 deliberate phone breaks, but a re-test found nine gaps that are not closed, see the ledger); round 5 part (parts d, e and f) open.*

- **Today:** The loop can only see phones. `tools/audit.mjs` runs at 360 and 390, Lighthouse is mobile, `npm run largetext` covers 320-430 and `tools/loop.mjs` shoots at 390. Desktop gets one test at 1440 (`widths` in `tools/check.mjs`: sideways scroll and console errors) plus a by-eye screenshot diff. `newMobileContext` in `tools/lib.mjs` turns touch on only below 768, so tablets are never checked for tap targets. "Phone layouts must not change" is checked by looking.
- **Change:** Add `npm run compose` (`tools/compose.mjs`), called from `npm run loop`. (a) It always runs in the four windows that decide a layout question (1366x657, 1440x789, 768x1024 and 1024x768, the last two with touch on) and on a phone on its side (844x390). The other windows under Number (1536x730, 1920x953, 1280x593, 820x1180 and 1180x820) run only for the DESK item that names them. (b) Per page and window it records screens, sideways scroll, one-line header, section heights and a first-screen target. (c) Phone lock: a layout fingerprint per page at 360/390/430 (box, text and font size of every visible element; home per lane; menu open), compared exactly; `npm run vdiff` second. (d) Tap targets (44px) and axe at 768 and 1024, touch on. (e) Contact sheets at 1024x768 and 1366x657; deltas in `.loop/report.md`. (f) `npm run check` sideways-scroll widths: 360,768,1000,1024,1239,1240,1440. If seven widths take `npm run check` past about 15 seconds, the five new widths go in `npm run audit` and `npm run check` keeps 360 and 1440.
- **Number:** Both parts build tools, so each is kept by the tools test (loop prompt, section 4, step 4): the round 3 part by the baselines row and the phone-lock row, the round 5 part by the tap-targets row and the sideways-scroll widths row.
  - Windows the loop measures above phone width: one (1440: sideways scroll and console errors only), to five laptop windows (1366x657, 1536x730, 1440x789, 1920x953, 1280x593), four touch tablets (768x1024, 820x1180, 1024x768, 1180x820) and a phone on its side (844x390).
  - First-screen targets measured: none, to home in all three lanes (lead, hero button); packages ("From $350", hero button, y of first package name and price); package pages (price, hero button); book-now (package list and `#book` slot top); quote pages (hero quote button); faq (search field).
  - Phone lock: none ("phone layouts must not change" is checked by eye), to an exact layout fingerprint at 360/390/430 on every page.
  - `npm run check` sideways-scroll widths: 360,1440, to 360,768,1000,1024,1239,1240,1440.
  - Tap targets and axe with touch on at 768 and 1024: not checked (`newMobileContext` in `tools/lib.mjs` turns touch on only below 768), to checked.
  - Baselines the tool reproduces on commit e82e52d: book-now calendar slot y=853; packages first package name y=1993; home hero buttons y=805, below the first screen at 1366x657 and 1536x730, to the same figures (the tool changes no page).
- **Do not:**
  - Width use (the "narrow rows" share) is reported for the reviewer only. Never make it a pass mark.
  - No pixel lock at threshold 0: it will flake. `tools/vdiff.mjs` already needs a 0.5% tolerance. Lock on layout geometry. Section 6 of the loop prompt (`prompts/pass-68-loop.md`) already describes the lock as a layout fingerprint.
  - Use real browser windows (1366x657), not screen sizes (1366x768).
  - Do not measure home in one lane only: three lanes reorder its sections (the `ORDER` map in `site/home-a.html`).
  - Any phone-lock difference fails unless the change lists the page.
  - Keep a screenshot review beside every number.
  - The scan shot nothing wider than 1,440px. Read the 1920x953 frames for the hero photo and the full-bleed bands: the container caps at 1,200px.
- **Check:** On commit e82e52d (checked out into a scratch worktree and measured there with `--root`, because rounds 1 and 2 have changed these pages) it reproduces book-now calendar slot y=853, packages first package name y=1993 and home hero buttons y=805. A one-line phone CSS change fails the lock. A change inside (min-width:62.5em) passes it. `npm run check` still passes.

## DESK-2. Book Now's first screen
*Waits on: the developer, in part (the compact head can be built now, after DESK-1; a sticky calendar column waits on the real Amelia height). Explore: yes (the two heads named under Change are two of the three proposals). Impact: high. Effort: small. Status: open.*

- **Today:** On a laptop Book Now opens on a 519px navy heading block (`.bk-hero` in `site/book-now.html`). In a real 1366x657 window the whole first screen is the heading. "1. Choose a package" sits at y=684 and the calendar slot (`#amelia-slot`) at y=853. FAQ (487px), Terms (519px) and Testimonials (532px) open the same way, with head text starting at x=372 over content at x=152 at 1,440 wide.
- **Change:** From 62.5em on book-now: replace the 519px heading block with a compact page head (about 200px, same words: eyebrow, the h1 on one line at h2 size, the lead including "schools and workplaces get a quote") with its left edge on the container (x=152, not 372). Or fold the heading into the left column above "1. Choose a package" so "2. Reserve your date" starts level with it. Build both and keep the one that measures better. Use the same compact head (at most about 240px) on faq, terms and testimonials. Nothing below 62.5em changes.
- **Number:**
  - Book Now calendar slot top at 1366x657: y=853, to y=470 or less.
  - Book Now first screen at 1366x657: the heading only, to the "1. Choose a package" legend and two options fully in view.
  - Book Now first screen at 1536x730: the heading, the "1. Choose a package" legend (y=684) and the top 7px of the first option (y=723), with the calendar slot (y=853) out of view, to three options and at least 250px of the calendar slot.
  - Book Now heading block from 62.5em: 519px from 1,240px wide (506px at 1,000), to about 200px.
  - Head height on faq, terms and testimonials: 487px, 519px and 532px from 1,240px wide (480px, 506px and 518px at 1,000), to at most about 240px.
  - First screen at 1366x657 on faq, terms and testimonials: none of the three is in view (the faq search field `#faq-q` starts at y=683, the first terms clause heading at y=891 and the first review at y=697), to the faq search field, the first terms clause heading and the first two reviews in view.
- **Do not:**
  - No sticky calendar column until the developer gives the real Amelia height. The placeholder is 340px.
  - Nothing below 62.5em changes.
  - Same words: do not rewrite the eyebrow, h1 or lead. The line that sends schools and workplaces to a quote stays on the first screen.
  - Keep the markers.
  - Do not ask again whether Amelia takes the date or the package first: it is already an `OWNER TO CONFIRM` comment beside `.ticket__steps` in `site/home-a.html` ("the real order of the Amelia booking steps") and above `.bk-steps` in `site/book-now.html` ("the order Amelia really runs").
  - The "before" figures were measured before PAY-3 changes Book Now's booking box. Measure again first.
- **Check:** `npm run compose` at 1366x657 and 1536x730 meets the targets on book-now, faq, terms and testimonials. Both versions of the Book Now head are measured and the better one stays. Phone lock passes. `npm run stickybar` is unchanged.
- **Ask:**
  - Developer: What are the height and the minimum width of the real Amelia widget when it is embedded?

## DESK-3. The menu between 1,000 and 1,239 px
*Waits on: the owner, in part (the six-link header can be built now, after DESK-1; a seventh link, Large Events, waits on the owner). Impact: medium. Effort: small. Status: the six-link header shipped (18 December 2026, links from 1,240px to 1,000px; built before the phone lock was merged, see the ledger); the seventh link waiting on the owner.*

- **Today:** Between 1,000 and 1,239px (a sideways iPad, a 1366px laptop at 125% scaling, a snapped window) the header shows logo, phone number, button and menu button, with 501-775px of empty bar. The six links are hidden although they fit: a forced probe at 1,000px puts them and the widest button ("Get a school quote", 152px) on one 69px line with 88px spare. Rules: both `@media` blocks hiding `.bmn-nav__links` in `site/design-system.css`.
- **Change:** Show the six links and the button from 62.5em, and the menu button only below that. The phone number steps out of the bar from 62.5em up (as it already does from 77.5em) and stays in the menu, footer and booking blocks. Use one breakpoint token so a seventh link moves it in one place: with Large Events added the measure says about 68em. Keep all breakpoints in em.
- **Number:**
  - Width from which the six menu links show: 1,240px (77.5em), to 1,000px (62.5em).
  - Header at 1000-1239px with 16px text: one 69px line with the links hidden and 501-775px of empty bar between the logo and the phone number (501-575px at 1,000, 525-599px at 1,024, 701-775px at 1,239, across the 21 pages), to one 69px line with the six links showing.
  - Sideways scroll at 1000, 1024, 1100, 1180 and 1239px with text at 16, 20, 24 and 32px: not measured with the links showing, apart from the forced probe at 1,000px, which had none, to none.
  - "Parties at Home" caret with touch on: a tap opens the list at 1,240 and 1,440, and the button is 28px wide by 44px tall (`.bmn-nav__caret` with aria-expanded, in `.bmn-nav__links`), to opens the list and is at least 44px.
- **Do not:**
  - Keep every breakpoint in em, so large browser text falls back to the menu button.
  - Do not show the phone number and the links in the bar together: the v3.1 decision (the "HEADER FIT" comment in `site/design-system.css`) was made because links plus phone number overflowed.
  - The phone number stays in the menu, footer and booking blocks.
  - Do not add Large Events to the menu until the owner says yes.
  - Phone layouts must not change.
- **Check:** On all 21 pages at 1000, 1024, 1100, 1180 and 1239px with browser text at 16, 20, 24 and 32px: one-line header, no sideways scroll, menu button back when the text no longer fits. Touch on: the 44px caret opens the list. `npm run check` at 1000,1024,1239. Phone lock passes.
- **Ask:**
  - Owner: Should Large Events be in the desktop menu, yes or no? (The note is already in the phone menu on all 21 pages: the `OWNER TO CONFIRM` comment that ends "Should Large Events also be in the desktop nav?".)
  - Owner: On a laptop or a tablet held sideways, should the phone number show at the top of the page, yes or no? (Since 18 December 2026 the six menu links show from 1,000px and the number is out of the bar there, as it always was from 1,240px. On Home in a 1024x768 window the first phone number a visitor sees is about 9.5 screens down; Contact is one click away in the bar.)

## DESK-4. A tablet tier
*Waits on: nothing for the build, after DESK-1 (how far to take the tier waits on the owner's analytics and on the developer's breakpoints). Impact: medium. Effort: medium. Status: open.*

- **Today:** Between 700 and 1,099px the pages are phone layouts with wider margins. iPad on its side (1024x768): the compare section is five separate cards, 2,128px; home's packages are a 2x2 of 468x906px cards, 3,303px against 2,385px at 1,280. iPad upright (768x1024): the package hero is one column, 1,291-1,387px, with the photo cut by the fold; "What's included" and "Will it suit your party?" stack to 1,260-1,505px against 830-962px at 1,024.
- **Change:** From 48em. (1) Package and Packages heroes in two columns, so price, deposit line, button and photo share the first screen on an upright iPad (the "phones held sideways" rule in `site/design-system.css` already does this for package pages from 40em on short screens). (2) "What's included" beside "Will it suit your party?". (3) Compare table between 48em and 68.6875em: try the turned table (packages as columns, the six attributes as rows) with today's two-up cards as the fallback at large text. Keep it only if cells hold at 150% and 200% text and it still reads as a table to a screen reader. (4) Home package cards between 37.5em and 68.6875em: stay 2x2 but shorter, with 16:9 photos. Nothing at or below 43.6875em upright changes.
- **Number:**
  - Package hero height at 768x1024: 1,291-1,387px across the five package pages (1.26 to 1.35 screens; 1,387px on Cushioned Comfort and Dive-In), with the photo starting at y=755-790 and cut by the 1,024px fold, to one screen or less, with the photo top and the button in view.
  - `#included` height at 768: 1,260-1,505px across the five package pages (1,260px on Dive-In; 830-962px at 1,024), to 900px or less.
  - `#compare` height at 1024x768: 2,128px, to 1,000px or less.
  - `#compare` height at 768x1024: 2,319px, to 1,000px or less.
  - Home `#parties` height at 1024: 3,303px, to 2,800px or less.
  - Share of visits at 700-1,099px: unknown (needs the live site's analytics). No target in this pass: it is on the list "What to measure after launch" in `prompts/backlog/waits-on-developer.md`.
- **Do not:**
  - Nothing at or below 43.6875em upright changes.
  - The scan names 37.5em as the lower edge of the home-card change and also says nothing at or below 43.6875em upright changes. The two overlap between 600 and 699px. Treat the 43.6875em limit as binding.
  - No four-across home cards below 68.75em: at 1,000px they would be 222px, narrower than a 320px phone's. Home already goes four across from 68.75em (the `.pkg-grid` rule in `site/home-a.html`).
  - Keep the turned compare table only if it passes at 150% and 200% text and for a screen reader. Otherwise today's two-up cards stay (a pass 26 choice: the "pass 26" comments in `site/packages.html`).
  - Leave the header on a phone held sideways as it is.
  - Keep new breakpoints in em.
- **Check:** `npm run compose` with touch on at 768x1024 and 1024x768 meets the targets. Text at 150% and 200% at 768 and 1024: no clipped cells, no sideways scroll. The compare table still reads as a table to a screen reader. Phone lock passes.
- **Ask:**
  - Owner: Can you share the live site's analytics: what share of visits comes from screens 700 to 1,099px wide?
  - Developer: Which custom breakpoints can the Elementor build hold?

## DESK-5. "On this page" on the quote pages
*Waits on: nothing for the row, after DESK-1 (marking the current section, and knowing whether the row helps, wait on clicks from real traffic). Impact: medium. Effort: medium. Status: open.*

- **Today:** Schools is 18.7 screens at 1440x900 and 25.6 windows at 1366x657. Corporate is 11.4 screens and Large Events 8.1. No page has a contents row: main has 10 in-page links on schools (four in the hero's `.bmn-btn-row` and `.fork`), five on corporate and three on large-events. A reader who comes back for one part scrolls through all of it. FAQ and Terms already have a sticky rail on desktop.
- **Change:** Quote pages only (schools, corporate, large-events), from 62.5em: an "On this page" row of at most eight plain links directly under the hero, using the section ids that exist. No script. It may wrap to two lines below 77.5em. It sticks under the header only when the window is at least 50em tall; where it sticks, adjust scroll-padding-top. Nothing below 62.5em changes.
- **Number:**
  - "On this page" links under the hero on schools, corporate and large-events: none (main has 10 in-page links on schools, four of them in the hero's `.bmn-btn-row` and `.fork`, five on corporate and three on large-events; half of the 18 go to `#quote`), to a row of at most eight on each page.
  - Links whose target id exists: no row yet, to all.
  - Section heading position after a jump at 1366x657: no row yet, to between the header and 40% of the window height.
  - Clicks on the row: not measured (needs real traffic). No target in this pass: it is on the list "What to measure after launch" in `prompts/backlog/waits-on-developer.md`.
- **Do not:**
  - Quote pages only. Not on Packages.
  - No script in this step, and no marking of the current section until clicks justify it.
  - At most eight links: eleven do not fit one line at 1,000px (about 990px of links and gaps in a 936px container).
  - Do not stick the row on windows under 50em tall: header plus row would take 113 of 657px.
  - Nothing below 62.5em.
  - Use only section ids that already exist.
  - The loop can prove the row works, not that it helps. Do not claim more.
  - QUOTE-1 (round 6) gives schools a phone fold and sets its links to the buyer's six questions and the two lanes. Build this row so QUOTE-1 reuses it. Do not build a second one.
- **Check:** Every link's id exists. After a jump at 1366x657 the section heading sits between the header and 40% of the window height. No sideways scroll at 1000-1440px and at 125% text. Keyboard order: header, row, content. axe 0. Phone lock passes.

## DESK-6. Split bands
*Waits on: nothing (build after DESK-1). Impact: low. Effort: medium. Status: open.*

- **Today:** On desktop the FAQ blocks on 12 pages, home's "We arrive before dark" band and the committee and approval summaries sit in a 696px column in the middle of the band. Their headings start at x=372 (x=397 inside the two summary cards) while other sections start at x=152. Home `#how` stacks the timeline over the video: 1,315px. Schools `#committee` is 1,559px and its "Copy summary" button scrolls away.
- **Change:** Three bands, from 62.5em, DOM and heading order unchanged. (1) Home `#how`: timeline left, video right, the deposit line under the timeline (about 620px), checked in the Home, School and Office lanes. (2) Schools `#committee` and the corporate approval summary: heading with "Copy summary" and "Print" (neither band has a Print button today) in a left column that stays in view, the document at the right as label | text rows. (3) FAQ blocks: heading at the container's left edge with the questions beside it, lines still at most 62ch. Leave the centred island where a band has four questions or fewer (book-now and areas).
- **Number:**
  - Home `#how` height from 62.5em: 1,315px from 1,240px wide (1.6 screens at 1280x800; 1,305px at 1,000), to 800px or less (about 620px expected).
  - Heading left edge in the changed bands at 1,440: x=372 (x=397 in the committee and approval cards, whose own left edge is x=372), to x=152, the container's edge.
  - Schools `#committee` "Copy summary" button: scrolls away after the first screen of a 1,559px band, to stays in view; target for the band's height: set in the round's Predict step.
- **Do not:**
  - Three bands only. No site-wide 4/8 grid.
  - No sticky headings on windows under 50em tall.
  - Judge by screenshots at 1366x657 and 1440x789, not by width-use numbers.
  - Leave the centred island where a band has four questions or fewer (book-now and areas).
  - DOM and heading order unchanged. Nothing below 62.5em.
  - FAQ lines stay at most 62ch.
  - Do not check home in one lane only: check Home, School and Office.
- **Check:** Read screenshots at 1366x657 and 1440x789. Home `#how` is 800px or less in all three lanes. In the changed bands the heading's left edge equals the container's. Heading outline and tab order are identical. axe 0. Phone lock passes.
