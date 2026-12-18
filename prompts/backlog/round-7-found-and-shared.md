# Round 7. Found and shared

Take the items in the order below, one commit per item. After FIND-5, build OWNER-2's pre-filled travel-fee email on `areas.html` (`prompts/backlog/waits-on-owner.md`) in a commit of its own, kept by OWNER-2's first row.

## FIND-1. Share pictures
*Waits on: the owner, in part (the tool, the link check, the share titles and any card with no faces can go ahead; a card that shows a recognisable child waits for the owner's yes to that card). Impact: high. Effort: medium. Status: open.*

- **Today:** A shared link arrives with a title and no picture. The 21 pages name 10 share images under `/assets/social/`, in 67 og:image, twitter:image and JSON-LD references. None exists in `site/`, `dist/` or git history. The link check missed it: `checkRef` in `tools/facts.mjs` skips any https: reference. og:title repeats `<title>`, brand suffix included, on all 21 pages. The `large-events.html` og:image:alt stops mid-sentence ("on the oval. ").
- **Change:** Add `tools/sharecards.mjs` and a cards table (file, headline of six words or fewer, photo, focal point). It renders one HTML template at 1200x630 to JPEG in `site/assets/social/` for the ten names the pages already use, with the photo each existing og:image:alt describes (all already in `assets/photos`). Any name or price on a card is read from `tools/facts.json`. Where the photo shows a recognisable face, also render a second candidate from a photo with no faces (set-up only, or seen from behind) and give the owner a contact sheet. Finish the large-events alt once its photo is chosen. Give og:title and twitter:title the page title without "| Brisbane Movie Nights"; og:site_name carries the name. Teach the link check to map https://brisbanemovienights.com.au/... to local files, and make the build fail when an image does not resolve in `dist/`.
- **Number:**
  - Share image files in `site/assets/social/` and `dist/`, at 1200x630 and under 300 KB: 0 of 10, to 10 of 10. A card with no faces ships now. Where the photo the alt describes shows a recognisable face, the second candidate, which has none, ships in its place with the alt rewritten to describe it, and the first waits for the owner's yes to that card. If the site has no photo without a recognisable face for a page, that card waits: the check names it as waiting instead of failing, and the row is recorded as kept part way, with both counts.
  - og:image, twitter:image and JSON-LD image references that map to a local 1200x630 JPEG under 300 KB: 0 of 67, to all of them.
  - Check that those images resolve: none (the link check skips absolute addresses), to a missing own-domain file fails `npm run check`, and the build fails on any image that does not resolve to a file of that size in `dist/`.
  - Share-image alts that stop short: 1 page (`large-events.html`: og:image:alt and twitter:image:alt both end "on the oval. "), to 0; every alt has words after its headline sentence (all 21 already have words after the colon, so that test alone passes today).
  - Pages where og:title repeats the brand suffix: 21 of 21, to 0 (twitter:title, on 6 pages today, follows the same rule).
  - Headline on a card shown 300 px wide: no cards exist, to still readable (the scout's measure: letter height 11 px or more).
- **Do not:**
  - Do not commit a card that shows a recognisable child until the owner has said yes to that card.
  - Use only photos the site already shows (all ten come from `assets/photos`). A card with no faces needs no new yes before it ships. A card that shows a recognisable face, a child's or an adult's, waits for the owner's yes to that card. The sheet still asks the owner about each of the ten, and a no takes that card out again (loop prompt, section 7, step 4).
  - Never type or letter a price into a card by hand: a hand-drawn price escapes `npm run check`. Read it from `tools/facts.json`. Whether a price appears in a picture at all is the owner's call.
  - No photo labelled "screen blurred" on a share card: share cards are lead slots under PHOTO-1's rule. Three of today's alts end "(screen blurred)": `corporate.html`, `package-platinum.html` and `schools.html`.
  - Leave `<title>` alone.
  - Do not judge the cards from the template alone: the scout's draft card shows several children's faces turned to the camera.
  - Do not add reading of `?package=` here. PAY-4 holds that rule.
- **Check:** In `npm run check`: every og:image, twitter:image and JSON-LD image maps to a local 1200x630 JPEG under 300 KB; every alt has words after its headline sentence; any price in a card equals `facts.json`. A sheet shows each card at 1200, 500 and 300 px wide for a human read.
- **Ask:**
  - Owner: Do the ten share images the pages name (for example `assets/social/share-dive-in.jpg`) already exist on the live server?
  - Owner: For each of the ten share pictures, is the photo on the contact sheet all right to use for link previews? (Yes or no for each card.)
  - Owner: May prices appear inside the share pictures?

## FIND-2. Real addresses, a sitemap and a redirect list
*Waits on: the owner, in part (step 1 waits on nothing; step 2 waits on the owner's page lists; step 3 waits on where `dist/` will be hosted). Impact: high. Effort: medium. Status: open.*

- **Today:** Files are named for the build (`home-a.html`, `package-detail.html` for Luxury Big Bed) while each canonical names a WordPress-style address (/luxury-big-bed-pop-up-cinema-party/, /tcs/). The mapping exists only as 20 hand-typed canonical lines; nothing in `tools/` compares them. `dist/` holds the same 21 flat .html names with no `index.html`, `sitemap.xml` or `robots.txt`. No list says which old WordPress or Wix addresses redirect where. Live slugs are unverified (proxy 403).
- **Change:** Step 1, no owner input: add `tools/pages.json`, one row per page (file, slug, indexable or not, page type, share card). Add to `npm run check`: canonical = og:url = JSON-LD url = the `pages.json` slug on every page; the noindex pages equal the `pages.json` list; `404.html`'s og:url and JSON-LD url (/404/ today) are removed or listed. `npm run build` writes `sitemap.xml` (the 17 indexable pages), `robots.txt` and a root `index.html` copy of `home-a.html`, and takes `--noindex` and `--site-url` for any host but the real domain. Step 2, when the owner supplies real lists: `tools/redirects.csv` (old address, new slug, source of the row), from the live WordPress page list and the old Wix addresses. Step 3, only if the owner says `dist/` will serve the real domain: build `dist/<slug>/index.html` with internal links rewritten, and teach the same-DOM check the new rule.
- **Number:**
  - Pages where a check holds canonical = og:url = JSON-LD url = the `pages.json` slug: 0 (canonical equals og:url on 20 of 20 pages that have one, but nothing compares them), to every page, inside `npm run check`.
  - `sitemap.xml`, `robots.txt` and a root `index.html` in `dist/`: 0 of 3, to 3 of 3; the sitemap lists exactly the 17 indexable pages.
  - Pages carrying noindex in a `--noindex` build: the switch does not exist, to 21 of 21.
  - Internal links answering 200 on a crawl of `dist/` from /: cannot be run (`dist/` has no `index.html`), to every link.
  - Rows of `redirects.csv` that answer 301 in one hop to a 200: no file (old WordPress and Wix addresses are unlisted), to every row, tested later with network access.
- **Do not:**
  - Never guess a redirect row: each row names its source.
  - Keep the live slug wherever a page already exists.
  - Do not build slug folders or rewrite links until the owner says `dist/` will serve the real domain.
  - Do not treat the canonical slugs as the live slugs: the live site is unreachable from this sandbox (proxy 403).
  - Link rewriting touches `dist/` only; `site/` stays as it is, and the artifact copy that uses `home-a.html` must keep working.
  - Do not forget the second generation of old addresses: comments on 12 pages cite an old Wix site as well as the live WordPress site.
- **Check:** The new check passes. On `dist/` served locally, a crawl from / finds every internal link at 200 and the sitemap lists exactly the indexable pages. A `--noindex` build carries noindex on all 21 pages. Later, with network access: every `redirects.csv` row answers 301 in one hop to a 200.
- **Ask:**
  - Owner: Can you send the live site's page list with its addresses (a WordPress Pages export or the sitemap XML)?
  - Owner: Do any pages from the old Wix site still get visits? If so, what were their addresses?
  - Owner: Can you export from Search Console the pages, the queries for each page and the top linked pages for the last 16 months?
  - Owner: Where will the built files (the `dist/` folder) be hosted, and under which domain?
  - Owner: Can the terms page be opened to search engines once its unfinished clauses are written?

## FIND-3. Structured data that cannot drift
*Waits on: the owner, in part (the checks, the Product images, the logo and the WebSite node need only FIND-1's tool; the Google profile link and the YouTube link wait on the owner; phone hours are asked for in OWNER-5). Impact: medium. Effort: medium. Status: open.*

- **Today:** The JSON-LD is honest but kept by hand. 126 question-and-answer pairs on 13 pages (36 on the FAQ page) are each written twice, visible and as FAQPage JSON-LD: 252 hand-kept texts with no parity check. 3 of 126 answers differ from the visible text. All five Product nodes use the missing `bmn-share-card.jpg`. Product price ("450") escapes the facts check: the package-price pattern in `tools/facts.mjs` (`// packages:`) needs a dollar sign.
- **Change:** Checks first, in `npm run check`: every JSON-LD block parses; Product and Offer price equal `tools/facts.json` on the five package pages (built in GUARD-1, round 4); LocalBusiness priceRange matches the lowest and highest package price; every FAQ question and answer in JSON-LD equals the visible text once whitespace and quote marks are normalised; every image address maps to a local file; aggregateRating and review stay absent. Then: each Product image becomes that package's own photos from `site/assets/photos`, with crops made by the share-card tool; add the logo and a WebSite node; add a comment tying areaServed to the open Ipswich and coasts question, so it changes with the owner's answer. Last and optional: mark each repeated question up once, on `faq.html`, keeping every visible answer where it is. Add hours and the public Google profile link only when the owner supplies them.
- **Number:**
  - FAQ answers in JSON-LD that differ from the visible text: 3 of 126, all on `faq.html` ("setup" against "set-up", plus two link sentences); the pair counts agree on every page, to 0. That count treats a no-break space as a space and keeps the screen-reader words "(opens in a new tab)" in the visible text. If no-break spaces are not treated as spaces, 24 differ.
  - Visible FAQ pairs that `npm run check` compares with their JSON-LD twin: 0 of 126 (no check), to 126 of 126 from round 1, with the three known differences listed as exceptions until this item clears them.
  - Package pages whose Product and Offer price is checked against `facts.json`: 0 of 5, to 5 of 5.
  - Product nodes that use the missing generic share card as their image: 5 of 5, to 0; each uses its own package photos.
  - JSON-LD image addresses that map to a local file: 0 of 25 (every one is the missing `bmn-share-card.jpg`), to every one.
  - Questions marked up on more than one page: 19 ("Is there a travel fee?" is on 10 pages with 5 different answer texts), target: set in the round's Predict step; the step is optional and the scout's target was 0.
  - LocalBusiness logo and hours: none, to the logo now and the hours when the owner supplies them.
  - areaServed: lists Ipswich and the coasts on 20 pages while that owner question is open, to tied by a comment to the question, so it changes with the answer.
  - aggregateRating and review keys: 0, to stays 0.
  - `npm run check` run time: about 8 seconds in this sandbox (three runs, 7.7 to 8.2 seconds; `AGENTS.md` says about 15), to no more than about 15 seconds.
- **Do not:**
  - Keep ratings and review markup out.
  - Do not move or remove a visible FAQ answer when tidying the markup. The check counts the pairs (126 today): the number may rise and may not fall, so that deleting a pair cannot pass as agreement.
  - No page generator and no hand-kept bank of answers. The HTML stays plain written text.
  - Do not add hours or the Google profile link until the owner supplies them.
  - Do not decide the Ipswich and coasts "on request" question here: it is already asked in the `OWNER TO CONFIRM: Ipswich, Gold Coast and Sunshine Coast` comments in `about.html` and `contact.html`.
  - Do the FAQ markup tidy last, if at all: FAQ results no longer show for a site like this, so it brings no visible gain.
  - Do not change the YouTube link until the owner answers.
  - Build the FAQ twin check before PAY-1's first edit in round 1 (step 1a): PAY-1 adds questions with JSON-LD twins. It reads curly and straight apostrophes as equal and a no-break space as a space, and keeps the "(opens in a new tab)" words, as the first Number row describes. It starts with today's three differences on `faq.html` listed as exceptions and fails only on a new difference, so `npm run check` passes from its first day. The three are: "What do the party packages cost?" (visible "set-up", JSON-LD "setup"); "How much does a school movie night cost?" (visible "Get a school quote.", JSON-LD "Request a school quote."); "Which areas do you cover?" (visible "See the areas we cover.", JSON-LD "See where we go."). This item clears the three in round 7 by changing the JSON-LD to equal the visible answer, then empties the list of exceptions. `tools/scratch/faqparity.mjs` is a raw copy of the scan's probe.
  - Build the price check once, in GUARD-1 (round 4).
- **Check:** The checks pass in `npm run check`: blocks parse, prices equal `facts.json`, FAQ mismatches 0 of 126, every image maps to a local file, no aggregateRating or review. After deploy, outside the sandbox: Google's Rich Results Test on one package page shows a product result with no errors.
- **Ask:**
  - Owner: What is the public link to your Google Business Profile?
  - Owner: Where should the YouTube link go: the channel's main page or its videos tab?

## FIND-4. The words parents search for
*Waits on: the owner, in part (the H1 kicker waits on nothing; the two new words wait on the owner's yes; every title change waits on the Search Console export asked for in FIND-2). Build after FIND-2. Impact: medium. Effort: small. Status: open.*

- **Today:** Of the six party pages, only `packages.html` lacks a search phrase in its H1: `.pk-hero h1` reads "The cinema comes to your place. We bring the lot, you bring the kids." with the eyebrow "Parties at home" outside it. "Backyard" is on no page. Package titles ("Platinum Party Package $650") say neither cinema nor movie. Title, Product name and breadcrumb name each package three ways. No Search Console data exists.
- **Change:** Ship now: on `packages.html` move the eyebrow inside the H1 as a kicker carrying the search phrase, the way the `schools.html` H1 does (`.hero__kick`), and keep today's display line. The scan does not fix the kicker's words; write it from words the site already uses. After the owner's yes to "backyard" and "birthday party": add them where they are plainly true (the packages lead or intro, `guide.html`, and one FAQ answer about lawn, deck or paving). Draft only, for the owner to choose from: two title options per package page in the pattern "<Name> <what it is>, $<price> | Brisbane Movie Nights", with the price read from `facts.json`; and one descriptor per package for title, Product name and breadcrumb. The check reads a phrase from each `pages.json` row. FIND-2's row list has no phrase field, so add one here.
- **Number:**
  - Indexable pages whose title and H1 carry a phrase from their `pages.json` row: not checked (the `packages.html` H1 carries none and `pages.json` does not exist), to every indexable page.
  - Pages that use the word "backyard": 0 of 21, waits; the word needs the owner's yes, and the change then names three places (the packages lead or intro, `guide.html`, one FAQ answer).
  - Names per package across title, Product name and breadcrumb: 3, to 1, as a draft for the owner; nothing ships in the title until Search Console data exists.
  - Longest title as a Google result line: 574 px (package-cushioned-comfort), to 580 px or less at Arial 20 px, titles unique.
  - Description length: 126 to 155 characters, to 120 to 158 characters, unique.
  - Search Console impressions and click-through for the six party pages: no data. No target in this pass: it is on the list "What to measure after launch" in `prompts/backlog/waits-on-developer.md` (28 days before against 28 days after launch).
- **Do not:**
  - Do not change the home, schools, corporate or large-events titles.
  - Do not ship any title change until the owner has supplied Search Console queries per page: title options stay drafts.
  - The two new words wait for the owner's yes. The scout's example kicker, "Backyard and indoor movie night hire in Brisbane", uses one of them, so it waits too.
  - Keep package names as they are in `facts.json`.
  - Keep the pass-67 packages hero: the shorter lead and the button on the first screen.
  - Use "backyard" and "birthday party" only where plainly true (lawn, deck, paving).
  - A search phrase counts once per page, in the title or the H1, and only where it is plainly true. Saying it again does not raise the row, so do not repeat it to score.
  - Do not treat demand for "backyard" or "birthday party" as measured: no Search Console data is in the repo.
  - Desktop stays intact: check the shots at 1440.
- **Check:** Each indexable page's title and H1 carry a phrase from its `pages.json` row. Titles unique, 580 px or less at Arial 20 px. Descriptions unique, 120-158 characters. `npm run stickybar` at 390 and 390x664: packages hero button on the first screen. Shots at 390 and 1440. A Google phone-result sheet.
- **Ask:**
  - Owner: Are "backyard" and "birthday party" words the business is happy to use?

## FIND-5. Real places on the areas page
*Waits on: the owner, in part (the two suburbs, the reviews under regions, the region links and the checklist wait on nothing; replacing the review link waits on the owner's signed-out test and the public link). Impact: low. Effort: medium. Status: open.*

- **Today:** `areas.html` lists 47 suburbs as plain chips in five groups that have ids no page links to. The four reviews on `testimonials.html` name Riverhills, Forest Lake, Camp Hill and Holland Park. Riverhills and Camp Hill are not on `areas.html`, which shows no review. The review link on 10 pages (9 "Read the reviews" chips, one `faq.html` link) goes to a business.google.com/v/.../rev address. The sandbox cannot test it signed out.
- **Change:** On `areas.html`: add Riverhills and Camp Hill to their region lists (both come from reviews already published on `testimonials.html`). Under each region that has one, show the published review that names a suburb there, word for word, with a source comment. The five regions already have ids (`#north`, `#south`, `#east`, `#west`, `#inner`): link to each from at least one page. Write a one-page checklist for the owner's Google Business Profile: service areas equal to the page, phone and site link identical to the site, and the public review address. Ask the owner to open the current review link in a signed-out browser; if it asks for a login, replace it on all 10 pages with the public link the owner supplies.
- **Number:**
  - Suburbs named in `testimonials.html` that are on `areas.html`: 2 of 4, to 4 of 4.
  - Published reviews shown on `areas.html`: 0, target: set in the round's Predict step; one under each region that has a review naming a suburb there, matching `testimonials.html` character for character.
  - Regions with an id that at least one page links to: 0 of 5 (all five have an id; no page links to one), to every region.
  - Pages whose review link goes to a business.google.com address: 10 (the "Read the reviews" chip on 9, "read our Google reviews" in `faq.html`), waits; replaced only if the owner's signed-out test asks for a login and the owner supplies the public link.
- **Do not:**
  - Do not build a page per suburb.
  - Place nothing by suburb except reviews already published on `testimonials.html` with first name and suburb.
  - Leave the areas title and H1 as they are.
  - Do not decide the Ipswich, Gold Coast and Sunshine Coast "on request" line: it is already an open owner question (the `OWNER TO CONFIRM: Ipswich, Gold Coast and Sunshine Coast` comments in `about.html` and `contact.html`).
  - Do not replace the review link on a guess: the sandbox could not test it.
  - Keep the page's stance: one page, "The lists are examples, not the whole map".
  - Local results follow the Google profile more than the page, so expect a small gain and claim no more.
- **Check:** Every suburb named in `testimonials.html` is on `areas.html` (4 of 4). Every review on `areas.html` matches `testimonials.html` character for character. Region ids exist and are linked. `npm run check` and the audit stay clean. Shots at 390 and 1440. After launch: Search Console impressions for suburb and region queries.
- **Ask:**
  - Owner: When you open the current "Read the reviews" link in a browser where you are signed out of Google, does it show the reviews or ask you to log in?
  - Owner: What is the public link to your Google reviews?
  - Owner: Which service areas and categories does your Google Business Profile list now?

## FIND-6. A search-and-sharing spec the WordPress build can be checked against
*Waits on: the developer, in part (the export, the hand-off note and the local test wait on nothing once FIND-2's `pages.json` exists; the staging run waits on a staging address and network access). Impact: high. Effort: medium. Status: open.*

- **Today:** Each page's head is written by hand: title, description, 13 or 15 social tags and the JSON-LD (15 on `home-a.html`). 20 pages repeat the LocalBusiness block. In WordPress an SEO plugin writes these tags from its own fields. Nothing tells the developer which value goes where, and no script in `tools/` reads a deployed address. If the plugin adds its own business schema, each page will describe two businesses.
- **Change:** After `pages.json` exists: `tools/seo.mjs --export` writes `seo-spec.json` and a CSV with, per page: slug, title, description, robots, share title, share description, share image and alt, JSON-LD by type, breadcrumb. It also writes a table of every content photo with its alt or aria-label, so the Elementor build places photos as image widgets with that text. The same script with `--against <address>` fetches each slug and reports differences field by field, duplicate schema nodes (two LocalBusiness nodes when a plugin adds its own), a missing noindex, a canonical on the wrong host and the sitemap contents. Add a one-page hand-off note: which values the SEO plugin owns and which go in as custom schema.
- **Number:**
  - Planted faults the checker reports (changed title, dropped noindex, second LocalBusiness node, canonical on another host): the tool does not exist, to 4 of 4.
  - Field differences reported by `--against` on `dist/` served locally: the tool does not exist, to 0.
  - LocalBusiness nodes per page on the WordPress build: unknown until a staging site exists, to one per page (the scout's target; it needs staging).
  - Scripts in `tools/` that read a deployed address: 0, to `tools/seo.mjs --against`.
- **Do not:**
  - Do not keep a second page list: read `pages.json` from FIND-2.
  - Do not accept "0 differences on `dist/`" as proof of the checker: it must also report every planted fault.
  - Do not run it against staging from this sandbox: there is no network access. That run is for the developer, or a session with the staging host allowed.
  - Re-export on every build, so the spec cannot go stale.
  - HAND-3's `--url` switch also reads a deployed address. The scan does not say whether the two share code: decide that before writing a second fetcher.
- **Check:** Run `--against` on `dist/` served locally: 0 differences. Then run it on a scratch copy with four planted faults (one changed title, one dropped noindex, one second LocalBusiness node, one canonical on another host). Every fault must be reported.
- **Ask:**
  - Owner: Which SEO plugin does the WordPress site use? (The developer can answer this too.)
  - Owner: What is the staging address, and does the staging site sit behind a login? (The developer can answer this too.)
