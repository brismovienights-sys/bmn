# Design loop: projector inventory prototype

How the page was taken from a working prototype to a finished-looking tool for phones and desktops. Each round
was: change it, take screenshots at phone and laptop widths in day and night mode, look for what reads badly
or works badly, and fix that. The screenshots and the "Testco" and "Sampleco" projectors in them are
fictional test data. They are not BMN inventory and the app never ships them.

Widths checked: 360, 390 and 430 px phones; 768, 1024 and 1280 px tablets and small laptops; a 1366 × 657
laptop; a 1440 px desktop.

## Round 1: layout and visual system

- BMN navy and red, with Fraunces headings and Source Sans 3 text. The fonts are bundled (SIL Open Font
  License), so the page needs no network.
- A navy header with a screen-and-projector illustration, then a strip of four figures: models, units owned,
  brightest and how much is checked against a source.
- "Your screen" panel: metres or feet, width or diagonal, one-tap BMN screens, and the BMN screens drawn
  to scale beside a 1.7 m person. Screens whose picture width is unknown are drawn dashed with a "?".
- "Where the projector goes": a plan view to scale, with the screen on the left, the beam and the
  projector, and the zoom range as a band.
- "Where each projector can sit": one row per lens on a shared distance scale, with a table view of the
  same numbers.
- Projector cards and a "What's missing" list that names every gap.

## Round 2: night mode and clearer chart marks

- Night mode: follows the device until the button is used, then remembers the choice. It has its own
  colours, from the same navy ramp, checked for contrast on their own. While the theme switches, transitions
  are turned off so nothing flashes.
- Chart marks don't rely on colour alone: a zoom lens is a bar, a fixed lens is a diamond, a lens that
  can't reach the spot is hollow, and an unverified ratio is a lighter bar. The legend lists only the
  marks on screen.
- On phones, a small bar keeps the picture width in reach once "Your screen" has scrolled away.

## Round 3: fixes from an independent design review

A second reviewer, with no stake in the first rounds, went through the screenshots and the page and listed
15 problems. All were checked against the page, and these were fixed:

- Phone first screen: the picture width and the answer ("3.54–9.81 m from the screen, across 4 lenses")
  are now both in view before any scrolling.
- With a projector spot entered, the page now says which lenses fit, and if none does, which lens comes
  closest and why ("too close" or "too far"), rather than "no throw ratio".
- The plan view now uses the spot: the projector stands at the spot when the lens can work from there
  (otherwise as near to it as the lens allows), the spot line is labelled, and it turns red when the lens
  can't work from there. You can drag across the drawing to try a spot.
- The drawing sits on a dark night-field stage in both themes, with a bigger, clearer projector.
- At 1366 × 657 the left column was empty for most of the page. On desktops the screen panel now stays in
  view and scrolls inside itself, with soft shadows to show there's more.
- The chart groups lenses under their projector, shares its grid with the drawing, and has one clear
  "selected" style that differs from hover.
- Cards are quieter: a small "Checked" tick in place of repeated badges, no duplicate "Needs" line, and a
  plain "Compared with your brightest" line under the brightness bar. On wider screens each card is a
  ticket on its side: projector details on the left, lenses on the right.
- The phone table keeps the projector name whole and puts the distance second.
- The BMN screens line-up highlights the two screens that can be calculated, and both can be tapped.
  The Yard Master button gives its width in feet when feet are chosen.
- Wording: "Where the projector goes", "Showing", "Projector spot".
- Reading text in badges, chips, the chart and its notes was raised to 15 px, every control is at least
  44 px tall (a checkbox sits in a 44 px row), and the editor's two throw-ratio boxes are now the same width.

Not done: a ±0.1 m stepper beside the width on phones. It added clutter for little gain over typing.

## Round 4: final checks

- The "Zoom range" label moves beside the spot line instead of under it.
- A keyboard-only pass in both themes: a logical tab order, a visible focus ring on every stop, and Escape
  closes the editor and the import box with focus returned.
- The full test suite passes on both the source page and the single portable file: 287 checks, 0 failures.

## Ideas for later

- Real projector photos or maker line drawings on the cards, once the models are known.
- Print view: one page per screen, listing where each projector goes.
