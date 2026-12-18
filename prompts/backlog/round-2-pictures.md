# Round 2. Pictures

**Order of work.** Each step is one commit.

- 2a. The round's tools, before any edit to `site/`: the two Pictures rows the round 0 scorecard left out (the photo's share of the first phone screen, and the longest run of screens with no photo), and PHOTO-1's lead-slot script. `tools/scratch/photo_screens.py` is a raw copy of the scan's probe; it needs numpy and PIL and reads 390 px screenshots. Promote it, or write a DOM measure in its place, once it reproduces the 1-8% below.
- 2b. PHOTO-1.
- 2c. PHOTO-2.
- 2d. PHOTO-3.
- 2e. PHOTO-4.

This round comes before Choosing a package (round 3) and The quote lane (round 6). What ships here stands, and the later items adapt (loop prompt, section 6).

## PHOTO-1. Lead photos where the screen looks like a screen
*Waits on: the owner, in part (step a can be built now from photos on the site, and the owner approves the before and after strips; step b, consent and the title-slide answer wait). Impact: high. Effort: medium. Status: step a shipped (18 December 2026, 15 lead slots to 0); the owner's approval of each lead-photo change, consent, the title-slide answer and step b waiting on the owner.*

- **Today:** The product is a bright screen, yet 15 of the 33 photos have the screen blurred, and those photos lead the most pages. 24 "Screen blurred" pills (`.bmn-blurnote`) sit on 10 pages. `platinum-deck` is on 8 pages, `cushioned-deck` on 7, `school-oval-poster` on 5. At 390px a pill shows in the first two screens of schools, large-events and package-platinum. The 10 og:image files referenced under `assets/social/` do not exist.
- **Change:** Lead slots are each page's hero, the five package cards wherever they appear (packages, home's swipe row, cross-sell rows), featured film posters and the share cards (FIND-1). Step a, from photos on the site, per slot, in order. (1) Recrop the same photo so the blurred screen is out of frame and needs no pill (Platinum: `platinum-deck`, screen in the left fifth). (2) Otherwise swap to a clean photo of the same package or audience: Cushioned Comfort to `cushioned-deck-city` or `cushioned-lawn-grey`; Schools hero to `school-oval-crowd` (same 1280x720 clip as the current poster); Large Events to `uni-courtyard`. (3) Blurred photos stay in the galleries with their pill. Update hero preloads. Step b: an owner shot list of about ten: one per package, a school oval, a hall and a workplace, at dusk or after dark, guests from behind, full resolution.
- **Number:**
  - Lead slots that use a photo labelled "screen blurred" (new script): 15 by a probe (3 heroes: schools, large-events, package-platinum; 11 package cards: 1 on home, 2 on packages, 8 in cross-sell rows; home's Platinum film poster), to 0. Home's schools photo (`.schools__photo`) is blurred too but is not a lead slot on this list.
  - "Screen blurred" pills (`.bmn-blurnote`) across the site: 24 on 10 pages, to 12 or fewer.
  - Pages with a `.bmn-blurnote` in the first two screens at 390: 3 (schools, large-events, package-platinum), to 0. Corporate has two more at y=1,583, but off to the side in a swipe row (x=942 and 1,247), so the probe must test x as well as y.
  - Lighthouse mobile performance on changed pages: 99-100, to 99 or more.
  - Layout shift on changed pages (`npm run audit`): 0.000 on schools, corporate and packages, 0.009-0.011 on the five package pages, 0.017 on home and large-events, to no higher than today.
- **Do not:**
  - No retouching or compositing of screens.
  - Do not publish the unblurred originals: the "photos whose screen we blurred" comment above `.bmn-blurnote` in `site/design-system.css` records that a commercial film or a studio logo was showing.
  - Do not use `lounge-river` or `lounge-gazebo` for Platinum: they are captioned as the "Luxury Lounge" chesterfield picnic and show no screen.
  - Do not use `cushioned-lawn` as a lead without the owner's consent: it shows children. A recognisable child never goes in a share picture without the owner's yes.
  - `uni-courtyard` must not be the hero on both Large Events and Corporate. It is Corporate's hero today. Settle both heroes in this item and record the choice in the ledger: if Large Events takes it, Corporate gets another clean photo in the same commit. QUOTE-4 comes later and works with what shipped here.
  - A film's poster must stay a picture of that film's own set-up.
  - Each photo stays with its own package or audience.
  - Blurred photos in the galleries keep their pill.
  - A photo is blurred by its file, not by its label. The count is of lead slots that show a file on the list of blurred photos (FOUND-3 keeps the list). Taking a pill off, or cropping it out while the blurred screen still shows, does not move the row and is not allowed.
  - Photo swaps change desktop too. Do not treat this as a phone-only change.
- **Check:** A script lists lead slots that use a file labelled "screen blurred": 0. A 390 probe finds no `.bmn-blurnote` in any page's first two screens. `npm run check` passes. Lighthouse mobile performance 99+ and layout shift no higher than before on changed pages. Read the 1440 vdiff frame by frame.
- **Ask:**
  - Owner: Do you approve each lead-photo change shown in the before and after strips?
  - Owner: Can you take or supply about ten photos to this list: one per package, a school oval, a hall and a workplace, at dusk or after dark, guests seen from behind, with BMN's own title slide or a plain lit screen showing, at full resolution? (Platinum has no photo with a clean screen today, and several current files are only 820 to 1,280px wide.)
  - Owner: What unpublished photos do you already have?
  - Owner: Do you have consent to show the photos where children's faces can be seen?
  - Owner: Can BMN's own title slide be on the screen when you photograph a set-up?

## PHOTO-2. Pages that open on a picture
*Waits on: nothing to start (PHOTO-1 lands first; more school, OSHC and workplace photos would help later). Explore: yes. Impact: medium. Effort: medium. Status: open.*

- **Today:** At 390 the first screens of schools, book-now and contact carry no photo; corporate shows the top 90px of one, large-events 164px. First-screen photo share is 1-8% on schools, corporate, large-events and packages. By pixel estimate, 35 of 221 phone screens (16%) show a photograph. Book Now's five packages are text-only radio cards. Only home and the five package pages open on a picture. Schools' hero buttons sit at 412-544px.
- **Change:** Phones only, at the package hero's breakpoint (47.4375em and below). (1) Schools, Corporate, Large Events and Packages take the package-page hero: a full-bleed 16:9 strip under the header, then the capitals line, the headline and both buttons, with the lead paragraph moved below the buttons. Preload the -sm strip for phones as the largest-paint image. (2) Book Now: a small photo in each of the five pick cards, cropped so no blurred screen shows, so the five names can be told apart. (3) Add another photo only where the copy describes something an existing photo truthfully shows. Add more when owner photos arrive.
- **Number:**
  - First-screen photo share at 390 on schools, corporate, large-events and packages (the scan's probe; raw copy at `tools/scratch/photo_screens.py`, promoted in step 2a): 1-8%, to 15% or more.
  - Hero buttons on the first screen at 390 and 390x664 (`npm run stickybar`): pass today (schools' buttons sit at 412-544px, and a 219px strip pushes both past 664px unless the lead paragraph moves below them), to pass.
  - Largest-paint (LCP) element on the four pages: not recorded in the scan, to the photo strip.
  - Book Now pick cards with a photo: 0 of 5, to 5 of 5.
  - Lighthouse mobile performance on changed pages: 99-100, to 99 or more.
  - Layout shift on changed pages (`npm run audit`): 0.000 on schools, corporate, packages and book-now, 0.017 on large-events, to no higher than today.
  - Phone screens that show a photograph, site-wide: 35 of 221 (16%), target: set in the round's Predict step. This is a pixel estimate from screenshots (35 at an 8% cut-off, 44 at 4%); a DOM measure in the loop would be firmer.
- **Do not:**
  - Phones only (47.4375em and below). The 1440 vdiff must show no change.
  - Never put a blurred photo in these slots.
  - No rule-based photo breaks such as "a photo every four screens": with about eight non-party photos it would repeat the same four.
  - No decorative photo on booking-confirmed.
  - Leave About's opening as it is: it already shows photos on its first two screens.
  - Both hero buttons stay on the first screen at 390x664.
  - PICK-2 (round 3) measures the packages page after this strip is in place. Do not shorten Packages here to make room for it.
- **Check:** Rerun the step 2a measure on fresh 390 shots. `npm run stickybar` passes at 390 and 390x664. The strip is the LCP element; Lighthouse mobile performance 99+ and layout shift no higher than before. `npm run largetext` clean on the four heroes and the Book Now cards. The 1440 vdiff shows no change.
- **Ask:**
  - Owner: Do you have more photos of school, OSHC and workplace nights that we may use?

## PHOTO-3. A pull-quote for reviews
*Waits on: nothing (package names on reviews and any change to Testimonials wait on the owner; reviews from schools and workplaces are asked for in OWNER-6). Impact: low. Effort: medium. Status: open.*

- **Today:** Reviews on the money pages are 18-19px serif, up to 12 lines at 390 (Cushioned Comfort). Four pages show a whole review, four an excerpt cut with "…". Packages' is 10 lines, a third of a screen (packages--11.png). Testimonials shows four reviews, all parties at home, no picture. No review names a package: attributions say "10th birthday party" or "Movie night at home". `testimonials.html` has a hidden audience filter (`#tm-filter`).
- **Change:** Build one pull-quote component for the money pages (home, packages, the five package pages, book-now): one or two whole sentences, word for word, from a review already on the site, with the full review in a fold directly under it, the first name and suburb as now, and the Google chip (`.bmn-grating`) once per page. Testimonials stays text. Its hidden filter shows itself once the owner supplies school, OSHC or corporate reviews with permission.
- **Number:**
  - Tallest review block at 390 before a fold: 12 lines of 18px serif (326px) on Cushioned Comfort; 10 lines of 19px (288px, about a third of a screen) on packages--11.png, to about 8 lines or fewer.
  - Pull quotes that are an exact run of the full review on the same page, starting and ending at sentence boundaries: none exist (book-now, Luxury Big Bed, Luxury Picnic and Dive-In show a whole review; home, packages, Platinum and Cushioned Comfort show an excerpt cut with "…", with the full text only on `testimonials.html`), to all of them.
  - Google chips (`.bmn-grating`) per page: one on each of the eight money pages and one on testimonials, none elsewhere, to still one per page.
- **Do not:**
  - No package names on reviews unless the owner says which package each family booked. No review names a package today.
  - No party photo heading a group of reviews: `testimonials.html` promises never to publish "a photo of your family" unless asked.
  - No review count beside the rating: the "v3.22" comment above `.bmn-grating` in `site/design-system.css` chose "one verified figure" on purpose.
  - Whole sentences only, word for word. The full review stays one tap away.
  - No invented reviews, counts, dates or names.
  - Do not rebuild the audience filter on Testimonials: it is already there, hidden, waiting for reviews.
- **Check:** A script confirms each pull quote is an exact run of the full review on its page, starting and ending at sentence boundaries. No quote block over about 8 lines at 390 before its fold. One `.bmn-grating` per page. `npm run check` passes. `npm run largetext` clean on the fold.
- **Ask:**
  - Owner: Which package did each family in the published reviews book?
  - Owner: Do you have customer photos that you have permission to show?

## PHOTO-4. The phone footer
*Waits on: nothing. Impact: low. Effort: small. Status: open.*

- **Today:** Every page ends with a 1,130px footer at 390, about 1.3 screens. On quote-received it is 35% of a 3,187px page. It holds a five-line blurb, phone, email, three social links, the 13 menu links in two columns, four "Good to know" facts and the legal lines (`.bmn-footer` in `site/design-system.css`). Seven of 21 pages end their content with a band that holds both a button and the phone number.
- **Change:** Phones only. Bring the footer to 700px or less: the clapper logo and one line; Call and Email as two 44px tap rows; all 13 links kept in two columns; "Good to know" as one line; the legal line last. Keep the "OWNER TO CONFIRM: add ABN" comment and the three social links as they are. The desktop footer does not change.
- **Number:**
  - Footer height at 390: 1,130px, to 700px or less.
  - Footer height at 360: 1,130px, to 700px or less.
  - Footer's share of page height at 390 on 404, quote-received and booking-confirmed: 53% on 404 (1,130 of 2,122px), 35% on quote-received (1,130 of 3,187px) and 28% on booking-confirmed (1,130 of 4,061px), target: set in the round's Predict step; the probe reports it.
  - Footer links: 19 (the 13 menu links, tel, mailto, three social and a Contact link in the legal line), to unchanged.
- **Do not:**
  - Phones only. The desktop footer does not change.
  - Keep all 13 links.
  - Keep the "OWNER TO CONFIRM: add ABN" comment and the three social links as they are.
  - Keep one line of "Good to know": some visitors read the deposit and travel facts only here.
  - Call and Email rows stay at least 44px.
  - The footer has had forced-colours and large-text fixes before. Re-run both.
  - Hide no fact at phone widths (loop prompt, section 6). The four "Good to know" facts and what the blurb says stay in the phone footer, said in fewer words or laid out in less space. The saving comes from layout, not from dropping a fact. If 700px cannot be reached without hiding one, keep the fact and record the footer as "kept, part way".
- **Check:** A probe at 390 and 360 gives a footer of 700px or less and reports its share of 404, quote-received and booking-confirmed. Link count unchanged. Every fact in today's phone footer is still in it. `npm run check` and `npm run audit` clean (links, tap targets, axe). `npm run largetext` passes on the footer. No tool emulates forced colours: take one screenshot at 390 with forced colours emulated and read it by eye. 1440 vdiff: no change.
