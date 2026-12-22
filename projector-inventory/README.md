# BMN projector inventory and throw calculator (prototype)

A standalone page, separate from the website in `site/`. Nothing in `site/` uses it.

Open `index.html` in a browser. It works from the file system with no server, on phones and desktops.

**Portable single file:** `bmn-projector-inventory.html` holds the CSS, the JavaScript and the brand fonts
(SIL Open Font License) inside it. It needs no other files and makes no network requests, so you can email it, copy
it to a phone or open it in a preview pane. It is built from the three source files and should not be edited
by hand. To rebuild it after a change:

```bash
node projector-inventory/build-standalone.cjs
```

In a sandboxed preview (scripts allowed, nothing else), the page still works. It shows a notice that it cannot
save, so export before closing. Confirmations use an in-page box rather than the browser's own popups, and
Save is a plain button, because such previews block popups and form submission.

## What it does

- Enter the **picture width**, or a diagonal plus a picture shape, or tap a BMN screen. Each lens then shows
  `throw ratio × width` as a min–max distance from the screen, in metres or feet. A line under the width gives
  the range across every lens at once.
- **Where the projector goes:** a plan view, to scale, of one lens: the screen, the beam, the zoom range and
  the projector. Pick a lens in the chart to show it. Drag across the drawing to try a spot.
- **Where each projector can sit:** every lens on one distance scale, grouped by projector, or the same
  numbers as a table. A zoom lens is a bar, a fixed lens a diamond, and a lens that can't reach the spot is
  hollow, so nothing relies on colour alone.
- **Projector spot** (optional): where the projector will sit, measured to the screen. The page shows which
  lenses can fill the picture from there and, if none can, which comes closest and why (too close or too far).
- Search, filter by minimum lumens and by data status, and sort by brightness or by nearest or furthest
  placement. Unknown values always sort last.
- Nothing is calculated from a missing width or a missing throw ratio. Unverified ratios are used but
  labelled, and a setting limits the calculation to verified ratios only. "What's missing" lists every gap.
- Add or edit projectors in a form, or import JSON or CSV (merge or replace). Data stays in this browser's
  localStorage. **Export JSON or CSV to keep a copy** or to move it to another device.
- **Night mode** follows the device until its button is used, then remembers the choice.

How the look was arrived at, round by round: `DESIGN-LOOP.md`.

## Inventory status

The repository holds **no projector makes, models or specs** (searched 20 Dec 2026: every page, the owner
files, prompts, tools, both branches and history). The app therefore ships with no projectors. Screens on record:

- **Yard Master 200-inch:** picture 4.42 m × 2.49 m (16:9), the maker's size, per the owner
  (`site/schools.html`, owner note of 18 Oct 2026). One tap sets the width.
- **135-inch screen** (About and Large events pages): measured on the diagonal. Drawn as 16:9, which is an
  assumption: OWNER TO CONFIRM the shape.
- **6 m × 4 m and 10 m × 8 m** inflatables: overall sizes only, so the picture width is unknown and nothing
  is calculated for them.

## CSV format

`templates/bmn-projectors-template.csv` has the columns. Use one row per lens and repeat the projector columns.
Rows with the same `id`, or the same make + model, join into one projector.
For a fixed lens, put the same value in `throw_min` and `throw_max`. `*_verified` takes yes/no.
A `*_verified` of yes needs a `*_source` link (https).

## Tests

```bash
node projector-inventory/tests/run-tests.cjs --shots /path/for/screenshots
```

The tests also check the portable file in two ways: alone in an empty folder (styles, fonts and script all load from inside it,
with no other requests), and inside a strict sandboxed frame. To run the whole suite against the portable file:

```bash
TARGET=projector-inventory/bmn-projector-inventory.html node projector-inventory/tests/run-tests.cjs
```

These tests use the Playwright already installed on the machine (287 checks, all passing on both files on
21 Dec 2026). They check the maths, CSV/JSON round trips, validation, filters, sorting, units, the projector
spot, the chart and table, dragging in the drawing, export, keyboard use, labels, tap targets, text contrast in
day and night mode, and sideways scroll at 360, 390, 768, 1024, 1280 and 1440 px. Saving is checked by closing
a real browser profile and opening the page again. (Reloading a `file://` page in the test browser now and
then loses its in-memory storage. That is the test browser, not the app.)

The "Testco" and "Sampleco" projectors in the tests and screenshots are fictional and exist only there.
