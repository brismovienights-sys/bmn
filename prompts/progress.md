# Progress on pass 68

This page is for the owner. After each round the loop adds a short entry at the top, in plain words: what changed, the numbers before and after, which pages to look at, what was taken out again and why, and what is waiting on you.
Each change a visitor can see comes with one before-and-after pair of pictures, kept in `prompts/progress/`: phone pictures, or laptop pictures where nothing changed on a phone.
Questions for you will be in `owner/questions.md` once round 0 has written it, the first ten first. Answer in any form: in the chat, by email, or in plain words in `owner/answers.md`.
The numbers here are measured on test screens. They are not bookings or enquiries: those can only be counted after launch.

## 19 December 2026: two measuring tools, merged at your word

Nothing on the site changed, so the prototype you look at is the same. These two tools help the next rounds check their own work.

- The laptop measure (`npm run compose`) measures every page in five real windows: two laptops, a tablet upright and on its side, and a phone on its side. A tester checked it by hand on 22 measurements and it agreed with every one to within half a pixel.
- The phone lock (`npm run phonelock`) records exactly where everything sits on every page at three phone widths. It fails when a change meant for laptops moves anything on a phone. It caught all 21 deliberate one-line phone breaks a tester tried, and it let through all 4 changes that should not count (laptop-only rules, colours, a photo of the same size). On the site as merged it confirms that the three changes above left phones exactly as they were.
- The tester also found nine things the tools do not yet see: for example the text inside the booking bar at the bottom of a phone screen, and the step numbers on the booking steps. These are written down for the next session. Until they are fixed, those spots are checked by eye.

## 18 December 2026: three changes you can see

You asked for the look of the site to come first, so three items a visitor sees were built ahead of round 1. Each was built by one agent and checked by two reviewers who had to show evidence. What they found was fixed once, and a judge then measured the result again from fresh screenshots. All three stayed. The prototype you look at was updated the same night.

### 1. No lead photo shows a blurred screen (PHOTO-1: kept)

- Lead photos that showed a blurred screen (the top of a page, a package card, the featured film frame): 15 before, 0 now.
- "Screen blurred" labels across the site: 24 before, 9 now. The nine are on gallery and row photos, which keep their label.
- What changed: the Platinum photo is cut so the screen is out of the picture. The Cushioned Comfort cards show the deck photo with your own title slide on the screen. Schools and Large Events open on the crowd on the oval at dusk. Each is a cut of a photo already on the site, and nothing was retouched.
- Pages to look at: the top of the Platinum page on a phone, the cards on Packages, the top of Schools and Large Events.
- Pictures: `prompts/progress/photo-1-before.jpg` and `photo-1-after.jpg`.
- Waiting on you: whether you approve each of these photo changes; whether you have consent for the crowd photo, which shows guests' faces from a distance, children among them; and the list of about ten new photos. Both reviewers found the new Cushioned Comfort photo clean but flatter than the other four cards.

### 2. Packages on a laptop: three to a row (PICK-3: kept, part way)

- On a laptop the five packages sat two to a row, and the first package name was three windows down: 1,993 px from the top of the page in a 1366 by 657 window. They now sit three to a row and the first name is at 1,354 px. The target was 1,250, so this is 86% of the way. What is left is the section's own heading and spacing, which were not touched.
- "From $350" and both buttons at the top are now on the first screen. Before, they were cut off.
- "What sort of party is it?" is one slim row, 138 px tall. It was 340.
- No words or prices changed, and phones look exactly as before.
- Page to look at: Packages on a laptop. "Not sure yet?" is now set as a ticket beside Luxury Picnic.
- Pictures: `prompts/progress/pick-3-before.jpg` and `pick-3-after.jpg`, at laptop width.

### 3. The menu on small laptops and sideways tablets (DESK-3: kept)

- Between 1,000 and 1,239 px wide (an iPad on its side, a small or zoomed laptop) the bar showed the logo, the phone number, the button and a menu button, with a long empty stretch between them. The six menu links fit there, so they now show from 1,000 px, as they do on a wide screen. Before, they showed from 1,240 px.
- Measured on all 21 pages at five widths and four text sizes: one line, nothing overlaps, nothing scrolls sideways. With bigger browser text the bar goes back to the menu button.
- On a touch screen the arrow beside "Parties at Home" is now 44 px wide (it was 28) and opens and closes the list with a tap.
- The reviewers found two faults, both fixed the same night. After a tablet was turned with the menu open, the first tap on that arrow did nothing. And the "Home" link was 36 px wide on touch screens; it is 44 now.
- Phones look exactly as before.
- Pictures: `prompts/progress/desk-3-before.jpg` and `desk-3-after.jpg`, at laptop width.
- Waiting on you, a new question on your sheet: at these widths the phone number is no longer at the top of the page, as it never was on wider screens. Should it be? And, as before: should Large Events be in the desktop menu?

### What was not done

You stopped the night's run at about 11.20 pm, so only these three items are in. Round 1 (the pay moment) and every other item are still open. Nothing was taken out again.

Two measuring tools and a design critique of the whole site were also started that night. The tools were merged later, at your word (see 19 December above). The critique is not in the repo. Its eight main findings are kept in `prompts/ledger.json` (the entry `owner-18-dec-stopped`) so that a later round can measure them again.

## Something we need from you: let the loop see the live site

On 9 Dec 2026 the loop tried, once each, to open brisbanemovienights.com.au, forms.sophiie.ai and cdn.sophiie.ai. All three were blocked by the network settings of the machine the loop runs on (the answer was "403: no rule or network setting allows this host"). The loop did not try to get around the block.

Please allow those three hosts in the loop's network settings. The loop would then look, and only look: it would photograph the real booking calendar, the real quote form and the chat bubble on a phone-sized screen, so that the boxes on the new pages can be sized to fit them. It would never type into a form, send one or pay. Until then every calendar and form measurement is taken on a stand-in.

