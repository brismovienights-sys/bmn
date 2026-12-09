# Unverified ideas

A skeptic raised each of these and nobody checked it. Measure before building. The ideas are optional and belong to no round: each heading names the round an idea would sit beside.

**Round 0. Foundations**

- A journey probe for the quote lane: now part of round 0. FOUND-3 builds it (`npm run journeys` covers the four quote landings), and step 6a adds the screen at which each of QUOTE-1's six questions is first answered. Two parts of the idea are built nowhere: the taps from home to the quote form, and the count of answers that say "on your quote" instead of giving a fact.
- `terms.html` is a visible draft: the note at `:207`, four "To be completed" boxes (`:222` unpaid balance, `:247` no workable spot on the day, `:279` date-change limits, `:289` BMN cancelling) and noindex. One owner sheet that closes those four and the weather clause (`:293`) would unblock the plans-change, travel and booking-form items together, and keep the to-do boxes away from parents if `dist/` is deployed as is (FOUND-2).
- A test of the three live hosts (brisbanemovienights.com.au, forms.sophiie.ai and cdn.sophiie.ai): now part of round 0. FOUND-1 makes one read-only request to each and records the result.

**Round 1. The pay moment**

- One "Ask about this party" control that carries the package, the date wanted, the suburb and a photo into a pre-filled message, or into the Sophiie form if it can take a party question (the open point at `contact.html:490`), with a reply time the owner gives. Today the tickets' Questions row, the 14 "send a photo" lines and the "my date is not showing" case all end at a phone number with no stated hours and a bare email address. It sits beside PAY-4; the reply time waits on OWNER-5.

**Round 2. Pictures**

- The picture being sold is never shown sharp: 82 labels across 11 pages say "Screen blurred" or "film blurred", no page says why, and the FAQ answer at `faq.html:735` points to those same photos. Ask the owner for a few photos or clips where the screen shows something the owner owns, and one sentence on why film frames are blurred. It waits on the owner, beside OWNER-7.
- A day-to-night photo timeline on home. The "We arrive before dark. You press play." section is two text-only navy screens (home-a--06, --07). Pair each stop with a truthfully captioned photo already in the library: the daylight set-up shots (`cushioned-lawn-grey`, `dive-in-4x3`, `cushioned-deck-city`) for "12-6 pm: we arrive and set up" and the night shots (`beds-night`, `picnic-night`, `divein-night`) for "lights down".
- Dark and 3x frames in the loop. The site switches to dark automatically (`design-system.css:370`, prefers-color-scheme), yet shots, audit and vdiff run light only at 1x (no colour-scheme option in `tools/`, deviceScaleFactor 1 in `tools/lib.mjs`), and only home and Luxury Big Bed have dark frames. The desktop scan also looked at the light theme only (the CSS has 11 dark-scheme blocks). If it is built, build it before the first photo change in round 2. A standing dark-theme check is a different thing: it is on GUARD-1's list of checks that wait for the ratchet rule (round 4).

**Round 3. Choosing a package**

- The five package pages are half shared text: 52 to 56% of each page's words appear on four or more of the five, Luxury Picnic has 283 words of its own out of 1,152, and Dive-In inherits answers that contradict it (`package-dive-in.html:738`; ANSWER-2 fixes those). Each page could lead with what is true only of that package and fold the shared part under one "Same with every package" block.

**Round 5. Desktop and tablet**

- A height-aware desktop hero tier. In real laptop windows (1366x657, 1536x730) the hero buttons sit below the first screen on home (y=805-865), Packages (y=694-754, with "From $350" cut) and Dive-In (y=659-791). The heroes are 1,130, 818 and 931px tall at every window height, and the only height rules in `site/design-system.css` are for phones on their side (`:1949`, `:2396`). The idea is one tier at min-width 62.5em with max-height about 50em, with smaller display type and padding. PICK-3 already shortens the Packages hero.
- One persistent booking control per width. Between 640 and 999px two red "Pick a date" buttons stay on screen together, the header's and the bottom booking bar's (the bar hides only from 62.5em at `site/design-system.css:1433`; the header button shows from 40em). From 1,000px desktop loses the bar's package name and price altogether. It sits beside DESK-3 and DESK-4.
- Home's School and Office lanes above phone width. The scan's frames and probes show only the default Home lane, yet the switch turns the hero ticket into a quote panel and reorders six sections (ORDER at `site/home-a.html:1603-1605`). Every home change needs shooting and measuring in all three lanes; DESK-1 already measures them.

**Round 6. The quote lane**

- One documented school night beside the fundraiser calculator. The schools page argues the fundraiser with "round illustrative figures" (`schools.html:871`) while its hero film is from a real night. With the school's permission and every figure supplied by the owner (year, rough crowd, screen used, what the P&C ran), it would give a committee stronger proof than a quote alone. It waits on the owner, with QUOTE-4 and OWNER-6.
- Council, club and community organisers have no lane of their own. "Community" is claimed by both `corporate.html` (card at `:465`) and `large-events.html` (its H1), and the desktop menu lists Corporate Events but not Large Events (`corporate.html:338-354`), so at a desk the councils page is reachable only from the footer or an inline link. Settle the lanes by buyer and the menu with them; the menu part touches DESK-3.

**Round 7. Found and shared**

- No page gives a customer a way to leave a Google review: a search of `site/*.html` for "leave a review", "write a review" or "review us" finds nothing. A short /review/ address that redirects to the owner's public review form, for the after-event message and a card the crew leaves behind, may be the largest local-search lever. It needs the owner's public review link and a yes (OWNER-6); the address would sit beside FIND-5.
- A parent who has just paid the deposit gets nothing to send to guests: `booking-confirmed.html` has no invitation or share item and the word "invite" is on no party page. A printable and phone-sized invitation with blanks for date, time and address and a small Brisbane Movie Nights credit would put the business in front of every guest family. It needs the owner's yes and wording the owner approves. An invitation writer was dropped with the thank-you page idea, so this needs new evidence.
- The owner's YouTube films are embedded or linked on nine pages (seven video ids) with no VideoObject markup, so none can appear as a video result with a thumbnail. Adding it needs each film's real title and upload date from YouTube, not invented. The owner can also link each film's YouTube description to its matching page. It sits with FIND-3.

**Round 8. Answers**

- "You are responsible for any damage to the equipment during the hire" (`terms.html`, Care of the equipment) is the one term that puts cost on the customer. It appears on no other page and in none of the 36 FAQ questions, and the cleaning-charge question beside it is still open. Ask the owner what normal party mess means in practice and state it in the FAQ in the owner's words.

**Round 9. Hand-off**

- The three messages the site promises are written nowhere: the confirmation with the host checklist, the balance reminder with a payment link (12 mentions on 11 pages) and the set-up time, plus a thank-you with the Google review link if the owner agrees, and the Sophiie auto-reply. The loop could write them from published facts as a developer hand-off file outside `site/`, in the site's voice, and run the facts check over them. `home-a.html:1454` still asks whether Amelia sends them. It sits beside HAND-1 and feeds PAY-4's promises list.
- A skin for the booking and quote widgets. The centre of all 14 mounts (8 Amelia, 6 Sophiie) is a striped placeholder and `design-system.css` holds only container notes (lines 890-896 and 2456-2472). Plugin defaults will draw the live site's most-used screen unless someone makes a 390px mock of the calendar and form steps and a map from the site's tokens to the plugins' settings. It needs a developer screenshot of both live widgets, and touches PAY-4.
- The live site loads Sophiie's AI chat bubble on every page and an AI "Call Us" button on home and contact (`schools.html:1810-1831`; live domain only), yet no page mentions the chat. Ask the owner what the chat and call agent are set up to ask (QUOTE-2 stage 2). Then either name the chat in the quote box or keep it clear of the phone quote bar (HAND-4), and decide on any brief builder only after that.
- A throwaway WordPress in the sandbox (WordPress Playground or wp-env, with Elementor's free plugin and Amelia's free Lite edition, both still to be confirmed as reachable). The loop could build route A as a real child theme, see a real Amelia form inside `.bmn-slot` and run the parity harness before a developer is paid. The repo has no theme folder or PHP. It sits with HAND-1 and HAND-3.
- The 21 pages are really about eight templates and nothing says so: the five package pages share the same 12 sections in the same order and a 16 KB style block that is 98-100% identical. Generating the five package pages from one template and a data file tied to `tools/facts.json` would keep them consistent and hand the developer one Elementor template plus five records. It sits with HAND-1's template map.

**Waits on the owner**

- No quoted lane gives a price signal: the four "How much does it cost?" answers say it depends and the schools calculator leaves the hire line blank (`schools.html:889`), so a P&C treasurer cannot tell whether a night can break even before asking. OWNER-4 already asks the owner for a "from" figure or one real example quote per lane.

**Not placed**

- Thin photo labels such as "Dive-In set-up" (`home-a.html:1223`) could be lengthened from the gallery alt for the same photo, without changing the element. This is what one skeptic kept from the dropped photos-as-images idea.
- The 41 page-local box classes belong to a hand-off or code review (HAND-1 is the nearest item). Pressed (:active) states can be added to card links, chips and fold rows when those components are next edited. Both come from the dropped four-kinds-of-box idea.
- A skeptic's OSHC questions for the owner are not carried, because the OSHC page returns only if the owner asks: age groups and numbers per session, hall size, usual session times, and whether one booking can cover several days. The same skeptic's trigger to look again is Search Console showing OSHC or vacation care queries.
