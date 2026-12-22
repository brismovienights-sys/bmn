// Tests for the projector inventory prototype. Uses the Playwright that is already on the machine:
//   node projector-inventory/tests/run-tests.cjs [--shots <dir>]
// The projectors below are FICTIONAL test fixtures ("Testco"), used only to exercise the maths and the UI.
// They are not BMN inventory and are never shipped in the app.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');

// TARGET=path/to/file.html runs the same tests against another build (the portable file, say).
const TARGET = process.env.TARGET ? path.resolve(process.env.TARGET) : path.resolve(__dirname, '..', 'index.html');
const URL_ = 'file://' + TARGET;
const PORTABLE = path.resolve(__dirname, '..', 'bmn-projector-inventory.html');
const shotsDir = (() => { const i = process.argv.indexOf('--shots'); return i > 0 ? process.argv[i + 1] : null; })();
let pass = 0, fail = 0;
function ok(cond, name, extra) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); }
}
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const has = (re, text) => re.test(String(text).replace(/\u00A0/g, ' ')); // numbers and units are joined by a no-break space

// Text contrast of representative elements, against the background they actually sit on (ancestors composited).
async function lowContrast(page, selectors, min) {
  return page.evaluate(([sels, min]) => {
    const rgba = c => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
    const lum = ({ r, g, b }) => [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
      .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
    // Every background the text could sit on. A gradient counts as each of its solid colours, with and
    // without all of its see-through colours laid on top (so the worst case is always checked).
    // Edge strips (a no-repeat layer a few px tall, such as the scroll shadows at the top and bottom of
    // the desktop panel) never overlap one another, so each of those is laid on top on its own.
    const layersOf = s => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(x => x.trim()); };
    const bgsOf = el => {
      const layers = [];
      let bases = [{ r: 255, g: 255, b: 255, a: 1 }];
      for (let e = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e), c = rgba(cs.backgroundColor);
        if (c.a > 0) layers.push(c);
        if (c.a >= 1) break;
        if (cs.backgroundImage && cs.backgroundImage !== 'none') {
          const imgs = layersOf(cs.backgroundImage), sizes = layersOf(cs.backgroundSize), reps = layersOf(cs.backgroundRepeat);
          const solid = [], glaze = [], strips = [];
          imgs.forEach((img, i) => {
            const strip = /px/.test(sizes[i % sizes.length]) && /no-repeat/.test(reps[i % reps.length]);
            for (const x of (img.match(/rgba?\([^)]*\)/g) || []).map(rgba)) {
              if (x.a >= 1) solid.push(x); else if (x.a > 0) (strip ? strips : glaze).push(x);
            }
          });
          if (solid.length) {
            bases = [];
            for (const s of solid) { bases.push(s); let g = s; for (const t of glaze) g = over(t, g); bases.push(g); for (const t of strips) bases.push(over(t, g)); }
            break;
          }
        }
      }
      return bases.map(b => { let base = b; for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base); return base; });
    };
    const out = [];
    for (const sel of sels) for (const el of document.querySelectorAll(sel)) {
      if (!el.offsetParent || !el.textContent.trim()) continue;
      let worst = Infinity;
      for (const bg of bgsOf(el)) {
        const fg = over(rgba(getComputedStyle(el).color), bg);
        const a = lum(fg), b = lum(bg);
        worst = Math.min(worst, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
      }
      if (worst < min) out.push(sel + ' "' + el.textContent.trim().slice(0, 30) + '" ' + worst.toFixed(2));
    }
    return out;
  }, [selectors, min]);
}
const TEXT_SELECTORS = ['.help', '.panel__sub', '.prow__meta', '.prow__name', '.pgroup__name', '.stat__sub', '.stat__label', '.count', '.legend span', '.readout__unit',
  '.live__text', '.bright__cmp', '.checked', '.nosrc', '.dtable__lens', '.pchart__note span', '.pchart__spotlabel', '.empty__sub',
  '.readout__math li', '.pick__val', '.card__make', '.srcline', '.bright__std', '.chip', '.badge', '.gaps li span', '.pchart__tick', '.lineup + .presets__picks .pick__name',
  '.dist', '.fitline', '.card__needs span', '.fchip', '.btn', 'h2', 'h3', '.hero__lead', '.brandline span'];

const FIXTURE_CSV = [
  'id,make,model,quantity,resolution,lumens,lumens_standard,lumens_source,lumens_verified,lens_name,throw_min,throw_max,throw_source,throw_verified,notes',
  ',Testco,FIXTURE-A,2,1920 × 1080,"5,000",ISO 21118,https://example.com/a,yes,Zoom lens,1.5,2.0,https://example.com/a-lens,yes,"Fictional, test only"',
  ',Testco,FIXTURE-A,2,1920 × 1080,"5,000",ISO 21118,https://example.com/a,yes,Short lens,0.8,0.8,https://example.com/a-short,no,"Fictional, test only"',
  ',Testco,FIXTURE-B,,,,,,,Mystery lens,,,,,Fictional: no specs',
  ',,NO-MAKE,1,,100,,,,,,,,,should be skipped',
].join('\n');

(async () => {
  const browser = await chromium.launch();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bmn-inv-'));

  /* ---------- 1. pure functions ---------- */
  console.log('Calculation and data functions');
  {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(URL_);
    const r = await page.evaluate(() => {
      const B = window.BMNInv;
      const zoom = { throwMin: 1.5, throwMax: 2.0, verified: true };
      const fixed = { throwMin: 0.8, throwMax: null, verified: false };
      const csvIn = [{ id: 'x1', make: 'Testco', model: 'Q "quoted", comma', quantity: 1, resolution: '', lumens: 3000,
        lumensStandard: 'ANSI', lumensSource: 'https://example.com', lumensVerified: true, notes: 'line1\nline2', lenses: [
          { name: '=HYPERLINK("x")', throwMin: 1.2, throwMax: 1.9, source: '', verified: false }] }];
      const round = B.parseImport(B.toCSV(csvIn), 'x.csv');
      return {
        zoomRange: B.lensRange(zoom), fixedRange: B.lensRange(fixed), noneRange: B.lensRange({}),
        d: B.lensDistances(zoom, 4), dFixed: B.lensDistances(fixed, 4),
        dNoWidth: B.lensDistances(zoom, null), dNoRatio: B.lensDistances({ throwMin: null, throwMax: null }, 4),
        dExcluded: B.lensDistances(fixed, 4, true),
        fitIn: B.lensFits(B.lensDistances(zoom, 4), 7), fitOut: B.lensFits(B.lensDistances(zoom, 4), 9),
        fitFixed: B.lensFits(B.lensDistances(fixed, 4), 3.2), fitFixedOff: B.lensFits(B.lensDistances(fixed, 4), 3.5),
        w135: B.widthFromDiagonal(135, '16:9'), wBad: B.widthFromDiagonal(0, '16:9'),
        errVerifiedNoSrc: B.normalise({ make: 'T', model: 'M', lumens: 100, lumensVerified: true }).errors,
        errBadUrl: B.normalise({ make: 'T', model: 'M', lumensSource: 'javascript:alert(1)' }).errors,
        errRatio: B.normalise({ make: 'T', model: 'M', lenses: [{ throwMin: 'abc' }] }).errors,
        swapped: B.normalise({ make: 'T', model: 'M', lenses: [{ throwMin: 2.1, throwMax: 1.3 }] }).p.lenses[0],
        roundItems: round.items, roundProblems: round.problems,
        csvText: B.toCSV(csvIn),
        jsonImport: B.parseImport(JSON.stringify({ projectors: [{ make: 'Testco', model: 'J', lumens: '2500' }] }), 'f.json'),
        badJson: B.parseImport('{oops', 'f.json'),
        merge: B.mergeInto([{ id: 'a', make: 'Testco', model: 'J' }], [{ id: 'z', make: 'testco', model: 'j', lenses: [] }, { id: 'n', make: 'X', model: 'Y', lenses: [] }], 'merge'),
      };
    });
    ok(r.zoomRange.min === 1.5 && r.zoomRange.max === 2, 'zoom lens range 1.5–2.0');
    ok(r.fixedRange.min === 0.8 && r.fixedRange.max === 0.8, 'one value = fixed lens');
    ok(r.noneRange === null, 'no ratio = no range');
    ok(r.d.status === 'ok' && near(r.d.min, 6) && near(r.d.max, 8), '1.5–2.0 × 4 m = 6–8 m', r.d);
    ok(near(r.dFixed.min, 3.2) && near(r.dFixed.max, 3.2), '0.8 × 4 m = 3.2 m');
    ok(r.dNoWidth.status === 'no-width', 'no width → no calculation');
    ok(r.dNoRatio.status === 'no-ratio', 'no ratio → no calculation');
    ok(r.dExcluded.status === 'unverified-excluded', 'verified-only setting excludes unverified ratios');
    ok(r.fitIn && !r.fitOut, 'available-distance fit: 7 m fits 6–8 m, 9 m does not');
    ok(r.fitFixed && !r.fitFixedOff, 'fixed lens fits only at its one distance');
    ok(near(r.w135, 2.98868, 1e-4), '135-inch 16:9 diagonal → 2.989 m wide', r.w135);
    ok(r.wBad === null, 'no diagonal → no width');
    ok(r.errVerifiedNoSrc.some(e => has(/no source/, e)), 'checked without a source is refused');
    ok(r.errBadUrl.some(e => has(/web link/, e)), 'non-http source link is refused');
    ok(r.errRatio.some(e => has(/throw ratio/, e)), 'non-numeric throw ratio is refused');
    ok(r.swapped.throwMin === 1.3 && r.swapped.throwMax === 2.1, 'min/max typed backwards are swapped');
    ok(r.roundItems.length === 1 && r.roundItems[0].model === 'Q "quoted", comma' && r.roundItems[0].notes === 'line1\nline2'
      && r.roundItems[0].lenses[0].name === '=HYPERLINK("x")' && r.roundItems[0].lumens === 3000, 'CSV export → import round trip keeps quotes, commas, new lines', r.roundItems);
    ok(has(/'=HYPERLINK/, r.csvText), 'CSV export guards against spreadsheet formulas');
    ok(r.jsonImport.items.length === 1 && r.jsonImport.items[0].lumens === 2500, 'JSON import');
    ok(r.badJson.items.length === 0 && has(/not valid JSON/, r.badJson.problems[0]), 'bad JSON is reported');
    ok(r.merge.list.length === 2 && r.merge.updated === 1 && r.merge.added === 1 && r.merge.list[0].id === 'a', 'merge updates a match by make + model and adds new ones');
    const fx = await page.evaluate(csv => window.BMNInv.parseImport(csv, 'f.csv'), FIXTURE_CSV);
    ok(fx.items.length === 2 && fx.items[0].lenses.length === 2 && fx.items[0].lumens === 5000, 'CSV rows join into one projector per model, "5,000" read as 5000', fx.items.map(i => [i.model, i.lenses.length]));
    ok(fx.problems.length === 1 && has(/Make is missing/, fx.problems[0]), 'a row without a make is skipped and reported', fx.problems);
    await ctx.close();
  }

  /* ---------- 2. the page, at a phone and a laptop width ---------- */
  for (const width of [360, 390, 1440]) {
    console.log(`Page at ${width}px`);
    const ctx = await browser.newContext({ viewport: { width, height: width < 800 ? 800 : 900 }, acceptDownloads: true, hasTouch: width < 800, isMobile: width < 800 });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => { errors.push('native ' + d.type() + ' box used (blocked in previews): ' + d.message()); d.dismiss(); });
    await page.goto(URL_);

    ok(await page.isVisible('#empty-banner'), 'empty inventory: the "no projectors yet" banner shows');
    ok(has(/No projector models are recorded/, await page.textContent('#gaps')), 'gaps list says no models are on record');
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(await overflow() <= 0, 'no sideways scroll (empty)');
    ok(await page.isVisible('#width') && !(await page.isVisible('#diag')), 'width mode hides the diagonal field');

    // labels: every visible form control has an accessible name
    const unlabelled = await page.evaluate(() => [...document.querySelectorAll('input:not([type=hidden]), select, textarea, button')]
      .filter(e => e.offsetParent !== null || e.type === 'radio')
      .filter(e => !(e.labels && e.labels.length) && !e.getAttribute('aria-label') && !(e.textContent || '').trim())
      .map(e => e.id || e.outerHTML.slice(0, 60)));
    ok(unlabelled.length === 0, 'every control has a label', unlabelled);

    // 135-inch preset
    await page.click('#preset-135');
    ok(await page.getAttribute('#preset-135', 'aria-pressed') === 'true', '135-inch preset shows as selected');
    ok(has(/2\.99 m/, await page.textContent('#diag-out')), '135-inch preset shows a 2.99 m image width');
    ok(!(await page.isVisible('#width')) && await page.isVisible('#diag'), 'diagonal mode hides the width field');
    await page.click('#preset-yard');
    ok(await page.evaluate(() => document.activeElement.id) === 'preset-yard', 'a preset keeps focus on its button (no phone keyboard pops up)');
    await page.click('label[for=u-ft]');
    ok(has(/14\.5 ft wide picture/, await page.textContent('#preset-yard')), 'the Yard Master button gives its width in feet when feet are chosen');
    await page.click('label[for=u-m]');
    ok(await page.inputValue('#width') === '4.42' && await page.getAttribute('#preset-yard', 'aria-pressed') === 'true'
      && await page.getAttribute('#preset-135', 'aria-pressed') === 'false', 'Yard Master preset: width mode, 4.42 m, selected');
    ok(await page.evaluate(() => document.getElementById('lineup-yard').classList.contains('is-on')), 'the line-up drawing highlights the Yard Master');
    await page.fill('#width', '');

    // add a projector through the form
    await page.click('label[for=sm-w]');
    await page.click('#empty-banner [data-action=add]');
    ok(await page.isVisible('#editor'), 'Add opens the form');
    ok(await page.evaluate(() => document.activeElement.id) === 'f-make', 'focus moves into the form');
    // validation: checked brightness with no source, no model
    await page.fill('#f-make', 'Testco');
    await page.fill('#f-lm', '4000');
    await page.check('#f-lmver');
    await page.click('#save-btn');
    const errText = await page.textContent('#form-errors');
    ok(has(/Model is missing/, errText) && has(/no source link/, errText), 'form refuses a missing model and an unsourced "checked" brightness', errText);
    ok(await page.evaluate(() => document.activeElement.id) === 'form-errors', 'focus moves to the error list');
    await page.fill('#f-model', 'FIXTURE-UI');
    await page.fill('#f-qty', '1');
    await page.fill('#f-lmsrc', 'https://example.com/spec');
    const lens1 = page.locator('#lenses .lens').nth(0);
    await lens1.locator('[data-k=name]').fill('Standard zoom');
    await lens1.locator('[data-k=throwMin]').fill('1.5');
    await lens1.locator('[data-k=throwMax]').fill('2');
    await page.click('#add-lens');
    const lens2 = page.locator('#lenses .lens').nth(1);
    await lens2.locator('[data-k=name]').fill('Unknown lens');
    ok(await page.evaluate(() => { const d = document.querySelector('#editor'); return d.scrollWidth <= d.clientWidth; }), 'form has no sideways scroll');
    await page.click('#save-btn');
    ok(!(await page.isVisible('#editor')), 'form saves and closes');
    ok(!(await page.isVisible('#empty-banner')), 'banner hides once there is a projector');

    let card = page.locator('#list .card').first();
    ok(has(/Enter a picture width/, await card.textContent()) && !has(/ m to /, await card.textContent()), 'no width yet: says to enter one, shows no distance');
    await page.fill('#width', '4');
    ok(has(/6\.00 m to 8\.00 m/, await card.textContent()), '4 m width → 6.00 m to 8.00 m');
    ok(has(/throw ratio is unknown/, await card.textContent()), 'lens without a ratio: "can’t calculate"');
    ok(has(/Throw ratio missing/, await card.textContent()), 'missing ratio is badged');

    // feet
    await page.click('label[for=u-ft]');
    ok(await page.inputValue('#width') === '13.12', 'switching to feet converts the width (4 m → 13.12 ft)', await page.inputValue('#width'));
    ok(has(/19\.7 ft to 26\.2 ft/, await card.textContent()), 'distances shown in feet');
    await page.click('label[for=u-m]');
    ok(await page.inputValue('#width') === '4', 'and back to metres gives exactly 4 again', await page.inputValue('#width'));

    // import fixtures (merge)
    await page.setInputFiles('#file', { name: 'fixtures.csv', mimeType: 'text/csv', buffer: Buffer.from(FIXTURE_CSV) });
    await page.waitForFunction(() => /Imported/.test(document.querySelector('#manage-msg').textContent) || /Nothing/.test(document.querySelector('#manage-msg').textContent));
    const msg = await page.textContent('#manage-msg');
    ok(has(/Imported 2 projectors \(2 new, 0 updated\)/, msg) && has(/Skipped/, msg), 'CSV import: 2 imported, 1 bad row reported', msg);
    ok(await page.locator('#list .card').count() === 3, '3 projectors listed');

    // the placement chart: one row per lens, calculated rows are buttons with a full description
    const rows = page.locator('#chart-body .prow');
    ok(await rows.count() === 5, 'chart has a row per lens (5)', await rows.count());
    const rowButtons = page.locator('#chart-body button.prow');
    ok(await rowButtons.count() === 3, 'the 3 lenses with a ratio are selectable; the 2 without say "No throw ratio"', await rowButtons.count());
    ok(has(/No throw ratio/, await page.textContent('#chart-body')), 'missing ratio is shown in the chart, not drawn');
    const lbl = await rowButtons.nth(0).getAttribute('aria-label');
    ok(has(/from the screen/, lbl) && has(/ratio/, lbl), 'chart rows have a spoken description', lbl);
    await page.locator('#chart-body button.prow', { hasText: 'Short lens' }).click();
    ok(has(/Short lens/, await page.textContent('#throw-readout')) && has(/3\.20/, await page.textContent('#throw-readout')), 'choosing a row puts that lens in the throw view (0.8 × 4 m = 3.20 m)');
    ok(await page.locator('#chart-body button.prow[aria-pressed=true]').count() === 1, 'exactly one chart row is selected');
    const svgLabel = await page.getAttribute('#throw-svg svg', 'aria-label');
    ok(has(/to scale/i, svgLabel) && has(/3\.20 m/, svgLabel), 'the throw drawing has a text description', svgLabel);
    ok(has(/3\.20–8\.00 m from the screen, across 3 lenses/, await page.textContent('#live-text')), 'the line under the width gives the answer at once', await page.textContent('#live-text'));
    if (width >= 800) { // drag across the drawing to try a spot
      await page.locator('#throw-svg').scrollIntoViewIfNeeded();
      const box = await page.locator('#throw-svg').boundingBox();
      await page.mouse.move(box.x + box.width * 0.62, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2, { steps: 4 });
      await page.mouse.up();
      await page.waitForTimeout(100);
      const spotVal = parseFloat(await page.inputValue('#avail'));
      ok(spotVal > 0 && /Short lens/.test(await page.textContent('#throw-readout')) && has(/Fits the|Too far|Too close/, await page.textContent('#throw-readout')),
        'dragging across the drawing sets the projector spot and keeps the chosen lens', spotVal);
      await page.fill('#avail', '');
    }
    await page.click('label[for=cv-table]');
    ok(await page.isVisible('#table-body table') && !(await page.isVisible('#chart-body')), 'Table view swaps the chart for a table');
    ok(await page.locator('#table-body tbody tr').count() === 5 && has(/Throw distances for a 4\.00 m wide picture/, await page.textContent('#table-body caption')), 'table has every lens and a caption');
    await page.click('label[for=cv-chart]');

    // search
    await page.fill('#q', 'mystery');
    ok(await page.locator('#list .card').count() === 1, 'search finds a lens name');
    await page.fill('#q', '');

    // brightness filter: unknown lumens excluded (the extra filters open from the Filters button)
    ok(!(await page.isVisible('#minlm')) && await page.getAttribute('#filter-toggle', 'aria-expanded') === 'false', 'extra filters start closed');
    await page.click('#filter-toggle');
    ok(await page.isVisible('#minlm') && await page.getAttribute('#filter-toggle', 'aria-expanded') === 'true', 'Filters opens them');
    await page.fill('#minlm', '4500');
    ok(await page.textContent('#filter-count') === '1' && await page.locator('#active-filters .fchip').count() === 1, 'an active filter is counted and shown as a removable chip');
    const names = await page.locator('#list .card h3').allTextContents();
    ok(names.length === 1 && has(/FIXTURE-A/, names[0]), 'minimum 4500 lm keeps only the 5000 lm projector', names);
    await page.click('#active-filters .fchip');
    ok(await page.inputValue('#minlm') === '' && await page.locator('#list .card').count() === 3, 'removing the chip clears that filter');

    // sort by brightness, unknown last
    await page.selectOption('#sort', 'lm-desc');
    let order = await page.locator('#list .card h3').allTextContents();
    ok(has(/FIXTURE-A/, order[0]) && has(/FIXTURE-UI/, order[1]) && has(/FIXTURE-B/, order[2]), 'brightest first, unknown last', order);
    await page.selectOption('#sort', 'dmin-asc');
    order = await page.locator('#list .card h3').allTextContents();
    ok(has(/FIXTURE-A/, order[0]) && has(/FIXTURE-B/, order[2]), 'nearest placement first (0.8 lens = 3.2 m), no-ratio last', order);
    await page.selectOption('#sort', 'dmax-desc');
    order = await page.locator('#list .card h3').allTextContents();
    ok(has(/FIXTURE-A|FIXTURE-UI/, order[0]) && has(/FIXTURE-B/, order[2]), 'furthest placement sort, no-ratio last', order);

    // available distance filter
    await page.fill('#avail', '3.2');
    order = await page.locator('#list .card h3').allTextContents();
    ok(order.length === 1 && has(/FIXTURE-A/, order[0]), 'a 3.2 m spot keeps only the projector with a lens that fits', order);
    ok(await page.locator('.lens-out--fit').count() === 1, 'the fitting lens is marked');
    await page.fill('#avail', '20');
    ok(has(/No projectors fit a 20\.00 m spot/, await page.textContent('#list')) && has(/Closest: Testco FIXTURE-(A|UI), .* at 8\.00 m/, await page.textContent('#list')), 'nothing fits 20 m: the list says so and names the closest lens', await page.textContent('#list'));
    ok(has(/Nothing fits 20\.00 m\. Closest/, await page.textContent('#live-text')), 'the line under the width says nothing fits, and what comes closest');
    ok(await page.isVisible('.pchart__note') && await page.locator('#chart-body .prow__bar--off').count() >= 2, 'the chart keeps every lens, hollow, with a note instead of "no matches"');
    ok(has(/Too far/, await page.textContent('#throw-readout')) && !has(/has a throw ratio/, await page.textContent('#throw-readout')), 'the throw view gives the real reason (too far), not "no ratio"');
    await page.click('#list .empty button');
    ok(await page.inputValue('#avail') === '' && await page.locator('#list .card').count() === 3, '"Clear the spot" brings them all back');

    // verified-only setting
    await page.check('#verified-only');
    const a = await page.locator('#list .card', { hasText: 'FIXTURE-A' }).textContent();
    ok(has(/Not calculated: this ratio isn.t verified/, a) && has(/6\.00 m to 8\.00 m/, a), 'verified-only: unverified lens not calculated, verified one is');
    await page.uncheck('#verified-only');

    // status filter
    await page.selectOption('#status', 'gaps');
    ok(await page.locator('#list .card').count() === 3, 'every test projector has a gap');
    await page.selectOption('#status', 'all');

    ok(await overflow() <= 0, 'no sideways scroll (with cards)');

    // tap targets and input sizes
    const small = await page.evaluate(() => [...document.querySelectorAll('button, .seg label, summary, input:not([type=hidden]):not([type=file]):not([type=radio]), select')]
      .filter(e => e.offsetParent !== null)
      .map(e => ({ id: e.id || e.textContent.trim().slice(0, 24), h: e.getBoundingClientRect().height, w: e.getBoundingClientRect().width, f: parseFloat(getComputedStyle(e).fontSize), tag: e.tagName, type: e.type }))
      .filter(x => (x.tag !== 'INPUT' || true) && (x.h < 44 && !(x.tag === 'INPUT' && x.w >= 24 && x.h >= 24)) || (/INPUT|SELECT|TEXTAREA/.test(x.tag) && x.type !== 'checkbox' && x.f < 16)));
    ok(small.length === 0, 'tap targets ≥ 44 px (checkboxes 24 px in a 44 px row), inputs ≥ 16 px text', small);

    // persistence: what the app writes here. Closing the browser and opening the page again is tested
    // further down, with a real browser profile on disk. (This test browser keeps file:// storage in
    // memory only, and now and then drops it on a reload or a second tab: that is the harness, not the app.)
    const stored = await page.evaluate(() => [JSON.parse(localStorage.getItem('bmn-projector-inventory-v1')).projectors.length, JSON.parse(localStorage.getItem('bmn-projector-inventory-prefs-v1')).width]);
    ok(stored[0] === 3 && stored[1] === '4', 'the inventory and the width are saved in this browser', stored);

    // export JSON and CSV
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#export-json')]);
    const json = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
    ok(json.schema === 'bmn-projector-inventory' && json.projectors.length === 3, 'JSON export has all 3');
    const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('#export-csv')]);
    const csv = fs.readFileSync(await dl2.path(), 'utf8');
    ok(csv.trim().split(/\r\n/).length === 1 + 2 + 2 + 1, 'CSV export: one row per lens', csv.split(/\r\n/).length);

    // edit
    await page.locator('#list .card', { hasText: 'FIXTURE-B' }).getByRole('button', { name: /Edit/ }).click();
    await page.locator('#lenses .lens').nth(0).locator('[data-k=throwMin]').fill('1.2');
    await page.keyboard.press('Enter'); // Enter in a box saves
    ok(has(/4\.80 m/, await page.locator('#list .card', { hasText: 'FIXTURE-B' }).textContent()), 'editing a ratio updates the distance (1.2 × 4 = 4.80 m)');

    // keyboard: Escape closes the dialog and returns focus
    const editBtn = page.locator('#list .card', { hasText: 'FIXTURE-B' }).getByRole('button', { name: /Edit/ });
    await editBtn.focus(); await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(50);
    ok(!(await page.isVisible('#editor')) && await page.evaluate(() => /Edit/.test(document.activeElement.textContent)), 'Escape closes the form, focus returns to Edit');

    // replace import, then screenshot, then delete all
    if (shotsDir && width !== 360) {
      fs.mkdirSync(shotsDir, { recursive: true });
      const sctx = await browser.newContext({ viewport: { width, height: width < 800 ? 844 : 900 }, deviceScaleFactor: 2 });
      const sp = await sctx.newPage();
      await sp.goto(URL_);
      await sp.screenshot({ path: path.join(shotsDir, `empty-${width}.png`), fullPage: true });
      await sp.setInputFiles('#file', { name: 'fixtures.csv', mimeType: 'text/csv', buffer: Buffer.from(FIXTURE_CSV) });
      await sp.fill('#width', '4'); await sp.fill('#avail', '7');
      await sp.waitForTimeout(100);
      await sp.screenshot({ path: path.join(shotsDir, `with-test-data-${width}.png`), fullPage: true });
      await sp.fill('#avail', '');
      await sp.click('.section-head [data-action=add]');
      await sp.screenshot({ path: path.join(shotsDir, `form-${width}.png`) });
      await sctx.close();
    }

    // contrast of small text, day theme
    let low = await lowContrast(page, TEXT_SELECTORS, 4.5);
    ok(low.length === 0, 'small text reaches 4.5:1 on its background (day)', low);

    // night mode: a toggle that wins over the device setting and is remembered
    ok(await page.getAttribute('#theme-toggle', 'aria-pressed') === 'false', 'night mode starts off (device is in light mode)');
    await page.click('#theme-toggle');
    await page.waitForTimeout(300);
    ok(await page.getAttribute('html', 'data-theme') === 'dark' && await page.getAttribute('#theme-toggle', 'aria-pressed') === 'true', 'Night mode switches the theme');
    ok(await page.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(7, 11, 34)', 'night page colour is the brand navy-950');
    low = await lowContrast(page, TEXT_SELECTORS, 4.5);
    ok(low.length === 0, 'small text reaches 4.5:1 on its background (night)', low);
    ok(await page.evaluate(() => JSON.parse(localStorage.getItem('bmn-projector-inventory-prefs-v1')).theme) === 'dark', 'night mode is saved in this browser');
    await page.click('#theme-toggle');
    ok(await page.getAttribute('html', 'data-theme') === 'light' && await page.getAttribute('#theme-toggle', 'aria-pressed') === 'false', 'and switches back');

    if (width < 800) { // phones: the picture width stays in reach once "Your screen" scrolls away
      await page.locator('#list-title').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => !document.getElementById('minibar').hidden, null, { timeout: 3000 }).catch(() => {});
      ok(await page.isVisible('#minibar') && has(/4\.00 m/, await page.textContent('#minibar-text')), 'phone bar shows the picture width when the screen panel is off screen');
      await page.click('#minibar-change');
      await page.waitForTimeout(600);
      ok(await page.evaluate(() => document.activeElement.id) === 'width', 'Change takes you to the width box');
    } else {
      ok(await page.evaluate(() => document.querySelector('.layout__side').classList.contains('is-sticky')), 'desktop: the screen panel stays in view (it fits the window)');
    }

    // in-page confirm: Cancel keeps everything, Delete removes one
    await page.click('#clear-all');
    ok(await page.isVisible('#confirm') && await page.evaluate(() => document.activeElement.id) === 'confirm-no', 'Delete all asks first, with focus on Cancel');
    await page.click('#confirm-no');
    ok(await page.locator('#list .card').count() === 3 && !(await page.isVisible('#confirm')), 'Cancel keeps all 3');
    await page.locator('#list .card', { hasText: 'FIXTURE-B' }).getByRole('button', { name: /Delete/ }).click();
    await page.keyboard.press('Escape');
    ok(await page.locator('#list .card').count() === 3, 'Escape on the confirm box cancels too');
    await page.locator('#list .card', { hasText: 'FIXTURE-B' }).getByRole('button', { name: /Delete/ }).click();
    await page.click('#confirm-yes');
    ok(await page.locator('#list .card').count() === 2 && has(/Deleted Testco FIXTURE-B/, await page.textContent('#manage-msg')), 'Delete removes one projector');
    // replace import: chosen in the import box, asks first, then swaps the list
    await page.locator('#manage-title').scrollIntoViewIfNeeded();
    await page.click('.panel [data-action=import]');
    ok(await page.isVisible('#importer') && await page.evaluate(() => document.activeElement.id) === 'choose-file', 'Import opens the import box');
    await page.click('label[for=im-replace]');
    await page.setInputFiles('#file', { name: 'fixtures.csv', mimeType: 'text/csv', buffer: Buffer.from(FIXTURE_CSV) });
    await page.click('#confirm-yes');
    ok(await page.locator('#list .card').count() === 2 && has(/2 new/, await page.textContent('#manage-msg')) && !(await page.isVisible('#importer')), 'Replace import asks, then replaces the list');
    await page.click('.panel [data-action=import]'); await page.click('label[for=im-merge]'); await page.click('#close-import');
    await page.click('#clear-all');
    await page.click('#confirm-yes');
    ok(await page.locator('#list .card').count() === 0 && await page.isVisible('#empty-banner'), 'Delete all empties it and the banner returns');
    ok(errors.length === 0, 'no console errors', errors);
    await ctx.close();
  }

  /* ---------- 2b. tablet and small-laptop layouts: no sideways scroll, nothing overlapping the header ---------- */
  for (const width of [768, 1024, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(URL_);
    await page.setInputFiles('#file', { name: 'fixtures.csv', mimeType: 'text/csv', buffer: Buffer.from(FIXTURE_CSV) });
    await page.click('#preset-yard');
    await page.fill('#avail', '7');
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(ov <= 0 && errors.length === 0, `${width}px: no sideways scroll, no errors`, { ov, errors });
    const clash = await page.evaluate(() => {
      const r = e => e.getBoundingClientRect(), a = r(document.getElementById('theme-toggle')), b = r(document.querySelector('.brandline'));
      return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom) && b.width > 0;
    });
    ok(!clash, `${width}px: Night mode button clear of the brand line`);
    await ctx.close();
  }

  /* ---------- 2c. close the browser, open the page again: a real profile on disk, as a phone ---------- */
  console.log('Closing the browser and opening the page again');
  {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bmn-profile-'));
    const opts = { viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true };
    const open = async () => { const c = await chromium.launchPersistentContext(dir, opts); const p = c.pages()[0] || await c.newPage(); await p.goto(URL_); return [c, p]; };
    let [ctx, page] = await open();
    await page.setInputFiles('#file', { name: 'fixtures.csv', mimeType: 'text/csv', buffer: Buffer.from(FIXTURE_CSV) });
    await page.waitForFunction(() => document.querySelectorAll('#list .card').length === 2, null, { timeout: 5000 }).catch(() => {});
    await page.fill('#width', '4');
    await page.click('label[for=u-ft]');
    await page.click('#theme-toggle');
    await ctx.close();
    [ctx, page] = await open();
    ok(await page.locator('#list .card').count() === 2, 'the inventory is still there');
    ok(await page.inputValue('#width') === '13.12' && await page.isChecked('#u-ft'), 'so are the width and the unit (4 m shown as 13.12 ft)', await page.inputValue('#width'));
    ok(await page.getAttribute('html', 'data-theme') === 'dark' && await page.getAttribute('#theme-toggle', 'aria-pressed') === 'true', 'night mode is remembered');
    await page.click('#theme-toggle');
    await ctx.close();
    [ctx, page] = await open();
    ok(await page.getAttribute('html', 'data-theme') === 'light', 'and so is switching it back off');
    await ctx.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }

  /* ---------- 3. the portable single file, as a preview would load it ---------- */
  if (fs.existsSync(PORTABLE)) {
    console.log('Portable file, alone in an empty folder');
    const lone = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bmn-alone-')), 'bmn-projector-inventory.html');
    fs.copyFileSync(PORTABLE, lone);
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    const outside = [], errors = [];
    page.on('request', r => { const u = r.url(); if (!u.startsWith('file://' + lone) && !has(/^(data|blob):/, u)) outside.push(u); });
    page.on('requestfailed', r => outside.push('failed: ' + r.url()));
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('file://' + lone);
    await page.evaluate(() => document.fonts.ready);
    const look = await page.evaluate(() => ({
      header: getComputedStyle(document.querySelector('.hero')).backgroundImage,
      h1colour: getComputedStyle(document.querySelector('h1')).color,
      h1font: getComputedStyle(document.querySelector('h1')).fontFamily,
      fraunces: document.fonts.check('700 20px Fraunces'),
      sans: document.fonts.check('400 16px "Source Sans 3"'),
      script: typeof window.BMNInv,
      diagHidden: getComputedStyle(document.getElementById('diag-field')).display === 'none',
    }));
    ok(has(/gradient/, look.header) && look.h1colour === 'rgb(255, 255, 255)', 'styles are applied (navy hero, white heading)', look);
    ok(look.fraunces && look.sans, 'brand fonts load from inside the file', look);
    ok(look.script === 'object' && look.diagHidden, 'script runs');
    await page.fill('#width', '4');
    await page.setInputFiles('#file', { name: 'fixtures.csv', mimeType: 'text/csv', buffer: Buffer.from(FIXTURE_CSV) });
    await page.waitForFunction(() => /Imported|Nothing/.test(document.getElementById('manage-msg').textContent), null, { timeout: 5000 }).catch(() => {}); // the file is read asynchronously
    ok(has(/6\.00 m to 8\.00 m/, await page.textContent('#list')), 'import and calculation work');
    ok(outside.length === 0, 'no requests for any other file or the network', outside);
    ok(errors.length === 0, 'no console errors', errors);
    await ctx.close();

    console.log('Portable file inside a strict sandboxed frame (scripts only: no storage, no popups)');
    const ctx2 = await browser.newContext({ viewport: { width: 420, height: 900 } });
    const host = await ctx2.newPage();
    const errs2 = [];
    host.on('pageerror', e => errs2.push(e.message));
    host.on('dialog', d => { errs2.push('native ' + d.type() + ' box used'); d.dismiss(); });
    await host.setContent('<iframe id="pv" sandbox="allow-scripts" style="width:390px;height:860px;border:0"></iframe>');
    await host.evaluate(h => { document.getElementById('pv').srcdoc = h; }, fs.readFileSync(PORTABLE, 'utf8'));
    await host.waitForFunction(() => document.getElementById('pv').contentDocument === null); // cross-origin: sandboxed
    let fr;
    for (let i = 0; i < 50 && !fr; i++) { fr = host.frames().find(f => f !== host.mainFrame()); if (!fr) await host.waitForTimeout(100); }
    await fr.waitForSelector('#result-count:not(:empty)', { state: 'attached' }); // the app has run (the list itself is hidden while empty)
    ok(await fr.isVisible('#storage-warn'), 'says plainly that the preview cannot save, and to export');
    ok(await fr.evaluate(() => /gradient/.test(getComputedStyle(document.querySelector('.hero')).backgroundImage)), 'styled inside the frame');
    await fr.click('#empty-banner [data-action=add]');
    await fr.fill('#f-make', 'Testco'); await fr.fill('#f-model', 'FRAME-1');
    const l = fr.locator('#lenses .lens').nth(0);
    await l.locator('[data-k=throwMin]').fill('1.2'); await l.locator('[data-k=throwMax]').fill('1.8');
    await fr.click('#save-btn');
    await fr.fill('#width', '5');
    ok(has(/6\.00 m to 9\.00 m/, await fr.textContent('#list')), 'add a projector and calculate (1.2–1.8 × 5 m = 6–9 m)');
    await fr.click('label[for=u-ft]');
    ok(has(/19\.7 ft to 29\.5 ft/, await fr.textContent('#list')), 'feet work');
    await fr.setInputFiles('#file', { name: 'fixtures.csv', mimeType: 'text/csv', buffer: Buffer.from(FIXTURE_CSV) });
    await fr.waitForFunction(() => /Imported|Nothing/.test(document.getElementById('manage-msg').textContent), null, { timeout: 5000 }).catch(() => {});
    ok(await fr.locator('#list .card').count() === 3, 'import works', await fr.textContent('#manage-msg'));
    await fr.locator('#list .card', { hasText: 'FRAME-1' }).getByRole('button', { name: /Delete/ }).click();
    await fr.click('#confirm-yes');
    ok(await fr.locator('#list .card').count() === 2, 'delete works without browser popups');
    await fr.click('#clear-all'); await fr.click('#confirm-yes');
    ok(await fr.locator('#list .card').count() === 0, 'Delete all works without browser popups');
    ok(errs2.length === 0, 'no script errors or native popups', errs2);
    if (shotsDir) await host.screenshot({ path: path.join(shotsDir, 'sandboxed-preview-390.png') });
    await ctx2.close();
  } else {
    console.log('(portable file not built: run node projector-inventory/build-standalone.cjs to test it too)');
  }

  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
