// Composition measure (pass 68, DESK-1 parts a and b): where things sit in real
// browser windows above phone width. The loop could only see phones; this is
// the "before" and "now" for every desktop and tablet item.
//
//   npm run compose                                # every page, the five deciding windows (15 to 30 s)
//   npm run compose -- --pages packages,book-now   # some pages (about 3 s for one page, 6 s for home's three lanes)
//   npm run compose -- --extra                     # the five extra windows as well (about 30 s)
//   npm run compose -- --windows 1536x730,1280x593 # only these windows (the ones a DESK item names)
//   npm run compose -- --sections                  # also print every section's top and height
//   npm run compose -- --changed                   # print only what differs from the baseline
//   npm run compose -- --root dist                 # measure another folder
//   npm run compose -- --save                      # add what is missing to tools/compose-baseline.json
//
// Windows are real browser windows, not screen sizes: a 1366x768 laptop shows
// 1366x657 of page. Four decide a layout question (1366x657, 1440x789, and
// with touch on 768x1024 and 1024x768); a phone on its side (844x390, touch)
// is measured with them. The extra windows (1536x730, 1920x953, 1280x593,
// and with touch 820x1180 and 1180x820) run only when asked for. Any other
// size works too: 1100x700, or 800x1280t for touch.
//
// Per page and window:
//   screens   page height over window height
//   sideways  px of sideways scroll (0 is the only good answer)
//   header    its height, whether everything in the bar sits on one line with
//             no label wrapped, what it shows (the links or the menu button)
//             and the widest empty stretch of the bar
//   sections  top and height of each block of <main>, and of the footer
//   targets   the thing each page's first screen is for (TARGETS below: the
//             hero button, the price, the calendar slot, ...): its top and
//             bottom, and whether it is in the first screen, cut by its lower
//             edge or below it. Where a sticky bar is showing, the first screen
//             ends at the bar.
// Home is measured once per lane (Home, School, Office): the lane switch
// reorders its sections.
//
// tools/compose-baseline.json is the "before" of pass 68: every page in all
// ten windows, measured before pass 68 touched site/. A number that differs
// from it is printed with the baseline value beside it ("was y=1993-2020
// below"). --save adds pages and windows the baseline does not hold yet and
// never replaces a number (--save --force replaces the ones it measures: only
// to measure a "before" again in a commit of its own, never to make a row look
// better; --note "why" is kept with it). --baseline <file> reads and saves
// another file, e.g. one in .loop/ made just before an item.
//
// This is a measure, not a gate, with three exceptions that fail the run (exit
// code 1; --no-fail turns that off): sideways scroll, a header that is not on
// one line, and a target that can no longer be found. Width use is not
// measured here and is never a pass mark: read the screenshots.
// Output: the table (--json for the numbers), and .loop/compose/compose.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, siteRoot, launch, atRest, pickPages, withLanes, parseArgs, OUT, ROOT, SITE, FIXED_NOW, ensureDir } from './lib.mjs';

export const DECIDING = ['1366x657', '1440x789', '768x1024', '1024x768', '844x390'];
export const EXTRA = ['1536x730', '1920x953', '1280x593', '820x1180', '1180x820'];
const TOUCH = new Set(['768x1024', '1024x768', '844x390', '820x1180', '1180x820']);
export const BASELINE = path.join(ROOT, 'tools', 'compose-baseline.json');

// "1366x657" or "800x1280t" -> { key, width, height, touch }
export function windowOf(spec) {
  const m = String(spec).trim().match(/^(\d+)x(\d+)(t?)$/);
  if (!m) throw new Error(`--windows: "${spec}" is not width x height, e.g. 1366x657 (add t for touch: 800x1280t)`);
  const size = `${m[1]}x${m[2]}`;
  const touch = !!m[3] || TOUCH.has(size);
  return { key: size, width: Number(m[1]), height: Number(m[2]), touch };
}

// What each page's first screen is for. `sel` takes the first visible match;
// `items` counts how many of a list are whole in the first screen. Every page
// also gets its h1 and its hero buttons (HERO, below).
const PKG_PAGE = [{ name: 'price', sel: '.pd-price strong' }];
const TARGETS = {
  'home-a.html': [{ name: 'lead', sel: '.hero__lead' }, { name: 'booking or quote box', sel: '#stage .panel' }, { name: 'slot', sel: '#stage .panel .bmn-slot' }],
  'packages.html': [{ name: 'From $350', sel: '.pk-hero__from strong' }, { name: 'first package name', sel: '#packages .bmn-pkg__name' }, { name: 'first package price', sel: '#packages .bmn-pkg__price' }],
  'package-detail.html': PKG_PAGE, 'package-cushioned-comfort.html': PKG_PAGE, 'package-platinum.html': PKG_PAGE,
  'package-dive-in.html': PKG_PAGE, 'package-luxury-picnic.html': PKG_PAGE,
  'book-now.html': [{ name: 'package list', sel: '.bk-picks', items: '.bk-pick' }, { name: 'booking box', sel: '#book' }, { name: 'calendar slot', sel: '#amelia-slot' }],
  'faq.html': [{ name: 'search field', sel: '#faq-q' }],
  'terms.html': [{ name: 'first clause heading', sel: '.tc-clause h2' }],
  'testimonials.html': [{ name: 'reviews', sel: '#tm-grid', items: '.tm-card' }],
};
const HERO = [{ name: 'h1', sel: 'main h1', optional: true }, { name: 'hero button', hero: 'first', optional: true }, { name: 'hero buttons', hero: 'all', optional: true }];
export function targetsFor(state) {
  return [...HERO, ...(TARGETS[state.split('?')[0]] || [])];
}

// In the page.
function measure({ targets }) {
  const R = Math.round;
  const vh = innerHeight;
  const shown = el => {
    if (!el || !el.isConnected) return false;
    if (!el.checkVisibility({ visibilityProperty: true })) return false;   // display:none, visibility:hidden, inside a closed fold
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const span = el => { const r = el.getBoundingClientRect(); return { top: R(r.top + scrollY), bottom: R(r.bottom + scrollY) }; };
  const words = el => (el.textContent || '').replace(/\s+/g, ' ').trim();   // textContent: innerText would follow text-transform

  // The first screen ends at the window's lower edge, or at a sticky bar that is showing.
  let fold = vh;
  const bar = document.querySelector('.bmn-stickybar');
  if (bar && shown(bar) && bar.getAttribute('data-hidden') !== 'true' && parseFloat(getComputedStyle(bar).opacity) > 0.05) {
    const r = bar.getBoundingClientRect();
    if (r.top < vh - 2 && r.bottom > vh - 2) fold = R(r.top);
  }
  const where = s => (s.top >= fold ? 'below' : s.bottom > fold ? 'cut' : 'in');

  // ---- header
  const nav = document.querySelector('header.bmn-nav');
  let header = null;
  if (nav && shown(nav)) {
    const inner = nav.querySelector('.bmn-nav__inner') || nav;
    const links = inner.querySelector('.bmn-nav__links');
    const toggle = inner.querySelector('.bmn-nav__toggle');
    // what sits in the bar: the brand, each link (or the menu button), the phone number, the button
    const items = [];
    for (const el of inner.children) {
      if (!shown(el)) continue;
      if (el === links) items.push(...[...el.children].filter(shown));
      else items.push(el);
    }
    // lines of text in a label: rects of its text nodes, grouped into rows that do not overlap
    const lines = el => {
      const rects = [];
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.nodeValue.trim() || !shown(n.parentElement)) continue;
        if (n.parentElement.closest('.bmn-sr, .sr-only, .bmn-nav__sub')) continue;   // read-aloud text and the drop-down list
        const cs = getComputedStyle(n.parentElement);
        if (cs.position === 'absolute' && parseFloat(cs.width) <= 1) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        rects.push(...[...range.getClientRects()].filter(r => r.width > 0 && r.height > 0));
      }
      rects.sort((a, b) => a.top - b.top);
      let n = 0, end = -Infinity;
      for (const r of rects) { if (r.top >= end - 1) n++; end = Math.max(end, r.bottom); }
      return n;
    };
    const boxes = items.map(el => el.getBoundingClientRect());
    const sameBand = boxes.length ? Math.max(...boxes.map(b => b.top)) < Math.min(...boxes.map(b => b.bottom)) : true;
    const brand = inner.querySelector('.bmn-nav__brand');
    const wrapped = items.filter(el => el !== brand && lines(el) > 1).map(el => words(el).slice(0, 30));
    const sorted = [...boxes].sort((a, b) => a.left - b.left);
    let gap = 0;
    for (let i = 1; i < sorted.length; i++) gap = Math.max(gap, sorted[i].left - sorted[i - 1].right);
    header = {
      h: R(nav.getBoundingClientRect().height),
      oneLine: sameBand && !wrapped.length,
      shows: links && shown(links) ? 'links' : toggle && shown(toggle) ? 'menu button' : 'neither',
      gap: R(gap),
    };
    if (wrapped.length) header.wrapped = wrapped;
    if (!sameBand) header.rows = 'the bar wraps to a second row';
  }

  // ---- sections of <main>, in the order they sit on screen, then the footer
  const main = document.querySelector('main');
  const label = el => {
    if (el.id) return `#${el.id}`;
    const h = el.querySelector('h1, h2, h3');
    const cls = [...el.classList], own = cls.filter(c => !/^bmn-(section|container)/.test(c));
    const tag = el.tagName.toLowerCase() + (own.length ? own : cls).slice(0, 2).map(c => `.${c}`).join('');
    return h && shown(h) ? `${tag} "${words(h).slice(0, 36)}"` : tag;
  };
  const blocks = [...(main ? main.children : [])].filter(el => !/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName) && shown(el));
  const footer = document.querySelector('footer.bmn-footer') || document.querySelector('footer');
  if (footer && shown(footer)) blocks.push(footer);
  const seen = new Map();
  const sections = blocks.map(el => ({ el, s: span(el) })).sort((a, b) => a.s.top - b.s.top).map(({ el, s }) => {
    let name = el === footer ? 'footer' : label(el);
    const n = (seen.get(name) || 0) + 1;
    seen.set(name, n);
    if (n > 1) name += ` (${n})`;
    return { name, top: s.top, h: R(el.getBoundingClientRect().height) };
  });

  // ---- first-screen targets
  const isHero = s => [...s.classList].some(c => c === 'hero' || /-hero$/.test(c));
  const hero = [...document.querySelectorAll('main section')].find(isHero) || (main && main.querySelector('section'));
  const heroButtons = () => {
    if (!hero) return [];
    for (const row of hero.querySelectorAll('.bmn-btn-row')) {
      const b = [...row.querySelectorAll('a.bmn-btn, button.bmn-btn')].filter(shown);
      if (b.length) return b;
    }
    return [];
  };
  const found = [];
  for (const t of targets) {
    let els = t.hero ? heroButtons() : [...document.querySelectorAll(t.sel)].filter(shown);
    if (t.hero === 'all' && els.length < 2) continue;   // one button: "hero button" already says it
    if (!els.length) { if (!t.optional) found.push({ name: t.name, missing: true }); continue; }
    if (t.hero !== 'all') els = [els[0]];
    const spans = els.map(span);
    const s = { top: Math.min(...spans.map(x => x.top)), bottom: Math.max(...spans.map(x => x.bottom)) };
    const out = { name: t.name, top: s.top, bottom: s.bottom, at: where(s) };
    if (out.at === 'cut') out.inView = fold - s.top;
    if (t.hero === 'first') out.text = words(els[0]).slice(0, 40);
    if (t.hero === 'all') out.n = els.length;
    if (t.items) {
      const its = [...els[0].querySelectorAll(t.items)].filter(shown).map(span);
      out.items = its.length;
      out.itemsInView = its.filter(x => x.top >= 0 && x.bottom <= fold).length;
      if (its.length) out.firstItemTop = its[0].top;
    }
    found.push(out);
  }

  const docEl = document.documentElement;
  const height = docEl.scrollHeight;
  return {
    height, screens: Math.round(height / vh * 10) / 10,
    sideways: Math.max(docEl.scrollWidth, document.body.scrollWidth) - docEl.clientWidth,
    ...(fold !== vh ? { fold, foldWhy: 'sticky bar showing' } : {}),
    header, sections, targets: found,
  };
}

async function measureOne(ctx, url, state, tries = 2) {
  for (let i = 1; ; i++) {
    const page = await ctx.newPage();
    try {
      await page.goto(`${url}/${state}`, { waitUntil: 'load', timeout: 45000 });
      await atRest(page, { images: false });   // fonts in, the sticky bar in its first state
      return await page.evaluate(measure, { targets: targetsFor(state) });
    } catch (e) {
      if (i >= tries) return { error: e.message.split('\n')[0].slice(0, 160) };
    } finally {
      await page.close();
    }
  }
}

// Run the measure: { "<page state>": { "<window>": {...} } }
export async function runCompose({ pages, windows, root = SITE, concurrency = 4 } = {}) {
  const states = withLanes(pages);
  const { srv, url } = await serve(0, root);
  const browser = await launch({ offline: true });
  const out = Object.fromEntries(states.map(s => [s, {}]));
  try {
    for (const w of windows) {
      const ctx = await browser.newContext({
        viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1, isMobile: w.touch, hasTouch: w.touch,
        locale: 'en-AU', colorScheme: 'light',
      });
      await ctx.clock.setFixedTime(new Date(FIXED_NOW));
      let i = 0;
      await Promise.all(Array.from({ length: Math.min(concurrency, states.length) }, async () => {
        while (i < states.length) { const s = states[i++]; out[s][w.key] = await measureOne(ctx, url, s); }
      }));
      await ctx.close();
    }
  } finally {
    await browser.close();
    srv.close();
  }
  return { chromium: browser.version(), results: out };
}

// ---- the baseline file: one line per number group, so a diff reads well
function stringify(data) {
  const pages = Object.entries(data.pages).map(([state, wins]) => {
    const w = Object.entries(wins).map(([key, m]) => {
      const rows = Object.entries(m).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
      return `   ${JSON.stringify(key)}: {\n${rows.join(',\n')}\n   }`;
    });
    return `  ${JSON.stringify(state)}: {\n${w.join(',\n')}\n  }`;
  });
  const saves = data.saves.map(v => `  ${JSON.stringify(v)}`);
  return `{\n "about": ${JSON.stringify(data.about)},\n "saves": [\n${saves.join(',\n')}\n ],\n "pages": {\n${pages.join(',\n')}\n }\n}\n`;
}
export function readBaseline(file = BASELINE) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
}

// ---- the table
const short = s => s.replace('.html', '').replace('?for=', ' / ');
function line(m, b) {
  const was = (now, old, show = v => v) => (old !== undefined && old !== null && JSON.stringify(old) !== JSON.stringify(now) ? ` (was ${show(old)})` : '');
  const head = [];
  head.push(`${m.screens.toFixed(1)} screens${was(m.screens, b?.screens, v => v.toFixed(1))}`);
  head.push(`sideways ${m.sideways}${was(m.sideways, b?.sideways)}`);
  if (m.header) {
    const hd = h => `${h.h}px ${h.oneLine ? 'one line' : 'NOT one line'}, ${h.shows}, widest gap ${h.gap}`;
    head.push(`header ${hd(m.header)}${b?.header && hd(b.header) !== hd(m.header) ? ` (was ${hd(b.header)})` : ''}`);
  }
  if (m.fold) head.push(`first screen ends at ${m.fold} (sticky bar)`);
  const bt = new Map((b?.targets || []).map(t => [t.name, t]));
  const one = m.targets.find(t => t.name === 'hero button');
  const tg = m.targets.filter(t => !(t.name === 'hero buttons' && one && one.top === t.top && one.bottom === t.bottom)).map(t => {   // side by side: one line says it
    if (t.missing) return `${t.name}: NOT FOUND`;
    const o = bt.get(t.name);
    const pos = x => `y=${x.top}-${x.bottom} ${x.at}`;
    let s = `${t.name}${t.n ? ` (all ${t.n})` : ''}${t.text ? ` "${t.text}"` : ''} ${pos(t)}`;
    if (t.items !== undefined) s += `, ${t.itemsInView} of ${t.items} whole in view`;
    if (t.at === 'cut') s += `, ${t.inView}px in view`;
    if (o && !o.missing && (pos(o) !== pos(t) || o.itemsInView !== t.itemsInView)) s += ` (was ${pos(o)}${o.items !== undefined ? `, ${o.itemsInView} of ${o.items}` : ''})`;
    return s;
  });
  return { head: head.join(' · '), targets: tg };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = parseArgs();
  const pages = pickPages(args.pages || args._[0]);
  const root = siteRoot(args);
  const keys = args.windows && args.windows !== true ? String(args.windows).split(',') : [...DECIDING, ...(args.extra ? EXTRA : [])];
  let windows;
  try { windows = keys.map(windowOf); } catch (e) { console.log(e.message); process.exit(2); }
  const t0 = Date.now();
  const { chromium, results } = await runCompose({ pages, windows, root, concurrency: Number(args.concurrency || 4) });
  const baseFile = args.baseline && args.baseline !== true ? path.resolve(ROOT, String(args.baseline)) : BASELINE;
  const base = readBaseline(baseFile);

  ensureDir(path.join(OUT, 'compose'));
  const outFile = path.join(OUT, 'compose', root === SITE ? 'compose.json' : `compose-${path.basename(root)}.json`);
  fs.writeFileSync(outFile, JSON.stringify({ chromium, root: path.relative(ROOT, root) || '.', windows: windows.map(w => w.key + (w.touch ? ' touch' : '')), pages: results }, null, 1));

  const problems = [];
  let differ = 0, compared = 0;
  if (args.json) console.log(JSON.stringify(results, null, 1));
  if (root !== SITE && !args.json) console.log(`site: ${path.relative(process.cwd(), root) || root}`);
  for (const [state, wins] of Object.entries(results)) {
    let named = false;
    for (const w of windows) {
      const m = wins[w.key];
      const tag = `${short(state)} @${w.key}`;
      if (m.error) { problems.push(`${tag}: could not be measured (${m.error})`); continue; }
      const b = base?.pages?.[state]?.[w.key];
      const changed = !!b && JSON.stringify(b) !== JSON.stringify(m);
      if (b) { compared++; if (changed) differ++; }
      if (m.sideways > 1) problems.push(`${tag}: the page scrolls sideways by ${m.sideways}px`);
      if (m.header && !m.header.oneLine) problems.push(`${tag}: the header is not on one line (${m.header.rows || `wrapped: ${m.header.wrapped.join(', ')}`})`);
      for (const t of m.targets) if (t.missing) problems.push(`${tag}: first-screen target "${t.name}" was not found (has its markup changed? see TARGETS in tools/compose.mjs)`);
      if (args.json || (args.changed && !changed)) continue;
      if (!named) { console.log(`\n${short(state)}`); named = true; }
      const l = line(m, b);
      const pad = ' '.repeat(18);
      console.log(`  ${(w.key + (w.touch ? ' touch' : '')).padEnd(15)} ${l.head}`);
      for (const t of l.targets) console.log(`${pad}${t}`);
      const bs = new Map((b?.sections || []).map(s => [s.name, s]));
      if (args.sections) {
        for (const s of m.sections) {
          const o = bs.get(s.name);
          console.log(`${pad}  ${String(s.top).padStart(6)}  ${String(s.h).padStart(5)}px  ${s.name}${o && (o.h !== s.h || o.top !== s.top) ? `  (was ${o.h}px at ${o.top})` : !o && b ? '  (not in the baseline)' : ''}`);
        }
        for (const o of b?.sections || []) if (!m.sections.some(s => s.name === o.name)) console.log(`${pad}  ${' '.repeat(6)}  ${' '.repeat(5)}    ${o.name}  (in the baseline at ${o.top}, ${o.h}px; not on the page now)`);
      } else if (b) {
        // without --sections, still say which blocks changed height
        const moved = m.sections.filter(s => bs.has(s.name) && bs.get(s.name).h !== s.h).map(s => `${s.name} ${bs.get(s.name).h} to ${s.h}px`);
        const fresh = m.sections.filter(s => !bs.has(s.name)).map(s => s.name);
        const lost = b.sections.filter(o => !m.sections.some(s => s.name === o.name)).map(o => o.name);
        if (moved.length) console.log(`${pad}heights: ${moved.slice(0, 5).join(' · ')}${moved.length > 5 ? ` · and ${moved.length - 5} more (--sections)` : ''}`);
        if (fresh.length || lost.length) console.log(`${pad}blocks: ${[fresh.length ? `new ${fresh.join(', ')}` : '', lost.length ? `gone ${lost.join(', ')}` : ''].filter(Boolean).join('; ')}`);
      }
    }
  }

  if (args.save) {
    const data = base || {
      about: 'npm run compose numbers, saved as the "before" of pass 68 for desktop and tablet (DESK-1). Written by `npm run compose -- --save`, which adds pages and windows that are missing and never replaces a number. `saves` lists each time it was written. Never edit by hand.',
      saves: [], pages: {},
    };
    const added = [];
    for (const [state, wins] of Object.entries(results)) {
      for (const w of windows) {
        const m = wins[w.key];
        if (m.error || (data.pages[state]?.[w.key] && !args.force)) continue;
        data.pages[state] ||= {};
        data.pages[state][w.key] = m;
        added.push(`${state} @${w.key}`);
      }
    }
    if (added.length) {
      const all = added.length === Object.keys(results).length * windows.length;
      data.saves.push({
        date: new Date().toISOString().slice(0, 10), entries: added.length, ...(args.force ? { replaced: true } : {}),
        windows: windows.map(w => w.key + (w.touch ? ' touch' : '')), pages: all ? Object.keys(results).length : added,
        root: path.relative(ROOT, root) || '.', chromium, ...(args.note && args.note !== true ? { note: String(args.note) } : {}),
      });
      fs.writeFileSync(baseFile, stringify(data));
    }
    console.log(`\nbaseline: ${added.length} page-and-window ${added.length === 1 ? 'entry' : 'entries'} ${args.force ? 'written' : 'added'} to ${path.relative(process.cwd(), baseFile)}${added.length ? '' : ' (it already holds these; --force replaces them)'}`);
  }

  if (!args.json) {
    const n = Object.keys(results).length * windows.length;
    const vs = base ? `; ${differ} of ${compared} differ from the baseline${compared < n ? ` (${n - compared} not in it)` : ''}` : args.save ? '' : '; no baseline yet (npm run compose -- --save)';
    console.log(`\ncompose: ${n} page-and-window measurement${n === 1 ? '' : 's'} in ${((Date.now() - t0) / 1000).toFixed(1)} s${vs}`);
    console.log(`details: ${path.relative(process.cwd(), outFile)}`);
  }
  for (const p of problems) console.log(`✗ ${p}`);
  if (problems.length && !args['no-fail']) process.exitCode = 1;
}
