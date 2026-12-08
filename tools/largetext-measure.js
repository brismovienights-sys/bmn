// In-page measurement for tools/largetext.mjs (pass 67, review round 5). Serialized into the page by largetext.mjs.
// Returns { metrics, problems[] } for the current state of the page.
// Problem types:
//   split     a word split across two line boxes (kind: midword | hyphen | slash | wbr | email)
//   clip      text clipped by an overflow:hidden/clip ancestor, a mask, or the viewport (fixed layers: viewport bottom)
//   overlap   text over text, text over a badge/control box, or a badge/control box over another
//   wide      the document is wider than the viewport (with the element(s) that start the overflow)
//   offscreen a control pushed off-screen (right/left edge, or below the viewport in a fixed layer) or clipped
//   underbar  a control that stays under the sticky bar at the end of the page / reserve smaller than the bar
//   chrome    the sticky header plus sticky bar take too much of the screen
function bmnMeasure(opts) {
  const state = opts.state || 'default';
  const de = document.documentElement;
  const vw = de.clientWidth, vh = de.clientHeight;
  const S = new Map();
  const cs = el => { let s = S.get(el); if (!s) { s = getComputedStyle(el); S.set(el, s); } return s; };
  const RB = new Map();
  const br = el => { let r = RB.get(el); if (!r) { r = el.getBoundingClientRect(); RB.set(el, r); } return r; };
  const SVGNS = 'http://www.w3.org/2000/svg';
  const problems = [];
  const px = v => parseFloat(v) || 0;
  const alpha = c => { if (!c || c === 'transparent') return 0; const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return 1; const p = m[1].split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };

  function selOf(el) {
    if (!el || el.nodeType !== 1) return '';
    const parts = [];
    for (let a = el; a && a.nodeType === 1 && a !== document.body && a !== de && parts.length < 4; a = a.parentElement) {
      let s = a.tagName.toLowerCase();
      if (a.id) { parts.unshift(s + '#' + a.id); break; }
      const cls = [...a.classList].filter(c => !/^(is-|js-)/.test(c)).slice(0, 2);
      if (cls.length) s += '.' + cls.join('.');
      parts.unshift(s);
    }
    return parts.join(' > ');
  }
  // the nearest element up the chain that has a class or id: a stable "component" name for grouping
  function compOf(el) {
    for (let a = el; a && a.nodeType === 1 && a !== de; a = a.parentElement) {
      if (a.classList && a.classList.length) return a.tagName.toLowerCase() + '.' + a.classList[0];
      if (a.id) return a.tagName.toLowerCase() + '#' + a.id;
    }
    return el && el.tagName ? el.tagName.toLowerCase() : '';
  }

  // ---- rendering / visibility --------------------------------------------------------------
  const RD = new Map();
  function rendered(el) {   // display, opacity and sr-only clipping up the chain (not visibility: it inherits)
    if (!el || el === de || el === document.body) return true;
    if (RD.has(el)) return RD.get(el);
    let v = true;
    const s = cs(el);
    // checkVisibility: false inside a closed <details> (content-visibility: hidden slot), display:none, opacity 0
    if (el.checkVisibility && !el.checkVisibility({ contentVisibilityAuto: false, opacityProperty: true, checkOpacity: true })) v = false;
    else if (s.display === 'none') v = false;
    else if (parseFloat(s.opacity) < 0.05) v = false;
    else if (s.clipPath && /inset\(\s*50%/.test(s.clipPath)) v = false;
    else if (s.position === 'absolute' && s.clip && /rect\(0px,?\s*0px,?\s*0px,?\s*0px\)/.test(s.clip)) v = false;
    else if ((s.overflowX !== 'visible' || s.overflowY !== 'visible') && s.display !== 'contents') {
      const r = br(el); if (r.width <= 2 || r.height <= 2) v = false;
    }
    if (v) v = rendered(el.parentElement);
    RD.set(el, v);
    return v;
  }
  // a sticky bar on its way out (data-hidden="true", still sliding) is not part of the page
  const visibleEl = el => rendered(el) && cs(el).visibility === 'visible' && !(el.closest && el.closest('.bmn-stickybar[data-hidden="true"]'));

  // the "layer" an element paints in: its nearest fixed or sticky ancestor (or none)
  const LY = new Map();
  function layerOf(el) {
    if (!el || el === de || el === document.body) return null;
    if (LY.has(el)) return LY.get(el);
    const p = cs(el).position;
    const v = (p === 'fixed' || p === 'sticky') ? el : layerOf(el.parentElement);
    LY.set(el, v);
    return v;
  }

  // ---- inline runs (words may cross inline element boundaries) -----------------------------
  const ATOMIC = new Set(['IMG', 'INPUT', 'SELECT', 'TEXTAREA', 'VIDEO', 'IFRAME', 'CANVAS', 'OBJECT', 'HR', 'PICTURE', 'METER', 'PROGRESS', 'EMBED']);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'TITLE', 'HEAD', 'OPTION', 'DATALIST', 'OPTGROUP']);
  const runs = [];
  const textNodes = [];
  let cur = null;
  function breakRun() { if (cur && cur.segs.length) runs.push(cur); cur = null; }
  function addText(node, container) {
    if (!cur || cur.container !== container) { breakRun(); cur = { container, segs: [], str: '', wbr: [] }; }
    cur.segs.push({ node, off: cur.str.length, len: node.data.length });
    cur.str += node.data;
    textNodes.push(node);
  }
  function walk(el, container) {
    for (let n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) { if (n.data.length) addText(n, container); continue; }
      if (n.nodeType !== 1) continue;
      if (SKIP.has(n.tagName)) continue;
      if (n.namespaceURI === SVGNS) { breakRun(); continue; }
      const s = cs(n);
      if (s.display === 'none') continue;
      if (n.tagName === 'WBR') { if (cur && cur.container === container) cur.wbr.push(cur.str.length); continue; }
      if (n.tagName === 'BR') { breakRun(); continue; }
      if (s.display === 'contents') { walk(n, container); continue; }
      if (s.display === 'inline' && !ATOMIC.has(n.tagName) && n.tagName !== 'BUTTON') { walk(n, container); continue; }
      breakRun();
      if (!ATOMIC.has(n.tagName)) walk(n, n);
      breakRun();
    }
  }
  walk(document.body, document.body);
  breakRun();

  const textVisible = node => { const p = node.parentElement; return p && visibleEl(p); };
  function rectsOf(node, a, b) {
    const rg = document.createRange();
    rg.setStart(node, a); rg.setEnd(node, b);
    return [...rg.getClientRects()].filter(r => r.width > 0.5 && r.height > 0.5);
  }
  // fragments on different lines: sorted by top, a fragment starting below (most of) the previous one is a new line
  function lineCount(rects) {
    if (rects.length < 2) return rects.length;
    const rs = [...rects].sort((x, y) => x.top - y.top || x.left - y.left);
    let n = 1, prev = rs[0];
    for (let i = 1; i < rs.length; i++) {
      const r = rs[i];
      if (r.top > prev.bottom - 0.3 * Math.min(r.height, prev.height)) { n++; prev = r; }
      else if (r.bottom > prev.bottom) prev = r;
    }
    return n;
  }

  // ---- (a) words split across line boxes -------------------------------------------------
  const BREAKABLE_AFTER = /[-‐‑‒–—\/­​]/;
  for (const run of runs) {
    const re = /\S+/g; let m;
    while ((m = re.exec(run.str))) {
      const w = m[0];
      if (w.length < 2) continue;
      if (!/[A-Za-z0-9$]/.test(w)) continue;
      const i0 = m.index, i1 = m.index + w.length;
      // the pieces of the word, one per text node it crosses
      const pieces = [];
      for (const sg of run.segs) {
        const a = Math.max(i0, sg.off), b = Math.min(i1, sg.off + sg.len);
        if (a < b) pieces.push({ node: sg.node, a: a - sg.off, b: b - sg.off, ra: a });
      }
      if (!pieces.length || !pieces.every(pc => textVisible(pc.node))) continue;
      let rects = [];
      for (const pc of pieces) rects = rects.concat(rectsOf(pc.node, pc.a, pc.b));
      if (lineCount(rects) < 2) continue;
      // where does it break? per character
      const chars = [];
      for (const pc of pieces) for (let k = pc.a; k < pc.b; k++) {
        const r = rectsOf(pc.node, k, k + 1)[0];
        if (r) chars.push({ idx: pc.ra + (k - pc.a), r, ch: pc.node.data[k] });
      }
      const parts = []; let curPart = '', prevR = null; const breaks = [];
      for (const c of chars) {
        if (prevR && c.r.top > prevR.bottom - 0.3 * Math.min(c.r.height, prevR.height)) { parts.push(curPart); curPart = ''; breaks.push(c.idx); }
        curPart += c.ch; prevR = c.r;
      }
      parts.push(curPart);
      if (parts.length < 2) continue;   // rect quirk, not a real break
      let kind = 'midword';
      const ownerEl = pieces[0].node.parentElement;
      if (/@|^https?:|^www\.|\.com|\.au\b/.test(w)) kind = 'email';
      else if (ownerEl.closest('.bmn-slot:not(.bmn-sophiie)') && /^\[|\]$|^[A-Z]{3,}$/.test(w)) kind = 'placeholder';
      else if (breaks.every(bi => BREAKABLE_AFTER.test(run.str[bi - 1] || '') || run.wbr.includes(bi))) {
        const ch = run.str[breaks[0] - 1] || '';
        kind = run.wbr.includes(breaks[0]) ? 'wbr' : (ch === '/' ? 'slash' : 'hyphen');
      }
      const owner = pieces[0].node.parentElement;
      const ctxS = run.str.slice(Math.max(0, i0 - 25), Math.min(run.str.length, i1 + 25)).replace(/\s+/g, ' ').trim();
      problems.push({ type: 'split', kind, word: w, parts, sel: selOf(owner), comp: compOf(owner), ctx: ctxS,
        fs: cs(owner).fontSize, ow: cs(owner).overflowWrap, ws: cs(owner).whiteSpace,
        cw: Math.round(br(run.container === document.body ? owner : run.container).width) });
    }
  }

  // ---- text rects for clipping and overlap -------------------------------------------------
  const items = [];   // text fragments
  for (const node of textNodes) {
    if (!node.data.trim()) continue;
    if (!textVisible(node)) continue;
    const el = node.parentElement;
    const rs = rectsOf(node, 0, node.data.length);
    const f = px(cs(el).fontSize);
    // ink box: the content area minus most of the ascender/descender room (tight display line-heights otherwise read as overlaps)
    for (const r of rs) items.push({ node, el, r, f, ink: { left: r.left, right: r.right, top: r.top + 0.18 * f, bottom: r.bottom - 0.18 * f, height: Math.max(1, r.height - 0.36 * f) }, layer: layerOf(el), t: node.data.trim().replace(/\s+/g, ' ').slice(0, 60) });
  }

  // ---- (b) clipping --------------------------------------------------------------------
  function parseNotches(maskStr, box) {
    const out = [];
    const re = /circle at (\S+) (\S+?),\s*(?:rgba?\([^)]*\)|transparent|[a-z]+)\s+([\d.]+)px/g; let m;
    while ((m = re.exec(maskStr))) {
      const pos = (v, len) => v.endsWith('%') ? parseFloat(v) / 100 * len : parseFloat(v);
      out.push({ x: box.left + pos(m[1], box.width), y: box.top + pos(m[2], box.height), rr: parseFloat(m[3]) });
    }
    return out;
  }
  function rectHitsCircle(r, c) {
    const nx = Math.max(r.left, Math.min(c.x, r.right)), ny = Math.max(r.top, Math.min(c.y, r.bottom));
    return Math.hypot(nx - c.x, ny - c.y) < c.rr - 1;
  }
  const clipSeen = new Set();
  for (const it of items) {
    let r = { left: it.r.left, right: it.r.right, top: it.r.top, bottom: it.r.bottom };
    let hScroller = false, fixed = null, reported = false;
    for (let a = it.el; a && a !== document.body && a !== de; a = a.parentElement) {
      const s = cs(a);
      const b = br(a);
      const mask = (s.maskImage && s.maskImage !== 'none') ? s.maskImage : ((s.webkitMaskImage && s.webkitMaskImage !== 'none') ? s.webkitMaskImage : null);
      if (mask && !/url\(/.test(mask)) {
        const out = r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1;
        const notch = parseNotches(mask, b).some(c => rectHitsCircle(r, c));
        if (out || notch) {
          const k = 'mask|' + selOf(a) + '|' + it.t;
          if (!clipSeen.has(k)) { clipSeen.add(k); problems.push({ type: 'clip', how: notch ? 'mask-notch' : 'mask-box', text: it.t, sel: selOf(it.el), comp: compOf(it.el), by: selOf(a),
            px: Math.round(Math.max(b.left - r.left, r.right - b.right, b.top - r.top, r.bottom - b.bottom, notch ? 1 : 0)) }); }
          reported = true; break;
        }
      }
      const ox = s.overflowX, oy = s.overflowY;
      const pl = b.left + px(s.borderLeftWidth), pr = b.right - px(s.borderRightWidth), pt = b.top + px(s.borderTopWidth), pb = b.bottom - px(s.borderBottomWidth);
      const clipX = ox === 'hidden' || ox === 'clip', clipY = oy === 'hidden' || oy === 'clip';
      if (clipX || clipY) {
        const outX = clipX && (r.left < pl - 1 || r.right > pr + 1), outY = clipY && (r.top < pt - 1 || r.bottom > pb + 1);
        if (outX || outY) {
          // fully outside: hidden content (a closed panel, a scrolled carousel), not a cut word
          const inside = Math.min(r.right, pr) - Math.max(r.left, pl) > 0 && Math.min(r.bottom, pb) - Math.max(r.top, pt) > 0;
          if (inside) {
            const k = 'ov|' + selOf(a) + '|' + it.t;
            if (!clipSeen.has(k)) { clipSeen.add(k); problems.push({ type: 'clip', how: 'overflow-' + (outX ? 'x' : 'y'), text: it.t, sel: selOf(it.el), comp: compOf(it.el), by: selOf(a),
              px: Math.round(Math.max(outX ? Math.max(pl - r.left, r.right - pr) : 0, outY ? Math.max(pt - r.top, r.bottom - pb) : 0)) }); }
            reported = true;
          }
          break;
        }
      }
      // scroll containers: the text beyond them is reachable by scrolling; keep only the part in the scrollport
      const scX = ox === 'auto' || ox === 'scroll', scY = oy === 'auto' || oy === 'scroll';
      if (scX) { hScroller = true; r.left = Math.max(r.left, pl); r.right = Math.min(r.right, pr); }
      if (scY) { r.top = Math.max(r.top, pt); r.bottom = Math.min(r.bottom, pb); }
      if (r.right <= r.left || r.bottom <= r.top) break;
      if (s.position === 'fixed') { fixed = a; break; }
    }
    if (reported) continue;
    if (r.right <= r.left || r.bottom <= r.top) continue;
    if (!hScroller && (r.right > vw + 1 || r.left < -1)) {
      const k = 'vp|' + it.t;
      if (!clipSeen.has(k)) { clipSeen.add(k); problems.push({ type: 'clip', how: 'viewport-x', text: it.t, sel: selOf(it.el), comp: compOf(it.el), by: 'viewport', px: Math.round(Math.max(r.right - vw, -r.left)) }); }
    }
    if (fixed && (r.bottom > vh + 1 || r.top < -1)) {
      const k = 'vpy|' + it.t;
      if (!clipSeen.has(k)) { clipSeen.add(k); problems.push({ type: 'clip', how: 'viewport-y-fixed', text: it.t, sel: selOf(it.el), comp: compOf(it.el), by: selOf(fixed), px: Math.round(Math.max(r.bottom - vh, -r.top)) }); }
    }
  }

  // ---- (c) overlaps ----------------------------------------------------------------------
  const ov = (a, b) => ({ x: Math.min(a.right, b.right) - Math.max(a.left, b.left), y: Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) });
  // what of an element's content can be seen: its ancestors' padding boxes, per axis that does not overflow visibly
  const CR = new Map();
  function clipRect(el) {
    if (!el || el === document.body || el === de) return { left: -1e9, right: 1e9, top: -1e9, bottom: 1e9 };
    if (CR.has(el)) return CR.get(el);
    const s = cs(el);
    let r = s.position === 'fixed' ? { left: -1e9, right: 1e9, top: -1e9, bottom: 1e9 } : { ...clipRect(el.parentElement) };
    if (s.overflowX !== 'visible' || s.overflowY !== 'visible') {
      const b = br(el);
      const pl = b.left + px(s.borderLeftWidth), pr = b.right - px(s.borderRightWidth), pt = b.top + px(s.borderTopWidth), pb = b.bottom - px(s.borderBottomWidth);
      if (s.overflowX !== 'visible') { r.left = Math.max(r.left, pl); r.right = Math.min(r.right, pr); }
      if (s.overflowY !== 'visible') { r.top = Math.max(r.top, pt); r.bottom = Math.min(r.bottom, pb); }
    }
    CR.set(el, r);
    return r;
  }
  const clipTo = (a, c) => { const r = { left: Math.max(a.left, c.left), right: Math.min(a.right, c.right), top: Math.max(a.top, c.top), bottom: Math.min(a.bottom, c.bottom) }; r.height = r.bottom - r.top; return (r.right - r.left > 0.5 && r.height > 0.5) ? r : null; };
  for (const it of items) { const c = clipRect(it.el.parentElement === null ? it.el : it.el); it.ink = clipTo(it.ink, c) || null; }
  for (let i = items.length - 1; i >= 0; i--) if (!items[i].ink) items.splice(i, 1);
  const ovSeen = new Set();
  const sorted = items.slice().sort((a, b) => a.r.top - b.r.top);
  for (let i = 0; i < sorted.length; i++) {
    const A = sorted[i];
    for (let j = i + 1; j < sorted.length && sorted[j].r.top < A.r.bottom; j++) {
      const B = sorted[j];
      if (A.node === B.node || A.layer !== B.layer) continue;
      const o = ov(A.ink, B.ink);
      if (o.x > Math.max(2, 0.12 * Math.min(A.f, B.f)) && o.y > Math.max(2, 0.35 * Math.min(A.ink.height, B.ink.height))) {
        const k = [A.t, B.t].sort().join('|');
        if (ovSeen.has(k)) continue; ovSeen.add(k);
        problems.push({ type: 'overlap', with: 'text', text: A.t, sel: selOf(A.el), comp: compOf(A.el), text2: B.t, sel2: selOf(B.el), comp2: compOf(B.el), px: [Math.round(o.x), Math.round(o.y)] });
      }
    }
  }
  // badge and control boxes (small, painted: a background or a border)
  const boxes = [];
  const CTRL = /^(BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY|A|LABEL)$/;
  for (const el of document.body.querySelectorAll('*')) {
    if (el.namespaceURI === SVGNS || SKIP.has(el.tagName) || el.tagName === 'IMG' || el.tagName === 'VIDEO' || el.tagName === 'PICTURE') continue;
    if (!visibleEl(el)) continue;
    const s = cs(el);
    if (s.display === 'contents' || s.display === 'inline' && !CTRL.test(el.tagName)) continue;
    const b = br(el);
    if (b.width < 4 || b.height < 4) continue;
    if (b.width * b.height > 0.3 * vw * vh || (b.width > 0.92 * vw && b.height > 120)) continue;
    const painted = alpha(s.backgroundColor) > 0.05 || (s.backgroundImage && s.backgroundImage !== 'none') ||
      ['Top', 'Right', 'Bottom', 'Left'].some(sd => px(s['border' + sd + 'Width']) > 0 && alpha(s['border' + sd + 'Color']) > 0.05);
    if (!painted) continue;
    const isCtrl = CTRL.test(el.tagName) || el.getAttribute('role') === 'button';
    const isBadge = /badge|pill|flag|blurnote|chip|__tag|__t\b|tear|selected|stamp|label/.test(el.className && el.className.baseVal === undefined ? el.className : '');
    const positioned = s.position === 'absolute' || s.position === 'fixed';
    if (!isCtrl && !isBadge && !positioned) continue;
    const vb = clipTo({ left: b.left, right: b.right, top: b.top, bottom: b.bottom }, clipRect(el.parentElement));
    if (!vb) continue;
    boxes.push({ el, b: vb, layer: layerOf(el), positioned, kind: isCtrl ? 'control' : (isBadge ? 'badge' : 'box') });
  }
  for (const bx of boxes) {
    for (const it of items) {
      if (it.layer !== bx.layer) continue;
      if (bx.el.contains(it.node)) continue;
      const o = ov(it.ink, bx.b);
      if (o.x > Math.max(2, 0.12 * it.f) && o.y > Math.max(2, 0.35 * it.ink.height)) {
        const k = 'tb|' + it.t + '|' + selOf(bx.el);
        if (ovSeen.has(k)) continue; ovSeen.add(k);
        problems.push({ type: 'overlap', with: bx.kind, text: it.t, sel: selOf(it.el), comp: compOf(it.el), sel2: selOf(bx.el), comp2: compOf(bx.el), text2: (bx.el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40), px: [Math.round(o.x), Math.round(o.y)] });
      }
    }
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const A = boxes[i], B = boxes[j];
    if (A.layer !== B.layer || A.el.contains(B.el) || B.el.contains(A.el)) continue;
    if (!A.positioned && !B.positioned) continue;
    const o = ov(A.b, B.b);
    if (o.x > 2 && o.y > 2) {
      const k = 'bb|' + [selOf(A.el), selOf(B.el)].sort().join('|');
      if (ovSeen.has(k)) continue; ovSeen.add(k);
      problems.push({ type: 'overlap', with: 'box', text: (A.el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40), sel: selOf(A.el), comp: compOf(A.el),
        text2: (B.el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40), sel2: selOf(B.el), comp2: compOf(B.el), px: [Math.round(o.x), Math.round(o.y)] });
    }
  }

  // ---- (d) document wider than the viewport -------------------------------------------------
  const docW = Math.max(de.scrollWidth, document.body.scrollWidth);
  const metrics = { vw, vh, docW, rootFs: cs(de).fontSize, scrollY: Math.round(scrollY) };
  const inHScroll = el => { for (let a = el.parentElement; a && a !== document.body && a !== de; a = a.parentElement) { const ox = cs(a).overflowX; if (ox !== 'visible') return true; } return false; };
  if (docW > vw + 1) {
    const culprits = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (el.namespaceURI === SVGNS && el.tagName !== 'svg') continue;
      if (!visibleEl(el)) continue;
      const b = br(el);
      if (b.right <= vw + 1 || b.width < 1) continue;
      if (inHScroll(el)) continue;
      const p = el.parentElement;
      const pb = p ? br(p) : null;
      if (!p || p === document.body || pb.right <= vw + 1) culprits.push({ sel: selOf(el), comp: compOf(el), right: Math.round(b.right), w: Math.round(b.width), text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50) });
    }
    for (const it of items) {
      if (it.r.right > vw + 1 && br(it.el).right <= vw + 1 && !inHScroll(it.el)) culprits.push({ sel: selOf(it.el) + ' (text)', comp: compOf(it.el), right: Math.round(it.r.right), text: it.t });
    }
    culprits.sort((a, b) => b.right - a.right);
    problems.push({ type: 'wide', docW, vw, culprits: culprits.slice(0, 6) });
  }

  // ---- (e) controls off-screen, clipped, or under the sticky bar --------------------------------
  const ctrls = [...document.body.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex]:not([tabindex="-1"])')]
    .filter(el => visibleEl(el));
  const bar = document.querySelector('.bmn-stickybar');
  const barShown = bar && visibleEl(bar) && bar.getAttribute('data-hidden') !== 'true' && br(bar).height > 0 && br(bar).top < vh - 2;
  const nav = document.querySelector('.bmn-nav');
  metrics.headerH = nav ? Math.round(br(nav).height) : 0;
  metrics.navPos = nav ? cs(nav).position : '';
  if (barShown) {
    metrics.barH = Math.round(br(bar).height);
    metrics.barTop = Math.round(br(bar).top);
    metrics.bodyPadB = Math.round(px(cs(document.body).paddingBottom));
    metrics.scrollPadB = cs(de).scrollPaddingBottom;
    metrics.scrollPadT = cs(de).scrollPaddingTop;
  }
  for (const el of ctrls) {
    const b = br(el);
    if (b.width < 2 || b.height < 2) continue;
    if (el.tagName === 'INPUT' && (el.type === 'radio' || el.type === 'checkbox') && parseFloat(cs(el).opacity) < 0.1) continue;
    // clamp by scrollers; detect clipping ancestors
    let r = { left: b.left, right: b.right, top: b.top, bottom: b.bottom }, hScroll = false, fixed = null, clippedBy = null;
    for (let a = el.parentElement; a && a !== document.body && a !== de; a = a.parentElement) {
      const s = cs(a), ab = br(a);
      const ox = s.overflowX, oy = s.overflowY;
      if (ox === 'hidden' || ox === 'clip' || oy === 'hidden' || oy === 'clip') {
        const outX = (ox === 'hidden' || ox === 'clip') && (r.left < ab.left - 1 || r.right > ab.right + 1);
        const outY = (oy === 'hidden' || oy === 'clip') && (r.top < ab.top - 1 || r.bottom > ab.bottom + 1);
        const inside = Math.min(r.right, ab.right) - Math.max(r.left, ab.left) > 0 && Math.min(r.bottom, ab.bottom) - Math.max(r.top, ab.top) > 0;
        if ((outX || outY) && inside && ab.width > 4 && ab.height > 4) { clippedBy = a; break; }
        if ((outX || outY) && !inside) { r = null; break; }
      }
      if (ox === 'auto' || ox === 'scroll') { hScroll = true; r.left = Math.max(r.left, ab.left); r.right = Math.min(r.right, ab.right); }
      if (oy === 'auto' || oy === 'scroll') { r.top = Math.max(r.top, ab.top); r.bottom = Math.min(r.bottom, ab.bottom); }
      if (r.right <= r.left || r.bottom <= r.top) { r = null; break; }
      if (s.position === 'fixed') { fixed = a; break; }
    }
    if (!r) continue;
    const label = (el.getAttribute('aria-label') || el.textContent || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (clippedBy) { problems.push({ type: 'offscreen', how: 'clipped', text: label, sel: selOf(el), comp: compOf(el), by: selOf(clippedBy) }); continue; }
    if (!hScroll && (r.right > vw + 1 || r.left < -1)) problems.push({ type: 'offscreen', how: r.left < -1 ? 'left' : 'right', text: label, sel: selOf(el), comp: compOf(el), px: Math.round(Math.max(r.right - vw, -r.left)) });
    if (fixed && (r.bottom > vh + 1 || r.top < -1)) problems.push({ type: 'offscreen', how: 'below-fixed', text: label, sel: selOf(el), comp: compOf(el), by: selOf(fixed), px: Math.round(r.bottom - vh) });
    if (opts.endOfPage && barShown && !bar.contains(el)) {
      const o = ov(r, br(bar));
      if (o.x > 2 && o.y > 2) problems.push({ type: 'underbar', text: label, sel: selOf(el), comp: compOf(el), px: Math.round(o.y) });
    }
  }
  if (barShown && opts.endOfPage && metrics.bodyPadB + 1 < metrics.barH) problems.push({ type: 'underbar', text: '(page bottom reserve)', sel: 'body', comp: 'body', px: metrics.barH - metrics.bodyPadB });
  if (barShown && metrics.navPos === 'sticky' && (metrics.headerH + metrics.barH) > 0.5 * vh) problems.push({ type: 'chrome', text: `header ${metrics.headerH} + bar ${metrics.barH} of ${vh}`, sel: '.bmn-nav + .bmn-stickybar', comp: 'chrome', px: metrics.headerH + metrics.barH });
  if (barShown && px(metrics.scrollPadB) + 1 < metrics.barH) problems.push({ type: 'underbar', text: `(scroll-padding-bottom ${metrics.scrollPadB} < bar ${metrics.barH})`, sel: 'html', comp: 'html', px: metrics.barH - px(metrics.scrollPadB) });
  if (metrics.navPos === 'sticky' && px(cs(de).scrollPaddingTop) + 1 < metrics.headerH && state === 'default') problems.push({ type: 'underbar', text: `(scroll-padding-top ${cs(de).scrollPaddingTop} < header ${metrics.headerH})`, sel: 'html', comp: 'html-top', px: metrics.headerH - px(cs(de).scrollPaddingTop) });
  return { metrics, problems };
}
