# Waits on the owner

Round 0 builds the owner's sheet, `owner/questions.md` (FOUND-2), and shows its first ten questions in the agent's message. The owner answers in any form (in the chat, in an email pasted in, or in plain words in `owner/answers.md`), and the agent copies the words exactly into `owner/answers.json`. Agents never write an answer, a suggested answer or a default. Each item below marks the place for its answer with an `OWNER TO CONFIRM` comment, and nothing is built on a page for an answer that has not arrived: no hidden element and no empty slot.

Read this file at the start of every round. The part of an item that needs no answer rides with the round that touches the same block (loop prompt, section 5). The line in italics under each heading says which part that is.

## OWNER-1. What if it rains?
*Waits on: the owner (the sheet questions, the markers and the empty `tools/policies.json` entry can go now, after FOUND-2 and PAY-1; every published word waits). Impact: high. Effort: small. Status: open.*

- **Ask:**
  - Owner: Your live terms have a postponement-credit clause for conditions on the night. Can you paste that wording? Does it still apply, and may the site restate it?
  - Owner: For a party at home, if rain or storms are forecast or arrive on the day, what can the customer do, and by when?
  - Owner: Can an outdoor party move indoors or under cover on the day? For which packages?
  - Owner: Can the night be postponed, or the date moved at no cost? Until when?
  - Owner: Who makes the call on the day, and how late?
  - Owner: What happens to the $100 deposit and to the balance? If the balance is paid and the night is rained out, what does the customer get?
  - Owner: Is the rule different for Dive-In? What happens there with lightning or a storm?
  - Owner: For schools and large events: is an indoor fallback, such as a hall, part of the same quote, and what is charged if the night is called off for weather?
  - Owner: Is there a wind limit for the 6 m and 10 m inflatable screens, and who decides?
  - Owner: What happens if Brisbane Movie Nights has to cancel?
- **Today:** No page says what happens if it rains: none of the 21 pages or 36 FAQ questions shows rain, weather, storm or postpone. At 390px the FAQ search gives "0 of 36 questions match" for rain, weather, storm, wind and wet. The one hit is a plain comment (`terms.html#cancellation`) on the live T&Cs' postponement-credit clause, "owner to decide". The build strips it, so the question never reached the owner.
- **Change:** The loop writes no weather policy. Step 1, done in round 0 by FOUND-2: the weather question is first on the owner's sheet, one question whose parts start from the live T&Cs postponement-credit clause. The four open boxes on `terms.html` are not beside it: the date-change limits are in the first ten and the other three open "The rest". Step 2, in round 1 (step 1f): add an `OWNER TO CONFIRM` in the "Booking and payment" group of `faq.html`, turn the `terms.html#cancellation` comment into one, and put one at each other spot the answer will go. Add a "weather" entry to `tools/policies.json` with empty text and the list of those spots. Step 3, only when the owner answers: copy the wording from `owner/answers.json` into that entry. Show it in full in three places: a new FAQ question "What if it rains or storms?" with its JSON-LD twin, a Weather clause in `terms.html` and guide step 1. Elsewhere use one line that links to it; Number lists the spots.
- **Number:**
  - Booking surfaces where rain is answered in the block or the question list directly under it: 0 of 8, to 8 of 8, after the owner answers; the one line with its link counts.
  - Visible weather sentences on the site: 0 on 21 pages and in 36 FAQ questions (a whole-word search for rain, weather, storm, wind, forecast and wet finds only "walk wet" on Dive-In), to 0 until the owner answers; then every copy, visible and JSON-LD, equals the sentence stored in `tools/policies.json`.
  - `OWNER TO CONFIRM` markers that ask the weather question: 0 of 81 (one plain comment in `terms.html#cancellation`), to one at each spot the answer will go, including `faq.html` "Booking and payment" and the `terms.html#cancellation` comment, until `owner/answers.json` holds the reply.
  - Places that show the weather answer in full: 0, to 3 (the FAQ question, the terms clause, guide step 1).
  - Spots that carry one line linking to the answer: 0, to the plans-change row or line on the 8 booking pages, the Dive-In question list, the booking-confirmed timeline, the schools planner and committee summary (they already say to name a backup date), the corporate summary and "who brings what" on large-events.
  - FAQ search at 390 px, weather words (rain, weather, storm, wind, wet) that return a question: 0 of 5, to 5 of 5, once the owner answers.
  - Visible FAQ count and FAQPage JSON-LD count on `faq.html`: 36 at the scan, to one more in both than the count just before this edit, after the owner answers. Count again first: ANSWER-1 and ANSWER-2 add questions to the same page, so the count may no longer be 36.
  - "What happens if we have to cancel" in the terms: "To be completed" (the `.tc-todo` box in `terms.html#cancellation`), to the owner's words.
- **Do not:**
  - Publish nothing about weather until the owner answers. Every weather word is the owner's. An `OWNER TO CONFIRM` sits at each spot until then.
  - Write no weather wording for the owner. The site leaves out conditions on the night on purpose (the comment in `terms.html#cancellation`). Ask once.
  - Do not join "we set up indoors" and "we move your date" into an implied wet-weather promise.
  - Do not guess a wind limit for the 6 m and 10 m screens. It is a safety matter.
  - Do not restate the postponement-credit clause from the live T&Cs unless the owner says it still applies and may be restated. The loop could not read the live clause: the proxy blocks the live site.
  - Show the full answer in three places only. Do not restate it on a dozen pages.
  - Hold the FAQ search mapping of rain, weather, storm, wet and wind to the change-the-date, indoors and cancel answers until the owner answers. An ordinary date change must not read as the rain policy.
  - A marker goes only when `owner/answers.json` holds the reply.
  - The new markers add about 15 to the count of 81. Record the new count in the facts baseline in the same commit.
- **Check:** Before the answer: `npm run check` requires the markers and finds no visible weather sentence. After: every copy, visible and JSON-LD, equals the stored sentence; the FAQ count is one higher in both than just before the edit; each of the 5 weather words returns a question; rain is answered at 8 of 8 booking surfaces.

## OWNER-2. The travel fee before the form
*Waits on: the owner, in part (the pre-filled email on `areas.html` needs no answer and rides with FIND-5 in round 7, which edits that page; the contract line is PAY-4 part 5, built in round 9; the amounts, the boundary and every marked suburb wait). Impact: medium. Effort: medium. Status: open.*

- **Ask:**
  - Owner: How is travel beyond the 20-minute drive priced: what are the amounts or bands?
  - Owner: Which of the 47 listed suburbs are inside the 20-minute drive? Or what rule do you use: measured from where, and at what time of day?
  - Owner: What is the furthest a party at home can be booked?
  - Owner: Can Ipswich, the Gold Coast and the Sunshine Coast book a party, or must they ask?
  - Owner: How does the fee reach the customer today: inside the booking form, or added afterwards?
  - Developer: Does the Amelia form show a travel fee before the deposit is paid, as the pages promise?
- **Today:** The headline promise is "One flat price each". 16 statements on 12 pages say a travel fee shows before paying; no page gives an amount, a band or a boundary. `areas.html` lists 47 suburbs, then sends an unsure parent to the booking form or phone (`p.ar-note`). Two quoted reviews are signed Riverhills and Forest Lake. `tools/facts.json` has no travel entry. A `home-a.html` FAQ comment already asks how travel is priced.
- **Change:** Before the answer: add a pre-filled "What is the travel fee to [suburb]?" email on `areas.html`. The promise "you see the fee before you pay" goes on the booking form contract. That contract is PAY-4 part 5, and round 9 builds it. When the owner has answered: mark each of the 47 suburbs on `areas.html` as "no travel fee" or with its fee or band. State the rule once there, in the FAQ and in the terms. Link "Is my suburb inside?" from each Travel row and travel FAQ answer to `areas.html#suburbs`. Hold the list in `tools/facts.json` so `npm run check` covers the amounts. If travel is priced case by case, say so plainly and give a one-tap pre-filled message with the suburb.
- **Number:**
  - Pre-filled travel-fee email on `areas.html`: none, to present; it can go before the answer.
  - "Travel fee" statements with a figure or the "Is my suburb inside?" link in the same block: 0 of 16 (on 12 pages), to 16 of 16, after the owner answers.
  - Suburbs on `areas.html` with a tag that matches `tools/facts.json`: 0 of 47, to 47 of 47, after the owner answers.
  - Travel entries in `tools/facts.json`: none, to the owner's list of amounts or bands.
- **Do not:**
  - Publish no amount, band or boundary until the owner gives it.
  - Do not build a type-in suburb checker. The 47 listed suburbs can simply be marked.
  - Do not add suburb examples the owner has not checked. Pass 41 removed unchecked ones (the "pass 41" comment in `home-a.html`).
  - Travel amounts go into `tools/facts.json` only when the owner supplies them.
- **Check:** Every listed suburb carries a tag that matches `tools/facts.json`. No "travel fee" sentence stands without the figure or the link in the same block (today 16, none with either). `npm run check` passes with the owner's amounts recorded.

## OWNER-3. A size for the screen, a guest number for each package
*Waits on: the owner (two markers and the sheet questions can go now, after FOUND-2; nothing visible ships before the answers). Impact: medium. Effort: medium. Status: open.*

- **Ask:**
  - Owner: Which screen comes to a party at home outdoors, and which in a lounge room? What size is each?
  - Owner: How many children share a queen airbed in practice?
  - Owner: How many chesterfield lounges make "seating for 10", and how many does each extra one seat?
  - Owner: What is a sensible upper number for a party at home, and for Dive-In?
  - Owner: Is one cushion one guest?
- **Today:** "Huge cinema screen" heads every package's included list, with no size on any party page (`packages.html`, `.pk-incl`). About gives 135-inch, 6 m x 4 m and 10 m x 8 m, with the "best for" lines under an `OWNER TO CONFIRM` (`about.html`). Three of five packages say 10. Luxury Big Bed, most popular, counts five queen beds, not children. Dive-In gives no number. The compare table has no Guests column.
- **Change:** Put the questions above on the owner sheet. Add one `OWNER TO CONFIRM` beside the included list on `packages.html` and one on the Luxury Big Bed question "How many airbeds come with it?". When the owner answers: replace "Huge cinema screen" in each included list with the owner's size and keep "huge" for headlines; add a Guests value for each package to the compare table, including the phone card layout, and to Book Now's package choices; answer the Big Bed question in children as well as beds.
- **Number:**
  - Pages with a size beside "screen" (packages and the five package pages): 0 of 6, to 6 of 6, after the owner's answers.
  - Guests values in the compare table: 0 (no Guests column), to 5.
  - FAQ search "how many": finds only a corporate answer, to finds a party answer.
  - New dollar amounts: 0, to 0.
  - Layout shift: 0, to 0.
  - `OWNER TO CONFIRM` markers that ask for the screen's size and the guests per package at the spot the answer will go: 0 of 2 (none beside the included list on `packages.html`, none on the Luxury Big Bed question "How many airbeds come with it?"), to 2 of 2, until `owner/answers.json` holds the reply. The marker step in round 3 (step 3g) is kept by this row.
- **Do not:**
  - No "How many are coming?" price line or calculator. `npm run check` rejects computed dollar amounts as new, and one cushion or bed per guest is the owner's call.
  - Nothing ships before the owner answers.
  - State no size or guest number the owner has not given. A guest figure becomes a promise of comfort.
  - Keep "huge" for headlines only once the size is in the lists.
  - The screen is the same on every package, so the size waits on which screen the owner takes to a home.
- **Check:** After the owner's answers: a size pattern sits beside "screen" on packages and all five package pages. The compare table has five Guests values, also in the phone card layout. The FAQ probe "how many" finds a party answer. No new dollar amounts. Layout shift stays 0.

## OWNER-4. A figure quote buyers can plan around
*Waits on: the owner, in part (the break-even line needs nothing and can be built with QUOTE-3; the figure and every spot that states it wait, and the owner may say no). Impact: high. Effort: medium. Status: open.*

- **Ask:**
  - Owner: For a school evening inside the no-travel-fee zone, with each school screen (200-inch Yard Master, 6 m x 4 m, 10 m x 8 m): will you publish a from price, a typical range, or no price?
  - Owner: For an OSHC day, will you publish a from price, a typical range, or no price? Do extra days in the same holiday block cost less?
  - Owner: For a corporate night, will you publish a from price, a typical range, or no price?
  - Owner: For a large event with the 10 m x 8 m screen, will you publish a from price, a typical range, or no price?
  - Owner: Do the party add-on prices (popcorn $60, fairy floss $70) apply to schools? Who supplies the stock, and who runs the machines?
- **Today:** No quoted event shows a dollar figure. Four cost answers open with "It depends" (the cost question on schools, corporate, large-events and `faq.html`). The schools calculator's hire field is blank, with "Before the cinema hire line" (`#c-hire`, `#o-note`), and the summary's Cost row gives no figure (`#summary-text`). `tools/facts.json` has no quoted-event keys. The pages state a position: "we quote each school rather than publish a package price".
- **Change:** Owner-gated. Put one question per lane on the owner sheet with three tick boxes: a from price, a typical range, or "we do not publish". Only when the owner answers, add a `quoted` block to `tools/facts.json`, extend `tools/facts.mjs` and the baseline with the owner's sign-off, and state the figure the same way in the hero note, the cost FAQ and its JSON-LD copy, the quote box, the summary Cost row, and as a labelled, replaceable starting value in the calculator's hire field. If the answer is "we do not publish", record that as a decision comment and stop. One part needs no owner: once the visitor types a hire figure, add a break-even line from their own inputs ("Break-even: N family tickets at $Y"). Leave the wording before a figure is typed as it is.
- **Number:**
  - Break-even line after the visitor types a hire figure: none, to net and break-even match hand arithmetic.
  - Quoted-event price keys in `tools/facts.json`: 0, to a `quoted` block once the owner answers, or a decision comment if the owner does not publish.
  - New dollar amounts on any page before the owner key exists: 0, to 0.
  - Cost answers that state a figure (schools, corporate, large-events, faq): 0 of 4, waits; it follows the owner's answer.
- **Do not:**
  - No figure on any page before the owner key exists. The hire line stays blank until then.
  - No line that prints a dollar amount beside "hire fee" from the page's placeholder inputs. On first load it would show $4,900 and read as a price hint.
  - Leave the "It depends" answers as written. Each already says what the quote contains and how to get one.
  - Keep the illustrative labels and the "nothing is sent anywhere" line.
  - New dollar amounts enter `tools/facts-baseline.json` only with the owner's sign-off.
- **Check:** Negative test: one page edited to a different figure fails `npm run check`. Each JSON-LD cost answer equals the visible answer. A Playwright probe on schools shows net and break-even matching hand arithmetic after a hire figure is typed. No new dollar amount appears before the owner key exists.

## OWNER-5. Things a buyer can check: ABN, phone hours, reply time
*Waits on: the owner (the sheet is FOUND-2 and the privacy link under each quote button is built in QUOTE-2; the ABN, the phone hours and the reply time wait). Impact: medium. Effort: small. Status: open.*

- **Ask:**
  - Owner: What is the ABN of Australian Movie Nights Pty Ltd, is the company registered for GST, and may the site show the ABN?
  - Owner: In what hours is 1800 560 823 answered, and who answers: a person or the Sophiie assistant?
  - Owner: How soon does a school or a business get its itemised quote back? Please give a time in business days that you will keep, in words you are happy to publish. Is it different for schools and companies?
- **Today:** Schools and corporate each have a band headed "Things you can check before you sign" ("they" on corporate), yet nothing in it can be checked from the page. No ABN appears: 23 markers ask for it (21 footers, `contact.html#details`, `terms.html#who`). The phone number has no hours (`contact.html`). The quote boxes and `quote-received.html` give no reply time. The 81 `OWNER TO CONFIRM` markers reduce to 41 distinct openings, all in comments.
- **Change:** The sheet comes first (FOUND-2): it carries the questions above, and each answer is recorded with its date in `owner/answers.json`. Remove a marker only when its answer is recorded. When answers arrive: the ABN goes in the footer, Contact, terms and both paste-in summaries, with a link to ABN Lookup; the hours go beside the number on Contact; the reply time goes in each quote box and the lead of `quote-received.html`. Add each to `tools/facts.json`, so the facts check keeps every copy the same.
- **Number:**
  - Places that show the ABN: 0 (23 markers ask for it), to the footer, Contact, terms and both paste-in summaries, once supplied.
  - `OWNER TO CONFIRM` markers: 81, to falls only when an answer is recorded with its date.
  - Quote buttons with a reply-time sentence within one screen: 0 of 6 (six `[data-sophiie-form]` buttons on five pages; home has two), to 6 of 6, once the owner supplies the time.
  - Phone hours beside 1800 560 823 on Contact: none (the `OWNER TO CONFIRM` under `#sophiie-call` on `contact.html` asks), to shown, once supplied.
- **Do not:**
  - Do not ask again in HTML comments. Every one of these facts is already asked there; the sheet is what reaches the owner.
  - Do not reopen insurance. It sits on the sheet under "Decided 4 Oct 2026, not reopened".
  - Publish no ABN, hours or reply time until the owner gives it.
  - Do not remove a marker without a recorded, dated answer.
- **Check:** Once supplied: the facts check finds the ABN, hours and reply time identical wherever stated, and a reply-time sentence sits within one screen of each quote button. The marker count falls only when an answer is recorded with its date.

## OWNER-6. More reviews, and reviews from schools and workplaces
*Waits on: the owner (the questions go on the sheet in round 0; the registry, the chip and the four place markers are QUOTE-4, which builds each place only when its material arrives). Impact: medium. Effort: small. Status: waiting.*

- **Ask:**
  - Owner: Can you choose six to ten recent Google reviews you are happy to see quoted word for word, each with a first name and the month and year? Are any from a school, an OSHC service or a workplace?
  - Owner: Will one school or P&C (Kelvin Grove or another), one OSHC director and one corporate or council organiser let you name them and publish about two sentences in their own words? What are their role and organisation?
  - Owner: Do you know the dates of the four existing reviews?
- **Today:** Four reviews carry the whole site: all from parties at home, none dated, all from the old Wix page. Jillian's is on book-now, Luxury Big Bed and Luxury Picnic. schools, corporate, large-events and contact show no review. Comments above the verify bands on schools and corporate already say to add a quote once a client gives permission. The testimonials filter is hidden because the Schools and Corporate lanes are empty.
- **Change:** Put the supply questions on the owner's sheet. When real reviews arrive, enter each in `tools/reviews.json` with its exact text, first name, suburb or organisation, lane, source and date. Build the lane-matched review above each quote box, at the place QUOTE-4 marked with an `OWNER TO CONFIRM` comment. No slot waits there empty. Add month and year to the four existing cards only when the owner supplies them. The testimonials filter appears once two lanes have entries. Show nothing until it is real.
- **Number:**
  - Lanes with entries on `testimonials.html`: 1 (party at home; `#tm-filter` carries `hidden`), to 2 or more, and then the filter shows.
  - Distinct customer reviews: 4, all party at home, none dated, to reported by lane, not gated; the scout's "10 or more" is a report line only.
  - Reviews from a school, OSHC service or workplace: 0, waits; the supply is the owner's.
  - Existing review cards with month and year: 0 of 4, to only when the owner supplies the dates.
- **Do not:**
  - No invented reviews. Quote each review word for word and name its source.
  - Do not show a review count unless the owner lifts the no-count rule.
  - Never publish a surname, an address or anything about children (the testimonials page's own promise).
  - Do not guess dates for the four existing reviews.
- **Check:** `npm run check` finds 0 customer blockquotes outside `tools/reviews.json`. Each new review is string-equal to its registry entry and names its source. The report lists distinct reviews by lane. The testimonials filter shows only when two lanes have entries.

## OWNER-7. Video tiles that show the night
*Waits on: the owner (the whole item waits on the owner's choice; the package-page option also needs PHOTO-1's clean lead photos). Impact: low. Effort: small. Status: waiting.*

- **Ask:**
  - Owner: Do you want to keep your YouTube title cards as the video tiles on the site?
  - Owner: If not: for each of the 8 videos, at what time is there a frame with no close face, no film on the screen and no other brand?
  - Owner: On the five package pages, may the video tile show that package's lead photo, as home does for the Platinum film?
  - Owner: Do you have analytics that show video plays per page view?
- **Today:** Fourteen video tiles on nine pages show a YouTube title card (8 files, `assets/posters/yt-*`): six on packages, one each on home, schools, corporate and the five package pages. `site/design-system.css` says these are the owner's own YouTube title cards, with look-alikes made where a video's still showed a close face, a film on screen or another brand. Home's featured Platinum film uses a real photo under the red play disc.
- **Change:** Ask the owner once: keep the title cards, or give, for each of the 8 videos, the time of a frame with no close face, no film on the screen and no other brand. With timestamps: real-frame posters, still lazy-loaded, the title moved into the caption in the site's type, the red play disc kept. Without them: leave the title cards. On the five package pages only, and only with the owner's yes, use the home pattern: that package's clean lead photo from PHOTO-1.
- **Number:**
  - Video tiles that use a yt- title-card poster (grep `assets/posters/yt-`): 14 on 9 pages, from 8 poster files, waits; it depends on the owner's choice.
  - LCP and Lighthouse mobile on the nine pages: Lighthouse mobile 99-100, to unchanged.
  - Video plays per page view: not measured (needs the owner's analytics), after launch. No target in this pass: it is on the list "What to measure after launch" in `prompts/backlog/waits-on-developer.md`.
- **Do not:**
  - Do not replace the title cards without the owner's choice: the royal blue and the rounded typeface are the owner's channel branding.
  - Do not pick frames by guess: the loop cannot view the videos.
  - Never use a photo of a different set-up from the one the film shows.
  - No blurred photo as a poster.
  - No running times unless the owner supplies them.
  - Posters stay lazy-loaded.
  - The lead-photo option is for the five package pages only.
- **Check:** Count the yt- title-card posters by grep before and after. Read 390 frames of every tile. Posters stay lazy-loaded, so LCP and Lighthouse are unchanged on the nine pages. If the owner has analytics, compare plays per page view after launch.

## OWNER-8. The supplier file: what finance or a council asks for
*Waits on: the owner (every row waits on an answer; with no answers nothing visible changes; the ABN is asked for in OWNER-5). Impact: high. Effort: medium. Status: waiting.*

- **Ask:**
  - Owner: For schools and companies: is there a deposit or an invoice on confirmation, when does the balance fall due, and do you accept purchase orders?
  - Owner: What is your minimum lead time, how far ahead do dates open, and can a date be pencilled in before a committee approves?
  - Owner: Film licence: who arranges the screening licence, who do you send customers to, do you ever arrange it, how long does it take, and what does "we will point you in the right direction" mean in practice?
  - Owner: Which documents can you supply on request with a quote: a risk assessment, a safe work method statement, electrical test-and-tag records?
  - Owner: Can you bring power to a site that has none?
  - Owner: Do you want to give a crowd guide for each screen?
- **Today:** The approver meets promises, not particulars. The verify band (`ul.verify`) lists three items on schools and on corporate; only schools' Blue Cards can be checked. Large-events' paperwork list has three, plus a comment "NOT claimed, because unconfirmed" (`large-events.html#paperwork`). No ABN is shown. "Point you in the right direction" appears 11 times. The five quote pages carry 29 `OWNER TO CONFIRM` comments, about 17 distinct questions.
- **Change:** As answers arrive, add the keys to `tools/facts.json` and build one "For your supplier file" definition list with the same rows in the same order on schools, corporate and large-events. It replaces the verify band's list and large-events' paperwork list. A row exists only when its key has an owner answer. Mirror the rows in the two copyable summaries and in `terms.html` "Quoted events". Replace each "point you in the right direction" only with the owner's licence wording. The questions go to the owner in the quote-lane part of the FOUND-2 sheet. The `OWNER TO CONFIRM` comments stay in the HTML until the owner answers.
- **Number:**
  - Supplier rows extracted from schools, corporate and large-events: no shared block (three different three-item lists), to identical on the three pages.
  - `OWNER TO CONFIRM` comments on the five quote pages: 29 (schools 11, corporate 6, large-events 3, contact 6, quote-received 3), to falls only in step with filled `tools/facts.json` keys.
  - "Right direction" count (schools 3, corporate 2, large-events 3, faq 2, terms 1): 11, to 0, only after the licence key exists.
  - Published supplier rows found in the copied summaries: none, to each published row.
- **Do not:**
  - Not an extra block. It replaces the verify band's list and large-events' paperwork list. Corporate already has a six-item sign-off list (`corporate.html#organiser`), the verify band and the approval summary.
  - Until answers arrive the verify band keeps its three checks (PAY-2).
  - No row without an owner answer, and no hopeful wording.
  - Insurance stays off the site (the owner's decision, 4 Oct 2026). It appears once on the sheet, under "Decided 4 Oct 2026, not reopened". Write nothing.
  - Wet weather has the same rule: ask once (OWNER-1) and write no wording.
  - Licence wording describes legal duties, so it must be the owner's.
  - Never delete an `OWNER TO CONFIRM` comment to move the count.
  - Blue Cards: use only wording the site already has.
- **Check:** The supplier rows extracted from the three pages are identical. The `OWNER TO CONFIRM` count (29) falls only as `facts.json` keys fill, never because a comment was deleted. The copy-summary probe contains each published row. `npm run check`, audit and axe stay clean.

**Also on the sheet from pass 67.** The ledger (`prompts/ledger.json`, under `ownerQuestions`) already holds these 16 questions. Some repeat a question asked above; the sheet asks each once.

- Should Large Events be in the desktop menu?
- Show the hero films? On phones too?
- font-display: optional instead of swap?
- Serve the minified `dist/` build? (It strips the `OWNER TO CONFIRM` comments.)
- The real Amelia step order: date first or package first?
- Why is the fairy floss and hot dog add-on $10 more with Platinum ($70 vs $80)?
- Which package carries the Featured flag: Platinum or the best seller? Red or navy Platinum button?
- Say "Delivery, set-up and pack-down" once above the packages grid instead of on every card?
- "Office" or "Workplace" as the home lane label?
- Motion in the home hero on phones?
- How soon does a quote come back (quote-received)?
- Can the Sophiie form take a prefill, and can it be embedded once the staging redirect is checked?
- May the order of the sections on the schools page change? (Pass 67 recorded only "The order of the sections on the schools page.")
- A landscape photo for Cushioned Comfort.
- A schools crew photo with the screen off or showing the logo.
- On a laptop two of the OSHC day plan's five time labels ("Before drop-off", "Middle of the day") break over two lines in a 104 px column: leave or change? (Pass 67 recorded only "OSHC day labels at desktop.")
