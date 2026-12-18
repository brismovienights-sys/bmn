# Round 6. The quote lane

**Order of work.** Each step is one commit.

- 6a. The round's tools, before any edit to `site/`: the journey probe reports the screen at which each of QUOTE-1's six questions is first answered on the quote pages, and, on `schools.html`, which of the six have a link in or directly under the hero that lands on the question's target (QUOTE-1's first Number row fixes the six targets and what landing means); the questions row gains the quote pages; `tools/reviews.json` and its check (QUOTE-4, FOUND-3).
- 6b. PAY-3 parts 2 and 3: the six quote mounts share `.bmn-booking`, so home's two `.quote-panel` copies go (`prompts/backlog/round-1-the-pay-moment.md`). It comes before QUOTE-2, which edits the same boxes.
- 6c. QUOTE-1.
- 6d. QUOTE-2.
- 6e. QUOTE-3, then OWNER-4's break-even line (`prompts/backlog/waits-on-owner.md`), in a commit of its own, kept by OWNER-4's first row.
- 6f. QUOTE-4.

After this round, run the second of the two blind checks in section 3 of the loop prompt, before round 7 starts.

## QUOTE-1. A schools page for a reader with ten minutes
*Waits on: the owner, in part (stage 1 needs nothing; stage 2 waits on one decision). Explore: yes. Impact: high. Effort: medium. Status: open.*

- **Today:** `schools.html` is the longest page: 23.1 phone screens (19,505 px at 390 x 844) and 18 sections for four audiences. The four "ways" cards are not links (`.who article`); rewards and incursions have no section. A buyer's answers are spread out: what we bring at screen 5.6, lead time 10.9, paperwork 16.1, form button 19.0. The hero links to the quote box, the committee summary and the two lanes. The summary is a ten-row paper for the agenda, 15.6 screens down (`#committee` at 13,171 px): one tap opens it, and its rows on what the supplier provides, what the school provides, cost, the timeline and staff screening start 775 to 1,936 px below the top of the screen the tap lands on. No link in or under the hero names one of the buyer's six questions, and only "Get a school quote" lands on one of the six answers. At 390 x 664 the OSHC fork card starts 61 px below the first screen.
- **Change:** Stage 1, no owner input. (a) A section menu: the buyer's six questions (You get, You provide, Cost, How far ahead, Paperwork, Next step) plus the two lanes (fundraiser, OSHC). Phones: one "On this page" fold under the hero. Desktop: the row DESK-5 builds, with scroll padding raised to match where it sticks. (b) Make the four "ways" cards links, and add one short "During the school day" section for rewards and incursions from wording already on the site (the schools FAQ's "Can it be indoors?" and "start before dark"; home's End of term and Incursion lines). (c) Bring the OSHC fork card onto the first screen at 390 x 664 (fork cards side by side, or above the lead). Stage 2, one owner decision: may the fundraiser handbook move to its own page, "Plan your fundraiser night"?
- **Number:**
  - Buyer's six questions (You get, You provide, Cost, How far ahead, Paperwork, Next step) with a link in or directly under the hero that lands on the question's target, at 390 x 664: 1 of 6, to 6 of 6. A link lands when the tap leaves the target's top at the scroll padding (88 px today, within 8 px), with the answer under it showing and no fold left to open. One link counts for one question. The six targets are fixed here, so that the probe does not choose them. You get: `#included` ("What we bring, and what the school provides") or its "We bring" heading. You provide: the "You provide" heading in the same section; it has no id today and starts 1,062 px below the section's top, so a link to `#included` does not count for it. Cost: the "Cost" row of the committee summary or the question "How much does it cost?" in `#faq`; the page has no heading for cost. How far ahead: `#timing`. Paperwork: `#verify-title`. Next step: the quote box, `#quote`. Measured for this row at 390 x 664: the hero's "Get a school quote" leaves `#quote` at 88 px, so Next step counts. "Committee summary" leaves the summary's heading at the top and its "Cost" row 1,162 px down, so it counts for none; a link to `#committee` never raises this row. `#fundraiser` and `#oshc` land on none of the six. Step 6a's probe must reproduce the 1 before the first edit.
  - Screen at which the form button sits (390 px): 19.0 (`[data-sophiie-form]` top at 16,044 px). Reported in stage 1, not targeted: a menu, four links and one new section do not move it. Only a new section order or the stage 2 split does, and both wait on the owner (the order of the schools sections is a question on the owner's sheet).
  - Screen at which "what we bring" is first answered (390 px): 5.6 (`#included` starts at 4,712 px). Reported in stage 1, not targeted, for the same reason; the journey probe reports before and after.
  - Screen at which lead time is first answered (390 px): 10.9 (`#timing` starts at 9,165 px). Reported in stage 1, not targeted, for the same reason.
  - Screen at which paperwork is first answered (390 px): 16.1 (the section holding `#verify-title` starts at 13,550 px). Reported in stage 1, not targeted, for the same reason.
  - "Ways" cards that are valid links: 0 of 4, to 4 of 4.
  - OSHC fork card at 390 x 664: starts 61 px below the first screen (at 390 x 844 it ends 17 px below), to its bottom is within 664 px.
  - `schools.html` height at 390 px: 23.1 screens (19,505 px), to does not grow in stage 1; measured, not promised, after a split.
  - Section-menu links that land on their heading inside the scroll padding: no menu, to every link.
  - Any new page, built only after the owner's yes, Lighthouse and layout shift: no new page, to 99 or above and layout shift 0.02 or less in the audit.
- **Do not:**
  - No rail in the side gutter. The container is 1200 px wide, so there is no gutter at 1200 px or narrower, 32 px a side at 1264 and only 120 px a side at 1440.
  - No separate at-a-glance block. It would repeat the committee summary the hero already links to.
  - No third fixed bar on phones.
  - No OSHC page of its own. The OSHC band stays on `schools.html`.
  - Promise no screen count for the page. Measure it.
  - Shared sentences (Blue Cards, travel fee) stay word for word and go into the facts check.
  - The "During the school day" section uses only wording already on the site.
  - Keep the hero fork, whatever the page becomes.
  - Review the 1440 px sheets as an intended redesign, not as a no-change diff.
  - One row, not two. The quotes lens put the desktop strip "from about 64em"; DESK-5's 62.5em edge, its limit of eight links and its rule on when the row sticks apply.
  - A new page waits for the owner's yes. Do not build it. Write a half-page outline in `prompts/progress.md` (the sections, and the page each sentence would come from) and put the yes-or-no question on the owner's sheet (loop prompt, section 6).
  - The check needs the journey probe to cover the quote lane. Step 6a builds that before the first edit.
- **Check:** A journey probe at 390 and 1440 reports the screen at which each of the six questions is first answered, and whether a link in or directly under the hero lands on its target (the first Number row), before and after. The link gate passes four of four cards. Check, audit, axe, stickybar and the large-text sweep stay clean. The 1440 sheets are reviewed frame by frame.
- **Ask:**
  - Owner: May the fundraiser handbook (money, calculator, attendance tips, timeline, planner) move to its own page, "Plan your fundraiser night"?
  - Owner: If yes, where does that page sit in the menu?

## QUOTE-2. A quote hand-off that keeps the buyer's brief
*Waits on: the owner, in part (stage 1 needs nothing; stage 2 waits on the owner and on whoever sets up the Sophiie form and chat; stage 3 waits on two conditions; the reply time is asked for in OWNER-5). Impact: medium. Effort: medium. Status: open.*

- **Today:** Six quote boxes on five pages (schools, corporate, large-events, contact, two on home) lead to one Sophiie form. Each lists four field groups (`.bmn-sophiie__fields`); the "Fields worth asking" list is only a comment in `home-a.html`. quote-received is one page for all three audiences and gives no reply time (marker: `OWNER TO CONFIRM: how soon`). The email links carry no subject or body. The live site also loads Sophiie's chat bubble.
- **Change:** Stage 1, no owner input. (a) On a `[data-sophiie-form]` click, store the page's lane (school, oshc, corporate, large event) in sessionStorage. quote-received reads it, puts that audience's next step first in "While you wait" and adds `audience` to `quote_submitted`. (b) Give each quote box's email link a subject and a blank-brief body, built only from that page's "handy to have ready" list, under 1,900 characters. (c) Under each quote button, link to the "Your details" clause (`terms.html#privacy`). Stage 2: ask the questions below. When the owner gives a reply time, put it under each form button and in the quote-received lead. Stage 3, only if the form cannot change and the owner confirms missing details are chased today: an optional tap-to-build brief, the paste instruction in the button label, "Skip, just open the form" always visible and a selectable-text fallback.
- **Number:**
  - quote-received after a click-through from each of the five pages: the same page for every audience, to the matching audience's next step comes first, 5 of 5 pages.
  - `quote_submitted` events that carry an `audience` value: none, to every event that follows a click-through.
  - Quote-box email links with a subject and a blank brief: 0 of 3 (the `.quote-points` email links beside the box on schools, corporate and large-events; the contact box and home's two boxes have no email link beside them and no "Handy to have ready" line), to every quote box's email link, each body under 1,900 characters.
  - Quote buttons with a link to `terms.html#privacy` under them: 0 (the form is hosted on forms.sophiie.ai and no page outside `terms.html` mentions privacy in its visible text), to every quote button.
  - Reply time shown to a quote buyer: none (the `OWNER TO CONFIRM: how soon` comment in `quote-received.html` marks the spot), to the owner's sentence under each form button and in the quote-received lead, once the owner answers.
  - quote-received on a direct visit: today's page, to unchanged.
  - Network requests fired by the new script: 0, to 0.
  - `npm run check`, audit, axe and `npm run stickybar` on the five pages: clean, to stay clean.
- **Do not:**
  - The form URL, `[data-sophiie-form]`, `#sophiie-call`, `bmn-sophiie-js` and the loader stay exactly as they are.
  - The page sends nothing itself.
  - No tap-to-build brief and no input fields before the form until both stage 3 conditions hold.
  - With nothing stored, quote-received renders exactly as today.
  - State no reply time until the owner gives one, in the owner's words.
  - The email brief uses only that page's own list. ANSWER-3's copy button takes its prompts from the same list: keep one list per page.
- **Check:** At 390 and 1440: click through from each of the five pages, load quote-received in the same tab, and assert the matching audience is first and the dataLayer event carries the audience. Each mailto href decodes to the template. Zero network requests. With JavaScript off the boxes match today's screenshots.
- **Ask:**
  - Owner: What do you need to know to price each kind of job?
  - Owner: What do you most often have to ring back to ask?
  - Owner: What is the Sophiie chat set up to ask a school or a company?
  - Owner: Do you chase missing details today before you can price a job?
  - Developer: Can the Sophiie form ask event type, head count, indoors or outdoors and a date shortlist as real fields?
  - Developer: Can there be one Sophiie form for each audience?
  - Developer: Can the form take a prefill in the link?
  - Developer: Does the form's success redirect reach quote-received in the same tab?

## QUOTE-3. A paper for the committee
*Waits on: nothing (its place on the site follows the QUOTE-1 stage 2 decision). Impact: medium. Effort: medium. Status: open.*

- **Today:** The calculator (`#calc`), the planner's five blanks (`.planner__blank`) and the summary (`#summary-text`) share nothing. "Copy summary" copies 1,898 characters of generic text that still says "Outdoor (or indoor)" and "should substitute its own" after the visitor has typed estimates. `schools.html` has no share or storage code. The planner prints on 1 A4 page; the whole schools page prints on 17, corporate on 8. The timeline is in weeks, never dates.
- **Change:** (a) The summary's Proposal, Revenue model and Timeline rows take the planner's date, film, ticket price and numbers and the calculator's lines once the visitor has filled them, each labelled "your estimate". Hire reads "to be quoted" until a figure is typed. (b) Given an event date, the timeline shows real dates; steps already past read "already passed: call 1800 560 823". (c) Three actions: Copy, Share (the phone's share sheet where it exists, copy otherwise) and "Print one page" (summary, figures, timeline, what the school organises, the legal name and contact line on one A4 sheet). (d) A second summary in the OSHC band, "for your coordinator or approved provider". (e) The corporate approval summary gets date, venue, head count and a budget line. (f) Last and optional: keep the numbers in localStorage behind a "Clear my numbers" button.
- **Number:**
  - Copied summary after planner and calculator values are set: 1,898 characters of generic text with "(or indoor)" and "should substitute its own", to contains each value, with neither phrase left.
  - Copied summary with nothing entered: today's text, to equals today's text.
  - Printed committee paper: the summary cannot print alone (the schools page prints on 17 A4 sheets, corporate on 8), to exactly 1 A4 page.
  - Share action: none (copy only), to a stubbed `navigator.share` receives the same text.
  - Timeline with an event date: weeks only, to a date 15 weeks away gives five dated steps; a date 3 weeks away marks passed steps and does not refuse the date.
  - Storage after "Clear my numbers": no storage code, to empty; it never holds the contact field.
  - Network requests while filling, copying, sharing and printing: 0, to 0.
  - Lighthouse on schools: 99 to 100, to 99 or above.
- **Do not:**
  - Never store or copy the planner's "Contact person on the night" field: it is a name.
  - No "too close" message and no minimum lead time. Lead time is an open owner question (in `schools.html`, the `OWNER TO CONFIRM: minimum booking lead time` comment in `#timing` and the `OWNER TO CONFIRM: minimum lead time` comment in `#faq`). Show the dates and, for passed steps, say to call.
  - Never copy untouched starting values as if they were the school's figures.
  - The visitor's numbers must never read as Brisbane Movie Nights' claims. Keep the "your estimate" labels and the illustrative note.
  - localStorage goes last, is optional and sits behind a visible "Clear my numbers" button. Shared and school-managed computers make it the least certain part.
  - If the fundraiser handbook moves to its own page (QUOTE-1 stage 2), this moves with it. Build it after that decision or keep it location-neutral.
  - The OSHC summary covers the program, what the service provides, supervision staying with the educators, Blue Cards, cost basis and decision required, in sentences already in the band.
  - No new static dollar amounts.
- **Check:** Playwright: set planner and calculator values, then assert the copied text contains each value and neither old phrase. `page.pdf` is exactly 1 A4 page. A stubbed `navigator.share` gets the same text. Storage is empty after the clear button. Zero network requests. `npm run check`, audit and axe stay clean.

## QUOTE-4. Proof for quote buyers
*Waits on: the owner, in part (the rating chip, the registry and the four place markers need no new fact; the case card, lane photos and sample quote wait on the owner and on customers' permission; new reviews are OWNER-6). Impact: medium. Effort: medium. Status: open.*

- **Today:** No school, OSHC service, company or council speaks on the site. The four reviews are all "Party at home", all from the old Wix page (`testimonials.html`: `#tm-grid`, the `QUOTES` comment). schools, corporate, large-events and contact have no blockquote or Google rating chip; the verified 5.0 link is on 10 other pages. The testimonials filter ships hidden (`#tm-filter[hidden]`). The corporate hero is a university courtyard. No check stops an invented review.
- **Change:** Now, no new wording: show the Google rating chip (`.bmn-grating`, same markup, same link) once per ask, within one screen of the quote button on schools, corporate, large-events and contact. Home's chip stays where it is (see Do not). Tooling: `tools/reviews.json` as the single source (exact text, first name, suburb or organisation, lane, source, date where known). `npm run check` fails on any customer blockquote not in it. Register About's team statement (`blockquote.bmn-quote`) as the business's own words. Then four places, each marked with one `OWNER TO CONFIRM` comment and built only when its material arrives: one lane-matched review above each quote box; a case card above the verify band; lane photos, first the corporate hero and a second school or OSHC photo; "See a sample quote" beside the quote box, as an image with a text equivalent. Feed the same reviews to `testimonials.html`; its filter appears once two lanes have entries.
- **Number:**
  - Quote pages (schools, corporate, large-events, contact) with the Google rating chip within one screen of the quote button: 0 of 4 (no chip on these pages), to 4 of 4, each href equal to the home page's.
  - Home at 390, Google chip distance from the ticket: about five screens below (frame 8; the ticket ends at 1,978 px and the chip starts at 6,290 px). Reported, not targeted: PAY-1 shipped first and keeps the review and the chip where pass 67 put them.
  - Customer blockquotes not in `tools/reviews.json`: no registry and no check, to 0.
  - Distinct reviews by lane: 4, all party at home, to reported, not gated.
  - Empty proof slots or placeholder text in `dist/`: no slots exist, to 0.
  - Published quotes with a source-and-permission comment beside them: no build check, to every one.
  - Case card: none, to the school's name, the term and year, which screen, what the P&C ran and one or two sentences in the organiser's own words, with a permission note in a comment, once a school agrees.
  - Corporate hero image: `uni-courtyard.jpg` at the scan (PHOTO-1 settled the Large Events and Corporate heroes in round 2: read the ledger for what shipped), to a photo of a workplace night, once one arrives.
  - Cards under the Schools & OSHC filter on `testimonials.html`: 0 (`#tm-empty`, "Nothing published here yet", is what that filter would show), to at least 1, once a review arrives.
  - Cards under the Corporate filter on `testimonials.html`: 0, waits; a card appears only when the owner supplies a workplace review (OWNER-6).
  - Image weight per page and Lighthouse LCP: today's values, to unchanged.
- **Do not:**
  - No new reviews, no review count (the owner's rule, in the comment under `#where-can-i-read-reviews` in `faq.html`) and no new wording. One chip per ask, with the same markup and link as on the other pages.
  - Place the chip in the quote box's reassure row. Use the verify band (schools, corporate) or the trust strip (large-events) only where that sits within one screen of the quote button.
  - PHOTO-3 allows one `.bmn-grating` per page on the money pages. Keep that limit on home, and do not move home's chip: PAY-1 shipped first and says the review and the chip stay where pass 67 put them (loop prompt, section 6: the item that shipped first stands). Moving it needs new evidence, written in the ledger.
  - Leave the review and pill above the package tickets and under Book Now's calendar where pass 67 put them.
  - Do not add month and year to the four existing cards until the owner supplies them.
  - Build no empty slot and no hidden element for material that has not arrived (loop prompt, section 7, step 2). The comment marks the place; the block is built when the review, photo or quote arrives.
  - Do not treat About's team statement (`blockquote.bmn-quote` on `about.html`) as a customer review.
  - Do not gate on the number of reviews. The loop cannot supply them.
  - Write nothing on the owner's or a customer's behalf.
  - Publish no takings figure unless the school offers it.
  - Take care with photos of school and OSHC events: consent where anyone can be recognised.
  - Do not chase a rule of one photo per quote page (`school-oval-poster.jpg` has 6 references across schools, corporate and large-events, and `uni-courtyard.jpg` 3). The targets are the corporate hero and the crew photo used four times.
- **Check:** `npm run check` finds 0 unregistered customer blockquotes. The chip sits within one screen of the quote button on four pages, each href equal to home's. Home's chip has not moved. No empty slot or placeholder in `dist/`. Audit, axe and layout shift unchanged. Reviews by lane: reported, not gated.
- **Ask:**
  - Owner: Do you want the Google rating shown on the schools, corporate, large-events and contact pages?
  - Owner: Can you send three to five photos (a corporate night, an OSHC day, a council or park night), with consent where people can be recognised?
  - Owner: Can you send one real quote with the customer's details removed?
  - Owner: Will any listed client allow its logo?
