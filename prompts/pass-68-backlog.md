# Pass 68 backlog

What pass 68 should improve on the Brisbane Movie Nights prototype in `site/`. It serves `prompts/pass-68-loop.md`: the rounds and ids here match section 5 of that file.

The detail is in `prompts/backlog/`, one file per round, so that a round reads only its own file. Every item came from a scan in which a scout proposed an idea and a skeptic checked it. Where the two differed, the skeptic's version is the one written down.

To see where every item stands, run:

```
grep -h "^## [A-Z]*-[0-9]\|Status:" prompts/backlog/*.md
```

The status lives in one place only: the line in italics under each item's heading in its round file.

## The items

### Round 0. Foundations
`prompts/backlog/round-0-foundations.md`

| Id | Item | Impact | Effort | Waits on |
|---|---|---|---|---|
| FOUND-1 | Memory in the repo | medium | small | nothing |
| FOUND-2 | The owner's question sheet | high | medium | nothing |
| FOUND-3 | Scorecard and journeys | high | medium | the owner, in part |

### Round 1. The pay moment
`prompts/backlog/round-1-the-pay-moment.md`

| Id | Item | Impact | Effort | Waits on |
|---|---|---|---|---|
| PAY-1 | If plans change | high | medium | the owner, in part |
| PAY-2 | Who comes to the house | medium | small | the owner, in part |
| PAY-3 | One ticket for bookings | medium | medium | the developer, in part |
| PAY-4 | A calendar box that fits a calendar | high | large | the developer, in part |

### Round 2. The ratchet
`prompts/backlog/round-2-the-ratchet.md`

| Id | Item | Impact | Effort | Waits on |
|---|---|---|---|---|
| GUARD-1 | Checks for the classes that keep coming back | high | medium | nothing |

### Round 3. Choosing a package
`prompts/backlog/round-3-choosing-a-package.md`

| Id | Item | Impact | Effort | Waits on |
|---|---|---|---|---|
| PICK-1 | Choose by fit | high | medium | the owner, in part |
| PICK-2 | Packages on a phone | medium | medium | nothing |
| PICK-3 | Packages on a laptop: three to a row | high | medium | nothing |

### Round 4. Pictures
`prompts/backlog/round-4-pictures.md`

| Id | Item | Impact | Effort | Waits on |
|---|---|---|---|---|
| PHOTO-1 | Lead photos where the screen looks like a screen | high | medium | the owner, in part |
| PHOTO-2 | Pages that open on a picture | medium | medium | nothing to start |
| PHOTO-3 | A pull-quote for reviews | low | medium | nothing |
| PHOTO-4 | The phone footer | low | small | nothing |

### Round 5. Desktop and tablet
`prompts/backlog/round-5-desktop-and-tablet.md`

| Id | Item | Impact | Effort | Waits on |
|---|---|---|---|---|
| DESK-1 | A measure for desktop and tablet, and a phone lock | high | medium | nothing |
| DESK-2 | Book Now's first screen | high | small | the developer, in part |
| DESK-3 | The menu between 1,000 and 1,239 px | medium | small | the owner, in part |
| DESK-4 | A tablet tier | medium | medium | nothing for the build, after DESK-1 |
| DESK-5 | "On this page" on the quote pages | medium | medium | nothing for the row, after DESK-1 |
| DESK-6 | Split bands | low | medium | nothing |

### Round 6. The quote lane
`prompts/backlog/round-6-the-quote-lane.md`

| Id | Item | Impact | Effort | Waits on |
|---|---|---|---|---|
| QUOTE-1 | A schools page for a reader with ten minutes | high | medium | the owner, in part |
| QUOTE-2 | A quote hand-off that keeps the buyer's brief | medium | medium | the owner, in part |
| QUOTE-3 | A paper for the committee | medium | medium | nothing |
| QUOTE-4 | Proof for quote buyers | medium | medium | the owner, in part |

### Round 7. Found and shared
`prompts/backlog/round-7-found-and-shared.md`

| Id | Item | Impact | Effort | Waits on |
|---|---|---|---|---|
| FIND-1 | Share pictures | high | medium | the owner, in part |
| FIND-2 | Real addresses, a sitemap and a redirect list | high | medium | the owner, in part |
| FIND-3 | Structured data that cannot drift | medium | medium | the owner, in part |
| FIND-4 | The words parents search for | medium | small | the owner, in part |
| FIND-5 | Real places on the areas page | low | medium | the owner, in part |
| FIND-6 | A search-and-sharing spec the WordPress build can be checked against | high | medium | the developer, in part |

### Round 8. Answers
`prompts/backlog/round-8-answers.md`

| Id | Item | Impact | Effort | Waits on |
|---|---|---|---|---|
| ANSWER-1 | How the night ends | medium | medium | the owner, in part |
| ANSWER-2 | Answers that agree, and an FAQ search that does not dead-end | low | medium | nothing |
| ANSWER-3 | Prompts to copy into the quote form | medium | small | nothing |

### Round 9. Hand-off
`prompts/backlog/round-9-hand-off.md`

| Id | Item | Impact | Effort | Waits on |
|---|---|---|---|---|
| HAND-1 | One generated hand-off pack, and the build-route decision | high | medium | the developer, in part |
| HAND-2 | A tested events table | medium | medium | the developer, in part |
| HAND-3 | Tools that can measure any address | medium | medium | the developer, in part |
| HAND-4 | The chat bubble, Safari and two real phones | high | medium | the owner, in part |

### Waits on the owner
`prompts/backlog/waits-on-owner.md`

| Id | Item | Impact | Effort | Waits on |
|---|---|---|---|---|
| OWNER-1 | What if it rains? | high | small | the owner |
| OWNER-2 | The travel fee before the form | medium | medium | the owner, in part |
| OWNER-3 | A size for the screen, a guest number for each package | medium | medium | the owner |
| OWNER-4 | A figure quote buyers can plan around | high | medium | the owner, in part |
| OWNER-5 | Things a buyer can check: ABN, phone hours, reply time | medium | small | the owner |
| OWNER-6 | More reviews, and reviews from schools and workplaces | medium | small | the owner |
| OWNER-7 | Video tiles that show the night | low | small | the owner |
| OWNER-8 | The supplier file: what finance or a council asks for | high | medium | the owner |

### Other files

- `prompts/backlog/waits-on-developer.md`: what only the developer, the live site, a real phone or Google can settle, with exactly what to ask for.
- `prompts/backlog/unverified-ideas.md`: ideas a skeptic raised and nobody checked. Measure before building.
- `prompts/backlog/not-doing.md`: what the scan dropped, with the reason, and what is already strong and should be left alone.

## How to read an item

- The line in italics gives what the item waits on, its impact, its effort and its status.
- Status is one of five words. **open**: not built yet, and at least part of it can be built now. **shipped**: built, kept and committed. **reverted**: built and taken out again; `prompts/ledger.json` has the reason. **waiting**: nothing more can be built until the owner or the developer answers. **judged low**: looked at closely and set aside; the ledger has the reason.
- **Today** is what a visitor meets now (for a tool, what the next agent meets). **Change** is what to build. **Number** lists the rows that should move, each as `row: before, to target`. **Do not** holds the limits. **Check** is how the loop proves the change. **Ask** holds questions for the owner or the developer, and never an answer.
- "target: set in the round's Predict step" means the scan measured the before and set no target. The round writes one before its first edit (loop prompt, section 4, step 1).
- People and things named throughout. The owner runs Brisbane Movie Nights. The developer is whoever rebuilds the site in WordPress and Elementor. Amelia is the booking plugin whose calendar takes the $100 deposit; it exists only on the WordPress site. The slot is the box on a page where that calendar will mount, marked `[AMELIA BOOKING WIDGET]` today. Sophiie is the hosted quote form, chat bubble and call assistant. The ticket is the booking block drawn as a cinema ticket, with the $100 on its stub. An `OWNER TO CONFIRM` is an HTML comment that marks a fact only the owner can confirm. Home is `site/home-a.html`. "Pick a date" is the booking call to action. A lens is one point of view a review takes, such as content, desktop, code or accessibility. The scan behind this file ran eight: parents, trust and risk, content, quotes, phone design, desktop design, search and sharing, and hand-off and loop.
- Numbers such as 360, 390 and 1440 are screen widths in px. 390 x 844 and 390x664 are phone screens. 1366x657 is a real laptop browser window.
- Three files hold approved words and figures. `owner/answers.json` holds the owner's replies, word for word with a date; only the owner fills it. `tools/policies.json` holds each policy sentence the pages repeat, with its source and the spots that show it. `tools/facts.json` holds prices and other figures the owner has approved. When an answer arrives, copy it word for word from `owner/answers.json` into the other two where a check needs it.
- The scan measured line numbers at commit 2ce3ccd, while review round 10 was still editing `site/`. Check a line number before relying on it.
