# Round 8. Answers

## ANSWER-1. How the night ends
*Waits on: the owner, in part (the FAQ rewrite and the planning line ship now; collection, late pick-up, overnight stays, the on-the-night contact, a finishing time and set-up notice wait). Impact: medium. Effort: medium. Status: open.*

- **Today:** Every party page ends "After the credits: we pack down and take it all away" (`ol.pd-day`). Three of five packages have no technician (`packages.html`, `table.pk-compare`). The FAQ answers "it depends on the package" (`faq.html#do-you-stay-for-the-film`). "Late pick-up or extra movie $50" never says later than what. Luxury Big Bed sits under a "Sleepover vibes" button (`[data-pkg="bigbed"]`). The FAQ search returns 0 of 36 for finish, overnight, sleepover, wifi, noise and neighbours.
- **Change:** Now: rewrite the FAQ answer "Do you stay for the film?" and its JSON-LD twin in the compare table's own words. Dive-In and Platinum include a technician on site for the film; with Cushioned Comfort, Luxury Big Bed and Luxury Picnic we set up, cue and test your film, and pack down after the credits. Add one planning line with no new figure to the guide and the host checklist: outdoors the film starts around 5:30pm in winter and 6:45pm in summer; add your film's running time to get the pick-up time for the invitation. Add `OWNER TO CONFIRM` comments at the last "how the day runs" step of each package page and put the questions below on the owner sheet. When the owner answers, add those sentences to each package page's last step, booking-confirmed and three new FAQ questions.
- **Number:**
  - Packages named in the FAQ answer "Do you stay for the film?": 0 of 5 ("it depends on the package"), to 5 of 5, agreeing with the compare table's "Our team" column.
  - FAQ search, finish, pick up, overnight and sleepover return a party answer: 0 of 4 ("pick up" finds only an OSHC answer), to 4 of 4, after the owner's answers.
  - FAQ search, wifi, noise, neighbours: 0 of 36 each, waits. No page answers noise or neighbours, so those two words wait on the owner: ANSWER-2 sends them to the owner sheet as candidate questions. Wifi is ANSWER-2's to move, with a synonym to the movie answer.
  - Markers on collection, overnight or an on-the-night contact: 0, to one at the last step of each of the five package pages, until the owner answers.
  - New dollar amounts: 0, to 0.
  - Page height at 390 px: today's height, to grows by less than half a screen.
- **Do not:**
  - Do not say the crew leaves. A published review says they "stayed on site".
  - No worked finishing time. The planning line carries no clock time the site does not already state.
  - Do not ask the Wi-Fi question again. The `OWNER TO CONFIRM` under home's FAQ question "Do I choose the movie?" already asks it.
  - Invent no collection routine, overnight rule or contact line. Those spots hold markers until the owner answers.
  - A finishing time, if the owner gives one, goes in the owner's words.
- **Check:** A string check finds all five packages in the FAQ answer and its twin, matching the "Our team" column. After the owner's answers the FAQ search probe (ANSWER-2 names it) returns a party answer for finish, pick up, overnight and sleepover. No new dollar amounts (`tools/facts.mjs`). Page height grows by less than half a screen.
- **Ask:**
  - Owner: For Cushioned Comfort, Luxury Big Bed and Luxury Picnic: does the crew leave after set-up, and when do they return?
  - Owner: How does the host tell you the film is over?
  - Owner: What does late pick-up ($50, $100 with Dive-In) buy, and until what time?
  - Owner: Can the Luxury Big Bed beds stay overnight, and at what price?
  - Owner: Who does the host ring on the night if the picture or sound drops?
  - Owner: Is there a finishing time you ask for?
  - Owner: How far ahead does the host learn the set-up time inside the 12 to 6pm window, and how long does set-up take?

## ANSWER-2. Answers that agree, and an FAQ search that does not dead-end
*Waits on: nothing (if the two space guides cannot be brought to one statement from figures the site already gives, that one line waits on the owner). Impact: low. Effort: medium. Status: open.*

- **Today:** The same question gets different answers by page. Space is "3 m x 6 m ground covers" on home and packages and "about 5 m x 5 m" on the FAQ. Dive-In, outdoors only, answers "lawn, deck, paving or indoors" and "Indoors, any time" (`package-dive-in.html`). In the FAQ search, 44 of 72 everyday words return "No questions match that search"; the empty state offers only the phone number (`#faq-none`).
- **Change:** Add a report, `tools/answers.mjs`, that groups the same question across pages and prints the answers that differ, so a person decides which differences are meant. Fix the ones that are wrong for their page: the two Dive-In answers that offer indoors, and the two space guides, brought to one statement in the owner's figures. Check owner-given sentences against `owner/answers.json`. In the FAQ search (the `SYN` table in `faq.html`), add synonyms only where the FAQ page has an answer: finish and collect to pack-down, wifi and internet to the movie answer, food to the popcorn and hot dog answer. Add alcohol and allergy as an FAQ question copied from `terms.html#addons`. Change the empty state to three fixed links (planning guide, terms, contact) beside the phone number.
- **Number:**
  - Dive-In answers that offer indoors: 2 (the questions "What do we need to provide?" and "When do you set up?" on `package-dive-in.html`, each with a JSON-LD twin), to 0; "indoors" appears only where the page says it is not offered.
  - Statements of the space guide: 2 (3 m x 6 m ground covers in the "How much space do I need?" answer on home and packages; about 5 m x 5 m in the FAQ answer, the packages compare table and host checklist, the guide and the Cushioned Comfort page), to 1.
  - Words in the fixed 72-word probe (the list is in `tools/scratch/faqprobe.mjs`) that return nothing: 44 of 72, target: set in the round's Predict step; the words that still return nothing go to the owner sheet as candidate questions.
  - Routes offered by the FAQ search's empty state: 1 (the phone number), to 4 (the phone number plus planning guide, terms and contact links).
- **Do not:**
  - No page generator and no hand-kept bank of the 126 answers.
  - Leave the travel-fee answer's five wordings. They differ by audience.
  - Add a synonym only where the FAQ page has an answer.
  - Add no synonym for rain, weather, storm, wet or wind until the owner answers OWNER-1. An ordinary date change must not read as the rain policy.
  - No "most-opened questions" list. A prototype has no such data.
  - Treat the 72 words as a guess at customers' words, not as data.
  - The search must not record or send what a visitor types.
  - The single space statement uses the owner's figures. Write no new measurement.
  - Keep every changed answer equal to its JSON-LD twin.
- **Check:** `tools/answers.mjs` lists every question whose answers differ across pages. Dive-In's answers contain "indoors" only where they say it is not offered. The space guide reads the same on home, packages and the FAQ. The fixed list of 72 words is in `tools/scratch/faqprobe.mjs`. Before the first edit, promote that probe into `tools/` with the list unchanged; it must reproduce 44 of 72. After the change, run it again and send the words that still return nothing to the owner sheet.
- **Ask:**
  - Owner: How much space should a host allow for the cinema?

## ANSWER-3. Prompts to copy into the quote form
*Waits on: nothing. Impact: medium. Effort: small. Status: open.*

- **Today:** Three pages carry a "Handy to have ready" paragraph above the form button (`#quote .bmn-booking__head`); contact says it in other words. The Sophiie form asks for name, email and phone, the address, the service and a date, and one free-text box, "How we can help". Head count, indoors or outdoors, event type, a back-up date and add-ons have no field. The pages' copy button serves only the committee summary.
- **Change:** Replace the "Handy to have ready" paragraph on schools, corporate and large-events, and the matching sentence on contact, with a short list of the same prompts the pages already give and one "Copy these prompts" button. The button puts a five-line template on the clipboard (event, date and a back-up date, indoors or outdoors, rough numbers, add-ons) for the visitor to paste into "How we can help". Reuse the existing copy-summary script. Keep `[data-sophiie-form]`, `#sophiie-call` and the loader untouched. The reply time and the Sophiie field questions sit in QUOTE-2.
- **Number:**
  - Prompts read from the clipboard after pressing the button (schools, corporate): no button, to 5 of 5.
  - Pages with the "Handy to have ready" paragraph: 3, to 0.
  - Page height at 390 px: schools 23.1 screens, corporate 14.6, large-events 12.1, to does not rise.
  - Button size and feedback: no button, to at least 44 px, and it announces "Copied".
  - axe violations: 0, to 0.
  - Share of enquiries that need a call back before quoting: cannot be measured in the prototype, after launch. No target in this pass. This round adds it to the list "What to measure after launch" in `prompts/backlog/waits-on-developer.md`.
- **Do not:**
  - Add no input fields. This is a list and one button, not a form before the form.
  - Use only prompts the pages already give.
  - The list replaces the paragraph. It does not sit beside it.
  - Do not touch `[data-sophiie-form]`, `#sophiie-call` or the loader.
  - If the Sophiie form gains these fields or a prefill (QUOTE-2), feed the form instead.
  - Keep one list per page. QUOTE-2's email brief takes its lines from the same list, and its draft also named the venue suburb: settle the lines once.
- **Check:** A Playwright probe on schools and corporate presses the button and reads the five prompts from the clipboard. The paragraph count falls from 3 pages to 0. Page height does not rise. The button is at least 44 px and announces "Copied". axe 0 violations; `npm run check` clean.
