// Journeys (pass 68, FOUND-3): from each landing page to its goal, as lab numbers.
//
//   npm run journeys                      # 12 landings at 360x640, 390x844 and 1440x789
//   npm run journeys -- --pages packages,schools --sizes 390x844
//   npm run journeys -- --root dist --json
//
// Booking landings (home, packages, the five package pages, book-now): the goal
// is the calendar slot, [data-integration="amelia"]. Quote landings (schools,
// corporate, large-events, contact): the goal is the button that opens the
// quote form, [data-sophiie-form]. Every fold is left in its default state.
//
// Per landing and window:
//   block   how many windows down the goal's section starts (#book or #quote).
//           This is the number the pass 68 scan took by hand: packages 12.57
//           and Dive-In 6.35 at 390x844.
//   goal    how many windows down the goal itself starts (the slot is a little
//           below the top of #book; the scan's "about 19" for schools is the button).
//   taps    the fewest taps, from the top of the landing, that bring the goal on
//           screen: 0 when it is there on load; 1 when a control on the first
//           screen does it; otherwise the landing's `path` below is replayed and
//           counted. "On screen" means at least half of the goal sits between a
//           fixed header and a fixed bottom bar.
//   words   words of rendered text in <main> that end above the goal.
//   page    the page's height in windows.
// One window is one window height. Nothing here is a conversion figure.
import { serve, siteRoot, launch, newMobileContext, parseArgs } from './lib.mjs';

export const SIZES = ['360x640', '390x844', '1440x789'];
export const LANDINGS = [
  { page: 'home-a.html', kind: 'book' },
  { page: 'packages.html', kind: 'book' },
  { page: 'package-cushioned-comfort.html', kind: 'book' },
  { page: 'package-detail.html', kind: 'book' },
  { page: 'package-dive-in.html', kind: 'book' },
  { page: 'package-luxury-picnic.html', kind: 'book' },
  { page: 'package-platinum.html', kind: 'book' },
  { page: 'book-now.html', kind: 'book' },
  { page: 'schools.html', kind: 'quote' },
  { page: 'corporate.html', kind: 'quote' },
  { page: 'large-events.html', kind: 'quote' },
  // contact's first screen asks who is writing; the school route is the first one offered
  { page: 'contact.html', kind: 'quote', path: ['#picker button[data-route="school"]', '#route-school a[href="#quote"]'] },
];
const GOAL = { book: '[data-integration="amelia"]', quote: '[data-sophiie-form]' };
const BLOCK = { book: '#book', quote: '#quote' };

// ---- in the page ---------------------------------------------------------------
function measureInPage({ goalSel, blockSel }) {
  const vis = el => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const goal = [...document.querySelectorAll(goalSel)].find(vis);
  if (!goal) return { error: `no visible ${goalSel}` };
  const top = el => el.getBoundingClientRect().top + scrollY;
  const goalTop = top(goal);
  const block = document.querySelector(blockSel);
  const main = document.querySelector('main') || document.body;
  let words = 0;
  const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue.trim();
    if (!t) continue;
    const p = n.parentElement;
    if (!p || p.closest('script,style,template,noscript')) continue;
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) continue;                 // not rendered, or screen-reader-only
    if (getComputedStyle(p).visibility === 'hidden') continue;
    if (r.bottom + scrollY <= goalTop + 1) words += t.split(/\s+/).length;
  }
  return {
    goalTop: Math.round(goalTop), goalH: Math.round(goal.getBoundingClientRect().height), goalW: Math.round(goal.getBoundingClientRect().width),
    blockTop: block ? Math.round(top(block)) : null, blockHoldsGoal: !!(block && block.contains(goal)),
    pageH: document.documentElement.scrollHeight, vh: innerHeight, words,
  };
}
function goalOnScreen(goalSel) {
  const vis = el => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const goal = [...document.querySelectorAll(goalSel)].find(vis);
  if (!goal) return false;
  const r = goal.getBoundingClientRect();
  let topEdge = 0, bottomEdge = innerHeight;
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if ((cs.position !== 'fixed' && cs.position !== 'sticky') || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
    const b = el.getBoundingClientRect();
    if (b.width < innerWidth * 0.8 || b.height < 20 || b.height > innerHeight * 0.4) continue;   // full-width bars only
    if (el.contains(goal)) continue;
    if (b.top <= 1 && b.bottom > topEdge) topEdge = b.bottom;
    if (b.bottom >= innerHeight - 1 && b.top < bottomEdge && b.top > innerHeight * 0.5) bottomEdge = b.top;
  }
  const shown = Math.min(r.bottom, bottomEdge) - Math.max(r.top, topEdge);
  return shown >= r.height / 2;
}
// controls a visitor can tap on the first screen without scrolling: in-page links first
function firstScreenControls(goalSel) {
  const goal = [...document.querySelectorAll(goalSel)].find(el => el.getClientRects().length > 0);
  const out = [];
  const all = [...document.querySelectorAll('a[href^="#"]')];
  all.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || getComputedStyle(el).visibility === 'hidden') return;
    const hit = document.elementFromPoint(Math.min(innerWidth - 1, r.left + r.width / 2), r.top + r.height / 2);
    if (!hit || !(el === hit || el.contains(hit) || hit.contains(el))) return;                       // covered by something else
    const id = decodeURIComponent(el.getAttribute('href').slice(1));
    const target = id && document.getElementById(id);
    if (!target || !goal) return;
    // a link "leads" when its target holds the goal or starts less than one window above it (home's #book is the ticket's stub)
    const gap = goal.getBoundingClientRect().top - target.getBoundingClientRect().top;
    out.push({ i, label: (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40), href: el.getAttribute('href'), leads: target === goal || target.contains(goal) || (gap >= 0 && gap < innerHeight) });
  });
  return out.sort((a, b) => Number(b.leads) - Number(a.leads));
}

async function still(page) {
  let last = -1, same = 0;
  for (let i = 0; i < 80; i++) {
    const y = await page.evaluate(() => Math.round(scrollY)).catch(() => -2);
    if (y === last) { if (++same >= 3) break; } else same = 0;
    last = y;
    await page.waitForTimeout(50);
  }
}
async function toTop(page) { await page.evaluate(() => scrollTo({ top: 0, left: 0, behavior: 'instant' })); await page.waitForTimeout(60); }

async function oneJourney(browser, url, landing, size) {
  const [w, h] = size.split('x').map(Number);
  const ctx = await newMobileContext(browser, w, { viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  const sel = { goalSel: GOAL[landing.kind], blockSel: BLOCK[landing.kind] };
  const row = { page: landing.page, kind: landing.kind, size };
  try {
    await page.goto(`${url}/${landing.page}`, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await page.waitForTimeout(450);                                  // the deferred site script has run
    const m = await page.evaluate(measureInPage, sel);
    if (m.error) throw new Error(m.error);
    Object.assign(row, {
      block: m.blockTop == null ? null : +(m.blockTop / m.vh).toFixed(2), goal: +(m.goalTop / m.vh).toFixed(2),
      words: m.words, pageScreens: +(m.pageH / m.vh).toFixed(2), goalWidth: m.goalW,
      blockTop: m.blockTop, goalTop: m.goalTop, blockHoldsGoal: m.blockHoldsGoal,
    });
    const tap = async loc => { if (w < 768) await loc.tap({ timeout: 4000 }); else await loc.click({ timeout: 4000 }); await still(page); };
    // 0 taps
    if (await page.evaluate(goalOnScreen, sel.goalSel)) { row.taps = 0; row.via = 'on screen at load'; }
    // 1 tap: any in-page link on the first screen
    if (row.taps == null) {
      const controls = await page.evaluate(firstScreenControls, sel.goalSel);
      for (const c of controls.filter(c => c.leads).slice(0, 4)) {
        await toTop(page);
        try { await tap(page.locator('a[href^="#"]').nth(c.i)); } catch { continue; }
        if (await page.evaluate(goalOnScreen, sel.goalSel)) { row.taps = 1; row.via = `${c.label || c.href} (${c.href})`; break; }
      }
    }
    // more: the landing's given path
    if (row.taps == null && landing.path) {
      await page.goto(`${url}/${landing.page}`, { waitUntil: 'load' });
      await page.waitForTimeout(450);
      let n = 0, ok = true;
      for (const s of landing.path) {
        const loc = page.locator(s).filter({ visible: true }).first();
        try { await tap(loc); n++; } catch { ok = false; break; }
        if (await page.evaluate(goalOnScreen, sel.goalSel)) break;
      }
      if (ok && await page.evaluate(goalOnScreen, sel.goalSel)) { row.taps = n; row.via = `path: ${landing.path.slice(0, n).join(' > ')}`; }
    }
    if (row.taps == null) { row.taps = null; row.via = 'no control on the first screen brings the goal on screen: scroll'; }
  } catch (e) { row.error = e.message.slice(0, 160); }
  await ctx.close();
  return row;
}

export async function runJourneys({ pages, sizes = SIZES, root, concurrency = 6 } = {}) {
  const landings = LANDINGS.filter(l => !pages || pages.includes(l.page));
  const { srv, url } = await serve(0, root);
  const browser = await launch();
  const jobs = landings.flatMap(l => sizes.map(s => ({ l, s })));
  const rows = new Array(jobs.length);
  let i = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (i < jobs.length) { const k = i++; rows[k] = await oneJourney(browser, url, jobs[k].l, jobs[k].s); }
  }));
  await browser.close();
  srv.close();
  return rows;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = parseArgs();
  const t0 = Date.now();
  const pages = args.pages && args.pages !== true ? String(args.pages).split(',').map(s => s.trim()).map(s => s.endsWith('.html') ? s : `${s}.html`) : undefined;
  const sizes = args.sizes && args.sizes !== true ? String(args.sizes).split(',') : SIZES;
  const rows = await runJourneys({ pages, sizes, root: siteRoot(args) });
  if (args.json) console.log(JSON.stringify(rows, null, 1));
  else {
    console.log('lab numbers: windows down and taps on a test screen, not bookings or enquiries\n');
    console.log(`${'landing'.padEnd(32)}${'window'.padEnd(10)}${'taps'.padStart(5)}${'block'.padStart(8)}${'goal'.padStart(8)}${'words'.padStart(7)}${'page'.padStart(8)}  how`);
    for (const r of rows) {
      if (r.error) { console.log(`${r.page.padEnd(32)}${r.size.padEnd(10)}  ✗ ${r.error}`); continue; }
      console.log(`${r.page.padEnd(32)}${r.size.padEnd(10)}${String(r.taps ?? '-').padStart(5)}${String(r.block?.toFixed(2) ?? '-').padStart(8)}${r.goal.toFixed(2).padStart(8)}${String(r.words).padStart(7)}${r.pageScreens.toFixed(2).padStart(8)}  ${r.via}`);
    }
    console.log(`\n${rows.length} journeys in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  if (rows.some(r => r.error)) process.exitCode = 1;
}
