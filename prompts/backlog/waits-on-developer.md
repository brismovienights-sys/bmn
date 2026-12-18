# Waits on the developer or the live site

This is the one list of what the loop cannot settle by itself. Every round adds to it what it could not settle, under the heading that fits, or under "Added by the loop" at the end. There is no second checklist.

At the scan the sandbox could not reach the live site: the proxy answered 403 for brisbanemovienights.com.au and forms.sophiie.ai. No number in this backlog was measured on the real widgets. Unless a line names the owner, put its question to the developer. Do not guess at any line below, and do not work around a blocked host.

**The three live hosts** (round 0, FOUND-1)

- Test once whether the sandbox can reach brisbanemovienights.com.au, forms.sophiie.ai and cdn.sophiie.ai: one request each, read-only. Write the three results here and in the ledger.
- If a host answers, look only: load the page and photograph the calendar, the form and the bubble at 360 and 390. Never type into, submit or pay on a live form, and do not go past the first step that asks for a name. Pictures of the calendar's first step are enough to size the slot (PAY-3, PAY-4); the steps after it still wait on the developer.
- If a host is blocked, say so in `prompts/progress.md` and ask there for it to be allowed. Do not stop.
- Result, 9 Dec 2026 (round 0, FOUND-1): all three are blocked. One read-only GET of `https://<host>/` each:
  - brisbanemovienights.com.au: blocked. The sandbox's proxy refused the connection with 403, "no rule or network setting allows this host". The site itself was never reached.
  - forms.sophiie.ai: blocked, the same 403 from the proxy.
  - cdn.sophiie.ai: blocked, the same 403 from the proxy.
  - So nothing was photographed, and no number in the backlog has been measured on the real calendar, form or bubble. `prompts/progress.md` asks the owner to allow the three hosts. Test again, once, when the owner says they are allowed, with the command in FOUND-1's Change 3.

**Amelia (booking form)**

- Ask the developer for phone screenshots of every step of the live Amelia form for one package, including a month with taken dates, and one at 390px wide. Ask the owner for the same as screenshots or a screen recording, stopping before payment.
- Ask which Amelia booking form, plugin version and shortcode the live site uses.
- Ask what the five services are in Amelia, and whether a package can be preselected on each page or from a link.
- Ask whether the visitor picks a date only, or a date and a time, and what a booked time means.
- Ask for the form's step order and the fields it asks for.
- Ask how taken dates look, how extras appear, and whether the deposit stays $100 when extras are added.
- Ask whether a travel fee shows before the deposit is paid, as 16 statements on 12 pages promise.
- Ask what the checkout shows: a terms tick-box, the payment gateway and card brands, card errors, a failed payment, a receipt email, and how the balance is paid.
- Ask where Amelia sends people after payment, what the redirect can pass to the confirmation page, and whether it can reach /booking-confirmed/ with the package named.
- Ask for the embedded widget's height, minimum width and own breakpoints, its load time and script weight on a phone, and its loading and no-dates states. The placeholder is 340-360px tall.
- Ask whether the calendar should load on all 8 pages, or on book-now only with the other 7 linking there.
- Ask for the text of Amelia's confirmation, reminder and cancellation emails. Do they repeat the terms, the set-up window and who will arrive? Does the reminder carry a payment link?
- Ask what a parent meets in the slot if `dist/` is deployed before Amelia is wired in. Today it is the literal text `[AMELIA BOOKING WIDGET]`.
- On staging, ask for a test booking that reaches the payment screen at 360px.

**Sophiie (quote form and chat bubble)**

- Ask what the form asks today, and whether it can ask event type, head count, indoors or outdoors and a date shortlist as real fields.
- Ask whether there can be one form for each audience.
- Ask whether the form can take a prefill in the link, and whether it can be embedded in the page.
- Ask whether the form's success redirect reaches /quote-received/ in the same tab, and whether it can carry a hidden value that says which page the visitor came from.
- Ask for the form's height, minimum width and breakpoints, and how it behaves at phone width and at large text.
- Ask the owner for a phone screenshot of the live site with the chat bubble showing. It settles the bubble's real size and whether it sits over the phone bar's "Pick a date" button or the ticket. The bubble loads only on the live domain.
- Ask the owner what the chat and the call assistant are set up to ask, whether they say they are AI, how the hand-off back to quote-received works, and whether their answers match the site's facts.
- Ask whether 1800 560 823 is answered by a person or the Sophiie assistant, and in which hours (OWNER-5).

**The WordPress build**

- Ask the owner and the developer for thirty minutes to choose the build route (HAND-1): route A, route B or a named hybrid.
- Ask what the developer has: Elementor free or Pro, which theme, which host, which cache plugin, how much time, and whether the automatic dark theme is in scope.
- Ask which SEO plugin the site uses, whether the theme or Elementor adds a second H1 or its own schema, what the permalink settings are, and what the Amelia and Sophiie widgets inject into the page.
- Ask which custom em breakpoints the Elementor build can hold (700, 768, 1,000, 1,100, 1,240px), or whether it holds only Elementor's defaults.
- Ask what Elementor can reproduce: ticket notches (CSS masks), perforated section edges, container queries, phone-only heroes. Each needs a build check before it is promised.
- Ask whether the calculator, planner, brief builder and print styles can be carried over as custom code, and who maintains them.
- Ask for the staging address and whether it sits behind a login. Ask the owner to allow the loop's network to reach it.
- Ask whether the developer agrees that the parity report (HAND-3) is the acceptance test, and what speed margin the real build should be held to. WordPress and Elementor add their own CSS and scripts, image sizes, a cache plugin and a host, so the prototype's speed numbers do not transfer.
- Ask the owner for the live site's page list with its addresses (a WordPress Pages export or the sitemap XML) and for any old Wix addresses that still get visits. Nobody has confirmed that the canonical slugs match the live slugs.
- Ask where `dist/` will be hosted and under which domain, and whether a staging copy could be indexed beside the live site.
- Ask whether the ten share images under /assets/social/ already exist on the live server.
- Ask the owner to allow three hosts in the loop's network settings: brisbanemovienights.com.au, forms.sophiie.ai and cdn.sophiie.ai. The loop could then photograph the real calendar, form and bubble at 360 and 390, looking only. Measuring the live site with the loop's own tools waits for HAND-3, which lets them take an address.
- Ask the owner or the developer for the oldest iPhone software version the site must work on.

**Real phones**

- Ask the owner which phones are available, and for the OK to use a private preview address. Then run the 15-minute script of 12 yes-or-no steps (HAND-4) on one iPhone in Safari and one Android phone, on a private noindex preview of `dist/`, with a recording sent back.
- Inside the booking form, check the keyboard over the fields, autofill of name and address, Apple Pay or Google Pay, and iOS Safari's bars while the form is open.
- After deploy, send one link each for home, one package page and schools by iMessage and WhatsApp on a real phone, and run the Facebook Sharing Debugger. Messenger and LinkedIn previews need a deployed address too. In WordPress the image address will change, so re-check og:image at build.
- Check photo sharpness on a 3x screen. Screenshots are at 1x, the -sm files may look soft, and mixed phone-camera exposure and colour may need a consistent grade.
- Check how taps and motion feel in the hand. The scan read the CSS (five :active rules) and did not use a device.
- Check the take-aways: printing from a phone, the iOS and Android share sheets, the clipboard inside Facebook's and Instagram's in-app browsers, and school-managed laptops that block local storage.
- On a real touch tablet, check that the "Parties at Home" list opens by tap once the desktop menu shows at 1,000px, and how sticky columns feel with a finger.
- Check the address bar, safe areas, iOS text size and the dark theme on a real screen outdoors.
- Listen to screen-reader speech (VoiceOver, TalkBack) and print on paper. In forced colours axe's contrast numbers are unreliable (42 hits on home that the screenshot does not bear out), so that mode needs eyes.

**Analytics**

- Ask the owner who manages the analytics account and whether the owner wants a consent banner (HAND-2). Put the lines below to that person. The repo holds no analytics data, and most lines below have none until launch.
- Ask where party visitors land and where they leave, and whether anyone swipes home's package row or the compare table, or uses the ten-second guide, the sticky bar, the FAQ search or the schools calculator.
- Ask for conversion: of those who see the calendar, how many pay the deposit; how many bookings come by phone; quote forms opened against quotes sent, on phone and on desktop; calls about rain or cancelling. Proof distance in the lab is only a proxy for this.
- Ask for the share of visits by width (700-1,099px tablets, 1,000-1,239px small laptops, phones on their side), the share of bookings made on desktop, and which device quote buyers use.
- Ask for the share of visitors in dark mode, and for video plays per page view.
- After launch, read the clicks on the "On this page" row (DESK-5) and the FAQ search terms that return nothing.
- Ask the owner which questions customers really ask most: the inbox, the phone log and the Sophiie transcripts hold the answer. The 72-word probe list (`tools/scratch/faqprobe.mjs`) is a guess.
- Ask whether committees use the copyable summary, the planner or the calculator: usage data, or the owner's talks with past school customers.
- Ask whether the repeated deposit and delivery lines reassure visitors or get skipped: live scroll and click data, or five short tests with parents on a phone.
- Ask for the mix and value of enquiries: the share from P&Cs, OSHC services, companies and councils, which is most profitable and which recurs.
- After launch, read speed on real phone networks (field data).

**What to measure after launch** (these are not scorecard rows; never fill one with an estimate)

- Of 100 visits to a package page, how many reach the calendar and how many pay the deposit.
- Quote forms opened and quote forms sent, by page.
- Calls.
- Clicks on the "On this page" row (DESK-5).
- The share of visits from screens 700 to 1,099px wide (DESK-4).
- Search Console impressions and click-through for the six party pages, 28 days before against 28 days after (FIND-4).
- The share of enquiries that need a call back before they can be quoted (ANSWER-3).
- Video plays per page view, if the owner's analytics show them (OWNER-7).
- The owner's own monthly figures for deposits, school quotes, corporate quotes and calls (FOUND-3 asks for them). Write them here as the owner's estimate, with the date. An agent never writes an estimate of its own.

**Google**

- Ask the owner for a Search Console export: pages, the queries for each page and the top linked pages for the last 16 months. Search demand is unmeasured today: the phrases named (backyard movie night hire, OSHC incursion ideas, movies in the park hire, wet-weather terms, screen sizes) are informed guesses. Title changes stay drafts until this arrives.
- After deploy, run Google's Rich Results Test on one package page and read Search Console's enhancement reports. See whether Google shows the written meta descriptions or rewrites them, and their click-through rate.
- Ask the owner about the Google Business Profile: its categories, service areas and photos; how many reviews, how recent, and whether any come from schools or workplaces; whether the rating is still 5.0 (last checked 18 Oct 2026); the public profile link and the public review link.
- Ask the owner to open the current "Read the reviews" link in a browser signed out of Google. Does it show the reviews or ask for a login?
- Find which other sites link to old addresses (it sets what a missing redirect costs) and how competitors rank for the same searches.

**The owner or the owner's adviser** (points the scan could not judge and no item above asks)

- Legal fit: Australian Consumer Law on deposits and cancellations; privacy obligations for the booking, quote and AI call tools; whether the wording on film licensing, working-with-children checks and event paperwork is accurate for each kind of event. Licensing also needs the licensing bodies. The loop only lists the questions.
- Consent: whether the people in the photos and films (guests, children at a distance, crew, families, schools) agreed to appear, including in link previews and invitations, which travel further than the page. Whether the photos show children of the ages parents have in mind for each package.
- Approval: whether the six named clients agreed to be named next to a quote button, whether the four published reviews and the client names are still approved as shown, and whether the review authors were asked before the old Wix page published them.
- Photos and films: what the owner has or can take, why each of the 15 screens was blurred, what the eight YouTube videos contain, and whether the original files hold up at larger desktop crops.
- A real quote: whether it is a PDF, how it is itemised, and whether it carries Blue Card numbers, payment terms and conditions.
- Tone: how polished or how homely the brand should feel, and whether "premium" is the right target for a $350 children's party as well as a $650 Platinum night.
- Facts no item asks for yet: how many parties fit in one night, and what happens when equipment fails.
- Not to be asked: why insurance came off the site on 4 Oct 2026, and whether schools and councils ask for a certificate by phone. That decision is not reopened.

**Added by the loop**

- Nothing yet. Each round adds here what it could not settle and no heading above fits, with the item's id and exactly what to ask for.
