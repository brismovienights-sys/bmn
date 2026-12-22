/* BMN projector inventory prototype.
   Plain script (no modules) so it also runs from file:// on a laptop with no server.
   Every spec comes from the user's own entries or imports. Nothing is preloaded: the BMN
   repository holds no projector models (checked 20 Dec 2026). */
(function () {
  'use strict';

  var FT = 0.3048;            // metres per foot
  var INCH = 0.0254;          // metres per inch
  var FIT_TOLERANCE = 0.01;   // 1 %: lets a fixed lens "fit" when the spot is within rounding of its one distance
  var MAX_RATIO = 20;         // sanity limit for a typed throw ratio
  var STORE = 'bmn-projector-inventory-v1';
  var PREFS = 'bmn-projector-inventory-prefs-v1';
  var SCHEMA = 'bmn-projector-inventory';
  var CSV_COLS = ['id', 'make', 'model', 'quantity', 'resolution', 'lumens', 'lumens_standard', 'lumens_source',
    'lumens_verified', 'lens_name', 'throw_min', 'throw_max', 'throw_source', 'throw_verified', 'notes'];

  /* ---------- pure helpers (exposed on window.BMNInv for the tests) ---------- */

  function num(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === 'number') return isFinite(v) ? v : null;
    var s = String(v).trim().replace(/,/g, '').replace(/\s*(lm|lumens?)$/i, '');
    if (s === '') return null;
    var n = Number(s);
    return isFinite(n) ? n : NaN; // NaN means "something was typed but it isn't a number"
  }
  function bool(v) {
    if (typeof v === 'boolean') return v;
    return /^(y|yes|true|1|verified|checked)$/i.test(String(v == null ? '' : v).trim());
  }
  function str(v) { return v == null ? '' : String(v).trim(); }
  function isHttpUrl(s) {
    if (!s) return false;
    try { var u = new URL(s); return u.protocol === 'http:' || u.protocol === 'https:'; } catch (e) { return false; }
  }
  function uid() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  /** A lens's throw ratio range, or null when no ratio is known. One value = fixed lens. */
  function lensRange(lens) {
    var a = lens && typeof lens.throwMin === 'number' && lens.throwMin > 0 ? lens.throwMin : null;
    var b = lens && typeof lens.throwMax === 'number' && lens.throwMax > 0 ? lens.throwMax : null;
    if (a === null && b === null) return null;
    if (a === null) a = b;
    if (b === null) b = a;
    return { min: Math.min(a, b), max: Math.max(a, b) };
  }

  /** Throw distance in metres for one lens. Never calculates from a missing value. */
  function lensDistances(lens, widthM, verifiedOnly) {
    var r = lensRange(lens);
    if (!r) return { status: 'no-ratio' };
    if (verifiedOnly && !lens.verified) return { status: 'unverified-excluded' };
    if (!(widthM > 0)) return { status: 'no-width', ratio: r };
    return { status: 'ok', ratio: r, min: r.min * widthM, max: r.max * widthM };
  }

  function lensFits(d, availM) {
    if (!d || d.status !== 'ok' || !(availM > 0)) return false;
    return availM >= d.min * (1 - FIT_TOLERANCE) && availM <= d.max * (1 + FIT_TOLERANCE);
  }

  function widthFromDiagonal(diagInches, aspect) {
    var p = String(aspect).split(':').map(Number);
    if (!(diagInches > 0) || !(p[0] > 0) || !(p[1] > 0)) return null;
    return diagInches * INCH * p[0] / Math.hypot(p[0], p[1]);
  }

  /** Clean one projector record. Returns { p, errors } where errors stop it being saved. */
  function normalise(raw) {
    var errors = [];
    raw = raw || {};
    var p = {
      id: str(raw.id) || uid(),
      make: str(raw.make),
      model: str(raw.model),
      quantity: num(raw.quantity),
      resolution: str(raw.resolution),
      lumens: num(raw.lumens),
      lumensStandard: str(raw.lumensStandard),
      lumensSource: str(raw.lumensSource),
      lumensVerified: bool(raw.lumensVerified),
      notes: str(raw.notes),
      lenses: []
    };
    var label = (p.make + ' ' + p.model).trim() || 'A projector';
    if (!p.make) errors.push('Make is missing.');
    if (!p.model) errors.push('Model is missing.');
    if (Number.isNaN(p.quantity) || (p.quantity !== null && (p.quantity < 0 || p.quantity % 1))) { errors.push(label + ': quantity must be a whole number.'); p.quantity = null; }
    if (Number.isNaN(p.lumens) || (p.lumens !== null && p.lumens <= 0)) { errors.push(label + ': brightness must be a number of lumens above 0.'); p.lumens = null; }
    if (p.lumensSource && !isHttpUrl(p.lumensSource)) errors.push(label + ': the brightness source must be a web link starting with https:// or http://.');
    if (p.lumensVerified && !p.lumensSource) errors.push(label + ': brightness is marked checked but has no source link.');
    if (p.lumensVerified && p.lumens === null) errors.push(label + ': brightness is marked checked but has no lumens figure.');
    (Array.isArray(raw.lenses) ? raw.lenses : []).forEach(function (l, i) {
      l = l || {};
      var lens = { name: str(l.name), throwMin: num(l.throwMin), throwMax: num(l.throwMax), source: str(l.source), verified: bool(l.verified) };
      if (!lens.name && lens.throwMin === null && lens.throwMax === null && !lens.source) return; // blank row
      var ln = label + ', ' + (lens.name || 'lens ' + (i + 1));
      ['throwMin', 'throwMax'].forEach(function (k) {
        if (Number.isNaN(lens[k]) || (lens[k] !== null && (lens[k] <= 0 || lens[k] > MAX_RATIO))) {
          errors.push(ln + ': a throw ratio must be a number between 0 and ' + MAX_RATIO + '.');
          lens[k] = null;
        }
      });
      if (lens.throwMin !== null && lens.throwMax !== null && lens.throwMin > lens.throwMax) {
        var t = lens.throwMin; lens.throwMin = lens.throwMax; lens.throwMax = t; // swapped: the order typed doesn't matter
      }
      if (lens.source && !isHttpUrl(lens.source)) errors.push(ln + ': the source must be a web link starting with https:// or http://.');
      if (lens.verified && !lens.source) errors.push(ln + ': marked checked but has no source link.');
      if (lens.verified && !lensRange(lens)) errors.push(ln + ': marked checked but has no throw ratio.');
      p.lenses.push(lens);
    });
    return { p: p, errors: errors };
  }

  /** What's missing or unverified for one projector, in plain words. */
  function gapsFor(p) {
    var g = [];
    if (p.lumens === null) g.push('brightness (lumens) missing');
    else if (!p.lumensSource) g.push('brightness has no source');
    else if (!p.lumensVerified) g.push('brightness not checked against its source');
    if (p.quantity === null) g.push('quantity owned missing');
    if (!p.lenses.length) g.push('no lens or throw ratio recorded');
    p.lenses.forEach(function (l, i) {
      var n = l.name || 'lens ' + (i + 1);
      if (!lensRange(l)) g.push(n + ': throw ratio missing');
      else if (!l.source) g.push(n + ': throw ratio has no source');
      else if (!l.verified) g.push(n + ': throw ratio not checked against its source');
    });
    return g;
  }
  function fullyVerified(p) { return gapsFor(p).filter(function (s) { return !/quantity/.test(s); }).length === 0; }

  /* ---------- CSV ---------- */

  function parseCSV(text) {
    var rows = [], row = [], field = '', q = false, i = 0, c;
    text = String(text).replace(/^\uFEFF/, '');
    for (; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
        else field += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); rows.push(row); row = []; field = '';
      } else field += c;
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (f) { return f.trim() !== ''; }); });
  }

  function csvCell(v) {
    var s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stops a spreadsheet running a cell as a formula
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function toCSV(list) {
    var out = [CSV_COLS.join(',')];
    list.forEach(function (p) {
      var lenses = p.lenses.length ? p.lenses : [null];
      lenses.forEach(function (l) {
        out.push([p.id, p.make, p.model, p.quantity, p.resolution, p.lumens, p.lumensStandard, p.lumensSource,
          p.lumensVerified ? 'yes' : 'no', l ? l.name : '', l ? l.throwMin : '', l ? l.throwMax : '', l ? l.source : '',
          l ? (l.verified ? 'yes' : 'no') : '', p.notes].map(csvCell).join(','));
      });
    });
    return out.join('\r\n') + '\r\n';
  }

  /** CSV rows -> raw projector objects. One row per lens; rows with the same id (or make + model) join up. */
  function csvToRaw(text) {
    var rows = parseCSV(text);
    if (!rows.length) return { raws: [], problems: ['The file is empty.'] };
    var head = rows[0].map(function (h) { return h.trim().toLowerCase().replace(/[\s-]+/g, '_'); });
    if (head.indexOf('make') < 0 || head.indexOf('model') < 0) return { raws: [], problems: ['The first row must be the column names, including make and model. Download the CSV template to see them.'] };
    var byKey = {}, order = [];
    rows.slice(1).forEach(function (r) {
      var o = {}; head.forEach(function (h, i) { o[h] = (r[i] || '').trim().replace(/^'(?=[=+\-@])/, ''); });
      var key = o.id || (o.make + '|' + o.model).toLowerCase();
      if (!byKey[key]) {
        byKey[key] = { id: o.id, make: o.make, model: o.model, quantity: o.quantity, resolution: o.resolution, lumens: o.lumens,
          lumensStandard: o.lumens_standard, lumensSource: o.lumens_source, lumensVerified: o.lumens_verified, notes: o.notes, lenses: [] };
        order.push(key);
      }
      if (o.lens_name || o.throw_min || o.throw_max || o.throw_source) {
        byKey[key].lenses.push({ name: o.lens_name, throwMin: o.throw_min, throwMax: o.throw_max, source: o.throw_source, verified: o.throw_verified });
      }
    });
    return { raws: order.map(function (k) { return byKey[k]; }), problems: [] };
  }

  /** Parse an import file's text into clean projectors plus a list of skipped ones. */
  function parseImport(text, filename) {
    var raws, problems = [];
    var t = String(text).trim();
    if (/\.json$/i.test(filename || '') || t[0] === '{' || t[0] === '[') {
      var data;
      try { data = JSON.parse(t); } catch (e) { return { items: [], problems: ['That file is not valid JSON.'] }; }
      raws = Array.isArray(data) ? data : (data && Array.isArray(data.projectors) ? data.projectors : null);
      if (!raws) return { items: [], problems: ['No "projectors" list was found in the JSON.'] };
    } else {
      var c = csvToRaw(t); raws = c.raws; problems = c.problems;
    }
    var items = [];
    raws.forEach(function (raw, i) {
      var n = normalise(raw);
      if (n.errors.length) problems.push('Skipped ' + ((n.p.make + ' ' + n.p.model).trim() || 'entry ' + (i + 1)) + ': ' + n.errors.join(' '));
      else items.push(n.p);
    });
    return { items: items, problems: problems };
  }

  function mergeInto(list, items, mode) {
    if (mode === 'replace') return { list: items.slice(), added: items.length, updated: 0 };
    var out = list.slice(), added = 0, updated = 0;
    items.forEach(function (p) {
      var i = out.findIndex(function (x) {
        return x.id === p.id || (x.make.toLowerCase() === p.make.toLowerCase() && x.model.toLowerCase() === p.model.toLowerCase());
      });
      if (i >= 0) { p.id = out[i].id; out[i] = p; updated++; } else { out.push(p); added++; }
    });
    return { list: out, added: added, updated: updated };
  }

  window.BMNInv = { lensRange: lensRange, lensDistances: lensDistances, lensFits: lensFits, widthFromDiagonal: widthFromDiagonal,
    normalise: normalise, gapsFor: gapsFor, parseCSV: parseCSV, toCSV: toCSV, parseImport: parseImport, mergeInto: mergeInto, FT: FT };

  /** Round chart steps: 1, 2, 2.5 or 5 times a power of ten. */
  function niceStep(span, target) {
    var raw = span / Math.max(1, target);
    var p = Math.pow(10, Math.floor(Math.log10(raw)));
    var f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  /** Ticks from 0 up to the first round value at or past max. */
  function niceTicks(max, target) {
    if (!(max > 0)) return [0, 1];
    var step = niceStep(max, target || 4);
    var top = Math.ceil(max / step - 1e-9) * step;
    var out = [];
    for (var i = 0; i * step <= top + step / 1e6; i++) out.push(+(i * step).toFixed(10));
    return out;
  }
  window.BMNInv.niceTicks = niceTicks;

  /* ---------- state ---------- */

  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg';
  var YARD_MASTER_W = 4.42; // picture width in metres: the maker's size, per the owner (site/schools.html, 18 Oct 2026)
  var inventory = load();
  var prefs = loadPrefs();
  var selected = null;   // { id, li }: the lens shown in the throw view
  var lastView = null;
  var screenInView = true;
  var explainTouched = false;

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(STORE) || 'null');
      var raws = d && Array.isArray(d.projectors) ? d.projectors : [];
      return raws.map(function (r) { return normalise(r).p; });
    } catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(exportObject())); $('storage-warn').hidden = true; return true; }
    catch (e) { $('storage-warn').hidden = false; return false; }
  }
  function storageWorks() {
    try { var k = STORE + '-probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch (e) { return false; }
  }
  function loadPrefs() { try { return JSON.parse(localStorage.getItem(PREFS) || '{}') || {}; } catch (e) { return {}; } }
  function savePrefs() { try { localStorage.setItem(PREFS, JSON.stringify(prefs)); } catch (e) { /* prefs are optional */ } }
  function exportObject() { return { schema: SCHEMA, version: 1, exported: new Date().toISOString(), projectors: inventory }; }

  /* An in-page yes/no box. The browser's own confirm box is blocked in sandboxed previews and some
     embedded browsers (it answers "no" at once), which would make Delete and Replace silently do nothing. */
  function askConfirm(text, yesLabel) {
    return new Promise(function (resolve) {
      var d = $('confirm'), back = document.activeElement, done = false;
      $('confirm-text').textContent = text;
      $('confirm-yes').textContent = yesLabel || 'Yes';
      function finish(v) {
        if (done) return; done = true;
        $('confirm-yes').removeEventListener('click', yes);
        $('confirm-no').removeEventListener('click', no);
        d.removeEventListener('cancel', no);
        if (d.open) d.close();
        if (back && document.contains(back)) back.focus();
        resolve(v);
      }
      function yes() { finish(true); }
      function no(ev) { if (ev && ev.type === 'cancel') ev.preventDefault(); finish(false); }
      $('confirm-yes').addEventListener('click', yes);
      $('confirm-no').addEventListener('click', no);
      d.addEventListener('cancel', no);
      d.showModal();
      $('confirm-no').focus(); // the safe choice has focus
    });
  }

  /* ---------- units and numbers ---------- */

  function units() { return document.querySelector('input[name=units]:checked').value; }
  function sizeMode() { return document.querySelector('input[name=sizemode]:checked').value; }
  function toM(v) { var n = num(v); return n > 0 ? (units() === 'ft' ? n * FT : n) : null; }
  function fromM(m) { return units() === 'ft' ? m / FT : m; }
  function dispToM(d) { return units() === 'ft' ? d * FT : d; }
  function numOnly(m) { return units() === 'ft' ? fromM(m).toFixed(1) : m.toFixed(2); }
  function fmt(m) { return numOnly(m) + '\u00A0' + units(); } // no line break between number and unit
  function fmtRange(a, b) { return a === b ? fmt(a) : numOnly(a) + '–' + fmt(b); }
  function fmtTick(d) { return String(+d.toFixed(2)); }
  function lm(n) { return n.toLocaleString('en-AU'); }
  function ratioText(r) { return r.min === r.max ? r.min + ':1 (fixed)' : r.min + '–' + r.max + ':1'; }
  function widthM() {
    if (sizeMode() === 'diag') return widthFromDiagonal(num($('diag').value), $('aspect').value);
    return toM($('width').value);
  }
  function reduceMotion() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* ---------- small DOM helpers (all text goes in as text, never as HTML) ---------- */

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function icon(name, cls) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'icon' + (cls ? ' ' + cls : ''));
    s.setAttribute('aria-hidden', 'true');
    var u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#i-' + name);
    s.appendChild(u);
    return s;
  }
  function badge(kind, text, ico) {
    var b = el('span', 'badge badge--' + kind);
    b.appendChild(icon(ico || (kind === 'ok' ? 'check' : kind === 'missing' ? 'alert' : 'help')));
    b.appendChild(document.createTextNode(text));
    return b;
  }
  function sourceLink(url) {
    if (!isHttpUrl(url)) return null;
    var a = el('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    var host = ''; try { host = new URL(url).hostname.replace(/^www\./, ''); } catch (e) { /* checked above */ }
    a.appendChild(document.createTextNode('Source (' + host + ')'));
    a.appendChild(icon('external'));
    return a;
  }
  function svg(tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------- the view: filtered, sorted, calculated ---------- */

  function computed(p, w, avail, verifiedOnly) {
    var ds = p.lenses.map(function (l) { return lensDistances(l, w, verifiedOnly); });
    var ok = ds.filter(function (d) { return d.status === 'ok'; });
    return {
      ds: ds,
      dmin: ok.length ? Math.min.apply(null, ok.map(function (d) { return d.min; })) : null,
      dmax: ok.length ? Math.max.apply(null, ok.map(function (d) { return d.max; })) : null,
      fits: ds.map(function (d) { return lensFits(d, avail); })
    };
  }

  function computeView() {
    var v = {
      w: widthM(), avail: toM($('avail').value), verifiedOnly: $('verified-only').checked,
      q: $('q').value.trim().toLowerCase(), minlm: num($('minlm').value), status: $('status').value, sort: $('sort').value
    };
    v.maxLm = Math.max.apply(null, [0].concat(inventory.map(function (p) { return p.lumens || 0; })));
    var rows = inventory.map(function (p) { return { p: p, c: computed(p, v.w, v.avail, v.verifiedOnly) }; });
    rows = rows.filter(function (r) {
      var p = r.p;
      if (v.q) {
        var hay = [p.make, p.model, p.resolution, p.notes, p.lumensStandard].concat(p.lenses.map(function (l) { return l.name; })).join(' ').toLowerCase();
        if (v.q.split(/\s+/).some(function (t) { return hay.indexOf(t) < 0; })) return false;
      }
      if (v.minlm > 0 && !(p.lumens >= v.minlm)) return false;          // unknown brightness can't meet a minimum
      if (v.status === 'verified' && !fullyVerified(p)) return false;
      if (v.status === 'gaps' && fullyVerified(p)) return false;
      return true;
    });
    var key = {
      'name': function (r) { return (r.p.make + ' ' + r.p.model).toLowerCase(); },
      'lm-desc': function (r) { return r.p.lumens; }, 'lm-asc': function (r) { return r.p.lumens; },
      'dmin-asc': function (r) { return r.c.dmin; }, 'dmax-desc': function (r) { return r.c.dmax; }
    }[v.sort];
    var desc = /desc$/.test(v.sort);
    rows.sort(function (a, b) {
      var x = key(a), y = key(b);
      if (x === null && y === null) return 0;
      if (x === null) return 1;   // unknown values always sort last
      if (y === null) return -1;
      if (typeof x === 'string') return x.localeCompare(y);
      return desc ? y - x : x - y;
    });
    v.all = rows; // the chart and the drawing show these, marking which fit the spot
    v.spotOn = v.avail > 0 && v.w > 0;
    v.rows = v.spotOn ? rows.filter(function (r) { return r.c.fits.some(Boolean); }) : rows; // the card list shows only what fits
    v.ok = [];
    rows.forEach(function (r) {
      r.c.ds.forEach(function (d, i) { if (d.status === 'ok') v.ok.push({ p: r.p, li: i, d: d, fits: r.c.fits[i] }); });
    });
    v.fitCount = v.ok.filter(function (o) { return o.fits; }).length;
    v.nearest = null; // when nothing fits the spot: the lens that comes closest
    if (v.spotOn && v.ok.length && !v.fitCount) {
      v.ok.forEach(function (o) { if (!v.nearest || gapTo(o.d, v.avail) < gapTo(v.nearest.d, v.avail)) v.nearest = o; });
    }
    // one set of round steps for the chart axis and the drawing's grid
    var reach = Math.max.apply(null, v.ok.map(function (o) { return o.d.max; }).concat([v.avail > 0 ? v.avail : 0, 0.0001]));
    v.ticks = niceTicks(fromM(reach), 5);
    return v;
  }
  /** How far the spot is from where a lens can sit (0 when it fits). */
  function gapTo(d, avail) { return avail < d.min ? d.min - avail : avail > d.max ? avail - d.max : 0; }
  /** Where the projector goes for a spot: at the spot when it fits, or as close to it as the lens allows. */
  function placeFor(d, avail) { return avail > 0 ? Math.min(d.max, Math.max(d.min, avail)) : d.min; }
  function spotVerdict(d, avail) {
    if (gapTo(d, avail) === 0 || lensFits(d, avail)) return 'fits';
    return avail < d.min ? 'close' : 'far';
  }
  function lensLabel(o) { var l = o.p.lenses[o.li]; return o.p.make + ' ' + o.p.model + ', ' + (l.name || 'lens ' + (o.li + 1)); }

  function currentSelection(v) {
    if (selected) {
      for (var i = 0; i < v.ok.length; i++) if (v.ok[i].p.id === selected.id && v.ok[i].li === selected.li) return v.ok[i];
    }
    if (v.spotOn) { // with a spot, show a lens that fits it, or the one that comes closest
      for (var j = 0; j < v.ok.length; j++) if (v.ok[j].fits) return v.ok[j];
      if (v.nearest) return v.nearest;
    }
    return v.ok[0] || null;
  }
  function isPicked(sel) { return !!(selected && sel && sel.p.id === selected.id && sel.li === selected.li); }

  /* ---------- render ---------- */

  function render() {
    var v = computeView();
    lastView = v;
    var empty = !inventory.length;
    document.querySelectorAll('.unit-label').forEach(function (s) { s.textContent = units(); });
    $('diag-out').textContent = (sizeMode() === 'diag' && v.w) ? 'That is a picture ' + fmt(v.w) + ' wide.' : '';
    $('preset-yard').setAttribute('aria-pressed', String(sizeMode() === 'width' && v.w > 0 && Math.abs(v.w - YARD_MASTER_W) < 0.005));
    $('preset-135').setAttribute('aria-pressed', String(sizeMode() === 'diag' && num($('diag').value) === 135 && $('aspect').value === '16:9'));
    $('lineup-yard').classList.toggle('is-on', $('preset-yard').getAttribute('aria-pressed') === 'true');
    $('lineup-135').classList.toggle('is-on', $('preset-135').getAttribute('aria-pressed') === 'true');
    $('preset-yard').querySelector('.pick__val').textContent = fmt(YARD_MASTER_W) + ' wide picture';
    document.body.classList.toggle('is-empty', empty);
    $('empty-banner').hidden = !empty;
    $('stats').hidden = empty;
    $('filter-panel').hidden = empty;
    hideTip();
    renderStats(v);
    renderLive(v);
    renderFilters(v);
    renderCards(v);
    renderChart(v);
    renderThrow(v);
    renderGaps();
    renderMinibar(v);
    fitSide();
  }

  function renderStats(v) {
    var box = $('stats');
    box.textContent = '';
    if (!inventory.length) return;
    function tile(ico, label, value, small, sub, extra) {
      var t = el('div', 'stat');
      var l = el('p', 'stat__label'); l.appendChild(icon(ico)); l.appendChild(document.createTextNode(label)); t.appendChild(l);
      var val = el('p', 'stat__value', value);
      if (small) val.appendChild(el('small', null, small));
      t.appendChild(val);
      if (extra) t.appendChild(extra);
      if (sub) t.appendChild(el('p', 'stat__sub', sub));
      box.appendChild(t);
    }
    var n = inventory.length;
    tile('projector', 'Models', String(n), null, 'projector models in this browser');
    var known = inventory.filter(function (p) { return p.quantity !== null; });
    var units_ = known.reduce(function (s, p) { return s + p.quantity; }, 0);
    var noQty = n - known.length;
    tile('box', 'Owned', known.length ? String(units_) : '–', null,
      noQty ? 'units; ' + noQty + ' model' + (noQty === 1 ? '' : 's') + ' without a count' : 'units, across all models');
    var lit = inventory.filter(function (p) { return p.lumens !== null; }).sort(function (a, b) { return b.lumens - a.lumens; });
    if (lit.length) tile('sun', 'Brightest', lm(lit[0].lumens), 'lm', lit[0].make + ' ' + lit[0].model + (lit[0].lumensVerified ? '' : ' (unverified)'));
    else tile('sun', 'Brightest', '–', null, 'No brightness recorded yet');
    var ver = inventory.filter(fullyVerified).length;
    var m = el('div', 'meter'); m.setAttribute('aria-hidden', 'true');
    var fill = el('span'); fill.style.width = (ver / n * 100) + '%'; m.appendChild(fill);
    tile('shield', 'Verified', String(ver), 'of ' + n, 'fully checked against a source', m);
  }

  /** One line under the size fields with the answer, so phones see it without scrolling. */
  function renderLive(v) {
    var box = $('live-result'), t = $('live-text');
    t.textContent = '';
    var show = inventory.length > 0 && v.w > 0;
    box.hidden = !show;
    if (!show) return;
    box.className = 'live';
    function b(x) { t.appendChild(el('b', null, x)); }
    function tx(x) { t.appendChild(document.createTextNode(x)); }
    if (!v.all.length) { tx('No projectors match the search or filters.'); box.classList.add('live--none'); return; }
    if (!v.ok.length) { tx('No lens has a throw ratio yet, so nothing can be placed.'); box.classList.add('live--none'); return; }
    var n = v.ok.length;
    if (v.spotOn) {
      if (v.fitCount) { b(v.fitCount + ' of ' + n); tx(' lens' + (n === 1 ? '' : 'es') + ' fit a ' + fmt(v.avail) + ' spot.'); box.classList.add('live--ok'); }
      else {
        var o = v.nearest, at = placeFor(o.d, v.avail);
        tx('Nothing fits ' + fmt(v.avail) + '. Closest: ' + lensLabel(o) + ' at '); b(fmt(at)); tx('.');
        box.classList.add('live--no');
      }
      return;
    }
    var lo = Math.min.apply(null, v.ok.map(function (x) { return x.d.min; })), hi = Math.max.apply(null, v.ok.map(function (x) { return x.d.max; }));
    b(fmtRange(lo, hi)); tx(' from the screen, across ' + n + ' lens' + (n === 1 ? '' : 'es') + '.');
  }

  function renderFilters(v) {
    var chips = [];
    if (v.minlm > 0) chips.push(['At least ' + lm(v.minlm) + ' lm', function () { $('minlm').value = ''; }]);
    if (v.status === 'verified') chips.push(['Fully verified only', function () { $('status').value = 'all'; }]);
    if (v.status === 'gaps') chips.push(['Missing or unverified data', function () { $('status').value = 'all'; }]);
    if (v.verifiedOnly) chips.push(['Verified ratios only', function () { $('verified-only').checked = false; }]);
    if (v.avail > 0) chips.push(['Spot ' + fmt(v.avail), function () { $('avail').value = ''; exactM.avail = null; }]);
    var cnt = $('filter-count');
    var hidden = chips.filter(function (c) { return !/^Spot /.test(c[0]); }).length;
    cnt.hidden = !hidden; cnt.textContent = hidden;
    var box = $('active-filters');
    box.textContent = '';
    chips.forEach(function (c, i) {
      var b = el('button', 'fchip'); b.type = 'button';
      b.setAttribute('aria-label', 'Remove filter: ' + c[0]);
      b.appendChild(document.createTextNode(c[0]));
      b.appendChild(icon('x'));
      b.addEventListener('click', function () {
        c[1](); update();
        var next = $('active-filters').querySelectorAll('.fchip')[i] || $('active-filters').querySelector('.fchip:last-child') || $('q');
        next.focus();
      });
      box.appendChild(b);
    });
  }

  /* ---------- cards ---------- */

  function renderCards(v) {
    var list = $('list');
    list.textContent = '';
    if (inventory.length && !v.rows.length) {
      var li = el('li', 'empty');
      var bySpot = v.spotOn && v.all.length; // the other filters let some through: the spot ruled them out
      li.appendChild(icon(bySpot ? 'ruler' : 'search'));
      li.appendChild(el('p', null, bySpot ? 'No projectors fit a ' + fmt(v.avail) + ' spot.' : 'No projectors match these filters.'));
      if (bySpot && v.nearest) li.appendChild(el('p', 'empty__sub', 'Closest: ' + lensLabel(v.nearest) + ', at ' + fmt(placeFor(v.nearest.d, v.avail)) + '.'));
      var b = el('button', 'btn', bySpot ? 'Clear the spot' : 'Clear the filters'); b.type = 'button';
      b.addEventListener('click', bySpot ? clearSpot : clearFilters);
      li.appendChild(b); list.appendChild(li);
    }
    v.rows.forEach(function (r) { list.appendChild(card(r.p, r.c, v)); });
    var msg = inventory.length ? 'Showing ' + v.rows.length + ' of ' + inventory.length + ' projector' + (inventory.length === 1 ? '' : 's') : 'No projectors in the inventory yet';
    if (v.spotOn) msg += ', only those that fit the ' + fmt(v.avail) + ' spot';
    if (inventory.length && !v.w) msg += '. Enter a picture width to see throw distances';
    if ((v.sort === 'dmin-asc' || v.sort === 'dmax-desc') && !v.w) msg += ' (distance sorting needs a width)';
    if (v.avail > 0 && !v.w) msg += '. The spot needs a width too';
    $('result-count').textContent = msg + '.';
    $('list').closest('section').hidden = !inventory.length;
  }

  /** A quiet mark for a value checked against its source (exceptions get the loud badges). */
  function checkedMark() { var c = el('span', 'checked'); c.appendChild(icon('check')); c.appendChild(document.createTextNode('Checked')); return c; }

  function card(p, c, v) {
    var w = v.w, avail = v.avail;
    var li = el('li', 'card');
    var main = el('div', 'card__main');
    var top = el('div', 'card__top');
    var h3 = el('h3');
    h3.appendChild(el('span', 'card__make', p.make));
    h3.appendChild(document.createTextNode(' '));
    h3.appendChild(el('span', 'card__model', p.model));
    top.appendChild(h3);
    top.appendChild(fullyVerified(p) ? badge('ok', 'Verified') : badge('unv', 'Needs data'));
    main.appendChild(top);

    var chips = el('div', 'card__chips');
    var q = el('span', 'chip'); q.appendChild(icon('box'));
    q.appendChild(document.createTextNode(p.quantity !== null ? p.quantity + ' owned' : 'Quantity not recorded'));
    chips.appendChild(q);
    if (p.resolution) { var rz = el('span', 'chip'); rz.appendChild(icon('screen')); rz.appendChild(document.createTextNode(p.resolution)); chips.appendChild(rz); }
    main.appendChild(chips);

    var br = el('div', 'bright');
    var lab = el('span', 'bright__label'); lab.appendChild(icon('sun')); lab.appendChild(document.createTextNode('Brightness')); br.appendChild(lab);
    var row = el('div', 'bright__row');
    var meter = el('div', 'meter'); meter.setAttribute('aria-hidden', 'true');
    if (p.lumens === null) {
      row.appendChild(badge('missing', 'Missing'));
      meter.className = 'meter meter--missing';
    } else {
      var val = el('span', 'bright__value', lm(p.lumens)); val.appendChild(el('small', null, 'lumens'));
      row.appendChild(val);
      if (p.lumensStandard) row.appendChild(el('span', 'bright__std', p.lumensStandard));
      if (!p.lumensVerified) row.appendChild(badge('unv', 'Unverified'));
      var f = el('span'); f.style.width = (v.maxLm ? p.lumens / v.maxLm * 100 : 0) + '%'; meter.appendChild(f);
    }
    br.appendChild(row);
    br.appendChild(meter);
    if (p.lumens !== null) {
      br.appendChild(el('p', 'bright__cmp', p.lumens >= v.maxLm ? 'Your brightest projector' : 'Compared with your brightest, ' + lm(v.maxLm) + '\u00A0lm'));
      var src = el('p', 'srcline');
      if (p.lumensVerified) src.appendChild(checkedMark());
      var s = sourceLink(p.lumensSource);
      src.appendChild(s || el('span', 'nosrc', 'No source'));
      br.appendChild(src);
    }
    main.appendChild(br);
    if (p.notes) main.appendChild(el('p', 'card__notes', p.notes));
    li.appendChild(main);

    var stub = el('div', 'card__stub');
    var st = el('p', 'stubtitle'); st.appendChild(icon('ruler')); st.appendChild(document.createTextNode(p.lenses.length === 1 ? 'Lens' : 'Lenses')); stub.appendChild(st);
    var ul = el('ul', 'lenses');
    if (!p.lenses.length) {
      var none = el('li', 'lens-out');
      none.appendChild(badge('missing', 'No lens recorded'));
      none.appendChild(el('p', 'help', 'Add the lens and its throw ratio to calculate a distance.'));
      ul.appendChild(none);
    }
    p.lenses.forEach(function (l, i) {
      var d = c.ds[i];
      var vd = v.spotOn && d.status === 'ok' ? spotVerdict(d, avail) : null;
      var item = el('li', 'lens-out' + (vd ? (vd === 'fits' ? ' lens-out--fit' : ' lens-out--nofit') : ''));
      item.appendChild(el('h4', null, l.name || 'Lens ' + (i + 1)));
      var out = el('p', 'lens-out__answer');
      if (d.status === 'ok') {
        out.appendChild(el('span', 'dist', d.min === d.max ? fmt(d.min) : fmt(d.min) + ' to ' + fmt(d.max)));
        out.appendChild(el('span', 'dist__unit', ' from the screen' + (l.verified ? '' : ' (from an unverified ratio)')));
      } else if (d.status === 'no-ratio') out.textContent = 'Can\u2019t calculate: the throw ratio is unknown.';
      else if (d.status === 'unverified-excluded') out.textContent = 'Not calculated: this ratio isn\u2019t verified (see Filters).';
      else out.textContent = 'Enter a picture width to calculate the distance.';
      item.appendChild(out);
      if (vd) {
        var fl = el('p', 'fitline ' + (vd === 'fits' ? 'fitline--ok' : 'fitline--no'));
        fl.appendChild(icon(vd === 'fits' ? 'check' : 'x'));
        fl.appendChild(document.createTextNode(vd === 'fits' ? 'Fits the ' + fmt(avail) + ' spot.' :
          vd === 'close' ? 'Too close at ' + fmt(avail) + ': needs at least ' + fmt(d.min) + '.' : 'Too far at ' + fmt(avail) + ': needs ' + fmt(d.max) + ' or less.'));
        item.appendChild(fl);
      }
      var r = lensRange(l);
      var line = el('p', 'srcline');
      if (!r) line.appendChild(badge('missing', 'Throw ratio missing'));
      else {
        line.appendChild(el('span', 'srcline__ratio', 'Ratio ' + ratioText(r)));
        line.appendChild(l.verified ? checkedMark() : badge('unv', 'Unverified'));
        var ls = sourceLink(l.source);
        line.appendChild(ls || el('span', 'nosrc', 'No source'));
      }
      item.appendChild(line);
      ul.appendChild(item);
    });
    stub.appendChild(ul);

    var act = el('div', 'actions');
    var e = el('button', 'btn btn--small'); e.type = 'button';
    e.appendChild(icon('edit')); e.appendChild(document.createTextNode('Edit'));
    e.setAttribute('aria-label', 'Edit ' + p.make + ' ' + p.model);
    e.addEventListener('click', function () { openEditor(p); });
    var d2 = el('button', 'btn btn--small btn--danger'); d2.type = 'button';
    d2.appendChild(icon('trash')); d2.appendChild(document.createTextNode('Delete'));
    d2.setAttribute('aria-label', 'Delete ' + p.make + ' ' + p.model);
    d2.addEventListener('click', function () {
      askConfirm('Delete ' + p.make + ' ' + p.model + ' from this inventory?', 'Delete').then(function (yes) {
        if (!yes) return;
        inventory = inventory.filter(function (x) { return x.id !== p.id; });
        save(); render(); say('Deleted ' + p.make + ' ' + p.model + '.');
        $('list-title').focus();
      });
    });
    act.appendChild(e); act.appendChild(d2);
    stub.appendChild(act);
    li.appendChild(stub);
    return li;
  }

  /* ---------- placement chart and its table twin ---------- */

  function chartRows(v) {
    var out = [];
    v.all.forEach(function (r) {
      if (!r.p.lenses.length) out.push({ p: r.p, li: -1, l: null, d: { status: 'no-lens' }, fits: false });
      r.p.lenses.forEach(function (l, i) { out.push({ p: r.p, li: i, l: l, d: r.c.ds[i], fits: r.c.fits[i] }); });
    });
    return out;
  }

  function renderChart(v) {
    var panel = $('chart-panel');
    panel.hidden = !inventory.length;
    if (!inventory.length) return;
    var view = document.querySelector('input[name=chartview]:checked').value;
    var body = $('chart-body'), legend = $('chart-legend'), table = $('table-body');
    body.textContent = ''; legend.textContent = ''; table.textContent = '';
    body.hidden = view !== 'chart'; legend.hidden = view !== 'chart'; table.hidden = view !== 'table';
    $('chart-sub').textContent = v.w ? 'Distance from the screen to the lens, for a ' + fmt(v.w) + ' wide picture.' +
      (v.ok.length > 1 ? ' Pick a lens to see where it goes.' : '') : 'Enter the picture width to plot where each projector can sit.';
    var rows = chartRows(v);
    renderTable(v, rows);
    if (!v.w || !rows.length) {
      var e = el('p', 'pchart__empty'); e.appendChild(icon(v.w ? 'search' : 'ruler'));
      e.appendChild(document.createTextNode(v.w ? 'No projectors match the search or filters.' : 'Enter the picture width under Your screen to plot every lens.'));
      body.appendChild(e);
      return;
    }
    var ok = rows.filter(function (r) { return r.d.status === 'ok'; });
    var spotOn = v.spotOn;
    // legend: only the marks that are on screen
    function key(cls, text) { var s = el('span'); s.appendChild(el('i', 'sw ' + cls)); s.appendChild(document.createTextNode(text)); legend.appendChild(s); }
    if (ok.some(function (r) { return r.l.verified && !(spotOn && !r.fits); })) key('sw--bar', 'Verified ratio');
    if (ok.some(function (r) { return !r.l.verified && !(spotOn && !r.fits); })) key('sw--bar sw--soft', 'Unverified ratio');
    if (ok.some(function (r) { return r.d.min === r.d.max; })) key('sw--dot', 'Fixed lens: one distance');
    if (spotOn && ok.some(function (r) { return !r.fits; })) key('sw--bar sw--off', 'Doesn\u2019t fit the spot');

    if (spotOn && ok.length && !v.fitCount) { // say why the chart has no solid marks, and what comes closest
      var note = el('p', 'pchart__note'); note.appendChild(icon('alert'));
      note.appendChild(el('span', null, 'Nothing fits a ' + fmt(v.avail) + ' spot. Closest: ' + lensLabel(v.nearest) + ', at ' + fmt(placeFor(v.nearest.d, v.avail)) + '.'));
      body.appendChild(note);
    }

    var ticks = v.ticks;
    var top = ticks[ticks.length - 1];
    function pct(m) { return Math.min(100, fromM(m) / top * 100); }

    var chart = el('div', 'pchart');
    chart.style.setProperty('--tick-w', (100 / (ticks.length - 1)) + '%');
    var axis = el('div', 'pchart__axis'); axis.setAttribute('aria-hidden', 'true');
    axis.appendChild(el('span', 'pchart__axistitle', 'From the screen (' + units() + ')'));
    var tk = el('div', 'pchart__ticks');
    ticks.forEach(function (t, i) {
      var s = el('span', 'pchart__tick' + (i === ticks.length - 1 ? ' pchart__tick--end' : ''), fmtTick(t));
      s.style.left = (t / top * 100) + '%';
      tk.appendChild(s);
    });
    axis.appendChild(tk);
    chart.appendChild(axis);

    function spotLine(track) { if (spotOn) { var sp = el('span', 'prow__spot'); sp.style.left = pct(v.avail) + '%'; track.appendChild(sp); } }
    var sel = currentSelection(v);
    var ol = el('ol', 'pchart__rows');
    ol.setAttribute('aria-label', 'Projectors and their lenses, with where each can sit');
    var groups = [];
    rows.forEach(function (r) { if (!groups.length || groups[groups.length - 1].p !== r.p) groups.push({ p: r.p, rows: [] }); groups[groups.length - 1].rows.push(r); });
    groups.forEach(function (g) {
      var gli = el('li', 'pgroup');
      var head = el('div', 'pgroup__head');
      var gn = el('p', 'pgroup__name');
      gn.appendChild(el('span', 'pgroup__make', g.p.make));
      gn.appendChild(document.createTextNode(' ' + g.p.model));
      head.appendChild(gn);
      var ht = el('span', 'prow__track prow__track--head'); ht.setAttribute('aria-hidden', 'true'); spotLine(ht); head.appendChild(ht);
      gli.appendChild(head);
      var lol = el('ul', 'pgroup__lenses');
      g.rows.forEach(function (r) {
        var li = el('li');
        var isOk = r.d.status === 'ok';
        var row = el(isOk ? 'button' : 'div', 'prow');
        var label = el('span', 'prow__label');
        var lname = r.l ? (r.l.name || 'Lens ' + (r.li + 1)) : 'No lens recorded';
        label.appendChild(el('span', 'prow__name', lname));
        var meta = el('span', 'prow__meta');
        if (isOk) meta.appendChild(el('b', null, fmtRange(r.d.min, r.d.max)));
        else meta.appendChild(document.createTextNode(r.d.status === 'no-lens' ? 'Nothing to place' : r.d.status === 'unverified-excluded' ? 'Not calculated: unverified ratio' : 'No throw ratio'));
        label.appendChild(meta);
        row.appendChild(label);
        var track = el('span', 'prow__track');
        if (isOk) {
          var off = spotOn && !r.fits;
          var mk = el('span', (r.d.min === r.d.max ? 'prow__dot' : 'prow__bar') + (off ? ' prow__bar--off' : r.l.verified ? '' : ' prow__bar--soft'));
          if (r.d.min === r.d.max) mk.style.left = pct(r.d.min) + '%';
          else { mk.style.left = pct(r.d.min) + '%'; mk.style.width = (pct(r.d.max) - pct(r.d.min)) + '%'; }
          track.appendChild(mk);
          row.type = 'button';
          var isSel = sel && sel.p.id === r.p.id && sel.li === r.li;
          row.setAttribute('aria-pressed', String(!!isSel));
          row.setAttribute('aria-label', r.p.make + ' ' + r.p.model + ', ' + lname + ': ' +
            (r.d.min === r.d.max ? fmt(r.d.min) : fmt(r.d.min) + ' to ' + fmt(r.d.max)) + ' from the screen, ' +
            (r.l.verified ? 'verified ratio' : 'unverified ratio') +
            (spotOn ? (r.fits ? ', fits the ' + fmt(v.avail) + ' spot' : ', doesn\u2019t fit the ' + fmt(v.avail) + ' spot') : '') + '. Show where it goes.');
          row.addEventListener('click', function () { selectLens(r.p.id, r.li); });
          row.addEventListener('pointerenter', function () { showTip(row, r, v); });
          row.addEventListener('pointerleave', hideTip);
          row.addEventListener('focus', function () { showTip(row, r, v); });
          row.addEventListener('blur', hideTip);
        } else {
          row.classList.add('prow--none');
          track.appendChild(el('span', 'prow__none', r.d.status === 'no-lens' ? 'No lens recorded' : r.d.status === 'unverified-excluded' ? 'Not calculated' : 'No throw ratio'));
        }
        spotLine(track);
        row.appendChild(track);
        li.appendChild(row);
        lol.appendChild(li);
      });
      gli.appendChild(lol);
      ol.appendChild(gli);
    });
    chart.appendChild(ol);
    if (spotOn) { // a direct label for the dashed line, with its tick exactly on the line
      var foot = el('div', 'pchart__foot'); foot.setAttribute('aria-hidden', 'true');
      foot.appendChild(el('span'));
      var lane = el('span', 'pchart__lane');
      var at = pct(v.avail);
      var tick = el('span', 'pchart__spottick'); tick.style.left = at + '%'; lane.appendChild(tick);
      var sl = el('span', 'pchart__spotlabel', 'Spot ' + fmt(v.avail));
      sl.style.left = at + '%';
      sl.style.transform = at > 78 ? 'translateX(-100%)' : at < 14 ? 'translateX(-8px)' : 'translateX(-50%)';
      lane.appendChild(sl);
      foot.appendChild(lane);
      chart.appendChild(foot);
    }
    body.appendChild(chart);
  }

  function renderTable(v, rows) {
    var box = $('table-body');
    if (!rows.length) { box.appendChild(el('p', 'pchart__empty', 'No projectors match the search or filters.')); return; }
    var t = el('table', 'dtable');
    t.appendChild(el('caption', null, v.w ? 'Throw distances for a ' + fmt(v.w) + ' wide picture' : 'Throw ratios (enter a picture width to see distances)'));
    var head = el('thead'), hr = el('tr');
    ['Projector and lens', 'From the screen', 'Throw ratio', 'Ratio data'].concat(v.spotOn ? ['Spot ' + fmt(v.avail)] : [])
      .forEach(function (h) { var th = el('th', null, h); th.scope = 'col'; hr.appendChild(th); });
    head.appendChild(hr); t.appendChild(head);
    var tb = el('tbody');
    rows.forEach(function (r) {
      var tr = el('tr');
      var th = el('th'); th.scope = 'row';
      var nm = el('span', 'dtable__name'); nm.appendChild(document.createTextNode(r.p.make + ' ')); nm.appendChild(el('span', 'nowrap', r.p.model));
      th.appendChild(nm);
      th.appendChild(el('span', 'dtable__lens', r.l ? (r.l.name || 'Lens ' + (r.li + 1)) : 'No lens recorded'));
      tr.appendChild(th);
      var rg = r.l ? lensRange(r.l) : null;
      var dc = el('td', 'num'); // the answer comes first, so a phone shows it without scrolling sideways
      if (r.d.status === 'ok') dc.textContent = fmtRange(r.d.min, r.d.max);
      else dc.appendChild(el('span', 'dtable__na', r.d.status === 'no-width' ? 'Needs a width' : r.d.status === 'unverified-excluded' ? 'Not calculated' : 'Can\u2019t calculate'));
      tr.appendChild(dc);
      var rc = el('td', 'num');
      if (rg) rc.textContent = ratioText(rg); else rc.appendChild(badge('missing', 'Missing'));
      tr.appendChild(rc);
      var vc = el('td');
      if (rg) vc.appendChild(r.l.verified ? badge('ok', 'Verified') : badge('unv', 'Unverified')); else vc.appendChild(el('span', 'dtable__na', '–'));
      tr.appendChild(vc);
      if (v.spotOn) {
        var vd = r.d.status === 'ok' ? spotVerdict(r.d, v.avail) : null;
        tr.appendChild(el('td', vd === 'fits' ? 'dtable__fit' : null, vd === 'fits' ? 'Fits' : vd === 'close' ? 'Too close' : vd === 'far' ? 'Too far' : '–'));
      }
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    box.appendChild(t);
  }

  var tipFor = null;
  function showTip(row, r, v) {
    var tip = $('chart-tip');
    tip.textContent = '';
    tip.appendChild(el('b', null, fmtRange(r.d.min, r.d.max)));
    var rg = r.d.ratio;
    [[rg.min, r.d.min, rg.min === rg.max ? '' : ' (nearest)'], [rg.max, r.d.max, ' (furthest)']].slice(0, rg.min === rg.max ? 1 : 2).forEach(function (x) {
      var line = el('div'); line.appendChild(el('span', 'tip__k'));
      line.appendChild(document.createTextNode(x[0] + ' × ' + fmt(v.w) + ' = ' + fmt(x[1]) + x[2]));
      tip.appendChild(line);
    });
    tip.appendChild(el('div', null, r.l.verified ? 'Verified ratio' : 'Unverified ratio'));
    tip.hidden = false;
    var panel = $('chart-panel').getBoundingClientRect();
    var mark = row.querySelector('.prow__bar, .prow__dot').getBoundingClientRect();
    var tr = tip.getBoundingClientRect();
    var x = mark.left + mark.width / 2 - panel.left - tr.width / 2;
    x = Math.max(8, Math.min(x, panel.width - tr.width - 8));
    var y = mark.top - panel.top - tr.height - 10;
    if (y < 8) y = mark.bottom - panel.top + 10;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    tipFor = row;
  }
  function hideTip() { var t = $('chart-tip'); if (t) t.hidden = true; tipFor = null; }

  function selectLens(id, li) {
    selected = { id: id, li: li };
    render();
    var fig = $('throw-panel').getBoundingClientRect();
    if (fig.bottom < 80 || fig.top > window.innerHeight - 80) {
      $('throw-panel').scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  }

  /* ---------- throw view: the readout and the plan drawing ---------- */

  function renderThrow(v) {
    var sel = currentSelection(v);
    var ro = $('throw-readout');
    ro.textContent = '';
    ro.className = 'readout';
    if (sel) {
      var l = sel.p.lenses[sel.li], d = sel.d, fixed = d.min === d.max;
      ro.appendChild(el('p', 'readout__eyebrow', isPicked(sel) ? 'Selected lens' : 'Showing'));
      ro.appendChild(el('p', 'readout__name', sel.p.make + ' ' + sel.p.model));
      var ln = el('p', 'readout__lens');
      ln.appendChild(document.createTextNode((l.name || 'Lens ' + (sel.li + 1)) + ' · ratio ' + ratioText(d.ratio)));
      if (!l.verified) ln.appendChild(badge('unv', 'Unverified'));
      ro.appendChild(ln);
      var fig = el('p', 'readout__fig', fixed ? numOnly(d.min) : numOnly(d.min) + '–' + numOnly(d.max));
      fig.appendChild(el('small', null, units()));
      ro.appendChild(fig);
      ro.appendChild(el('p', 'readout__unit', 'from the screen to the lens, to fill a ' + fmt(v.w) + ' wide picture'));
      var math = el('ul', 'readout__math');
      [[d.ratio.min, d.min, fixed ? '' : 'nearest'], [d.ratio.max, d.max, 'furthest']].slice(0, fixed ? 1 : 2).forEach(function (x) {
        var li = el('li', null, x[0] + ' × ' + fmt(v.w) + ' = ' + fmt(x[1]));
        if (x[2]) li.appendChild(el('span', null, ' ' + x[2]));
        math.appendChild(li);
      });
      ro.appendChild(math);
      if (v.spotOn) {
        var vd = spotVerdict(d, v.avail);
        var sp = el('p', 'readout__spot ' + (vd === 'fits' ? 'readout__spot--ok' : 'readout__spot--no'));
        sp.appendChild(icon(vd === 'fits' ? 'check' : 'x'));
        sp.appendChild(document.createTextNode(vd === 'fits' ? 'Fits the ' + fmt(v.avail) + ' spot.' :
          vd === 'close' ? 'Too close: from ' + fmt(v.avail) + ' this lens can\u2019t fill the picture. It needs at least ' + fmt(d.min) + '.' :
          'Too far: from ' + fmt(v.avail) + ' the picture would spill past the screen. It needs ' + fmt(d.max) + ' or less.'));
        ro.appendChild(sp);
      }
    } else if (v.w) {
      ro.appendChild(el('p', 'readout__eyebrow', 'Your picture'));
      var f2 = el('p', 'readout__fig', numOnly(v.w)); f2.appendChild(el('small', null, units() + ' wide'));
      ro.appendChild(f2);
      ro.appendChild(el('p', 'readout__hint', !inventory.length ? 'Add a projector with a throw ratio to see how far back it goes.' :
        !v.all.length ? 'No projectors match the search or filters.' : 'None of the projectors shown has a throw ratio yet, so none can be placed.'));
    } else {
      ro.appendChild(el('p', 'readout__eyebrow', 'Start here'));
      ro.appendChild(el('p', 'readout__name', 'Enter the picture width'));
      ro.appendChild(el('p', 'readout__hint', 'Type it under Your screen, or pick one of the BMN screens. Every distance follows from it.'));
    }
    if (!explainTouched) $('explain').open = !sel;
    drawThrow(v, sel);
  }

  /** The next round step up: 1, 2, 2.5, 5 times a power of ten. */
  function nextNice(x) { var p = Math.pow(10, Math.floor(Math.log10(x) + 1e-9)), f = x / p; return (f < 1.5 ? 2 : f < 2.25 ? 2.5 : f < 3.5 ? 5 : 10) * p; }

  var drawState = null; // the last drawing's scale, so a drag can turn a pointer position into metres
  var dragLock = null;  // while dragging, the scale holds still under the pointer
  function drawThrow(v, sel) {
    var box = $('throw-svg');
    var W = Math.max(280, Math.round(box.clientWidth || 600));
    var H = W < 480 ? 210 : 236;
    var bodyW = 44, bodyH = 26;
    var ml = 50, mr = 16, mt = 40, mb = 52;
    if (sel) { // with a real distance, size the frame so the drawing fills the width (within limits)
      var reach = Math.max(sel.d.max, v.spotOn ? v.avail : 0);
      var sW = (W - mr - ml - 4 - bodyW - 8) / reach;
      H = Math.round(Math.min(W < 480 ? 260 : 330, Math.max(W < 480 ? 214 : 236, mt + mb + 8 + v.w * sW)));
    }
    if (dragLock && sel) H = dragLock.H;
    var s0 = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img' });
    var defs = svg('defs', {}, s0);
    var gr = svg('linearGradient', { id: 'tbeam', x1: 1, y1: 0, x2: 0, y2: 0 }, defs);
    svg('stop', { offset: 0, style: 'stop-color: var(--beam-color); stop-opacity: var(--beam-op-a)' }, gr);
    svg('stop', { offset: 1, style: 'stop-color: var(--beam-color); stop-opacity: var(--beam-op-b)' }, gr);
    var blur = svg('filter', { id: 'tglow', x: '-50%', y: '-20%', width: '200%', height: '140%' }, defs);
    svg('feGaussianBlur', { stdDeviation: 5 }, blur);
    var plotH = H - mt - mb, cy = mt + plotH / 2, x0 = ml + 4;
    var mode = sel ? 'full' : v.w ? 'width' : 'schematic';
    var wM = mode === 'schematic' ? 1 : v.w;
    var near = mode === 'full' ? sel.d.min : mode === 'schematic' ? 1.45 : null;
    var far = mode === 'full' ? sel.d.max : mode === 'schematic' ? 2.05 : null;
    var spot = mode === 'full' && v.spotOn ? v.avail : null;
    var room = W - mr - x0 - bodyW - 8;
    var s;
    if (near !== null) s = Math.min(room / Math.max(far, spot || 0), plotH / wM);
    else s = Math.min(plotH / wM, (W - x0 - mr) / wM);
    if (dragLock && sel) s = dragLock.s;
    var half = wM * s / 2;
    var label = '';

    // grid: the chart's round step where it suits, never more than 8 lines
    var stepTxt = '';
    if (mode === 'full') {
      var reachD = fromM(Math.max(far, spot || 0));
      var step = v.ticks[1] - v.ticks[0];
      if (reachD / step < 2) step = niceStep(reachD, 4);
      while ((W - 4 - x0) / (dispToM(step) * s) > 8) step = nextNice(step);
      var stepM = dispToM(step);
      stepTxt = fmtTick(step) + '\u00A0' + units();
      for (var g = 1; x0 + g * stepM * s <= W - 4; g++) {
        var gx = x0 + g * stepM * s;
        svg('line', { x1: gx, y1: mt - 8, x2: gx, y2: H - mb + 4, 'class': 't-grid' }, s0);
      }
    }

    var xN, xF, xP, yR = H - mb + 18;
    if (near !== null) {
      xN = x0 + near * s; xF = x0 + far * s;
      xP = x0 + (mode === 'full' ? placeFor(sel.d, spot || 0) : near) * s; // at the spot when it fits, else as close as the lens allows
      var ghost = !spot && near < far && xF - xN >= bodyW + 8;
      if (ghost) svg('polygon', { points: [xF, cy, x0, cy - half, x0, cy + half].join(' '), fill: 'url(#tbeam)', opacity: .4 }, s0);
      svg('polygon', { points: [xP, cy, x0, cy - half, x0, cy + half].join(' '), fill: 'url(#tbeam)' }, s0);
      if (near < far) {
        svg('rect', { x: xN, y: cy - 17, width: xF - xN, height: 34, rx: 17, 'class': 't-zone' }, s0);
        if (xF - xN >= (mode === 'full' ? 96 : 60)) { // above the band; beside the spot line when the line would run through the words (pass 4)
          var zx = (xN + xF) / 2, za = 'middle', zS = spot ? x0 + spot * s : null;
          if (zS !== null && Math.abs(zS - zx) < 44) {
            var right = xF - zS >= zS - xN ? zS + 8 + 76 <= W - 4 : zS - 8 - 76 < 0;
            zx = right ? zS + 8 : zS - 8; za = right ? 'start' : 'end';
          }
          svg('text', { x: zx, y: cy - 25, 'text-anchor': za, 'class': 't-label' }, s0, 'Zoom range');
        }
      }
      function projector(x, cls) {
        var gp = svg('g', { transform: 'translate(' + x + ' ' + (cy - bodyH / 2) + ')', 'class': 't-proj' + (cls ? ' ' + cls : '') }, s0);
        svg('rect', { x: 0, y: 0, width: bodyW, height: bodyH, rx: 6, 'class': 't-pbox' }, gp);
        svg('circle', { cx: 10, cy: bodyH / 2, r: 7.5, 'class': 't-plens' }, gp);
        svg('circle', { cx: 10, cy: bodyH / 2, r: 3, 'class': 't-plens-in' }, gp);
        [25, 30, 35].forEach(function (vx) { svg('line', { x1: vx, y1: 8, x2: vx, y2: bodyH - 8, 'class': 't-pvent' }, gp); });
      }
      if (ghost) projector(xF, 't-proj--ghost');
      projector(xP, mode === 'full' && !sel.p.lenses[sel.li].verified ? 't-proj--soft' : '');

      // ruler along the floor
      svg('line', { x1: x0, y1: yR, x2: xF, y2: yR, 'class': 't-axis' }, s0);
      [x0, xN, xF].forEach(function (x) { svg('line', { x1: x, y1: yR - 5, x2: x, y2: yR + 5, 'class': 't-tick' }, s0); });
      if (mode === 'full') {
        var nl = fmt(near), fl = fmt(far);
        if (near === far) svg('text', { x: xN, y: yR + 22, 'text-anchor': xN > W - 50 ? 'end' : 'middle', 'class': 't-label t-label--strong' }, s0, nl);
        else if (xF - xN < 84) svg('text', { x: Math.min((xN + xF) / 2, W - 64), y: yR + 22, 'text-anchor': 'middle', 'class': 't-label t-label--strong' }, s0, fmtRange(near, far));
        else {
          svg('text', { x: xN, y: yR + 22, 'text-anchor': 'middle', 'class': 't-label t-label--strong' }, s0, nl);
          svg('text', { x: xF, y: yR + 22, 'text-anchor': xF > W - 40 ? 'end' : 'middle', 'class': 't-label t-label--strong' }, s0, fl);
        }
        if (xN - x0 > 40) svg('text', { x: x0, y: yR + 22, 'text-anchor': 'middle', 'class': 't-label' }, s0, '0');
      } else {
        svg('text', { x: (x0 + xN) / 2, y: yR + 22, 'text-anchor': 'middle', 'class': 't-label' }, s0, 'Throw distance');
      }

      if (spot) {
        var xS = x0 + spot * s, vd = spotVerdict(sel.d, spot);
        svg('line', { x1: xS, y1: mt - 12, x2: xS, y2: yR + 6, 'class': 't-ref' + (vd === 'fits' ? '' : ' t-ref--no') }, s0);
        svg('text', { x: xS, y: mt - 19, 'text-anchor': xS > W - 100 ? 'end' : xS < x0 + 80 ? 'start' : 'middle', 'class': 't-label t-label--strong' + (vd === 'fits' ? '' : ' t-label--no') }, s0,
          'Spot ' + fmt(spot) + (vd === 'fits' ? '' : vd === 'close' ? ': too close' : ': too far'));
      }
    } else {
      svg('text', { x: x0 + (W - x0) / 2 + 8, y: cy + 5, 'text-anchor': 'middle', 'class': 't-note' }, s0, 'No throw ratio yet');
    }

    // the screen, drawn last so it sits on top of the light
    svg('line', { x1: x0, y1: cy - half, x2: x0, y2: cy + half, 'class': 't-screenglow', filter: 'url(#tglow)' }, s0);
    svg('line', { x1: x0, y1: cy - half, x2: x0, y2: cy + half, 'class': 't-screen' }, s0);
    svg('text', { x: x0, y: Math.max(14, cy - half - 12), 'text-anchor': 'middle', 'class': 't-label t-label--strong' }, s0, 'Screen');
    // picture width dimension, left of the screen
    var xd = x0 - 22;
    svg('path', { d: 'M' + (xd - 4) + ' ' + (cy - half) + 'h8M' + xd + ' ' + (cy - half) + 'V' + (cy + half) + 'M' + (xd - 4) + ' ' + (cy + half) + 'h8', 'class': 't-dim' }, s0);
    var wLabel = mode === 'schematic' ? 'Picture width' : fmt(wM);
    if (half * 2 >= 64 || mode === 'schematic') {
      svg('text', { x: xd - 9, y: cy, transform: 'rotate(-90 ' + (xd - 9) + ' ' + cy + ')', 'text-anchor': 'middle', 'class': 't-label t-label--strong' }, s0, wLabel);
    } else {
      svg('text', { x: x0 + 10, y: Math.min(H - 6, cy + half + 16), 'text-anchor': 'start', 'class': 't-label t-label--strong' }, s0, wLabel + ' wide');
    }

    if (mode === 'full') {
      var at = placeFor(sel.d, spot || 0);
      label = 'Plan view, to scale. A ' + fmt(wM) + ' wide picture on the left. The lens can go ' +
        (near === far ? fmt(near) : 'anywhere from ' + fmt(near) + ' to ' + fmt(far)) + ' from the screen; the projector is drawn at ' + fmt(at) + '.' +
        (spot ? ' The spot at ' + fmt(spot) + (sel.fits ? ' fits.' : ' does not fit.') : '');
      $('throw-cap').textContent = 'To scale, seen from above. Grid every ' + stepTxt + '. Distances are to the front of the lens. Drag across the drawing to try a spot.';
    } else if (mode === 'width') {
      label = 'A ' + fmt(wM) + ' wide picture. No projector placed yet: it needs a throw ratio.';
      $('throw-cap').textContent = 'To scale, seen from above. Add a projector with a throw ratio to place it.';
    } else {
      label = 'Diagram, not to scale: a projector to the right of the screen, its light spreading to fill the picture width. Throw distance is measured from the screen to the lens.';
      $('throw-cap').textContent = 'Not to scale. Real distances appear once there is a width and a lens.';
    }
    s0.setAttribute('aria-label', label);
    box.classList.toggle('is-draggable', mode === 'full');
    drawState = { x0: x0, s: s, W: W, H: H, max: room / s, on: mode === 'full', sel: sel };
    box.textContent = '';
    box.appendChild(s0);
  }

  /** Drag across the drawing to set the spot: a pointer shortcut for the Projector spot box. */
  function wireDrag() {
    var box = $('throw-svg'), drag = null, queued = false;
    function metresAt(ev) {
      var st = drawState, r = box.getBoundingClientRect();
      var x = (ev.clientX - r.left) * (st.W / r.width);
      return Math.max(0.1, Math.min(st.max, (x - st.x0) / st.s));
    }
    function setSpot(m) {
      $('avail').value = units() === 'ft' ? Math.round(m / FT * 2) / 2 : Math.round(m * 20) / 20; // 0.5 ft or 5 cm steps
      rememberLength('avail');
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () { queued = false; update(); });
    }
    box.addEventListener('pointerdown', function (ev) {
      if (!drawState || !drawState.on || ev.button > 0) return;
      var sel = drawState.sel;
      selected = { id: sel.p.id, li: sel.li }; // keep this lens in view while the spot moves
      dragLock = { s: drawState.s, H: drawState.H };
      drag = ev.pointerId;
      try { box.setPointerCapture(ev.pointerId); } catch (e) { /* not supported: the drag still works while over the drawing */ }
      setSpot(metresAt(ev));
      ev.preventDefault();
    });
    box.addEventListener('pointermove', function (ev) { if (drag === ev.pointerId) setSpot(metresAt(ev)); });
    function end(ev) { if (drag !== ev.pointerId) return; drag = null; dragLock = null; window.requestAnimationFrame(update); }
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
  }

  /* ---------- gaps ---------- */

  function renderGaps() {
    var ul = $('gaps'); ul.textContent = '';
    function group(t) { ul.appendChild(el('li', 'gaps__group', t)); }
    function add(t, soft) { var li = el('li', soft ? 'gap--soft' : null); li.appendChild(icon(soft ? 'help' : 'alert')); li.appendChild(el('span', null, t)); ul.appendChild(li); }
    group('Projectors');
    if (!inventory.length) {
      add('No projector models are recorded anywhere in the BMN website files. For each projector: make, exact model, quantity, lumens with the maker\u2019s spec link, and every lens you own with its throw ratio range and spec link.');
    }
    var any = false;
    inventory.forEach(function (p) {
      var g = gapsFor(p);
      if (!g.length) return;
      any = true;
      var hard = g.some(function (x) { return /missing|no lens/.test(x); });
      add(p.make + ' ' + p.model + ': ' + g.join('; ') + '.', !hard);
    });
    if (inventory.length && !any) add('Every projector has its brightness and throw ratios checked against a source.', true);
    group('BMN screens');
    // OWNER TO CONFIRM: the picture widths of the 6 m x 4 m and 10 m x 8 m screens, and the 135-inch screen's shape.
    add('6 m × 4 m and 10 m × 8 m screens: only the overall size is on record. Their picture width is needed to calculate.');
    add('135-inch screen: the picture shape (16:9 or other) is not confirmed. The website only draws it as 16:9.', true);
  }

  function say(text, isError) {
    var m = $('manage-msg');
    m.className = 'msg' + (isError ? ' msg--error' : '');
    m.textContent = text;
  }

  function clearSpot() {
    $('avail').value = ''; exactM.avail = null;
    update(); $('list-title').focus();
  }
  function clearFilters() {
    $('q').value = ''; $('minlm').value = ''; $('avail').value = ''; exactM.avail = null; $('status').value = 'all';
    $('verified-only').checked = false;
    update(); $('q').focus();
  }

  /* ---------- the phone bar ---------- */

  function fitSide() {
    var side = document.querySelector('.layout__side'), panel = $('screen-panel');
    side.classList.toggle('is-sticky', window.innerWidth >= 1024 && !!panel);
  }

  function renderMinibar(v) {
    var bar = $('minibar');
    var show = !screenInView && inventory.length > 0 && !document.querySelector('dialog[open]');
    bar.hidden = !show;
    document.body.classList.toggle('has-minibar', show);
    if (!show) return;
    var t = $('minibar-text'); t.textContent = '';
    if (v.w) { t.appendChild(document.createTextNode('Picture ')); t.appendChild(el('b', null, fmt(v.w))); t.appendChild(document.createTextNode(' wide')); }
    else t.appendChild(document.createTextNode('No picture width yet'));
    if (v.avail > 0) t.appendChild(document.createTextNode(' · spot ' + fmt(v.avail)));
    if (v.spotOn) t.appendChild(document.createTextNode(v.fitCount ? ' · ' + v.fitCount + ' fit' : ' · nothing fits'));
  }

  /* ---------- editor ---------- */

  var lensSeq = 0;
  function addLensRow(l) {
    var frag = $('lens-row').content.cloneNode(true);
    var fs = frag.querySelector('fieldset');
    var n = ++lensSeq;
    fs.querySelectorAll('[data-k]').forEach(function (inp) {
      var id = 'lens' + n + '-' + inp.dataset.k;
      inp.id = id;
      var lab = inp.parentNode.querySelector('label'); if (lab) lab.htmlFor = id;
      var v = l ? l[inp.dataset.k] : null;
      if (inp.type === 'checkbox') inp.checked = !!v; else inp.value = v == null ? '' : v;
    });
    fs.querySelector('[data-remove-lens]').addEventListener('click', function () { fs.remove(); numberLenses(); });
    $('lenses').appendChild(frag);
    numberLenses();
    return fs;
  }
  function numberLenses() {
    $('lenses').querySelectorAll('.lens').forEach(function (fs, i) { fs.querySelector('.lens__legend').textContent = 'Lens ' + (i + 1); });
  }

  var opener = null;
  function openEditor(p) {
    opener = document.activeElement;
    var f = $('edit-form');
    f.reset();
    $('form-errors').hidden = true;
    f.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
    $('lenses').textContent = '';
    $('editor-title').textContent = p ? 'Edit ' + p.make + ' ' + p.model : 'Add a projector';
    f.elements.id.value = p ? p.id : '';
    if (p) {
      ['make', 'model', 'resolution', 'lumensStandard', 'lumensSource', 'notes'].forEach(function (k) { f.elements[k].value = p[k] || ''; });
      f.elements.quantity.value = p.quantity == null ? '' : p.quantity;
      f.elements.lumens.value = p.lumens == null ? '' : p.lumens;
      f.elements.lumensVerified.checked = !!p.lumensVerified;
      p.lenses.forEach(addLensRow);
    }
    if (!p || !p.lenses.length) addLensRow();
    $('editor').showModal();
    $('f-make').focus();
    renderMinibar(lastView || computeView());
  }
  function closeEditor() {
    $('editor').close();
    if (opener && document.contains(opener)) opener.focus();
  }

  function readForm() {
    var f = $('edit-form');
    var raw = {
      id: f.elements.id.value, make: f.elements.make.value, model: f.elements.model.value,
      quantity: f.elements.quantity.value, resolution: f.elements.resolution.value,
      lumens: f.elements.lumens.value, lumensStandard: f.elements.lumensStandard.value,
      lumensSource: f.elements.lumensSource.value, lumensVerified: f.elements.lumensVerified.checked,
      notes: f.elements.notes.value, lenses: []
    };
    $('lenses').querySelectorAll('.lens').forEach(function (fs) {
      var l = {};
      fs.querySelectorAll('[data-k]').forEach(function (inp) { l[inp.dataset.k] = inp.type === 'checkbox' ? inp.checked : inp.value; });
      raw.lenses.push(l);
    });
    return raw;
  }

  function onSave(ev) {
    if (ev) ev.preventDefault();
    var f = $('edit-form');
    // a typed value the browser can't read as a number comes through as '' - catch that here
    var bad = Array.prototype.filter.call(f.querySelectorAll('input[type=number]'), function (i) { return i.validity.badInput; });
    var n = normalise(readForm());
    var errs = n.errors.slice();
    if (bad.length) errs.unshift('Some number boxes hold something that is not a number.');
    f.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
    bad.forEach(function (i) { i.setAttribute('aria-invalid', 'true'); });
    if (!n.p.make) $('f-make').setAttribute('aria-invalid', 'true');
    if (!n.p.model) $('f-model').setAttribute('aria-invalid', 'true');
    if (errs.length) {
      var box = $('form-errors');
      box.textContent = 'Please fix:';
      var ul = el('ul'); errs.forEach(function (e) { ul.appendChild(el('li', null, e)); });
      box.appendChild(ul); box.hidden = false; box.focus();
      return;
    }
    var dupe = inventory.find(function (x) { return x.id !== n.p.id && x.make.toLowerCase() === n.p.make.toLowerCase() && x.model.toLowerCase() === n.p.model.toLowerCase(); });
    (dupe ? askConfirm(n.p.make + ' ' + n.p.model + ' is already in the inventory. Save a second entry anyway?', 'Save a second entry') : Promise.resolve(true)).then(function (yes) {
      if (!yes) return;
      var i = inventory.findIndex(function (x) { return x.id === n.p.id; });
      var isNew = i < 0;
      if (isNew) inventory.push(n.p); else inventory[i] = n.p;
      save();
      closeEditor();
      render();
      say((isNew ? 'Added ' : 'Saved ') + n.p.make + ' ' + n.p.model + '. Export a copy to back it up.');
    });
  }

  /* ---------- import / export ---------- */

  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function stamp() { return new Date().toISOString().slice(0, 10); }

  function openImport() {
    opener = document.activeElement;
    $('importer').showModal();
    $('choose-file').focus();
  }
  function closeImport() {
    if ($('importer').open) $('importer').close();
    if (opener && document.contains(opener)) opener.focus();
  }
  function onFile(ev) {
    var file = ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () { doImport(String(reader.result), file.name); ev.target.value = ''; };
    reader.onerror = function () { say('Could not read that file.', true); };
    reader.readAsText(file);
  }
  function doImport(text, name) {
    var r = parseImport(text, name);
    var mode = document.querySelector('input[name=importmode]:checked').value;
    if (!r.items.length) { closeImport(); say('Nothing imported. ' + (r.problems.join(' ') || 'No projectors were found in the file.'), true); return; }
    var ask = mode === 'replace' && inventory.length
      ? askConfirm('Replace all ' + inventory.length + ' projectors with the ' + r.items.length + ' in this file?', 'Replace all')
      : Promise.resolve(true);
    ask.then(function (yes) {
      closeImport();
      if (!yes) return;
      var m = mergeInto(inventory, r.items, mode);
      inventory = m.list;
      save(); render();
      var msg = 'Imported ' + r.items.length + ' projector' + (r.items.length === 1 ? '' : 's') + ' (' + m.added + ' new, ' + m.updated + ' updated).';
      if (r.problems.length) msg += ' ' + r.problems.join(' ');
      say(msg, false);
    });
  }

  /* ---------- wiring ---------- */

  function applyPrefs() {
    if (prefs.units === 'ft') $('u-ft').checked = true;
    if (prefs.sizemode === 'diag') $('sm-d').checked = true;
    ['width', 'diag', 'avail', 'minlm'].forEach(function (k) { if (prefs[k] != null) $(k).value = prefs[k]; });
    if (prefs.aspect) $('aspect').value = prefs.aspect;
    if (prefs.sort) $('sort').value = prefs.sort;
    if (prefs.chartview === 'table') $('cv-table').checked = true;
    $('verified-only').checked = !!prefs.verifiedOnly;
    setFiltersOpen(!!prefs.filtersOpen);
    syncMode();
  }
  function storePrefs() {
    prefs = { units: units(), sizemode: sizeMode(),
      width: $('width').value, diag: $('diag').value, aspect: $('aspect').value, avail: $('avail').value,
      minlm: $('minlm').value, sort: $('sort').value, verifiedOnly: $('verified-only').checked,
      chartview: document.querySelector('input[name=chartview]:checked').value, filtersOpen: $('filter-toggle').getAttribute('aria-expanded') === 'true',
      theme: prefs.theme };
    savePrefs();
  }
  /* Night mode: follows the device until the page's own toggle is used, then remembers that choice. */
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function isDark() { return prefs.theme ? prefs.theme === 'dark' : !!(darkQuery && darkQuery.matches); }
  function applyTheme() {
    var root = document.documentElement;
    root.classList.add('theme-switching');
    if (prefs.theme === 'dark' || prefs.theme === 'light') root.setAttribute('data-theme', prefs.theme); else root.removeAttribute('data-theme');
    void root.offsetWidth; // apply the new colours with transitions off, then turn them back on
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('theme-switching'); }); });
    $('theme-toggle').setAttribute('aria-pressed', String(isDark()));
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.setAttribute('content', isDark() ? '#070B22' : '#111C5C');
  }

  function syncMode() {
    var diag = sizeMode() === 'diag';
    $('diag-field').hidden = !diag; $('width-field').hidden = diag;
  }
  function setFiltersOpen(open) {
    $('filter-toggle').setAttribute('aria-expanded', String(open));
    $('filter-body').hidden = !open;
  }
  function update() { storePrefs(); render(); }

  var lastUnits = null;
  var exactM = {}; // the length as typed, in metres, so m -> ft -> m gives back exactly what was typed
  function rememberLength(k) { var n = num($(k).value); exactM[k] = n > 0 ? (units() === 'ft' ? n * FT : n) : null; }
  function onUnits() {
    var u = units();
    if (lastUnits && lastUnits !== u) { // keep the same physical length when the units change
      ['width', 'avail'].forEach(function (k) {
        var m = exactM[k];
        if (m > 0) $(k).value = +(u === 'ft' ? m / FT : m).toFixed(u === 'ft' ? 2 : 3);
      });
    }
    lastUnits = u;
    update();
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyPrefs();
    applyTheme();
    $('theme-toggle').addEventListener('click', function () { prefs.theme = isDark() ? 'light' : 'dark'; savePrefs(); applyTheme(); });
    if (darkQuery && darkQuery.addEventListener) darkQuery.addEventListener('change', applyTheme);
    lastUnits = units();
    document.querySelectorAll('input[name=units]').forEach(function (r) { r.addEventListener('change', onUnits); });
    document.querySelectorAll('input[name=sizemode]').forEach(function (r) { r.addEventListener('change', function () { syncMode(); update(); }); });
    document.querySelectorAll('input[name=chartview]').forEach(function (r) { r.addEventListener('change', update); });
    ['width', 'avail'].forEach(function (k) { rememberLength(k); $(k).addEventListener('input', function () { rememberLength(k); }); });
    ['width', 'diag', 'avail', 'minlm', 'q'].forEach(function (k) { $(k).addEventListener('input', update); });
    ['aspect', 'sort', 'status', 'verified-only'].forEach(function (k) { $(k).addEventListener('change', update); });
    $('filter-toggle').addEventListener('click', function () {
      setFiltersOpen($('filter-toggle').getAttribute('aria-expanded') !== 'true'); storePrefs();
    });
    $('explain').addEventListener('toggle', function () { if (document.activeElement && $('explain').contains(document.activeElement)) explainTouched = true; });
    $('preset-135').addEventListener('click', function () {
      // OWNER TO CONFIRM: the 135-inch screen's shape. 16:9 is assumed, as the website draws it.
      $('sm-d').checked = true; $('diag').value = 135; $('aspect').value = '16:9'; syncMode(); update();
    });
    $('preset-yard').addEventListener('click', function () {
      $('sm-w').checked = true; syncMode();
      exactM.width = YARD_MASTER_W;
      $('width').value = units() === 'ft' ? +(YARD_MASTER_W / FT).toFixed(2) : YARD_MASTER_W;
      update();
    });
    $('lineup-yard').addEventListener('click', function () { $('preset-yard').click(); });
    $('lineup-135').addEventListener('click', function () { $('preset-135').click(); });
    $('live-show').addEventListener('click', function () {
      var t = $('chart-panel').hidden ? $('throw-panel') : $('chart-panel');
      t.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    });
    wireDrag();
    document.querySelectorAll('[data-action=add]').forEach(function (b) { b.addEventListener('click', function () { openEditor(null); }); });
    document.querySelectorAll('[data-action=import]').forEach(function (b) { b.addEventListener('click', openImport); });
    document.querySelectorAll('[data-action=template]').forEach(function (b) {
      b.addEventListener('click', function () { download('bmn-projectors-template.csv', CSV_COLS.join(',') + '\r\n', 'text/csv'); });
    });
    $('choose-file').addEventListener('click', function () { $('file').click(); });
    $('close-import').addEventListener('click', closeImport);
    $('importer').addEventListener('cancel', function () { setTimeout(function () { if (opener && document.contains(opener)) opener.focus(); }, 0); });
    $('file').addEventListener('change', onFile);
    $('export-json').addEventListener('click', function () {
      if (!inventory.length) { say('There is nothing to export yet.', true); return; }
      download('bmn-projectors-' + stamp() + '.json', JSON.stringify(exportObject(), null, 2), 'application/json');
      say('Exported ' + inventory.length + ' projectors as JSON.');
    });
    $('export-csv').addEventListener('click', function () {
      if (!inventory.length) { say('There is nothing to export yet.', true); return; }
      download('bmn-projectors-' + stamp() + '.csv', toCSV(inventory), 'text/csv');
      say('Exported ' + inventory.length + ' projectors as CSV.');
    });
    $('clear-all').addEventListener('click', function () {
      if (!inventory.length) { say('The inventory is already empty.'); return; }
      askConfirm('Delete all ' + inventory.length + ' projectors from this browser? Export a copy first if you want to keep them.', 'Delete all').then(function (yes) {
        if (!yes) return;
        inventory = []; save(); render(); say('Deleted all projectors from this browser.');
      });
    });
    $('add-lens').addEventListener('click', function () { addLensRow().querySelector('input').focus(); });
    $('save-btn').addEventListener('click', onSave);
    $('edit-form').addEventListener('submit', function (ev) { ev.preventDefault(); onSave(ev); });
    $('edit-form').addEventListener('keydown', function (ev) { // Enter in a one-line box saves, as a form would
      if (ev.key === 'Enter' && ev.target.tagName === 'INPUT' && ev.target.type !== 'button') { ev.preventDefault(); onSave(ev); }
    });
    $('cancel-edit').addEventListener('click', closeEditor);
    $('close-edit').addEventListener('click', closeEditor);
    $('editor').addEventListener('cancel', function () { setTimeout(function () { if (opener && document.contains(opener)) opener.focus(); }, 0); });
    ['editor', 'importer', 'confirm'].forEach(function (id) { $(id).addEventListener('close', function () { renderMinibar(lastView || computeView()); }); });
    $('minibar-change').addEventListener('click', function () {
      var target = sizeMode() === 'diag' ? $('diag') : $('width');
      $('screen-panel').scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        screenInView = entries[0].isIntersecting;
        renderMinibar(lastView || computeView());
      }, { threshold: 0 }).observe($('screen-panel'));
    }
    var lastW = 0;
    function redraw() {
      var w = $('throw-svg').clientWidth;
      if (w && Math.abs(w - lastW) > 1 && lastView) { lastW = w; drawThrow(lastView, currentSelection(lastView)); }
    }
    if ('ResizeObserver' in window) new ResizeObserver(function () { window.requestAnimationFrame(redraw); }).observe($('throw-svg'));
    if ('ResizeObserver' in window) new ResizeObserver(function () { fitSide(); }).observe($('screen-panel')); // fonts, diagonal mode, messages
    window.addEventListener('resize', function () { fitSide(); if (lastView) renderMinibar(lastView); });
    if (!storageWorks()) $('storage-warn').hidden = false;
    window.addEventListener('storage', function (e) { if (e.key === STORE) { inventory = load(); render(); } });
    render();
  });
})();
