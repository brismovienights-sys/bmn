# Round 1. The pay moment

**Order of work.** Each step is one commit, kept or reverted by itself. All four items edit `book-now.html`, so build them one after another.

- 1a. The round's tools, before any edit to `site/`: the questions row, the policy check with its file `tools/policies.json`, the FAQ twin check and the smallest proof probe (FOUND-3 describes them). A tool is kept when it reproduces the hand-measured number and catches a deliberate break.
- 1b. PAY-3 part 1: Book Now and Packages get the ticket.
- 1c. PAY-1: the Deposit row and the cancel answer, on all eight tickets.
- 1d. PAY-2: the Blue Card lines.
- 1e. PAY-4 part 2, then part 1: the test calendar, then the slot's live state.
- 1f. OWNER-1 step 2 (`prompts/backlog/waits-on-owner.md`): the weather markers and the empty "weather" entry in `tools/policies.json`. Comments only, no visible word. It is kept by OWNER-1's marker row (loop prompt, section 4, step 6).

Built in other rounds: PAY-3 parts 2 and 3 (the quote mounts) in round 6. PAY-4 part 4 (the package rule) in round 3. PAY-4 parts 3, 5 and 6 (the slot's fallback states, the contract and promises papers, the build line) in round 9, beside HAND-1.

The FAQ twin check starts with three known differences on `faq.html` listed as exceptions and fails only on a new one (FIND-3 lists the three and clears them in round 7). Do not edit `faq.html` in this round to make the check pass.

The policy check cannot be tested without its file, so step 1a starts `tools/policies.json`: the policy sentences PAY-1 names (moving the date, switching package, the two cancel sentences), each as `faq.html` words it, marked unconfirmed, with its source and the spots that show it today. Step 1c adds the new spots, and step 1f the empty "weather" entry. Like the FAQ twin check, the policy check starts with the differences it finds on its first run listed as known differences, and fails only on a new one. Among them: `packages.html` says "we'll" for "we will", `booking-confirmed.html` has a paraphrase, and `terms.html` words the second cancel sentence differently. Step 1a commits no edit to a page. A known difference is cleared by the owner's answer, with one exception: on one of the eight booking pages, which step 1c edits anyway, the source sentence may take the variant's place word for word, as PAY-1's row on the checked file asks. `terms.html` is never edited for this. Never reword a policy sentence, and never change the file to match a page, to make the check pass.

## PAY-1. If plans change
*Waits on: the owner, in part (the copied terms ship now; the open points go on the sheet). Steps 1a and 1b come first. Impact: high. Effort: medium. Status: open.*

- **Today:** Eight pages take the $100 deposit: book-now, home, packages and five package pages. "Cancel" and "refund" appear 0 times in their main text. The ticket's fine print has four rows (Deposit, Included, Travel, Questions; "Not a party?" on home), and the Deposit row repeats the ticket header. Book Now's "Before you pay" list has four questions, none on cancelling. The answers sit only on `faq.html`, `guide.html` step 6 and `terms.html`.
- **Change:** Add no rows. Book Now and Packages have the ticket by now (step 1b), so all eight booking blocks are tickets and all eight get the same Deposit row. In `dl.ticket__fine` (`design-system.css`) the Deposit row becomes the row about the money and changes of plan: the date can move (`faq.html#can-i-change-the-date`) and the package can change before the balance is due. Copy the two cancel sentences word for word from `faq.html#what-if-i-need-to-cancel` (`terms.html` words the second one differently), with a link to `terms.html#cancellation`. They are: "If you cancel 7 days or more before the event, we refund everything you have paid except the $100 deposit. If you cancel less than 7 days before, we refund 75% of the booking amount." The full answer ("What if I need to cancel?", all four sentences from `faq.html`, with its JSON-LD twin) is added to the six question lists that already follow a booking block: Book Now's "Before you pay" and the FAQ on each package page. Home and Packages get no new question. Carry home's secure-payment line (`.ticket__secure`) to every ticket: this is the one planned exception to the loop prompt's read-once rule. Hold the sentences in `tools/policies.json` (step 1a starts it), each marked unconfirmed with its source, and add the new spots. Add one `OWNER TO CONFIRM` at each block for the open points.
- **Number:**
  - Booking surfaces where "cancel" is answered in the block or the question list directly under it: 0 of 8, to 8 of 8.
  - Booking pages whose booking section shows the cancellation lines: 0 of 8, to 8 of 8, each copy equal to the FAQ sentence.
  - Booking surfaces where "move the date" and "switch package" are answered in the block or the question list directly under it: not counted by the scan (on a package page the one date-change sentence is in a closed FAQ fold 0.6 to 0.8 of a screen below the ticket's bottom edge at 390 x 844, 1.1 to 1.3 screens below the slot), to 8 of 8.
  - Pages with an Amelia slot where a visible date-change sentence, cancel sentence and terms link sit within one screen of the slot (360, 390, 430 and 1440): 0 of 8 (the only terms link is in the footer), to 8 of 8.
  - Question lists under a booking block that answer "What if I need to cancel?": 0 (Book Now's "Before you pay" list has four questions, none on cancelling), to Book Now's list and each package page's list, each equal to its JSON-LD twin.
  - Rows in the ticket's fine print (`dl.ticket__fine`): 4 (Deposit, Included, Travel, then Questions on the package pages or "Not a party?" on home), to 4.
  - Ticket height at 360 and 390: not recorded by the scan (record it before the edit), to at most about one row taller.
  - Page height at 390 px, in 844 px screens: home 13.4, package-detail 11.3, book-now 6.2, to rises by no more than a quarter screen.
  - Policy sentences held in one checked file: none (the date-change sentence is hand-copied on 9 pages, with "we'll" for "we will" on packages; booking-confirmed has a paraphrase), to every copy equals `tools/policies.json`, and `npm run check` fails when one differs. The differences named here start on the check's list of known differences (the round's opening says how one is cleared); each one still listed after step 1c is reported with the row.
  - Ticket at 1440 px (vdiff): today's ticket, to unchanged apart from the one row.
  - Times main text says "$100" and "48 hours" on home, packages, Dive-In and book-now: 13, 8, 9 and 7 times, and 10, 5, 5 and 5 times (counted in the source text of `<main>`, with folds and hidden panels included and a no-break space read as a space; the text a phone renders gives 11, 7, 7 and 5, and 8, 3, 3 and 2), target: set in the round's Predict step.
- **Do not:**
  - Add no rows: the ticket's fine print keeps four.
  - Do not re-add deposit or balance lines. Pass 67 cut the price to one reading and its review round 1 treated the repeats as a defect (ledger decision `price-once`). This item does not reopen that decision: it puts an answer where a repeat still stands, on new evidence ("cancel" and "refund" appear 0 times on the eight booking pages).
  - Leave the Deposit and Balance lines on the cards, tickets and stubs as they are.
  - The ticket is a design-system device (AGENTS.md rule 5): change the one row, carry the secure-payment line, and nothing else.
  - Do not put the two-hours-late refund beside the pay box unless the owner asks. It stays in `faq.html` and `terms.html`, so "What if you are running late?" is not added under the booking blocks yet.
  - Write no weather wording here. OWNER-1 holds it.
  - Do not put these sentences in `tools/facts.json`. They still carry "Policy: confirm with owner" comments (grep `Policy`: two comments in `book-now.html`, three in `packages.html`).
  - Do not reword the cancel sentences. They must be string-equal to `faq.html`. The first sentence also equals `terms.html`; the second differs there.
  - Do not move the review or the Google pill. They stay where pass 67 put them.
  - No new dollar amounts.
  - Do not add an FAQ question before the check that a visible answer equals its JSON-LD twin exists (step 1a builds it; FIND-3 describes it).
  - Try the row first. If the row makes the ticket more than one row taller at 360, keep the date-change sentence and the terms link in the row and put the two cancel sentences in one fold, open by default, directly under the ticket. That fold counts as "in the block". Record which one shipped in the ledger.
  - These sentences are open owner questions, and they are also words the site publishes today. Repeating them word for word, with an `OWNER TO CONFIRM` beside each copy, is allowed (loop prompt, section 7, step 2). That they are unconfirmed is a reason not to reword them. It is not a reason to revert.
  - On desktop the text may use the empty column left of the package ticket. Do not show the line twice at 1440.
- **Check:** Questions row over 8 surfaces: move, switch and cancel answered in or directly under the block. Probe at 360/390/430 and 1440: date-change sentence, cancel sentence and terms link within one screen of each slot. Each copy string-equal to its source and JSON-LD twin. `npm run check`, stickybar and audit clean.
- **Ask:**
  - Owner: Can a customer move their date more than once?
  - Owner: Is a date move asked for less than 7 days before the event treated as a move or as a cancellation?
  - Owner: Can a customer switch package more than once, and can they still switch less than 7 days before the event?
  - Owner: Do the two cancellation lines on the FAQ still stand: cancel 7 days or more before and everything is refunded except the $100 deposit; cancel less than 7 days before and 75% of the booking amount is refunded?
  - Owner: If someone cancels less than 7 days before the event and has paid only the $100 deposit, what is kept and what do they get back?
  - Owner: May the booking block say plainly that the $100 deposit is kept when a customer cancels?
  - Owner: Do you want the two-hours-late refund shown beside the calendar?
  - Owner: Are the answers on moving the date and switching package right as written (on Book Now, "Can I change the package after I have paid the deposit?" and "What if I need to move the date?"; on Packages, "What if I need to change the date?" and "Can I switch packages after paying the deposit?")?

## PAY-2. Who comes to the house
*Waits on: the owner, in part (the Blue Card lines and the schools strip can go now; the names, the photo and who arrives wait). Impact: medium. Effort: small. Status: open.*

- **Today:** Every crew member holds a Blue Card; the owner confirmed it. Visible mentions are 0 on the five package pages, book-now, booking-confirmed and contact. On `packages.html` it sits inside a closed FAQ ("Are your crew screened?"). The schools hero strip (first `ul.bmn-trust`) spends an item on "Indoor and outdoor options", which the hero already says. Its first visible Blue Card line is in `#oshc`, frame 15 of 24 at 390.
- **Change:** Confirmed words only. Add "Blue Cards held by every crew member" (home's wording, in `#trust-strip`) to the strip on the five package pages and, on Book Now, to the ticket's Included row, which then reads: "Delivery, set-up and pack-down. Blue Cards held by every crew member." On `schools.html` replace "Indoor and outdoor options" in the hero strip with "Crew hold Blue Cards" (the wording in the `ul.bmn-trust` strip on `large-events.html`) and move the "Clients include" list up under that strip, as large-events does. The lower "Things you can check" band keeps its three checks. The questions about the owners' names, a photo of the people who arrive and who turns up at a party go on the owner's sheet; the `OWNER TO CONFIRM (optional)` comment in `about.html#how` already asks the first two. Build nothing for them until answered.
- **Number:**
  - Five package pages at 390, visible Blue Card text: 0 mentions, to within the first 2 screens on each page.
  - Schools at 390, first visible Blue Card line: frame 15 of 24 (14.6 screens down, in `#oshc`: "Our crew hold current Blue Cards"), to within the first 3 screens.
  - Book Now, Blue Card text beside the calendar: absent, to present.
- **Do not:**
  - Use only wording the site already has. A Blue Card is a check, not a guarantee: keep the plain wording.
  - Card numbers stay off the public site. They go on the quote (pass 67 decision, in the ledger).
  - Do not build a "Who we are" block or a "Who arrives" card until the owner answers. Names and faces are the owners' call.
  - Do not take any of the three checks out of the "Things you can check" band.
  - Strip items stay one tidy line each at 360 (pass 67 fixed ragged strips).
  - Book Now's ticket gains no row for this: the words join the Included row (loop prompt, section 6, read once).
- **Check:** At 390: Blue Card text within the first 3 screens on schools, the first 2 screens on each package page, and beside the calendar on Book Now. `npm run audit` at 360, 390 and 430: no wrapped or ragged strip items. `npm run vdiff` at 1440 for the changed strips.
- **Ask:**
  - Owner: May the owners be named on the About page, and how is each name spelt? Reviewers wrote "Sophie"; the live T&Cs say "Sofi".
  - Owner: Can you supply one photo of the people who turn up, taken at a real set-up, that you are happy to publish?
  - Owner: Who arrives at a party at home: the owners or crew, and how many people?

## PAY-3. One ticket for bookings
*Waits on: the developer, in part (sizing the ticket body to the real calendar waits on a 390px screenshot of the live widget). Built in parts. Impact: medium. Effort: medium. Status: part 1 (round 1) open; parts 2 and 3 (round 6) open; sizing to the real calendar waiting on the developer.*

- **Today:** The ticket (navy stub with the $100, perforated tear, the calendar in its body) holds 6 of the 8 `[AMELIA BOOKING WIDGET]` mounts. `book-now.html` and `packages.html` put theirs in the plain `.bmn-booking#book` panel. The header's "Pick a date" (10 pages) and "Book Now" (all 21) lead to `book-now.html`, a booking page without the ticket. The six quote mounts use two containers: `.bmn-booking` on four pages, `.quote-panel` twice on home.
- **Change:** (1) Round 1. Book Now and Packages mount the Amelia slot in the shared `.ticket` with home's generic wording as it stands ("Admit · a party at home", "Your date, held today", $100 holds the date, "Balance due 48 hours before the event"). On both pages the ticket takes the place of the `.bmn-booking` panel and of its `.bmn-booking__reassure` row. The four fine-print rows are Deposit, Included, Travel and Questions (the package pages' row, with the phone and the email). Do not copy home's "Not a party?" row: its links work only on home. Every fact in the old reassure row is on the stub or in those rows. Book Now keeps its "1. Choose a package / 2. Reserve your date" numbering and shows the chosen package in the existing `.ticket__selected` line. Keep `#book`, tabindex, `data-stickybar-hide`, `[AMELIA BOOKING WIDGET]` and `data-integration`. (2) Round 6, before QUOTE-2. The six quote mounts use one container, `.bmn-booking`, so home's two `.quote-panel` copies (`#panel-school` and `#panel-office`) go. Keep `#sophiie-call` and `bmn-sophiie-js`. (3) Round 6, with part 2. Record one `OWNER TO CONFIRM`: may a ticket with no amount be used for quotes and on quote-received?
- **Number:** Each part is kept by its own row: part 1 by the first row, parts 2 and 3 by the second.
  - `[AMELIA BOOKING WIDGET]` mounts inside `.ticket`: 6 of 8 (`book-now.html` and `packages.html` use the plain `.bmn-booking#book` panel), to 8 of 8.
  - Quote mounts that share one container class: 4 of 6 (`.bmn-booking` on schools, corporate, large-events and contact; home's two use `.quote-panel`), to 6 of 6 in `.bmn-booking`.
- **Do not:**
  - No per-package sums or balances written onto the stub by script: the pages do not state them today.
  - Quotes stay out of the ticket. AGENTS.md rule 5 defines the device as "the stub is the $100 deposit". A ticket for quotes and on quote-received waits on the owner's answer and is not part of this build.
  - No torn stub on quote-received and no perforated section edges.
  - Do not add rows to the ticket's fine print: it keeps four rows. PAY-1 (step 1c) rewords the Deposit row; leave it as home has it until then.
  - Do not restyle the ticket itself.
  - Do not lose Book Now's step numbers or its summary rows.
  - No new dollar amounts. Keep every marker: `[AMELIA BOOKING WIDGET]`, `#sophiie-call`, `bmn-sophiie-js`, `data-stickybar-hide`.
  - This one changes desktop: do not skip the 1440 vdiff.
- **Check:** Round 1: 8 of 8 Amelia mounts inside `.ticket`. Round 6: 6 of 6 quote mounts share one container class. Both: `npm run stickybar` passes on every page. `npm run check` passes: no new dollar amounts, all markers kept. `npm run largetext` clean on book-now and packages. Read before/after 390 frames and the 1440 vdiff.
- **Ask:**
  - Owner: The ticket's stub is the $100 deposit, and a quote has no deposit. May a ticket with no amount be used for the quote forms and on the quote-received page?
  - Developer: Can you send a screenshot of the live Amelia booking widget at 390px wide?

## PAY-4. A calendar box that fits a calendar
*Waits on: the developer, in part (parts 1 to 6 can go now; the "Later" rows wait). Built in parts. Explore: no. Impact: high. Effort: large. Status: parts 1 and 2 (round 1) open; part 4 (round 3) open; parts 3, 5 and 6 (round 9) open; the "Later" rows waiting on the developer and the owner.*

- **Today:** On the 8 pages where a parent pays the $100 deposit, the calendar is a dashed, striped 340px box (360px on home) reading `[AMELIA BOOKING WIDGET]`. At a 360px screen the slot is 278-280px wide, 210-212px inside. Text put in `.bmn-slot` inherits uppercase, 0.9px letter-spacing, Fraunces bold and centring. Four different step lists sit around it. Home's package buttons write `?package=`; nothing reads it. No slot has a fallback line.
- **Change:** Six parts can go now, in three rounds.
  - Round 1. (1) A live slot state (say `.bmn-slot--live`) beside the Sophiie one (`.bmn-slot.bmn-sophiie`). It resets uppercase, letter-spacing, display font, bold weight, centring, grid shrink-wrap, dashed border and stripes, runs close to the phone gutters and stays a light island in dark theme. (2) A test calendar in `tools/` only: a flag on shots, audit, stickybar and largetext puts a labelled calendar grid into the 8 slots. Build part 2 first, so that the slot has a measured "before". `tools/scratch/standin.mjs` is a raw copy of the scan's version.
  - Round 3, after PICK-2. (4) One package-state rule (the page's choice, else `?package=`, else none) on home, packages and book-now, shown on the ticket and the booking head. The phone bar stays as the ledger's `stickybar-offer` decision has it: it names the chosen package on book-now only.
  - Round 9, beside HAND-1. (3) Slot states: reserved height, loading, and "Calendar not loading? Call 1800 560 823". (5) A one-page booking form contract with a promises list. (6) `npm run build` prints and records "8 booking slots hold a placeholder: preview only".
  - Later: the Number rows that wait on an answer.
- **Number:** Each part is kept by its own row. Part 1: the first row (width offered). Part 2: the tools test (the test calendar reproduces the 210-212px inside the slot at 360 and the build refuses to copy it). Part 4: the `?package=dive-in` row. Part 3: the fallback-line row. Part 5: the contract row and the promises row. Part 6: the placeholder-count row.
  - Width offered to the calendar at a 360px screen: 212-280px (slot 278-280px outside, 210-212px inside), to at least 320px.
  - Text inside the slot that computes as uppercase or letter-spaced, test calendar on: all of it (uppercase, 0.9px letter-spacing, Fraunces bold, centred; the `.bmn-slot` rule in `design-system.css` has no live state), to none.
  - Day width of a seven-column calendar in the slot at 360px: 34px, and it shows as a white block on the navy dark-theme ticket, target: set in the round's Predict step (Amelia's own padding and cell size are unknown).
  - Links with `?package=dive-in` that open the page with Dive-In chosen (home, packages, book-now): 0 of 3, to 3 of 3.
  - Slots with a fallback line and a phone link inside the slot: 0 of 8 (home's ticket has no phone line at all), to 8 of 8.
  - Booking form contract: none, to one page that gives, per page: shortcode, preselected service, step order, fields, extras and prices (`tools/facts.json`), how a travel fee shows, the redirect and what it passes (package and date for the stub), a pre-filled add-on message and the events.
  - Promises only the form or its emails can keep, each with a contract line: no list and no contract (for example 18 travel-fee statements on 13 pages and 12 reminder-link mentions on 11 pages), to every promise listed with file and line, for the developer to tick or strike.
  - Booking slots in `dist/` that hold a placeholder: 8, and the build prints nothing about them, to the build prints and records the count (part 6). The count itself stays 8 in this repo: no round targets it.
  - Step orders stated across home, the package pages and book-now: 3, to 1, held by a `facts.mjs` rule, once the owner answers the open step-order question.
  - Step lists around the slot: 4 different lists on 8 surfaces (`ol.ticket__steps` on home, `ol.ticket__steps` on the package pages, `ol.pk-book-steps` on packages, and Book Now's numbered headings with `ol.bk-steps`), to 1 list, text equal on 8 surfaces, after the developer's screenshots.
  - A line for a date that is not showing, and one "what you will be asked" line: none, to written after the developer's screenshots; the missing-date wording also waits on the owner.
  - Where the calendar loads: a slot on all 8 pages today, to a recorded developer decision, with numbers: all 8 pages, or book-now only with the other 7 linking there with the package named.
  - Slot min-height: a 340px placeholder (360px on home), to set from the real widget.
  - Layout shift when the form replaces the placeholder: cannot be measured yet, to 0, after the developer's screenshots.
  - A stand-in of the form's steps, for the prototype only: none, to built only after the screenshots.
  - Test calendar or stand-in files in `dist/`: none exist, to 0; a build test fails if any reach `dist/`.
- **Do not:**
  - Two test-only things, two names, two rules. The test calendar (a labelled calendar grid for measuring the slot) is built before this item's first edit to `site/`. The stand-in (an imitation of the form's steps) waits until the developer has sent phone screenshots of every step.
  - Neither ever has card fields. Keep both out of `site/`, `dist/` and any public artifact, and label both as test-only. The build must refuse to copy them.
  - Do not write the step strip, the missing-date line or the "what you will be asked" line from guesses. They wait for the screenshots.
  - Do not promise a fallback (a waitlist, "we may still fit you in") that the owner has not agreed to.
  - A skeptic's draft fallback line ends "same price, same deposit". The five package pages say it today, under "Rather book over the phone?"; home, packages and book-now do not. Publish it there only if the owner confirms it.
  - Keep the placeholder state, `[AMELIA BOOKING WIDGET]` and `data-integration="amelia"` on every slot in `site/`.
  - Extras prices in the contract come from `tools/facts.json` only.
  - Do not promise 44px a day: Amelia's own padding and cell size are unknown. The loop can promise only the width it offers.
  - Do not fail the build while a placeholder remains: Amelia can exist only in WordPress. The build prints nothing about placeholders today; part 6 adds the line.
  - Do not change the phone bar on home or packages for part 4. The ledger's `stickybar-offer` decision stands unless this item finds new evidence, and it has none.
  - Do not raise the step-order mismatch as a new finding: it is already asked in the `OWNER TO CONFIRM` comments beside home's `ol.ticket__steps` and Book Now's `ol.bk-steps`.
  - Do not change the desktop ticket: vdiff at 1440 must show it unchanged.
  - Do not write as if this CSS controls the widget's look: Amelia's own styling panel sets most of it. Say so in the slot's notes.
- **Check:** Round 1, test calendar on: no slot text computes uppercase or letter-spaced; offered width at 360 is 320px or more; no sideways scroll or sub-44px tap target at 360/390/430; stickybar passes at 390x664; large text adds no defect; 1440 vdiff unchanged. Round 3: `?package=dive-in` opens Dive-In on three pages. Round 9: every slot has a phone fallback; the build prints the count.
- **Ask:**
  - Owner: When a date is not showing in the calendar, should the page say "call us" or "choose another date"?
  - Owner: How much notice does a party need?
  - Owner: If a parent books by phone because the calendar will not load, are the price and the deposit the same as online?
  - Owner: Can you send phone screenshots or a screen recording of every step of a booking on the live site, stopping before payment?
  - Owner: In what order do the booking steps really come? (This question is already on the sheet.)
  - Owner: Should the site keep switching to a dark theme by itself on phones set to dark mode?
  - Developer: Can you send phone screenshots of every step of the live Amelia form for one package, including a month with taken dates?
  - Developer: Which Amelia booking form, plugin version and shortcode does the live site use?
  - Developer: What are the five services in Amelia, and can a package be preselected on each page or from a link?
  - Developer: Does the visitor pick a date only, or a date and a time? If a time, what does it mean?
  - Developer: Which fields does the form ask for?
  - Developer: How do extras and a travel fee appear in the form, and does the deposit stay $100 when extras are added?
  - Developer: Where does Amelia send people after payment, and what can the redirect pass to the confirmation page?
  - Developer: Should the calendar load on all 8 pages, or on book-now only with the other 7 linking there? How heavy are Amelia's scripts on a page?
