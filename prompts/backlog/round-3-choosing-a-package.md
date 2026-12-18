# Round 3. Choosing a package

**Order of work.** Each step is one commit.

- 3a. The round's tool, before any edit to `site/`: the picker flight (FOUND-3 defines it; reproduce 11.4 screens). PHOTO-2 gave Packages a photo strip on phones in round 2, so measure `#book` and the page length at 390 x 844 again and record them as PICK-2's "before". The targets below stand.
- 3b. PICK-1.
- 3c. PICK-2.
- 3d. PAY-4 part 4: the package rule (`prompts/backlog/round-1-the-pay-moment.md`). The phone bar stays as the ledger's `stickybar-offer` decision has it.
- 3e. DESK-1's two tools, `npm run compose` and the phone lock (`prompts/backlog/round-5-desktop-and-tablet.md`). They change no page.
- 3f. PICK-3.
- 3g. OWNER-3's two markers (`prompts/backlog/waits-on-owner.md`): one beside the included list on `packages.html`, one on the Luxury Big Bed question "How many airbeds come with it?". Comments only, no visible word. They are kept by OWNER-3's marker row (loop prompt, section 4, step 6).

After this round, run the first of the two blind checks in section 3 of the loop prompt, before round 4 starts.

## PICK-1. Choose by fit
*Waits on: the owner, in part (parts 1 to 5 use facts already on the site; the one order, the flag, Platinum's space and any head-count stepper wait). Explore: yes. Impact: high. Effort: medium. Status: open.*

- **Today:** The "Ten-second guide" has five mood chips, one per package (`.pk-picker button`). No card gives the space needed. At 390 the compare table is 1,238px wide; Space starts 756px in. The five packages appear in three orders, with a different line per surface and two flags (Featured on Platinum, Most popular on Big Bed). "Send a photo" is 14 mentions on 9 pages: 10 plain mailto links, 4 unlinked.
- **Change:** (1) One record per package in `tools/` (name, price, one tag, seating as it comes, space, indoors or outdoors, crew stays or not, extra-seating rule, flag) and a check that home, packages, book-now, the menu and the package page agree: one tag and one flag now, and one order once the owner has given it. Until then the record holds each surface's order as it is today, and the check fails only if one changes. (2) Three fit lines in fixed positions on every card, in words already in the compare table and `guide.html` step 2: seating, space, indoors or outdoors. (3) Keep the chip row but sort by what a parent knows, from existing facts only (a pool; might need to go indoors; eating first). (4) Make "Not sure it will fit? Send a photo" a real control beside the cards and on the Platinum card: a pre-filled email naming the package. (5) Phones: fold the table behind "Compare every detail", with Where and Space beside Best for.
- **Number:**
  - Cards that show seating, space and where: 0 of 5 give a size for the space and 3 of 5 say where (Cushioned Comfort, Dive-In, Luxury Big Bed), to 5 of 5.
  - Orders the five packages are listed in (home, packages, book-now, menu): 3, waits. The one order is the owner's to give (the fifth Ask line); no round targets this row, and until the answer arrives every surface keeps the order it has.
  - Tag line per package across surfaces: a different line on each surface, to 1 tag per package everywhere.
  - Recommendation flags: 2 (Featured on Platinum, Most popular on Big Bed), to the same on every surface; which flag waits on the owner.
  - "Send a photo" as a control: 0 controls (14 mentions on 9 pages: 10 followed by a plain mailto link with no subject, 4 with no link), to a pre-filled email beside the cards and on the Platinum card.
  - Compare table at 390: 1,238px wide in a 390px window, with the Space column starting 756px in, to folded behind "Compare every detail", with Where and Space next to Best for.
  - Scripted tasks from the top of packages that reach "Pick a date" on a package that fits ("we have a pool"; "small courtyard, may need to go indoors"): not measured by the scan, to 2 of 2, with taps and screens recorded.
- **Do not:**
  - No head-count stepper and no worked totals until the owner gives capacity and agrees the sums. Then test each total against `tools/facts.json`.
  - Do not write "suits N children". A seat is not a child for airbeds and air-lounges.
  - Do not stack the table as cards on phones. Pass 47 chose the swipe table (the "pass 47: on phones the comparison stays a table you swipe" comment in `site/packages.html`): keep it and fold it.
  - When the chips sort the five cards, hide none.
  - Do not reorder the packages on any surface before the owner gives the one order: a builder who picks one answers the owner's question. A chip may sort the cards while it is on; the order a page opens with stays as it is.
  - Fit lines use only words already in the compare table and `guide.html` step 2. Platinum's space stays "Send us a photo and we will check" until the owner gives one.
  - Desktop keeps the table. The cards change on desktop too, so they need a 1440 review.
  - No new dollar amounts.
- **Check:** Same tag and flag on home, packages, book-now and the menu, and on each of them the order it had before the edit (the one order waits on the owner); 5 of 5 cards show seating, space and where. Two scripted tasks from the top of packages reach "Pick a date" on a package that fits. `npm run check`: no new dollar amounts. Review the cards at 1440.
- **Ask:**
  - Owner: How many children does each package suit as it comes? For Luxury Big Bed, how many per queen airbed? What about Dive-In?
  - Owner: What is the most extra cushions, airbeds or air-lounges you can add, and how many people does one air-lounge seat?
  - Owner: How much space does Platinum need?
  - Owner: Cushioned Comfort lists 3 m x 6 m ground covers and a space of "about 5 m x 5 m". Which should a parent measure against?
  - Owner: In what one order should the five packages appear everywhere?
  - Owner: Should the site keep one "pick me" flag or both ("Featured" on Platinum, "Most popular" on Luxury Big Bed)?

## PICK-2. Packages on a phone
*Waits on: nothing (build after PICK-1, which supplies the card). Explore: yes. Impact: medium. Effort: medium. Status: open.*

- **Today:** At 390 x 844 `packages.html` is 17.08 screens and `#book` starts 12.57 screens down. The cards section (`#packages`) is 5.28 screens (five cards at 0.86-0.89 each), `#compare` 1.46, and the checklist sits at 14.41. "Set-up and pack-down" appears 9 times in main. Every button jumps to the calendar in one tap, so the cost falls on people who scroll and on the trip back from the calendar to a card.
- **Change:** Phones only, after PICK-1. New order: hero in one screen; the five cards with photo, name, tag, price, three fit lines and two actions (the inclusion list goes behind "What's included", as on home); the booking box directly under the cards, with the "Lock the date first. Change the package later." line; then add-ons, the folded table, the review and videos, the FAQ, the schools box. Fold the four steps into the booking head. Merge "In every package" into the cards' intro. Keep the checklist where it is, folded. Desktop order stays unless a 1440 review shows a gain.
- **Number:**
  - `#book` top at 390 x 844: 12.57 screens at the scan (measure again in step 3a), to at or under about 6 screens. Read it with the questions row and the words behind closed folds.
  - Page length at 390 x 844: 17.08 screens at the scan, to under about 13 screens, read the same way.
  - Cards section (`#packages`) at 390: 5.28 screens, each card 0.86 to 0.89 of a screen (4.38 screens for the five cards alone), target: set in the round's Predict step.
  - "Set-up and pack-down" mentions in main: 9 (10 on the page with the footer), target: set in the round's Predict step.
  - Questions row for packages: baseline taken by `npm run scorecard` before the edit, to unchanged or better.
  - Words behind closed folds on packages at 390: not counted by the scan (the scorecard counts them before the edit), to reported beside the page length. No target: it shows what was folded, so that a shorter page cannot hide it.
  - 1440 before/after diff: desktop order as it is now, to empty.
- **Do not:**
  - Phones only. Desktop order stays unless a 1440 review shows a gain.
  - Do not shrink the photos to thumbnails. The compact card keeps its photo and drops the five-bullet list.
  - Delete nothing that is not said elsewhere on the page or one tap away.
  - Do not reach the screen targets by deleting or hiding content. The loop reads `#book` and the page length together with the questions row and the words behind closed folds: a shorter page that lost an answer is reverted.
  - Hide nothing at phone widths that desktop shows (loop prompt, section 6). A fold is allowed; the words behind it are counted.
  - Do not move the checklist to a page of its own. It stays where it is, folded.
  - Do not break `#compare`, `#checklist`, `#book` or `#videos`. Home and the five package pages link to `#compare`; booking-confirmed, the guide and the five package pages to `#checklist`; faq to `#videos`; 15 links on the page itself go to `#book`.
  - The FAQ structured data must still equal the visible text.
- **Check:** At 390 report `#book` and page length beside the questions row, which must be unchanged or better, and the words behind closed folds. `#compare`, `#checklist`, `#book` and `#videos` still land on their targets. FAQ structured data equals visible text. `npm run check`, audit and stickybar clean. The 1440 before/after diff is empty.

## PICK-3. Packages on a laptop: three to a row
*Waits on: nothing (step 3e builds `npm run compose` and the phone lock from DESK-1 before this item's first edit). Impact: high. Effort: medium. Status: shipped, part way (18 December 2026: first package name y=1,993 to 1,354 against 1,250; built before `npm run compose` and the phone lock were merged, see the ledger).*

- **Today:** Packages opens on an 818px hero, then a 340px "What sort of party is it?" band. The first package name is at y=1993, its price at y=2059: three windows down at 1366x657. Five packages sit two to a row in 556x887px cards. The grid is 2,708px tall; its sixth cell, "Not sure yet?", has empty navy under its button. At 1366x657 "From $350" and the hero buttons are cut (y=630-754).
- **Change:** From 68.75em on `packages.html`: three cards to a row (about 363px at 1,440 and 329px at 1,100; anatomy and copy as on the phone), photo 4:3, five packages plus "Not sure yet?" in two rows. 700-1,099px stays two to a row. From 62.5em: make the hero short enough that "From $350" and both buttons are on the first screen at 1366x657, and set the "What sort of party is it?" band as one row (heading left, five chips right, about 140px instead of 340px) by CSS only, with DOM order unchanged.
- **Number:**
  - First package name, y at 1366x657 and 1440x789: 1,993, to 1,250 or less.
  - First package price, y at 1366x657 and 1440x789: 2,059, to 1,250 or less.
  - Packages in view (photo, name and price) after scrolling to the grid at 1366x657: two, cut, to three.
  - `#packages` height at 1,280 wide: 3,129px, to 1,750px or less.
  - "What sort of party is it?" band height: 340px, to about 140px.
  - Hero at 1366x657, "From $350" and both buttons: "From $350" (y=630-670) is cut by the 657px fold and both buttons (y=694-754) are below it, to on the first screen.
  - Package cards from 68.75em: two to a row, 556x887px at 1,280 and wider (506x847px at 1,100), to three to a row, about 363px wide at 1,440 and 329px at 1,100.
- **Do not:**
  - Home's package grid is not touched.
  - 700-1,099px stays two to a row.
  - Change the chooser band by CSS only. DOM order stays as it is, so the phone layout stays locked.
  - Card anatomy and copy stay as on the phone. No facts or copy change.
  - Set targets at real window heights (1366x657, 1440x789), not at 900px screens.
- **Check:** `npm run compose` at 1366x657, 1440x789 and 1,280 wide meets the targets. The "Most popular" and "Free popcorn machine" flags do not overlap at 329px and 363px with text at 100% and 125%. The chooser still marks the right card. Platinum's featured border still reads. Phone lock passes.
