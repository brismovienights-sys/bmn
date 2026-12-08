// Mobile audit: what a phone user would trip over, measured in a real browser.
//
//   node tools/audit.mjs                       # all pages at 360 and 390
//   node tools/audit.mjs --pages faq --widths 390 --json
//   node tools/audit.mjs --widths 360,390,412,430 --root dist      # the npm run build output
//   node tools/audit.mjs --pages areas,book-now --widths 360,412 --fontconfig .loop/fonts/android.conf
//
// Font sets (pass 67, Linux): Chromium paints with whatever system fonts
// fontconfig offers, here Liberation and DejaVu, so the font-swap layout shift
// measured is a Linux desktop's. Android phones paint Noto Serif and Roboto
// until Fraunces and Source Sans 3 arrive. --fontconfig <file> (or the
// FONTCONFIG_FILE environment variable, which Chromium also reads) swaps in
// another font set: `node tools/fonts-android.mjs` writes an Android-like one
// to .loop/fonts/android.conf. Such runs write to .loop/audit-fonts-<name>/ so
// they never overwrite the default audit; --root runs go to .loop/audit-<root>/.
//
// Per page: horizontal overflow, clipped text, tap targets, small text, form
// zoom (inputs under 16px), images (size, dimensions, lazy-loading above the
// fold), page weight, console errors and failed requests, axe-core WCAG 2.2 AA,
// layout shift, the LCP element, fixed bars (share of the screen, covering the
// footer), headings, and what is visible on the first screen.
//
// Load timing (pass 67): web fonts are held back 900 ms (--font-delay) and the
// deferred assets/js/bmn.js 400 ms (--js-delay), as on a phone connection, so
// font-swap and script-made layout shifts land after the first paint; 0 turns
// either off.
//
// Output: .loop/audit/<width>/<page>.json, .loop/audit/summary.json and a
// table on stdout. Exit code 1 when any page has errors (use --no-fail to skip).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { serve, siteRoot, launch, newMobileContext, settle, pickPages, parseArgs, OUT, ensureDir, SITE } from './lib.mjs';

const require = createRequire(import.meta.url);
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const args = parseArgs();
const pages = pickPages(args.pages || args._[0]);
const widths = String(args.widths || '360,390').split(',').map(Number);
const conc = Number(args.concurrency || 3);
const root = siteRoot(args);

// pass 67: an optional font set (see the top). fc-list, where installed, names the families in it, and an empty set
// stops the run: Chromium would otherwise render with no fonts at all and every number would be wrong.
function fontSet(file) {
  if (!file || file === true) return null;
  const conf = path.resolve(String(file));
  if (!fs.existsSync(conf)) throw new Error(`--fontconfig ${file}: no such file`);
  let families = null;
  const r = spawnSync('fc-list', [':', 'family'], { env: { ...process.env, FONTCONFIG_FILE: conf }, encoding: 'utf8' });
  if (!r.error) {
    families = [...new Set(r.stdout.split('\n').map(l => l.split(',')[0].trim()).filter(Boolean))].sort();
    if (!families.length) throw new Error(`--fontconfig ${file}: the font set has no fonts (check its <dir> entries)`);
  }
  return { conf, name: path.basename(conf).replace(/\.conf$/, ''), families };
}
const fonts = fontSet(args.fontconfig || process.env.FONTCONFIG_FILE);
const AUDIT_DIR = path.join(OUT, ['audit', root !== SITE && path.basename(root), fonts && `fonts-${fonts.name}`].filter(Boolean).join('-'));

// ---------------------------------------------------------------------------
// In-page inspection. Runs in the browser; must be self-contained.
function inspectPage() {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const sel = el => {
    if (!el || el.nodeType !== 1) return '';
    const parts = [];
    let n = el;
    while (n && n.nodeType === 1 && parts.length < 4) {
      let s = n.tagName.toLowerCase();
      if (n.id) { parts.unshift(`${s}#${n.id}`); break; }
      const cls = [...n.classList].filter(c => !/^(is|has)-/.test(c)).slice(0, 2);
      if (cls.length) s += `.${cls.join('.')}`;
      parts.unshift(s);
      n = n.parentElement;
    }
    return parts.join(' > ');
  };
  const visible = el => {
    if (el.closest('[hidden], [aria-hidden="true"], template, noscript')) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    // closed <details>: content other than <summary> is not rendered
    const d = el.closest('details:not([open])');
    if (d && !el.closest('summary') && el !== d) return false;
    return true;
  };
  const txt = el => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  const clipAncestor = el => {
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const ox = getComputedStyle(a).overflowX;
      if (/(hidden|auto|scroll|clip)/.test(ox)) return a;
    }
    return null;
  };

  // --- horizontal overflow -------------------------------------------------
  const docOverflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - vw;
  const over = [], clipped = [], scrollers = new Set();
  const meaningful = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())
    || el.matches('a, button, input, select, textarea, img[alt]:not([alt=""])');
  for (const el of document.body.querySelectorAll('*')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    const offscreen = r.right > vw + 1 || r.left < -1;
    // Walk up: a side-scroller makes overflow reachable; a hidden/clip box
    // that the element sticks out of cuts it off.
    let cut = null, scroller = null;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const ox = getComputedStyle(a).overflowX;
      if (/(auto|scroll)/.test(ox)) { scroller = a; break; }
      if (/(hidden|clip)/.test(ox)) {
        const cr = a.getBoundingClientRect();
        if (r.right > cr.right + 2 || r.left < cr.left - 2) { cut = a; break; }
      }
    }
    if (scroller) { if (offscreen) scrollers.add(scroller); continue; }
    if (cut) {
      if (meaningful(el) && getComputedStyle(el).textOverflow !== 'ellipsis') {
        clipped.push({ sel: sel(el), text: txt(el).slice(0, 60), left: Math.round(r.left), right: Math.round(r.right), by: sel(cut) });
      }
      continue;
    }
    if (!offscreen) continue;
    if (getComputedStyle(el).position === 'fixed' && (r.right <= 0 || r.left >= vw)) continue; // off-canvas drawer
    over.push({ el, sel: sel(el), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) });
  }
  // keep only the outermost offenders
  const overflow = over.filter(o => !over.some(p => p !== o && p.el.contains(o.el))).slice(0, 12).map(({ el, ...o }) => o);
  const hScrollers = [...scrollers].map(s => ({
    sel: sel(s), snap: getComputedStyle(s).scrollSnapType !== 'none',
    items: s.children.length, scrollW: s.scrollWidth, clientW: s.clientWidth,
  }));

  // --- tap targets ---------------------------------------------------------
  const tapSel = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="link"], [role="radio"], [role="checkbox"], label:has(input[type="radio"]), label:has(input[type="checkbox"])';
  const taps = [];
  for (const el of document.querySelectorAll(tapSel)) {
    if (!visible(el)) continue;
    // a radio/checkbox styled away inside its label: the label is the target
    if (el.matches('input[type="radio"], input[type="checkbox"]') && el.closest('label')) continue;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    // WCAG 2.5.8 exempts inline links inside a sentence
    if (el.tagName === 'A' && cs.display === 'inline') {
      const block = el.parentElement && el.parentElement.closest('p, li, dd, td, figcaption, blockquote, small, span');
      if (block && txt(block).length > txt(el).length + 12) continue;
    }
    const w = Math.round(r.width), h = Math.round(r.height);
    if (Math.min(w, h) < 44) {
      taps.push({ sel: sel(el), text: (txt(el) || el.getAttribute('aria-label') || el.value || '').slice(0, 40), w, h, sev: Math.min(w, h) < 24 ? 'error' : 'warn' });
    }
  }

  // --- text size -----------------------------------------------------------
  const small = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let pSizes = [];
  while (walker.nextNode()) {
    const t = walker.currentNode;
    if (!t.textContent.trim()) continue;
    const el = t.parentElement;
    if (!el || !visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (el.closest('p, li, dd, blockquote') && !el.closest('small, figcaption, footer, nav, .bmn-nav, button, .bmn-btn')) pSizes.push([size, t.textContent.trim().length]);
    if (size < 12) {
      const k = sel(el);
      if (!small.has(k)) small.set(k, { sel: k, size, text: t.textContent.trim().slice(0, 50) });
    }
  }
  const totalChars = pSizes.reduce((a, [, n]) => a + n, 0);
  const smallChars = pSizes.filter(([sz]) => sz < 15).reduce((a, [, n]) => a + n, 0);
  const bodyText = totalChars ? { smallPct: Math.round(100 * smallChars / totalChars), chars: totalChars } : null;
  const inputs = [...document.querySelectorAll('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]), select, textarea')]
    .filter(visible).map(el => ({ sel: sel(el), size: parseFloat(getComputedStyle(el).fontSize) })).filter(i => i.size < 16);

  // --- images ----------------------------------------------------------------
  const imgs = [];
  for (const img of document.images) {
    if (!visible(img)) continue;
    const r = img.getBoundingClientRect();
    const top = r.top + window.scrollY;
    imgs.push({
      src: (img.currentSrc || img.src).replace(location.origin + '/', ''),
      rw: Math.round(r.width), rh: Math.round(r.height), nw: img.naturalWidth, nh: img.naturalHeight,
      dims: img.hasAttribute('width') && img.hasAttribute('height'),
      lazy: img.loading === 'lazy', aboveFold: top < vh, alt: img.getAttribute('alt'),
    });
  }

  // --- headings, landmarks, meta --------------------------------------------
  const heads = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter(visible).map(h => ({ l: +h.tagName[1], t: txt(h).slice(0, 70) }));
  const skips = [];
  for (let i = 1; i < heads.length; i++) if (heads[i].l > heads[i - 1].l + 1) skips.push(`${heads[i - 1].t} (h${heads[i - 1].l}) -> ${heads[i].t} (h${heads[i].l})`);
  const meta = {
    title: document.title, titleLen: document.title.length,
    description: document.querySelector('meta[name="description"]')?.content || null,
    viewport: document.querySelector('meta[name="viewport"]')?.content || null,
    themeColor: document.querySelector('meta[name="theme-color"]')?.content || null,
    lang: document.documentElement.lang || null,
    canonical: document.querySelector('link[rel="canonical"]')?.href || null,
  };

  // --- first screen ----------------------------------------------------------
  const inFirst = el => { const r = el.getBoundingClientRect(); return r.top < vh && r.bottom > 0 && r.top + window.scrollY < vh; };
  const h1 = document.querySelector('h1');
  const ctas = [...document.querySelectorAll('a.bmn-btn, button.bmn-btn, a[href^="tel:"], .bmn-btn')].filter(visible).filter(inFirst)
    .map(b => txt(b).slice(0, 40)).filter(Boolean);
  const firstScreen = {
    h1: h1 ? txt(h1).slice(0, 90) : null,
    h1Visible: h1 ? visible(h1) && inFirst(h1) : false,
    h1Bottom: h1 ? Math.round(h1.getBoundingClientRect().bottom + window.scrollY) : null,
    ctas: [...new Set(ctas)].slice(0, 6),
  };

  // --- page weight -----------------------------------------------------------
  const res = performance.getEntriesByType('resource').map(e => ({
    url: e.name.replace(location.origin + '/', ''), type: e.initiatorType,
    bytes: e.encodedBodySize || e.transferSize || 0, third: !e.name.startsWith(location.origin),
  }));
  const nav = performance.getEntriesByType('navigation')[0];
  const byType = {};
  for (const r of res) byType[r.type] = (byType[r.type] || 0) + r.bytes;

  return {
    vw, vh, docHeight: document.documentElement.scrollHeight, screens: +(document.documentElement.scrollHeight / vh).toFixed(1),
    docOverflow, overflow, clipped: clipped.slice(0, 12), hScrollers,
    taps, small: [...small.values()].slice(0, 25), smallCount: small.size, bodyText, inputs,
    imgs, heads, h1Count: heads.filter(h => h.l === 1).length, skips, meta, firstScreen,
    weight: { html: nav ? nav.encodedBodySize : 0, total: res.reduce((a, r) => a + r.bytes, 0) + (nav ? nav.encodedBodySize : 0), byType, top: res.sort((a, b) => b.bytes - a.bytes).slice(0, 8) },
    ids: (() => { const seen = {}, dup = []; for (const el of document.querySelectorAll('[id]')) { if (seen[el.id]) dup.push(el.id); seen[el.id] = 1; } return [...new Set(dup)]; })(),
  };
}

// Fixed and sticky bars: how much screen they take mid-page, and whether the
// bottom bar covers the end of the footer once you reach the bottom.
async function bars(page) {
  return page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const vh = window.innerHeight;
    const fixedNow = () => [...document.body.querySelectorAll('*')].filter(el => {
      const cs = getComputedStyle(el);
      if (!(cs.position === 'fixed' || cs.position === 'sticky')) return false;
      // pass 67: an element that is sticky sideways only (top and bottom auto), like the pinned first column of the
      // packages compare table, never stays on screen as you scroll down, so it is not a bar
      if (cs.position === 'sticky' && cs.top === 'auto' && cs.bottom === 'auto') return false;
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
      const r = el.getBoundingClientRect();
      return r.width > 40 && r.height > 8 && r.bottom > 0 && r.top < vh && !el.closest('[hidden]');
    }).filter((el, _, all) => !all.some(o => o !== el && o.contains(el)));
    const describe = els => els.map(el => { const r = el.getBoundingClientRect(); return { cls: (el.className && el.className.baseVal === undefined ? el.className : el.tagName).toString().split(' ')[0], top: Math.round(r.top), h: Math.round(r.height) }; });
    const H = document.documentElement.scrollHeight;
    window.scrollTo({ top: Math.round(H * 0.45), left: 0, behavior: 'instant' }); await sleep(600);
    const mid = describe(fixedNow());
    const midCover = mid.reduce((a, b) => a + Math.max(0, Math.min(b.top + b.h, vh) - Math.max(b.top, 0)), 0);
    window.scrollTo({ top: H, left: 0, behavior: 'instant' }); await sleep(700);
    const end = fixedNow();
    const bottomBars = end.map(el => el.getBoundingClientRect()).filter(r => r.bottom >= vh - 2 && r.height < vh / 2);
    let covered = null;
    if (bottomBars.length) {
      const barTop = Math.min(...bottomBars.map(r => r.top));
      const foot = document.querySelector('footer') || document.body;
      let lowest = null;
      for (const el of foot.querySelectorAll('a, p, small, li, span, button')) {
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        if (!lowest || r.bottom > lowest.r.bottom) lowest = { el, r };
      }
      if (lowest && lowest.r.bottom > barTop + 1) covered = { text: (lowest.el.innerText || '').trim().slice(0, 50), bottom: Math.round(lowest.r.bottom), barTop: Math.round(barTop) };
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); await sleep(400);
    const top = describe(fixedNow());
    return { top, mid, midCoverPct: Math.round(100 * midCover / vh), covered };
  });
}

function judge(r) {
  const errors = [], warns = [];
  if (r.docOverflow > 1) errors.push(`page scrolls sideways by ${r.docOverflow}px`);
  if (r.overflow.length && r.docOverflow > 1) errors.push(`${r.overflow.length} element(s) stick out past the screen edge`);
  if (r.clipped.length) warns.push(`${r.clipped.length} text/control element(s) cut off at the screen edge`);
  const tapErr = r.taps.filter(t => t.sev === 'error'), tapWarn = r.taps.filter(t => t.sev === 'warn');
  if (tapErr.length) errors.push(`${tapErr.length} tap target(s) under 24px`);
  if (tapWarn.length) warns.push(`${tapWarn.length} tap target(s) under 44px`);
  if (r.smallCount) warns.push(`${r.smallCount} text style(s) under 12px`);
  if (r.bodyText && r.bodyText.smallPct > 35) warns.push(`${r.bodyText.smallPct}% of reading text is under 15px`);
  if (r.inputs.length) errors.push(`${r.inputs.length} form field(s) under 16px (iOS zooms on focus)`);
  const big = r.imgs.filter(i => i.nw && i.rw && i.nw > i.rw * 3.2 && i.nw > 900);
  if (big.length) warns.push(`${big.length} image(s) much larger than shown`);
  const lazyTop = r.imgs.filter(i => i.lazy && i.aboveFold);
  if (lazyTop.length) warns.push(`${lazyTop.length} first-screen image(s) lazy-loaded (slows LCP)`);
  const nodims = r.imgs.filter(i => !i.dims);
  if (nodims.length) warns.push(`${nodims.length} image(s) without width/height`);
  if (r.h1Count !== 1) warns.push(`${r.h1Count} h1 headings`);
  if (r.skips.length) warns.push(`${r.skips.length} skipped heading level(s)`);
  if (r.ids.length) errors.push(`duplicate ids: ${r.ids.slice(0, 5).join(', ')}`);
  const fav = r.console.filter(c => /favicon/.test(c));
  if (fav.length) warns.push('no favicon (browser asks for /favicon.ico and gets a 404)');
  const cons = r.console.filter(c => !/favicon/.test(c));
  if (cons.length) errors.push(`${cons.length} console error(s) from this site`);
  if (r.failed.length) errors.push(`${r.failed.length} failed request(s) to this site`);
  const axeBad = r.axe.filter(v => v.impact === 'critical' || v.impact === 'serious');
  if (axeBad.length) errors.push(`axe: ${axeBad.map(v => v.id).join(', ')}`);
  const axeMinor = r.axe.filter(v => !(v.impact === 'critical' || v.impact === 'serious'));
  if (axeMinor.length) warns.push(`axe (minor): ${axeMinor.map(v => v.id).join(', ')}`);
  if (r.cls.total > 0.1) errors.push(`layout shift ${r.cls.total.toFixed(3)} (over 0.1)`);
  else if (r.cls.total > 0.05) warns.push(`layout shift ${r.cls.total.toFixed(3)}`);
  if (r.bars.midCoverPct > 22) warns.push(`fixed bars cover ${r.bars.midCoverPct}% of the screen mid-page`);
  if (r.bars.covered) errors.push(`bottom bar covers the end of the footer ("${r.bars.covered.text}")`);
  if (!r.firstScreen.h1Visible) warns.push('h1 not on the first screen');
  if (!r.meta.description) warns.push('no meta description');
  return { errors, warns };
}

async function auditOne(browser, url, file, width) {
  const ctx = await newMobileContext(browser, width);
  await ctx.addInitScript(() => {
    window.__cls = 0; window.__shifts = []; window.__lcp = null;
    try {
      new PerformanceObserver(l => {
        for (const e of l.getEntries()) {
          // pass 67: under phone emulation Chrome treats its own viewport change after navigation as input and flags the shifts in the next 500 ms (crbug 1094974, 1302667); the audit sends no input before clsLoad, so count them, as Lighthouse does
          if (e.hadRecentInput && window.__auditInput) continue;
          window.__cls += e.value;
          window.__shifts.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime), src: (e.sources || []).map(s => s.node ? (s.node.nodeType === 1 ? `${s.node.tagName.toLowerCase()}.${[...s.node.classList].slice(0, 2).join('.')}` : '#text') : '?').slice(0, 3) });
        }
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver(l => {
        const e = l.getEntries().at(-1);
        window.__lcp = { t: Math.round(e.startTime), size: e.size, url: (e.url || '').replace(location.origin + '/', ''), el: e.element ? `${e.element.tagName.toLowerCase()}.${[...e.element.classList].slice(0, 3).join('.')}` : null };
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch { /* older engines */ }
  });
  const page = await ctx.newPage();
  // Web fonts arrive late on a phone connection; delay them so font-swap
  // layout shifts show up here the way they do for real visitors.
  const fontDelay = Number(args['font-delay'] ?? 900);
  // pass 67: the fonts are self-hosted in site/assets/fonts/ now; still match Google's hosts for old copies.
  if (fontDelay > 0) await page.route(/\/assets\/fonts\/|fonts\.(gstatic|googleapis)\.com/, async route => { await new Promise(r => setTimeout(r, fontDelay)); await route.continue().catch(() => {}); });
  // pass 67: on a phone connection the deferred bmn.js runs after the first paint, so the layout changes it makes (closing phone folds) must land after it here too
  const jsDelay = Number(args['js-delay'] ?? 400);
  if (jsDelay > 0) await page.route(/\/assets\/js\/bmn\.js/, async route => { await new Promise(r => setTimeout(r, jsDelay)); await route.continue().catch(() => {}); });
  const origin = url;
  const consoleErr = [], thirdConsole = [], failed = [], thirdFailed = [], pageErrors = [];
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const loc = m.location()?.url || '';
    (loc && !loc.startsWith(origin) ? thirdConsole : consoleErr).push(`${m.text().slice(0, 200)}${loc ? ` @ ${loc.replace(origin + '/', '')}` : ''}`);
  });
  page.on('pageerror', e => pageErrors.push(e.message.slice(0, 200)));
  page.on('requestfailed', r => (r.url().startsWith(origin) ? failed : thirdFailed).push(`${r.url().replace(origin + '/', '')} ${r.failure()?.errorText || ''}`));
  page.on('response', r => { if (r.status() >= 400) (r.url().startsWith(origin) ? failed : thirdFailed).push(`${r.url().replace(origin + '/', '')} HTTP ${r.status()}`); });

  await page.goto(`${url}/${file}`, { waitUntil: 'networkidle', timeout: 45000 }).catch(e => pageErrors.push(`navigation: ${e.message.slice(0, 120)}`));
  await page.waitForTimeout(800 + fontDelay);
  const clsLoad = await page.evaluate(() => window.__cls);
  await page.evaluate(() => { window.__auditInput = true; });
  const lcp = await page.evaluate(() => window.__lcp);
  // axe at the top of the page, before scrolling changes sticky states
  await page.evaluate(AXE);
  const axe = await page.evaluate(async () => {
    const r = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
      resultTypes: ['violations'],
    });
    return r.violations.map(v => ({
      id: v.id, impact: v.impact, help: v.help, n: v.nodes.length,
      targets: v.nodes.slice(0, 6).map(n => n.target.join(' ')),
      summary: (v.nodes[0]?.failureSummary || '').replace(/\s+/g, ' ').slice(0, 260),
    }));
  }).catch(e => [{ id: 'axe-failed', impact: 'minor', help: e.message.slice(0, 160), n: 0, targets: [] }]);
  await settle(page);
  const info = await page.evaluate(inspectPage);
  const barInfo = await bars(page);
  const clsAll = await page.evaluate(() => ({ total: window.__cls, shifts: window.__shifts.sort((a, b) => b.v - a.v).slice(0, 6) }));
  await ctx.close();
  const r = {
    page: file, width, ...info, axe, lcp,
    cls: { load: +clsLoad.toFixed(4), total: +clsAll.total.toFixed(4), shifts: clsAll.shifts },
    bars: barInfo,
    console: [...consoleErr, ...pageErrors], failed,
    thirdParty: { console: thirdConsole.slice(0, 8), failed: thirdFailed.slice(0, 8) },
  };
  Object.assign(r, judge(r));
  return r;
}

async function pool(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  }));
  return out;
}

export async function runAudit({ pages: ps = pages, widths: ws = widths, quiet = false } = {}) {
  const { srv, url } = await serve(0, root);
  const browser = await launch({ fontconfig: fonts?.conf });
  if (root !== SITE) console.log(`site: ${path.relative(process.cwd(), root) || root}`);
  if (fonts) console.log(`fonts: ${fonts.families ? fonts.families.join(', ') : '(fc-list not found: not checked)'} from FONTCONFIG_FILE=${fonts.conf}`);
  const jobs = ws.flatMap(w => ps.map(p => ({ p, w })));
  const results = await pool(jobs, conc, async ({ p, w }) => {
    try {
      const r = await auditOne(browser, url, p, w);
      if (fonts) r.fonts = { conf: fonts.conf, families: fonts.families };
      ensureDir(path.join(AUDIT_DIR, String(w)));
      fs.writeFileSync(path.join(AUDIT_DIR, String(w), p.replace(/\.html$/, '.json')), JSON.stringify(r, null, 2));
      if (!quiet) console.log(`${String(w).padStart(4)} ${p.padEnd(32)} ${r.errors.length ? `✗ ${r.errors.length} error(s)` : '✓'}${r.warns.length ? `  ${r.warns.length} warning(s)` : ''}`);
      return r;
    } catch (e) {
      console.error(`${w} ${p}: audit crashed: ${e.message}`);
      return { page: p, width: w, errors: [`audit crashed: ${e.message}`], warns: [] };
    }
  });
  await browser.close();
  srv.close();
  const summary = results.map(r => ({
    page: r.page, width: r.width, errors: r.errors, warns: r.warns,
    screens: r.screens, weightKB: r.weight ? Math.round(r.weight.total / 1024) : null,
    cls: r.cls?.total, axe: (r.axe || []).map(v => `${v.id}:${v.impact}:${v.n}`), taps: r.taps?.length, small: r.smallCount,
    lcp: r.lcp, midCoverPct: r.bars?.midCoverPct, ...(fonts ? { fonts: fonts.name } : {}),
  }));
  ensureDir(AUDIT_DIR);
  fs.writeFileSync(path.join(AUDIT_DIR, 'summary.json'), JSON.stringify(summary, null, 2));
  return { results, summary };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { results } = await runAudit();
  if (args.json) console.log(JSON.stringify(results, null, 2));
  else {
    console.log('');
    for (const r of results) {
      if (!r.errors.length && !r.warns.length) continue;
      console.log(`\n## ${r.page} @ ${r.width}px  (${r.screens} screens, ${r.weight ? Math.round(r.weight.total / 1024) : '?'} KB)`);
      r.errors.forEach(e => console.log(`  ✗ ${e}`));
      r.warns.forEach(w => console.log(`  · ${w}`));
    }
  }
  const bad = results.filter(r => r.errors.length).length;
  console.log(`\n${results.length} page-widths audited; ${bad} with errors. Details: ${path.relative(process.cwd(), AUDIT_DIR)}/<width>/<page>.json`);
  if (bad && !args['no-fail']) process.exitCode = 1;
}
