// Sticky booking bar probe (pass 67): on each page at a phone width, is the bar
// out of the way where it should be, and back where it should be?
//
//   node tools/probe-stickybar.mjs                          # every page at 390 and 390x664
//   node tools/probe-stickybar.mjs --pages packages,package-dive-in --widths 360,390
//   node tools/probe-stickybar.mjs --widths 360x640,375x667,393x659   # width x height
//   node tools/probe-stickybar.mjs --root dist --json       # the npm run build output
//
// Per page:
//   load    Is the bar on screen right after load? It should be hidden when the
//           hero has its own button (two identical red buttons on one screen,
//           and at 360 px the bar covers the hero's) or when another element
//           below is already on screen; shown otherwise. When it is hidden for
//           the hero's button, that button has to be on the first screen, or the
//           page opens with no button at all (pass 67: checked at 390x664, the
//           part of an iPhone 12-14 screen Safari shows with its bars, because
//           the full device heights in tools/lib.mjs hide this).
//   targets Is it hidden while #book, #quote, a .ticket, the .bmn-booking box or
//           any [data-stickybar-hide] element is on screen? Each is checked with
//           its top, its middle and its bottom at mid-screen.
//   gap     Does it come back where none of those is on screen (a page that
//           hides it for good has lost it)?
//   focus   Can a hidden bar still take keyboard focus (needs inert or
//           visibility:hidden)?
// Output: a table, and .loop/probe-stickybar/<width>.json (<width>-<root>.json
// with --root). Exit code 1 when a check fails (use --no-fail to skip). The bar
// only exists below 62.5em, so use phone widths.
import fs from 'node:fs';
import path from 'node:path';
import { serve, siteRoot, launch, newMobileContext, pickPages, parseArgs, OUT, ensureDir, SITE } from './lib.mjs';

const args = parseArgs();
const pages = pickPages(args.pages || args._[0]);
// a width (its height from VIEWPORTS in lib.mjs) or width x height, e.g. 390x664
const widths = String(args.widths || args.width || '390,390x664').split(',').map(t => t.trim()).filter(Boolean);
const root = siteRoot(args);
const WAIT = Number(args.wait || 500); // after each scroll: observer callbacks plus the bar's 220ms slide

// In the page: the hero, its buttons and the elements the bar should make way for.
function facts() {
  const visible = el => {
    if (!el || el.closest('[hidden]')) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  // "#book", or the tag plus its telling classes: "section.pd-hero", not "section.bmn-section.bmn-section--dark"
  const name = el => {
    if (el.id) return `#${el.id}`;
    const cls = [...el.classList], own = cls.filter(c => !/^bmn-(section|container)/.test(c));
    return el.tagName.toLowerCase() + (own.length ? own : cls).slice(0, 2).map(c => `.${c}`).join('');
  };
  const span = el => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY) }; };
  const bar = document.querySelector('.bmn-stickybar');
  const isHero = s => [...s.classList].some(c => c === 'hero' || /-hero$/.test(c));
  const hero = [...document.querySelectorAll('section')].find(isHero) || (document.querySelector('main') || document.body).querySelector('section');
  const ctas = hero ? [...hero.querySelectorAll('a.bmn-btn, button.bmn-btn')].filter(visible)
    .map(b => ({ text: (b.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 48), ...span(b) })) : [];
  const targets = [];
  const seen = new Set();
  for (const q of ['#book', '#quote', '.ticket', '.bmn-booking', '[data-stickybar-hide]']) {
    for (const el of document.querySelectorAll(q)) {
      if (seen.has(el) || !visible(el) || (bar && bar.contains(el))) continue;
      seen.add(el);
      el.setAttribute('data-probe-target', String(targets.length));
      targets.push({ i: targets.length, group: q, name: name(el), marked: el.hasAttribute('data-stickybar-hide'), ...span(el) });
    }
  }
  return {
    vh: innerHeight, docH: document.documentElement.scrollHeight, hasBar: !!bar,
    hero: hero ? { name: name(hero), marked: hero.hasAttribute('data-stickybar-hide'), ...span(hero) } : null, ctas, targets,
  };
}

// In the page: where the bar is, and whether a hidden bar can still be focused.
function barState() {
  const bar = document.querySelector('.bmn-stickybar');
  if (!bar) return null;
  const cs = getComputedStyle(bar);
  const r = bar.getBoundingClientRect();
  const shown = cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05 && r.height > 0 && r.top < innerHeight - 2;
  let focusable = null;
  if (!shown && cs.display !== 'none') {
    const f = bar.querySelector('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (f) {
      f.focus({ preventScroll: true });
      focusable = document.activeElement === f;
      f.blur();
    }
  }
  return { shown, top: Math.round(r.top), h: Math.round(r.height), dataHidden: bar.getAttribute('data-hidden'), inert: bar.inert, focusable };
}

async function probe(browser, url, file, width) {
  const [w, h] = String(width).split('x').map(Number);
  const ctx = await newMobileContext(browser, w, h ? { viewport: { width: w, height: h } } : {});
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message.slice(0, 160)));
  const out = { page: file, width, fails: [], warns: [], errors };
  try {
    await page.goto(`${url}/${file}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForTimeout(WAIT + 300);
    const f = await page.evaluate(facts);
    Object.assign(out, { hero: f.hero, ctas: f.ctas, targets: f.targets.map(({ i, ...t }) => t) });
    const load = await page.evaluate(barState);
    out.load = load;
    if (!f.hasBar || !load) { out.noBar = true; return out; }
    if (load.h === 0 || (load.shown === false && load.top === 0)) out.warns.push('bar has no size here (display:none at this width?)');
    const scrollTo = async y => {
      await page.evaluate(top => window.scrollTo({ top, left: 0, behavior: 'instant' }), y);
      await page.waitForTimeout(WAIT);
    };
    const onScreen = i => page.evaluate(k => {
      const el = document.querySelector(`[data-probe-target="${k}"]`);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight;
    }, i);
    const noteFocus = (st, where) => { if (st && !st.shown && st.focusable) out.fails.push(`${where}: the hidden bar can still take keyboard focus (needs inert or visibility:hidden)`); };

    // 1. on load
    const firstScreen = f.targets.filter(t => t.top < f.vh && t.bottom > 0);
    const heroCta = f.ctas[0]; // the hero section is the target, so any button in it counts, even one below the fold
    const expectHidden = !!heroCta || firstScreen.length > 0;
    const why = heroCta ? `hero button "${heroCta.text}" at y ${heroCta.top}-${heroCta.bottom}` : firstScreen.length ? `${firstScreen.map(t => t.name).join(', ')} on the first screen` : 'nothing to make way for';
    out.loadExpect = expectHidden ? 'hidden' : 'shown';
    if (load.shown && expectHidden) {
      const covers = heroCta && heroCta.bottom > load.top && heroCta.top < f.vh;
      out.fails.push(`load: bar shown (top ${load.top}) with ${why}${covers ? ', and it covers that button' : ''}`);
    } else if (!load.shown && !expectHidden) out.warns.push(`load: bar hidden with ${why}`);
    // pass 67: hidden for the hero's button, so that button must be on the first screen (else no button at all)
    const others = firstScreen.filter(t => !(f.hero && t.name === f.hero.name && t.top === f.hero.top));   // the hero is a target too
    if (!load.shown && heroCta && !others.length && heroCta.bottom > f.vh) {
      out.fails.push(`first screen: the bar is hidden for the hero button "${heroCta.text}", which ends at y ${heroCta.bottom}, below the ${f.vh}px screen, so the page opens with no button`);
    }
    noteFocus(load, 'load');

    // 2. while each target is on screen
    const maxY = Math.max(0, f.docH - f.vh);
    out.checks = [];
    for (const t of f.targets) {
      const ys = [...new Set([t.top - f.vh / 2, (t.top + t.bottom) / 2 - f.vh / 2, t.bottom - f.vh / 2].map(y => Math.round(Math.min(maxY, Math.max(0, y)))))];
      const res = [];
      for (const y of ys) {
        await scrollTo(y);
        if (!(await onScreen(t.i))) continue;
        const st = await page.evaluate(barState);
        res.push({ y, shown: st.shown });
        noteFocus(st, `${t.name} at y ${y}`);
      }
      const shownAt = res.filter(r => r.shown).map(r => r.y);
      out.checks.push({ target: t.name, group: t.group, marked: t.marked, positions: res.length, shownAt });
      if (shownAt.length) out.fails.push(`${t.name}: bar shown while it is on screen (${shownAt.length}/${res.length} positions, y ${shownAt.join(', ')})`);
    }

    // 3. a stretch with nothing to make way for: the bar should be back
    const busy = [...f.targets.map(t => [t.top, t.bottom]), ...(heroCta && f.hero ? [[f.hero.top, f.hero.bottom]] : [])];
    const free = y => busy.every(([a, b]) => b <= y || a >= y + f.vh);
    const cands = [...busy.map(([, b]) => b + 1), Math.round(maxY / 2), maxY].filter(y => y > 0 && y <= maxY).sort((a, b) => a - b);
    const gapY = cands.find(free);
    if (gapY === undefined) out.gap = null;
    else {
      await scrollTo(gapY);
      const st = await page.evaluate(barState);
      out.gap = { y: gapY, shown: st.shown };
      if (!st.shown) out.fails.push(`gap: bar still hidden at y ${gapY}, where none of its targets is on screen`);
    }
  } catch (e) {
    out.fails.push(`probe crashed: ${e.message.slice(0, 160)}`);
  } finally {
    await ctx.close();
  }
  if (errors.length) out.warns.push(`${errors.length} script error(s): ${errors[0]}`);
  return out;
}

async function pool(items, n, fn) {
  const res = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; res[k] = await fn(items[k]); }
  }));
  return res;
}

const { srv, url } = await serve(0, root);
const browser = await launch();
if (root !== SITE) console.log(`site: ${path.relative(process.cwd(), root) || root}`);
let failed = 0;
const all = [];
for (const w of widths) {
  const results = await pool(pages, Number(args.concurrency || 4), p => probe(browser, url, p, w));
  all.push(...results);
  ensureDir(path.join(OUT, 'probe-stickybar'));
  fs.writeFileSync(path.join(OUT, 'probe-stickybar', `${w}${root === SITE ? '' : `-${path.basename(root)}`}.json`), JSON.stringify(results, null, 2));
  if (args.json) continue;
  console.log(`\nsticky bar @ ${String(w).includes('x') ? w : `${w}px`}`);
  for (const r of results) {
    if (r.noBar) { console.log(`  · ${r.page.padEnd(32)} no bar`); continue; }
    const mark = r.fails.length ? '✗' : '✓';
    const load = r.load ? `load ${r.load.shown ? 'shown' : 'hidden'} (expected ${r.loadExpect})` : 'load ?';
    const tg = (r.checks || []).map(c => `${c.target} ${c.shownAt.length ? `SHOWN ${c.shownAt.length}/${c.positions}` : `hidden ${c.positions}/${c.positions}`}`).join(', ');
    const gap = r.gap ? `gap ${r.gap.shown ? 'shown' : 'HIDDEN'}` : 'no gap';
    console.log(`  ${mark} ${r.page.padEnd(32)} ${load}; ${tg || 'no targets'}; ${gap}`);
    for (const m of r.fails) console.log(`      ✗ ${m}`);
    for (const m of r.warns) console.log(`      · ${m}`);
  }
  const bad = results.filter(r => r.fails.length).length;
  failed += bad;
  console.log(`  ${results.length} pages: ${results.filter(r => !r.noBar && !r.fails.length).length} ok, ${bad} with failures, ${results.filter(r => r.noBar).length} without a bar`);
}
if (args.json) console.log(JSON.stringify(all, null, 2));
await browser.close();
srv.close();
console.log(`\ndetails: ${path.relative(process.cwd(), path.join(OUT, 'probe-stickybar'))}/<width>.json`);
if (failed && !args['no-fail']) process.exitCode = 1;
