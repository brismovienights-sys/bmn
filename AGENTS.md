# Brisbane Movie Nights website: notes for AI agents

Claude (Claude Code), ChatGPT (Codex) and anyone else editing this repo read this file first.

## What this is

A static HTML/CSS prototype of the Brisbane Movie Nights (BMN) website redesign. It is
the design reference for the production build in WordPress/Elementor. Two parts of
the live site are placeholders here:

- **Amelia booking widget**: marked `[AMELIA BOOKING WIDGET]`
- **Sophiie AI form/call widget**: mounts on `#sophiie-call`, loaded by the
  `bmn-sophiie-js` script

```
site/                 the website (open site/home-a.html)
  *.html              one file per page; home-a.html is the home page
  design-system.css   shared tokens and components (pages also carry small inline <style> blocks)
  assets/             photos, posters, video, brand art
tools/                the check loop (see below)
  facts.json          prices and terms the site must keep. An agent changes it only to copy in
                      an answer from `owner/answers.json`.
  facts-baseline.json dollar amounts and owner markers as last approved
```

## Commands

```
npm install           once (needs Node 20+ and Chrome or Chromium)
npm run check         fast gate, about 15 s: facts, links, sideways scroll, console errors. Must pass before you commit.
npm run audit         mobile audit at 360/390 px (tap targets, text size, overflow, axe WCAG 2.2 AA, layout shift, fixed bars)
npm run lighthouse    Lighthouse mobile scores per page
npm run shots         phone screenshots and contact sheets in .loop/shots/
npm run loop          all of the above, plus .loop/report.md compared with the saved baseline
npm run vdiff         before/after screenshot diff: -- --a before --b after --width 1440
npm run build         dist/: site/ with minified CSS and no HTML comments, checked in Chrome. Deploy and measure dist/.
npm run stickybar     phone booking bar: hidden on load beside a hero button and while #book/#quote/.ticket shows?
                      At 390 and 390x664 (iPhone Safari with its bars): a bar hidden for the hero button needs
                      that button on the first screen. -- --widths 360x640,393x659 for other screens
npm run largetext     large text and zoom sweep, about 15 min: every page at 320-430 px with browser text at 100-200%
                      and 150/200% zoom, menus and folds open (words split mid-word, clipped text, overlaps,
                      sideways scroll). -- --compare before marks each defect new or pre-existing
npm run owner         the owner's question sheet: every OWNER TO CONFIRM marker and backlog Ask line as one question
                      in owner/questions.md. Fails if a marker or Ask line is not mapped in owner/question-map.json.
npm run compose       desktop and tablet measure, 15 to 30 s: per page in real windows (1366x657, 1440x789, 768x1024, 1024x768,
                      844x390): screens, sideways scroll, one-line header, section heights and where the first-screen target sits,
                      beside the "before" in tools/compose-baseline.json. -- --pages packages (3 s), --extra, --windows 1536x730
npm run phonelock     the phone lock, 40 to 60 s: every page's layout at 360/390/430 (each element's box, font size and lines of
                      text; menu and folds open) compared exactly with tools/phonelock-baseline.json. Must pass after a desktop-
                      or tablet-only change. It sees no colour or picture: npm run vdiff -- --width 390 second. A change meant
                      for phones accepts the pages it lists: -- --update --pages faq,terms
npm run fonts-android Android fallback fonts for the audit, then: npm run audit -- --fontconfig .loop/fonts/android.conf
                      (the same as FONTCONFIG_FILE=.loop/fonts/android.conf npm run audit; Linux only)
```

`audit`, `lighthouse`, `shots`, `loop`, `vdiff`, `stickybar` and `largetext` take `--pages home-a,faq`
to narrow the run. `audit` and `shots` take `--widths 360,390,412,1440` (`stickybar` also takes
width x height, e.g. `390x664`). `audit`,
`lighthouse`, `shots`, `loop`, `stickybar` and `largetext` take `--root dist` to measure the build
instead of site/. Set `CHROME_PATH` if Chrome is not found.

## Rules

1. **Business facts are the owner's.** Do not change prices, the $100 deposit,
   the balance (due 48 hours before), the phone number (1800 560 823), package
   names or what each package includes. `tools/facts.json` is the source;
   `npm run check` fails if a page disagrees or a new dollar amount appears.
2. **Keep the markers.** Never delete `OWNER TO CONFIRM` comments,
   `[AMELIA BOOKING WIDGET]`, `#sophiie-call` or the Sophiie loader. They are
   open owner decisions and WordPress mount points. If you resolve one, the
   owner has to have said so.
3. **No invented claims.** No new reviews, ratings, numbers of events,
   awards or guarantees. Reword what is there; do not add facts.
4. **Voice.** Plain Australian English, short sentences, friendly and
   specific, no hype. "Pick a date" is the main call to action.
5. **Design system.** Navy `#111C5C`, red `#DD0000`, page `#F5F5F5`, body text
   `#4B4F58`; Fraunces (display) and Source Sans 3 (text); the ticket device
   (the stub is the $100 deposit). Use the tokens in `design-system.css` and
   extend them rather than adding one-off values.
6. **Mobile first.** Check 360, 390 and 430 px phones and a 1440 px laptop.
   Desktop and tablet layouts change only as a planned item in
   `prompts/pass-68-backlog.md`, reviewed at 768, 1024, 1366 and 1440.
   Otherwise leave them as they are. No sideways scroll, tap targets at least
   44 px, form fields at least 16 px, reading text at least 15 px, works with
   reduced motion.
7. **Say why.** Mark non-obvious changes with a short comment:
   `/* pass 68: why */` in CSS or `<!-- pass 68: why -->` in HTML. Bump the
   number for each new round of work.
8. **home-a.html is the home page.** The claude.ai artifact's index page is a
   copy of it. Link to `home-a.html`, not `index.html`.

## Decided by the owner

These are settled. Do not propose them again, in a review or as a change, without the owner's say-so.

- **Insurance is not mentioned** anywhere on the site (4 Oct 2026, not reopened). `npm run check` fails if
  the word appears outside a comment.
- **No review count** beside the 5.0 Google rating.
- **Client names**: the approved names are shown as names, not logos (4 Oct 2026). Somerville House is not
  listed.
- **The hero films stay hidden** on every screen until the owner says to show them.
- **Blue Cards**: every crew member holds one (20 Sep 2026). Card numbers go on the quote, not on the site.
- **Trading name**: Australian Movie Nights Pty Ltd t/a Brisbane Movie Nights (4 Oct 2026).

## Working together

- Outside pass 68: one branch per agent or task (`claude/...`, `codex/...`), small commits, a
  pull request into `main`. CI runs `npm run check` on every pull request.
- Before you hand back: `npm run check` passes, and for visual changes you have
  looked at the screenshots at 390 px and 1440 px.
- Open owner questions go in an `OWNER TO CONFIRM` comment at the spot they
  affect, not in the commit message only.

## The improvement loop

- `prompts/pass-68-loop.md` is the current loop: what to improve, in what order, and how to tell
  better from different. `prompts/pass-68-backlog.md` is the index of items; the detail is in
  `prompts/backlog/`, one file per round.
- `prompts/ledger.json` is the loop's memory: decisions made, findings refuted (with the reason)
  and defect signatures already handled. Read it before you raise a finding or propose a change.
  Add to it; never trim it.
- `tools/scorecard-baseline.json` holds the scorecard's numbers: each row's before, now and target,
  and the gate numbers per page.
- `prompts/progress.md` is what the owner reads: a short entry per round, newest first.
- `tools/scratch/` holds raw copies of the probes the scan wrote. They are not tools: no check or
  script may call them.
- Pass 68 lives on one branch, named in the ledger's `pass68branch`. It opens no pull request until
  the person asks.
