// Large text and zoom sweep (pass 67, review round 5; WCAG 1.4.4 resize text, 1.4.10 reflow).
// Every page x widths 320/360/390/430 (isMobile, hasTouch) x the browser's own text size (CDP Page.setFontSizes
// 16/20/24/28/32, i.e. 100-200%), plus 150% and 200% page zoom (CSS viewport / zoom at deviceScaleFactor = zoom).
// States: default, every <details> open, home lanes, book-now picks, contact routes, packages picker, testimonials
// filter, phone menu open (with the packages sub-list), sticky bar shown mid-page and at the end of the page.
// The in-page measurement is tools/largetext-measure.js: words split mid-word, clipped text, overlaps, sideways scroll,
// controls off screen or under the sticky bar.
//
// usage: npm run largetext [-- --pages home-a,faq] [--configs 360@32,390z200] [--label now] [--compare before]
//                          [--root dist] [--workers 4] [--fail]
//        node tools/largetext.mjs --from <label> --compare <label>   (summary of an earlier run, no browser)
// Writes .loop/largetext/<label>.json and prints defect counts per setting. "Phone tier" = 360-430px at 125-200% text
// or 150/200% zoom: that is where a defect should be fixed. 320px at 200% is listed but treated as an edge case
// (fixing it would need padding under 12px that hurts 360px and up). --compare <label> marks each defect new or
// pre-existing against an earlier run (e.g. run once on a copy of the old site with --root and --label before).
// --fail exits 1 when the phone tier has a defect that --compare does not already have (or any defect, without it).
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, pickPages, parseArgs, siteRoot, OUT, ensureDir } from './lib.mjs';

const args = parseArgs();
const root = siteRoot(args);
const label = String(args.label && args.label !== true ? args.label : 'now');
const dir = ensureDir(path.join(OUT, 'largetext'));
const out = path.join(dir, `${label}.json`);
const pages = pickPages(args.pages);
const src = fs.readFileSync(new URL('./largetext-measure.js', import.meta.url), 'utf8');
const H = { 320: 568, 360: 780, 390: 844, 430: 932 };
let configs = [];
for (const w of [320, 360, 390, 430]) for (const f of [16, 20, 24, 28, 32]) configs.push({ id: `${w}@${f}`, base: w, w, h: H[w], fs: f, dsf: 1 });
for (const w of [320, 360, 390, 430]) configs.push({ id: `${w}z150`, base: w, w: Math.round(w / 1.5), h: Math.round(H[w] / 1.5), fs: 16, dsf: 1.5 });
for (const w of [320, 360, 390, 430]) configs.push({ id: `${w}z200`, base: w, w: w / 2, h: H[w] / 2, fs: 16, dsf: 2 });
if (args.configs) { const want = String(args.configs).split(','); configs = configs.filter(c => want.includes(c.id)); }
const workers = Number(args.workers || 4);

let results = {};
const errors = [];
const t0 = Date.now();
const FROM = args.from && args.from !== true ? path.join(dir, `${args.from}.json`) : null;
const { srv, url } = FROM ? {} : await serve(0, root);
const browser = FROM ? null : await launch();

function keyOf(p) {
  return [p.type, p.kind || p.how || p.with || '', p.word || p.text || '', p.sel || '', p.text2 || p.sel2 || p.by || ''].join('|');
}

async function job(cfg, pg) {
  const ctx = await browser.newContext({ viewport: { width: cfg.w, height: cfg.h }, deviceScaleFactor: cfg.dsf, isMobile: true, hasTouch: true, locale: 'en-AU', ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  const consoleErr = [];
  page.on('pageerror', e => consoleErr.push(String(e).slice(0, 120)));
  try {
    if (cfg.fs !== 16) {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Page.enable');
      await cdp.send('Page.setFontSizes', { fontSizes: { standard: cfg.fs, fixed: Math.round(cfg.fs * 13 / 16) } });
    }
    await page.goto(`${url}/${pg}`, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const probs = new Map();
    const metrics = {};
    const M = async (state, extra = {}) => {
      const r = await page.evaluate(({ src, opts }) => (new Function(src + '\n;return bmnMeasure;')())(opts), { src, opts: { state, ...extra } });
      metrics[state] = r.metrics;
      for (const p of r.problems) {
        const k = keyOf(p);
        if (probs.has(k)) { const q = probs.get(k); if (!q.states.includes(state)) q.states.push(state); }
        else probs.set(k, { ...p, states: [state] });
      }
    };
    await M('default');
    const nDet = await page.evaluate(() => { const ds = [...document.querySelectorAll('details')]; ds.forEach(d => { d.open = true; }); return ds.length; });
    if (nDet) { await page.waitForTimeout(150); await M('open'); }

    const clickAll = async (sel, name, attr, wait = 350) => {
      const n = await page.evaluate(s => document.querySelectorAll(s).length, sel);
      for (let i = 0; i < n; i++) {
        const v = await page.evaluate(({ s, i, attr }) => {
          const el = document.querySelectorAll(s)[i];
          const t = el.closest('label') || el;
          t.click();
          return el.getAttribute(attr) || el.value || String(i);
        }, { s: sel, i, attr });
        await page.waitForTimeout(wait);
        // the sticky bar follows the lane / package / route: show it, so its words are measured in every state
        const forced = await page.evaluate(() => { const b = document.querySelector('.bmn-stickybar'); if (!b || b.getAttribute('data-hidden') === 'false') return false; b.setAttribute('data-hidden', 'false'); b.removeAttribute('inert'); return true; });
        if (forced) await page.waitForTimeout(450);
        await M(`${name}-${v}`);
      }
    };
    if (pg === 'home-a.html') await clickAll('#lane-pick input[type=radio]', 'lane', 'value', 750);
    if (pg === 'book-now.html') await clickAll('.bk-pick input[type=radio]', 'pick', 'value');
    if (pg === 'contact.html') await clickAll('#picker button, .picker button', 'route', 'data-route');
    if (pg === 'packages.html') await clickAll('.pk-picker button', 'pkpick', 'data-pkg');
    if (pg === 'testimonials.html') await clickAll('.tm-filter button', 'filter', 'data-lane');

    // phone menu, with the packages sub-list opened
    const menu = await page.evaluate(() => {
      scrollTo(0, 0);
      const t = document.querySelector('.bmn-nav__toggle');
      if (!t || !t.getClientRects().length || getComputedStyle(t).display === 'none') return false;
      t.click();
      return true;
    });
    if (menu) {
      await page.waitForTimeout(250);
      await page.evaluate(() => { const c = document.querySelector('#mobile-menu .bmn-nav__caret'); if (c && c.getAttribute('aria-expanded') !== 'true') c.click(); });
      await page.waitForTimeout(250);
      await M('menu');
      await page.evaluate(() => { const t = document.querySelector('.bmn-nav__toggle'); if (t && t.getAttribute('aria-expanded') === 'true') t.click(); });
      await page.waitForTimeout(200);
    }

    // sticky bar: shown mid-page (naturally if possible), then at the end of the page
    const hasBar = await page.evaluate(() => !!document.querySelector('.bmn-stickybar'));
    if (hasBar) {
      const shown = await page.evaluate(async () => {
        const bar = document.querySelector('.bmn-stickybar');
        const Ht = document.documentElement.scrollHeight;
        for (const f of [0.35, 0.5, 0.65, 0.25, 0.8, 0.15]) {
          scrollTo(0, Ht * f);
          await new Promise(r => setTimeout(r, 350));
          if (bar.getAttribute('data-hidden') === 'false') return f;
        }
        bar.setAttribute('data-hidden', 'false'); bar.removeAttribute('inert');
        return 0;
      });
      await page.waitForTimeout(450);
      await M(shown ? 'bar' : 'bar-forced');
      const natural = await page.evaluate(async () => {
        scrollTo(0, document.documentElement.scrollHeight);
        await new Promise(r => setTimeout(r, 450));
        const bar = document.querySelector('.bmn-stickybar');
        if (bar.getAttribute('data-hidden') === 'false') return true;
        bar.setAttribute('data-hidden', 'false'); bar.removeAttribute('inert');
        return false;
      });
      await page.waitForTimeout(450);
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(150);
      await M(natural ? 'bar-end' : 'bar-end-forced', { endOfPage: true });
    }
    results[pg] = results[pg] || {};
    results[pg][cfg.id] = { metrics, problems: [...probs.values()], errors: consoleErr };
  } catch (e) {
    errors.push(`${pg} ${cfg.id}: ${String(e).slice(0, 200)}`);
  } finally {
    await ctx.close();
  }
}

const queue = [];
for (const cfg of configs) for (const pg of pages) queue.push([cfg, pg]);
const total = queue.length;
let done = 0;
async function worker() {
  while (queue.length) {
    const [cfg, pg] = queue.shift();
    await job(cfg, pg);
    done++;
    if (done % 25 === 0 || done === total) console.log(`${done}/${total} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
}
if (FROM) {
  // --from <label>: summarise an earlier run (no browser), e.g. --from r6 --compare r5
  const F = JSON.parse(fs.readFileSync(FROM, 'utf8'));
  results = F.results;
  pages.splice(0, pages.length, ...F.pages);
  configs = configs.filter(c => F.configs.includes(c.id));
} else {
  await Promise.all(Array.from({ length: workers }, worker));
  fs.writeFileSync(out, JSON.stringify({ root, configs: configs.map(c => c.id), pages, results, errors }, null, 1));
  await browser.close();
  srv.close();
}
if (errors.length) console.log('probe errors', errors.length, errors.slice(0, 5));

// ---- summary ------------------------------------------------------------------------------------------------------
const ORDER = configs.map(c => c.id);
const PHONE = id => /^(360|390|430)(@(20|24|28|32)|z150|z200)$/.test(id);
const isDefect = p => {
  if (p.type === 'split') return p.kind === 'midword';
  if (p.type === 'overlap' && p.comp === 'span.bmn-price' && p.comp2 === 'span.bmn-price__cur') return false;   // the $ is kerned into the digits on purpose
  return true;
};
const mkey = (pg, cid, p) => {
  if (p.type === 'split') return [pg, cid, p.type, p.word].join('|');
  if (p.type === 'clip') return [pg, cid, p.type, (p.text || '').slice(0, 30)].join('|');
  if (p.type === 'overlap') return [pg, cid, p.type, ...[(p.text || '').slice(0, 25), (p.text2 || '').slice(0, 25)].sort()].join('|');
  if (p.type === 'wide') return [pg, cid, p.type].join('|');
  return [pg, cid, p.type, (p.text || '').slice(0, 30)].join('|');
};
const each = function* (D) { for (const [pg, cf] of Object.entries(D.results)) for (const [cid, r] of Object.entries(cf)) for (const p of r.problems) if (isDefect(p)) yield [pg, cid, p]; };
let before = null;
if (args.compare && args.compare !== true) {
  const f = path.join(dir, `${args.compare}.json`);
  if (fs.existsSync(f)) { before = new Set(); for (const [pg, cid, p] of each(JSON.parse(fs.readFileSync(f, 'utf8')))) before.add(mkey(pg, cid, p)); }
  else console.log(`--compare ${args.compare}: no ${path.relative(process.cwd(), f)}`);
}
const D = { results };
const TYPES = ['split', 'clip', 'overlap', 'wide', 'offscreen', 'underbar', 'chrome'];
const tot = {}; const fresh = {};
const groups = new Map();
let phoneNew = 0, phoneAll = 0;
for (const [pg, cid, p] of each(D)) {
  const k = `${cid}|${p.type}`; tot[k] = (tot[k] || 0) + 1;
  const isNew = before ? !before.has(mkey(pg, cid, p)) : null;
  if (isNew) fresh[k] = (fresh[k] || 0) + 1;
  if (PHONE(cid)) {
    phoneAll++; if (isNew) phoneNew++;
    const lab = p.type === 'split' ? `"${p.word}" (${(p.parts || []).join('/')}) in ${p.comp || ''}`
      : p.type === 'wide' ? `page ${p.docW}px wide at ${p.vw}px: ${(p.culprits || []).slice(0, 2).map(c => (c.sel || '').slice(-40)).join('; ')}`
      : p.type === 'overlap' ? `"${(p.text || '').slice(0, 28)}" over "${(p.text2 || '').slice(0, 28)}" (${p.px || ''})`
      : `"${(p.text || '').slice(0, 40)}" ${p.how || ''} ${p.by ? 'by ' + p.by.slice(-30) : ''}`;
    const g = `${pg.replace('.html', '')}  ${p.type}  ${lab}`;
    if (!groups.has(g)) groups.set(g, { cids: new Set(), isNew: false });
    groups.get(g).cids.add(cid); if (isNew) groups.get(g).isNew = true;
  }
}
console.log(`\nDefects per setting (${pages.length} pages)${before ? ', total/new against ' + args.compare : ''}:`);
console.log('setting  ' + TYPES.map(t => t.padStart(10)).join(''));
for (const cid of ORDER) {
  if (!TYPES.some(t => tot[`${cid}|${t}`])) continue;
  console.log(cid.padEnd(9) + TYPES.map(t => { const n = tot[`${cid}|${t}`] || 0; const f = fresh[`${cid}|${t}`] || 0; return (before ? `${n}/${f}` : String(n)).padStart(10); }).join(''));
}
console.log(`\nPhone tier (360-430px at 125-200% text, 150/200% zoom): ${phoneAll} defect(s)${before ? `, ${phoneNew} new` : ''}`);
for (const [g, v] of [...groups.entries()].sort()) console.log(`  ${before ? (v.isNew ? 'NEW ' : 'pre ') : ''}${g.slice(0, 140)}  [${ORDER.filter(c => v.cids.has(c)).join(',')}]`);
console.log(FROM ? `\nfrom ${path.relative(process.cwd(), FROM)}` : `\nwrote ${path.relative(process.cwd(), out)}`);
if (args.fail && (before ? phoneNew : phoneAll)) process.exit(1);
