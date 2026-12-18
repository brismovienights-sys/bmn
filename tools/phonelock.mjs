// The phone lock (pass 68, DESK-1 part c): proof that a desktop or tablet
// change left the phone layouts exactly as they were.
//
//   npm run phonelock                                  # every page at 360, 390 and 430 against the baseline (40 to 60 s)
//   npm run phonelock -- --pages faq,terms             # some pages only (about 5 s for one page)
//   npm run phonelock -- --update --pages faq,terms    # accept an intended change on the pages the item lists
//   npm run phonelock -- --pages faq --all             # print every difference, not the first few
//   npm run phonelock -- --root dist                   # lock another folder against the same baseline
//   npm run phonelock -- --baseline .loop/before.json --update --pages all   # a baseline of your own (see below)
//
// The fingerprint of a page at one width is one row per visible element, in
// document order: how deep it sits, its tag, its box (x, y, width, height, to a
// hundredth of a pixel, measured from the top of the page), its font size, the
// lines of its own text and that text. A row reads
//   6 p#lead 16,159,328,81 18 3:0,3.5,291.4,77.5:1k2j3 The words of the paragraph
// The lines (`3:0,3.5,291.4,77.5:1k2j3`) are the line boxes the browser made for
// the element's own text: how many lines, where the first starts and the last
// ends (measured from the element's own corner, so a paragraph that only moved
// keeps its lines), and a hash of every line box. That is what catches a change
// inside a box that keeps its size: padding on a full-width link, text-align, a
// font weight that does not happen to rewrap, justified text. `-` means no text
// of its own. A form field has `f:` and its inner box instead (the box less its
// border and padding: where the typed text sits).
// Two more kinds of element get a row although they have no box of their own
// in the page:
//   ::before, ::after   what a rule draws before or after an element (a bullet,
//                       a step number, the + on a fold): its offset (when it is
//                       placed by position: absolute) and size as the browser
//                       resolved them, its font size and its content
//   display: contents   has no box, but its children do: they are rows
// Four states are taken from one load:
//   page            the whole page as it opens, after everything lazy has loaded
//   menu            the header with the phone menu open
//   menu+packages   the same with the "Parties at Home" list open too
//   folds           each closed fold (<details>) opened by itself, measured from
//                   the fold's own corner, so the answers behind a fold are locked too
// Home is taken once per lane (Home, School, Office: ?for=school, ?for=office).
// The clock is pinned (FIXED_NOW in lib.mjs) and nothing outside this machine
// loads, so two runs of the same files give the same rows.
//
// The baseline is tools/phonelock-baseline.json. The comparison is exact: any
// row that differs fails the run (exit code 1), and the report says which page,
// width and element, with the old box and the new one. Ids are kept in the
// rows so the file reads well, but they and class names are not compared: a
// new class that changes nothing on a phone passes. A change that is meant to
// reach phones names its pages and accepts them:
//   npm run phonelock -- --update --pages faq,terms
// --update needs --pages (use --pages all for a first baseline). It prints
// what it accepts, so read it before you commit the baseline. Then run
// `npm run phonelock` once more for the pages you did not name.
//
// What it does not see: anything that moves no box and no line of text. Colour,
// background, border colour and radius, shadow, opacity, a picture's crop
// (object-fit, background-position), a rotated ::before, which of two
// overlapping boxes is on top, text-align inside a form field. This is a layout
// lock, not a pixel lock: those are `npm run vdiff`'s job at 390, second.
//
// The rows depend on the browser build and the fonts on the machine. On another
// machine, or after a browser update, make a baseline of the untouched site in
// .loop/ first (--baseline .loop/before.json --update --pages all, on the
// commit before the change) and compare against that.
// Output: the report, and .loop/phonelock/report.txt (every difference).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve, siteRoot, launch, newMobileContext, atRest, pickPages, withLanes, parseArgs, OUT, ROOT, SITE, FIXED_NOW, VIEWPORTS, ensureDir } from './lib.mjs';

export const WIDTHS = [360, 390, 430];
export const BASELINE = path.join(ROOT, 'tools', 'phonelock-baseline.json');
const STATES = ['page', 'menu', 'menu+packages', 'folds'];

// What a row holds, as a number: a baseline written with other rows is not compared, it is made again.
export const ROWS = 2;

// In the page: the rows of one state. Returns { rows, cls } (cls: class names
// for the report only, never saved).
function capture(state) {
  const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|HEAD|BR|WBR|SOURCE|TRACK)$/i;
  const FIELD = /^(INPUT|TEXTAREA|SELECT)$/;
  const num = v => { const r = Math.round(v * 100) / 100; return r === 0 ? 0 : r; };
  // cyrb53: a 53-bit hash, so a long text is locked whole while the row stays short
  const hash = s => {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  };
  const short = t => { t = t.replace(/\s+/g, ' ').trim(); return t.length > 60 ? `${t.slice(0, 48)}…${hash(t)}` : t; };
  const ownText = el => {
    const tag = el.tagName;
    let t = '';
    if (tag === 'INPUT') t = /^(checkbox|radio|hidden|file|range|color|image)$/.test(el.type) ? '' : (el.value || el.placeholder || '');
    else if (tag === 'TEXTAREA') t = el.value || el.placeholder || '';
    else if (tag === 'SELECT') t = el.selectedOptions[0] ? el.selectedOptions[0].text : '';
    else for (const c of el.childNodes) if (c.nodeType === 3) t += c.nodeValue + ' ';
    return short(t);
  };
  // The line boxes of an element's own text, as the browser laid them out: one per line of each text node.
  const range = document.createRange();
  const lineBoxes = el => {
    const out = [];
    for (const c of el.childNodes) {
      if (c.nodeType !== 3 || !/\S/.test(c.nodeValue)) continue;
      range.selectNodeContents(c);
      for (const q of range.getClientRects()) if (q.width > 0 || q.height > 0) out.push(q);
    }
    return out;
  };
  // "3:0,3.5,291.4,77.5:1k2j3": lines, where the first starts and the last ends (from the corner x,y), a hash of every line box
  const linesOf = (boxes, x, y) => {
    if (!boxes.length) return '-';
    const q = boxes.map(t => [num(t.left - x), num(t.top - y), num(t.right - x), num(t.bottom - y)]);
    const first = q[0], last = q[q.length - 1];
    return `${new Set(q.map(t => t[1])).size}:${first[0]},${first[1]},${last[2]},${last[3]}${q.length > 1 ? `:${hash(q.join(';'))}` : ''}`;
  };
  // "f:13,11,345,37": a form field's inner box, from its own corner (the typed text has no line boxes to read)
  const fieldOf = (cs, r) => {
    const px = k => parseFloat(cs[k]) || 0;
    return `f:${num(px('borderLeftWidth') + px('paddingLeft'))},${num(px('borderTopWidth') + px('paddingTop'))},${num(r.width - px('borderRightWidth') - px('paddingRight'))},${num(r.height - px('borderBottomWidth') - px('paddingBottom'))}`;
  };
  const rows = [], cls = [];
  // What a rule draws before or after an element. The page has no node to measure, so the row is what the
  // browser resolved: left and top when it is placed (position absolute or fixed, from the box it is placed
  // in), width and height when it is a box of its own (0 when it runs in the line), font size and content.
  const drawn = (el, which, depth) => {
    const cs = getComputedStyle(el, which);
    if (cs.content === 'none' || cs.content === 'normal' || cs.display === 'none') return;
    const px = v => num(parseFloat(v) || 0);
    const placed = cs.position === 'absolute' || cs.position === 'fixed';
    const said = /^"[^"]*"$/.test(cs.content) ? cs.content.slice(1, -1) : cs.content;
    rows.push(`${depth} ${which} ${placed ? px(cs.left) : 0},${placed ? px(cs.top) : 0},${px(cs.width)},${px(cs.height)} ${px(cs.fontSize)} -${short(said) ? ` ${short(said)}` : ''}`);
    cls.push('');
  };
  const walk = (el, depth, ox, oy) => {
    if (SKIP.test(el.tagName)) return;
    if (!el.checkVisibility()) {
      // display: contents has no box of its own, but what is in it is on the page: its children are rows one
      // level up, and text of its own is a row whose box is the box around its lines
      const cs = getComputedStyle(el);
      if (cs.display !== 'contents') return;   // display:none, or inside a closed fold: nothing under it shows
      const boxes = cs.visibility === 'visible' ? lineBoxes(el) : [];
      if (boxes.length) {
        const x = Math.min(...boxes.map(t => t.left)), y = Math.min(...boxes.map(t => t.top));
        rows.push(`${depth} ${el.tagName.toLowerCase()} ${num(x + scrollX - ox)},${num(y + scrollY - oy)},${num(Math.max(...boxes.map(t => t.right)) - x)},${num(Math.max(...boxes.map(t => t.bottom)) - y)} ${num(parseFloat(cs.fontSize))} ${linesOf(boxes, x, y)} ${ownText(el)}`);
        cls.push([...el.classList].slice(0, 2).join('.'));
      }
      if (cs.visibility === 'visible') drawn(el, '::before', depth);
      for (const c of el.children) walk(c, depth, ox, oy);
      if (cs.visibility === 'visible') drawn(el, '::after', depth);
      return;
    }
    const r = el.getBoundingClientRect();
    const seen = el.checkVisibility({ visibilityProperty: true });
    const isSvg = el.tagName.toLowerCase() === 'svg';
    let d = depth;
    if (seen && (r.width > 0 || r.height > 0)) {
      const tag = el.tagName.toLowerCase();
      const id = el.id && !/[\s#]/.test(el.id) ? `#${el.id}` : '';
      const text = ownText(el);
      const cs = getComputedStyle(el);
      const lines = FIELD.test(el.tagName) ? fieldOf(cs, r) : isSvg ? '-' : linesOf(lineBoxes(el), r.left, r.top);
      rows.push(`${depth} ${tag}${id} ${num(r.left + scrollX - ox)},${num(r.top + scrollY - oy)},${num(r.width)},${num(r.height)} ${num(parseFloat(cs.fontSize))} ${lines}${text ? ` ${text}` : ''}`);
      cls.push([...el.classList].slice(0, 2).join('.'));
      d = depth + 1;
    }
    if (isSvg) return;   // an icon is one box
    if (seen) drawn(el, '::before', d);
    for (const c of el.children) walk(c, d, ox, oy);
    if (seen) drawn(el, '::after', d);
  };
  if (state === 'page') walk(document.documentElement, 0, 0, 0);
  else if (state === 'menu') {
    const header = document.querySelector('header.bmn-nav');
    const menu = document.getElementById('mobile-menu');
    if (header) walk(header, 0, 0, 0);
    if (menu && !(header && header.contains(menu))) walk(menu, 0, 0, 0);
  } else if (state === 'folds') {
    // closed folds a visitor can see (one inside another closed fold opens with its parent)
    const folds = [...document.querySelectorAll('details:not([open])')].filter(d => d.checkVisibility());
    for (const d of folds) {
      const opened = [d, ...d.querySelectorAll('details:not([open])')];
      for (const x of opened) x.open = true;
      const r = d.getBoundingClientRect();
      walk(d, 0, r.left + scrollX, r.top + scrollY);
      for (const x of opened) x.open = false;
    }
  }
  return { rows, cls };
}

// Take a state twice, a moment apart, until two takes agree: a page still
// moving (a slide, a late font) must not reach the baseline or fail the lock.
async function steady(page, state) {
  let a = await page.evaluate(capture, state);
  for (let i = 0; i < 25; i++) {
    await page.waitForTimeout(60);
    const b = await page.evaluate(capture, state);
    if (a.rows.length === b.rows.length && a.rows.every((r, k) => r === b.rows[k])) return b;
    a = b;
  }
  throw new Error(`the ${state} state never stopped moving`);
}

// Scroll the whole page once, a screen at a time, so everything lazy loads, then
// back to the top (lib's settle() does the same for screenshots, more slowly).
async function loadLazy(page) {
  await page.evaluate(async () => {
    const frame = () => new Promise(r => requestAnimationFrame(() => r()));
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
      scrollTo({ top: y, left: 0, behavior: 'instant' });
      await frame();
    }
    scrollTo({ top: 0, left: 0, behavior: 'instant' });
    await frame(); await frame();
  });
}

async function fingerprint(ctx, url, state) {
  const page = await ctx.newPage();
  try {
    await page.goto(`${url}/${state}`, { waitUntil: 'load', timeout: 45000 });
    await atRest(page);
    await loadLazy(page);
    await atRest(page);   // the sticky bar hears that the page is back at the top and finishes its slide; pictures finish loading
    const out = {};
    out.page = await steady(page, 'page');
    // The menu, opened by a click sent from inside the page (a click through the
    // browser's input queue waits its turn when several pages are measured at once).
    const press = sel => page.evaluate(sel => {
      const el = document.querySelector(sel);
      if (!el || !el.checkVisibility({ visibilityProperty: true })) return null;
      el.click();
      return el.getAttribute('aria-expanded');
    }, sel);
    const TOGGLE = 'header.bmn-nav .bmn-nav__toggle', CARET = '#mobile-menu .bmn-nav__caret';
    const opened = await press(TOGGLE);
    if (opened !== null) {
      if (opened !== 'true') throw new Error('the menu button did not open the menu');
      await atRest(page);
      out.menu = await steady(page, 'menu');
      const list = await press(CARET);
      if (list !== null) {
        if (list !== 'true') throw new Error('the menu\'s "Parties at Home" arrow did not open its list');
        await atRest(page);
        out['menu+packages'] = await steady(page, 'menu');
      }
      await press(TOGGLE);
      await atRest(page);
    }
    // folds last, with transitions off: each is opened, measured and closed again in one step
    await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
    const folds = await page.evaluate(capture, 'folds');
    if (folds.rows.length) out.folds = folds;
    return out;
  } finally {
    await page.close();
  }
}

// { "<page state>": { "<width>": { page: {rows, cls}, menu: ..., ... } } }
export async function runFingerprints({ pages, widths = WIDTHS, root = SITE, concurrency = 6 } = {}) {
  const states = withLanes(pages);
  const { srv, url } = await serve(0, root);
  const browser = await launch({ offline: true });
  const out = Object.fromEntries(states.map(s => [s, {}]));
  const errors = [];
  try {
    for (const w of widths) {
      const ctx = await newMobileContext(browser, w, { colorScheme: 'light' });
      await ctx.clock.setFixedTime(new Date(FIXED_NOW));
      let i = 0;
      await Promise.all(Array.from({ length: Math.min(concurrency, states.length) }, async () => {
        while (i < states.length) {
          const s = states[i++];
          for (let attempt = 1; ; attempt++) {
            try { out[s][w] = await fingerprint(ctx, url, s); break; } catch (e) {
              if (attempt >= 3) { errors.push(`${s} @${w}: ${e.message.split('\n')[0].slice(0, 160)}`); break; }
            }
          }
        }
      }));
      await ctx.close();
    }
  } finally {
    await browser.close();
    srv.close();
  }
  return { chromium: browser.version(), results: out, errors };
}

// ---- comparing two sets of rows ---------------------------------------------
function parseRow(s) {
  const m = s.match(/^(\d+) (\S+) (\S+) (\S+) (\S+)(?: ([\s\S]*))?$/);
  const [tag, id] = m[2].split('#');
  return { depth: Number(m[1]), tag, id: id || '', box: m[3], fs: m[4], lines: m[5], text: m[6] || '' };
}
function tree(rows, cls) {
  const root = { depth: -1, children: [], parent: null };
  const stack = [root];
  rows.forEach((s, i) => {
    const n = { ...parseRow(s), cls: cls ? cls[i] : '', children: [] };
    while (stack.length > n.depth + 1) stack.pop();
    n.parent = stack[stack.length - 1];
    n.parent.children.push(n);
    stack.push(n);
  });
  return root;
}
const size = n => 1 + n.children.reduce((s, c) => s + size(c), 0);
// what an element and everything in it says: used only to line children up when some were added or removed
function says(n) {
  if (n.sig === undefined) {
    let h = 0;
    const s = `${n.tag}|${n.text}|${n.children.map(says).join(',')}`;
    for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
    n.sig = h;
  }
  return n.sig;
}
// Pair the children of two matched elements: by position when the tags line up,
// otherwise by longest common run of identical subtrees, then by tag in between.
function pair(a, b) {
  if (a.length === b.length && a.every((x, i) => x.tag === b[i].tag)) return a.map((x, i) => [x, b[i]]);
  const p = a.length, q = b.length;
  const L = Array.from({ length: p + 1 }, () => new Int32Array(q + 1));
  for (let i = p - 1; i >= 0; i--) for (let j = q - 1; j >= 0; j--) L[i][j] = says(a[i]) === says(b[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  const between = (as, bs) => {
    const used = new Set();
    for (const x of as) {
      const k = bs.findIndex((y, j) => !used.has(j) && y.tag === x.tag);
      if (k === -1) out.push([x, null]); else { for (let j = 0; j < k; j++) if (!used.has(j)) { used.add(j); out.push([null, bs[j]]); } used.add(k); out.push([x, bs[k]]); }
    }
    bs.forEach((y, j) => { if (!used.has(j)) out.push([null, y]); });
  };
  let i = 0, j = 0, i0 = 0, j0 = 0;
  while (i < p && j < q) {
    if (says(a[i]) === says(b[j])) { between(a.slice(i0, i), b.slice(j0, j)); out.push([a[i], b[j]]); i++; j++; i0 = i; j0 = j; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  between(a.slice(i0), b.slice(j0));
  return out;
}
// "#faq > div.bmn-container > details.bmn-faq__item[3] > summary": from the nearest id; [3] is the third visible <details> in its parent
function selector(n, state) {
  const parts = [];
  for (let x = n; x && x.depth >= 0; x = x.parent) {
    const same = x.parent.children.filter(c => c.tag === x.tag);
    if (x.depth === 0 && state === 'folds') {
      const sum = x.children.find(c => c.tag === 'summary');
      parts.unshift(`fold ${same.indexOf(x) + 1}${sum && sum.text ? ` "${sum.text.slice(0, 32)}"` : ''}`);
      break;
    }
    if ((x.tag === 'html' || x.tag === 'body') && parts.length) break;
    parts.unshift(x.tag + (x.id ? `#${x.id}` : x.cls ? `.${x.cls}` : '') + (!x.id && same.length > 1 ? `[${same.indexOf(x) + 1}]` : ''));
    if (x.id) break;
  }
  return parts.join(' > ');
}
const boxOf = s => { const [x, y, w, h] = s.split(',').map(Number); return { x, y, w, h }; };
const showBox = s => { const b = boxOf(s); return `${b.x},${b.y} ${b.w}x${b.h}`; };
const quote = t => (t ? ` "${t.length > 40 ? `${t.slice(0, 40)}…` : t}"` : '');
const signed = v => `${v > 0 ? '+' : ''}${Math.round(v * 100) / 100}`;
// "3:0,3.5,291.4,77.5:1k2j3" -> "3 lines 0,3.5 to 291.4,77.5"; "f:13,11,345,37" -> "13,11 to 345,37"
function showLines(s) {
  if (s === '-') return 'none';
  const [n, at] = s.split(':');
  const [l, t, r, b] = at.split(',');
  return `${n === 'f' ? '' : `${n} line${n === '1' ? '' : 's'} `}${l},${t} to ${r},${b}`;
}
// what to say when the lines of an element's own text (or a field's inner box) differ
function linesChange(was, now) {
  if (was[0] === 'f' || now[0] === 'f') return `inner box ${showLines(was)} → ${showLines(now)}`;
  const a = showLines(was), b = showLines(now);
  return a === b ? `text inside it: a line between the first and the last moved (${a})` : `text inside it ${a} → ${b}`;
}

// Differences between the baseline rows and the rows now, in document order.
// A box that only changed size because something inside it did is marked
// `container`: the report lists what changed first and counts those at the end.
export function diffRows(oldRows, nowRows, nowCls, state) {
  const A = tree(oldRows), B = tree(nowRows, nowCls);
  const diffs = [];
  // both return true when something in the subtree changed in itself (size, text, its lines, font size, added, removed), not just moved
  const walk = (o, n) => {
    let d = null;
    if (o.box !== n.box || o.fs !== n.fs || o.lines !== n.lines || o.text !== n.text) {
      const a = boxOf(o.box), b = boxOf(n.box);
      d = { kind: 'changed', sel: selector(n, state), text: n.text, was: o, now: n, dx: b.x - a.x, dy: b.y - a.y, dw: b.w - a.w, dh: b.h - a.h };
      d.movedOnly = d.dw === 0 && d.dh === 0 && o.fs === n.fs && o.lines === n.lines && o.text === n.text;
      diffs.push(d);
    }
    const inside = kids(o.children, n.children);
    if (d && !d.movedOnly && inside && o.fs === n.fs && o.lines === n.lines && o.text === n.text) d.container = true;
    return inside || (!!d && !d.movedOnly);
  };
  const kids = (as, bs) => {
    let any = false;
    for (const [x, y] of pair(as, bs)) {
      if (x && y) { if (walk(x, y)) any = true; continue; }
      any = true;
      if (x) diffs.push({ kind: 'removed', sel: selector(x, state), text: x.text, was: x, count: size(x) });
      else diffs.push({ kind: 'added', sel: selector(y, state), text: y.text, now: y, count: size(y) });
    }
    return any;
  };
  kids(A.children, B.children);
  return diffs;
}
const elementsIn = diffs => diffs.reduce((n, d) => n + (d.count || 1), 0);

// Lines for the report. What changed in itself comes first, in page order; a run
// of elements that only moved, all by the same amount, is one line; boxes that
// only grew or shrank with what is inside them are counted in a last line.
function describe(diffs, full = false) {
  const lines = [];
  // on screen a long path keeps its start and its last two steps; the report file has it whole
  if (!full) {
    const cut = sel => { const p = sel.split(' > '); return p.length > 4 ? `${p[0]} > … > ${p.slice(-2).join(' > ')}` : sel; };
    diffs = diffs.map(d => ({ ...d, sel: cut(d.sel) }));
  }
  const px = v => `${Math.round(Math.abs(v) * 100) / 100}px`;
  const by = d => [d.dx ? `${px(d.dx)} ${d.dx > 0 ? 'right' : 'left'}` : '', d.dy ? `${px(d.dy)} ${d.dy > 0 ? 'down' : 'up'}` : ''].filter(Boolean).join(' and ');
  const delta = d => [d.dx ? `x ${signed(d.dx)}` : '', d.dy ? `y ${signed(d.dy)}` : '', d.dw ? `width ${signed(d.dw)}` : '', d.dh ? `height ${signed(d.dh)}` : ''].filter(Boolean).join(', ');
  const list = diffs.filter(d => !d.container);
  for (let i = 0; i < list.length; i++) {
    const d = list[i];
    if (d.kind === 'added') { lines.push(`added    ${d.sel}${quote(d.text)}  box ${showBox(d.now.box)}${d.count > 1 ? `  (and ${d.count - 1} inside it)` : ''}`); continue; }
    if (d.kind === 'removed') { lines.push(`removed  ${d.sel}${quote(d.text)}  box was ${showBox(d.was.box)}${d.count > 1 ? `  (and ${d.count - 1} inside it)` : ''}`); continue; }
    if (d.movedOnly) {
      let j = i;
      // "the same amount" allows for rounding: 5.48 and 5.49 are one shift
      while (j + 1 < list.length && list[j + 1].movedOnly && Math.abs(list[j + 1].dx - d.dx) <= 0.02 && Math.abs(list[j + 1].dy - d.dy) <= 0.02) j++;
      if (j > i) {
        lines.push(`moved    ${j - i + 1} elements ${by(d)}, from ${d.sel}${quote(d.text)}  box ${showBox(d.was.box)} → ${showBox(d.now.box)}  to ${list[j].sel}${quote(list[j].text)}`);
        i = j;
      } else lines.push(`moved    ${d.sel}${quote(d.text)}  box ${showBox(d.was.box)} → ${showBox(d.now.box)}  (${by(d)})`);
      continue;
    }
    const what = [];
    what.push(d.was.box !== d.now.box ? `box ${showBox(d.was.box)} → ${showBox(d.now.box)}  (${delta(d)})` : `box ${showBox(d.now.box)} as it was`);
    if (d.was.fs !== d.now.fs) what.push(`font size ${d.was.fs} → ${d.now.fs}px`);
    if (d.was.lines !== d.now.lines) what.push(linesChange(d.was.lines, d.now.lines));
    if (d.was.text !== d.now.text) what.push(`text${quote(d.was.text) || ' (none)'} →${quote(d.now.text) || ' (none)'}`);
    lines.push(`changed  ${d.sel}${d.was.text === d.now.text ? quote(d.text) : ''}  ${what.join('; ')}`);
  }
  const boxes = diffs.filter(d => d.container);
  if (boxes.length) lines.push(`resized  ${boxes.length} box${boxes.length === 1 ? '' : 'es'} around those, with what is inside ${boxes.length === 1 ? 'it' : 'them'}: ${boxes.slice(0, 4).map(d => d.sel).join(', ')}${boxes.length > 4 ? ', …' : ''}`);
  return lines;
}

export function readBaseline(file = BASELINE) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
}

// Compare fingerprints with the baseline. Returns one entry per page state and width that differs.
export function compare(base, results, widths) {
  const out = [];
  for (const [state, byWidth] of Object.entries(results)) {
    for (const w of widths) {
      const now = byWidth[w];
      if (!now) continue;   // could not be measured: reported as an error
      const was = base?.pages?.[state]?.[w];
      if (!was) { out.push({ page: state, width: w, missing: true }); continue; }
      const states = [];
      for (const s of STATES) {
        const a = was[s] || [], b = now[s]?.rows || [];
        if (a.length === b.length && a.every((r, i) => r === b[i])) continue;
        const diffs = diffRows(a, b, now[s]?.cls, s);
        if (diffs.length) states.push({ state: s, elements: elementsIn(diffs), of: Math.max(a.length, b.length), lines: describe(diffs), fullLines: describe(diffs, true) });
      }
      if (states.length) out.push({ page: state, width: w, states });
    }
  }
  return out;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = parseArgs();
  const root = siteRoot(args);
  const baseFile = args.baseline && args.baseline !== true ? path.resolve(ROOT, String(args.baseline)) : BASELINE;
  const widths = args.widths && args.widths !== true ? String(args.widths).split(',').map(Number) : WIDTHS;
  const short = s => s.replace('.html', '').replace('?for=', ' / ');
  const rel = f => path.relative(process.cwd(), f);
  if (args.update && (!args.pages || args.pages === true)) {
    console.log('--update needs the pages the change lists: npm run phonelock -- --update --pages faq,terms\n(--pages all accepts every page: only for a first baseline, or a change that is meant to move every phone page)');
    process.exit(2);
  }
  const named = pickPages(args.pages || args._[0]);
  const gone = named.filter(p => !fs.existsSync(path.join(root, p)));
  const pages = named.filter(p => !gone.includes(p));
  if (gone.length && !args.update) { console.log(`no such page in ${rel(root) || '.'}: ${gone.join(', ')}`); process.exit(2); }

  // A baseline whose rows hold something else (an older phone lock wrote it) cannot be compared row by row.
  const there = readBaseline(baseFile);
  const older = !!there && (there.made?.rows || 1) !== ROWS;
  if (older && !(args.update && args.pages === 'all')) {
    console.log(`✗ ${rel(baseFile)} was written by ${(there.made?.rows || 1) < ROWS ? 'an older' : 'a newer'} phone lock (its rows hold other things than this one measures), so nothing can be compared.\nMake it again from the untouched site, on the commit before the change: npm run phonelock -- --update --pages all`);
    process.exit(1);
  }
  const base = older ? null : there;

  const t0 = Date.now();
  const { chromium, results, errors } = await runFingerprints({ pages, widths, root, concurrency: Number(args.concurrency || 6) });
  const differ = compare(base, results, widths);
  // a whole-site run also notices a page that is in the baseline and no longer in the folder
  const strays = base && (!args.pages || args.pages === 'all') ? Object.keys(base.pages).filter(s => !(s in results)) : [];
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  const nStates = Object.keys(results).length;

  // ---- the report
  const full = [], brief = [];
  const perPage = new Map();
  for (const d of differ) { if (!perPage.has(d.page)) perPage.set(d.page, []); perPage.get(d.page).push(d); }
  const maxLines = Number(args.max || 6), maxPages = Number(args.show || 4);
  let shown = 0;
  for (const [page, list] of perPage) {
    const head = `✗ ${short(page)}: ${list.map(d => `${d.width}px ${d.missing ? 'not in the baseline' : `${d.states.reduce((n, s) => n + s.elements, 0)} elements`}`).join(' · ')}`;
    full.push(head); brief.push(head);
    const detail = args.all || shown++ < maxPages;
    let first = true;
    for (const d of list) {
      if (d.missing) continue;
      for (const s of d.states) {
        const title = `    ${short(page)} @${d.width} ${s.state}: ${s.elements} of ${s.of} elements differ`;
        full.push(title, ...s.fullLines.map(l => `      ${l}`));
        if (detail && (args.all || first)) {
          brief.push(title, ...s.lines.slice(0, args.all ? Infinity : maxLines).map(l => `      ${l}`));
          if (!args.all && s.lines.length > maxLines) brief.push(`      … ${s.lines.length - maxLines} more lines`);
          first = false;
        }
      }
    }
    if (detail && !args.all && list.some(d => !d.missing) && list.reduce((n, d) => n + (d.states?.length || 0), 0) > 1) brief.push('    (the other widths and states are in the report file)');
  }
  if (!args.all && perPage.size > maxPages) brief.push(`(details for the first ${maxPages} pages; the rest are in the report file)`);
  ensureDir(path.join(OUT, 'phonelock'));
  const reportFile = path.join(OUT, 'phonelock', 'report.txt');
  fs.writeFileSync(reportFile, [`phone lock, ${new Date().toISOString()}, ${rel(root) || '.'} against ${rel(baseFile)}`, '[3] after a tag means the third visible element of that tag in its parent; boxes are x,y widthxheight from the top left of the page (of the fold, in the folds state)', 'text inside an element is the lines of its own words, from the element\'s own corner: how many, where the first starts, where the last ends', 'a ::before or ::after box is what the browser resolved from the rule: its offset from the box it is placed in (0,0 when it is not placed) and its size', '', ...(full.length ? full : ['no differences']), ...errors.map(e => `✗ could not be measured: ${e}`)].join('\n') + '\n');

  if (args.update) {
    if (errors.length) {
      errors.forEach(e => console.log(`✗ could not be measured: ${e}`));
      console.log('\nnothing written: run it again');
      process.exit(1);
    }
    const data = {
      about: 'The phone lock: the layout fingerprint of every page at 360, 390 and 430 px (npm run phonelock). One row per visible element: depth, tag (and id), box x,y,width,height, font size, the lines of its own text (how many, where the first starts and the last ends from the element\'s corner, a hash of every line box; f: is a form field\'s inner box; - is none), own text. A ::before or ::after row is what a rule draws: offset and size as the browser resolved them, font size, content. Written by `npm run phonelock -- --update --pages <the pages the change lists>`. Never edit by hand.',
      made: { rows: ROWS, chromium, platform: process.platform, clock: FIXED_NOW, viewports: Object.fromEntries(WIDTHS.map(w => [w, `${w}x${VIEWPORTS[w].height}`])) },
      pages: base ? base.pages : {},
    };
    if (base && base.made?.chromium && base.made.chromium !== chromium && pages.length < Object.keys(base.pages).length) {
      console.log(`✗ the baseline was made with Chromium ${base.made.chromium} and this is ${chromium}: a part update would mix two browsers' rows. Use --update --pages all on the commit before the change, then update the pages the change lists.`);
      process.exit(1);
    }
    for (const [state, byWidth] of Object.entries(results)) {
      data.pages[state] ||= {};
      for (const w of widths) data.pages[state][w] = Object.fromEntries(Object.entries(byWidth[w]).map(([s, v]) => [s, v.rows]));
    }
    const out = [...gone.flatMap(p => withLanes([p])), ...(args.pages === 'all' ? Object.keys(data.pages).filter(s => !(s in results)) : [])];
    for (const state of out) if (data.pages[state]) { delete data.pages[state]; console.log(`${short(state)}: no longer a page, taken out of the baseline`); }
    fs.writeFileSync(baseFile, JSON.stringify(data, null, 1) + '\n');
    if (!base) console.log(older ? 'a new baseline: the one there was written by another phone lock and could not be compared, so nothing in it was checked' : 'a new baseline: there was nothing to compare with');
    else if (brief.length) { console.log('accepted:'); brief.forEach(l => console.log(l.replace(/^✗/, '·'))); } else console.log('nothing differed from the baseline');
    console.log(`\nphone lock: baseline updated for ${nStates} page${nStates === 1 ? '' : 's'} at ${widths.join(', ')} px in ${secs} s (${rel(baseFile)})`);
    if (pages.length < fs.readdirSync(root).filter(f => f.endsWith('.html') && f !== 'index.html').length) console.log('now run `npm run phonelock` for the pages you did not name');
  } else if (!base) {
    console.log(`✗ no baseline at ${rel(baseFile)}: make one from the untouched site with npm run phonelock -- --update --pages all`);
    process.exitCode = 1;
  } else {
    brief.forEach(l => console.log(l));
    errors.forEach(e => console.log(`✗ could not be measured: ${e}`));
    strays.forEach(s => console.log(`✗ ${short(s)}: in the baseline, but no longer a page (take it out with npm run phonelock -- --update --pages ${s.split('?')[0].replace('.html', '')})`));
    const bad = perPage.size;
    if (bad && base?.made?.chromium && base.made.chromium !== chromium) console.log(`note: the baseline was made with Chromium ${base.made.chromium}; this is ${chromium}. A different browser build lays text out differently: see the top of tools/phonelock.mjs.`);
    console.log(`\nphone lock: ${nStates} page${nStates === 1 ? '' : 's'} at ${widths.join(', ')} px in ${secs} s: ${bad || errors.length ? `${bad} differ${bad === 1 ? 's' : ''} from the baseline${errors.length ? `, ${errors.length} could not be measured` : ''}` : '0 differences'}`);
    if (bad) console.log(`every difference: ${rel(reportFile)}\nif the change is meant to reach these phone pages: npm run phonelock -- --update --pages ${[...new Set([...perPage.keys()].map(p => p.split('?')[0].replace('.html', '')))].join(',')}`);
    else if (!errors.length && !strays.length) console.log('(layout only: boxes, lines of text and font sizes. A change of colour or picture moves none of them: npm run vdiff -- --width 390)');
    if (bad || errors.length || strays.length) process.exitCode = 1;
  }
}
