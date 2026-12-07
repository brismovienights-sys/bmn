// Build: copy site/ to dist/ with the CSS minified and the HTML comments
// stripped, for deploying and measuring. site/ stays the commented source.
//
//   npm run build                          # writes dist/, prints sizes, checks the result
//   node tools/build.mjs --no-verify       # skip the Chromium check
//   node tools/build.mjs --keep-html-comments
//   node tools/build.mjs --verbose         # sizes per page
//
// What changes in dist/ (every other file is copied byte for byte):
// - every .css file: comments and redundant whitespace removed, and the last
//   ";" in each block. Nothing is reordered, merged, renamed or dropped, values
//   are not rewritten, strings and url() stay byte for byte, @font-face stays.
//   "Unused" rules are never removed: scripts add state classes and attributes
//   (is-in, is-open, data-open, data-hidden) that a static scan would miss.
// - every .html page: the inline <style> blocks minified the same way, and the
//   HTML comments removed (the build notes and OWNER TO CONFIRM markers stay in
//   site/). <script> contents are not touched.
// Checks: the minified CSS must keep every token of the source except comments
// and whitespace (always). With Chrome or Chromium available, the browser must
// also parse source and output into the same rules (CSSOM), and every page into
// the same DOM once comments are dropped; --no-verify skips this part.
//
// Never hand-edit dist/: it is rebuilt from site/ and git-ignored. WordPress:
// the theme enqueues the built design-system.css (or a minify plugin does the
// same); the commented source is the reference.
// Dependency-free on purpose: no package to install, so `npm ci` and offline
// runs are unaffected. Sizes go to .loop/build.json.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { ROOT, SITE, OUT, parseArgs, ensureDir } from './lib.mjs';

// ---------------------------------------------------------------------------
// CSS tokenizer. Coarse on purpose: it only needs to know where comments,
// strings, url() tokens, escapes, whitespace and the structural punctuation are.
const WS = new Set([' ', '\t', '\n', '\r', '\f']);
const PUNCT = new Set(['{', '}', '(', ')', '[', ']', ';', ':', ',', '>', '+', '~', '!']);
const isWs = c => WS.has(c);
const isNameChar = c => c !== undefined && (/[A-Za-z0-9_-]/.test(c) || c.charCodeAt(0) >= 0x80);
const isHex = c => c !== undefined && /[0-9A-Fa-f]/.test(c);

export function tokenizeCss(css) {
  const toks = [];
  const n = css.length;
  const startsUrl = j => (css[j] === 'u' || css[j] === 'U') && css.slice(j, j + 4).toLowerCase() === 'url('
    && !isNameChar(css[j - 1]) && css[j - 1] !== '\\';
  const special = j => {
    const c = css[j];
    return isWs(c) || PUNCT.has(c) || c === '"' || c === "'" || c === '\\' || (c === '/' && css[j + 1] === '*') || startsUrl(j);
  };
  const push = (t, v) => {
    // escapes split identifiers into several word tokens: glue them back
    const last = toks[toks.length - 1];
    if (t === 'word' && last && last.t === 'word') last.v += v;
    else toks.push({ t, v });
  };
  let i = 0;
  while (i < n) {
    const c = css[i];
    if (c === '/' && css[i + 1] === '*') {
      const e = css.indexOf('*/', i + 2);
      const j = e < 0 ? n : e + 2;
      toks.push({ t: 'comment', v: css.slice(i, j) });
      i = j;
    } else if (isWs(c)) {
      let j = i + 1;
      while (j < n && isWs(css[j])) j++;
      toks.push({ t: 'ws', v: css.slice(i, j) });
      i = j;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && css[j] !== c && css[j] !== '\n') j += css[j] === '\\' ? 2 : 1;
      // a closing quote ends the string; a newline ends a broken one, and stays with it so it is never dropped
      if (css[j] === c || css[j] === '\n') j++;
      j = Math.min(j, n);
      toks.push({ t: 'str', v: css.slice(i, j) });
      i = j;
    } else if (startsUrl(i)) {
      let j = i + 4;
      while (j < n && isWs(css[j])) j++;
      if (css[j] === '"' || css[j] === "'") {
        // url( "..." ) is an ordinary function holding a string
        push('word', css.slice(i, i + 3));
        toks.push({ t: 'p', v: '(' });
        i += 4;
        continue;
      }
      let k = j;
      while (k < n && css[k] !== ')') k += css[k] === '\\' ? 2 : 1;
      k = Math.min(k, n);
      const inner = css.slice(j, k).replace(/[ \t\n\r\f]+$/, '');
      // whitespace, quotes or "(" inside make it a bad url, and a missing ")" an unfinished one: keep those as written
      const v = k >= n || /[ \t\n\r\f"'(]/.test(inner) ? css.slice(i, Math.min(k + 1, n)) : `${css.slice(i, i + 4)}${inner})`;
      toks.push({ t: 'url', v });
      i = Math.min(k + 1, n);
    } else if (c === '\\') {
      let j = i + 1;
      if (isHex(css[j])) {
        let k = 0;
        while (k < 6 && isHex(css[j])) { j++; k++; }
        // the one whitespace after a hex escape belongs to the escape ("\31 0" is "10")
        if (css[j] === '\r' && css[j + 1] === '\n') j += 2;
        else if (isWs(css[j])) j++;
      } else if (j < n) j++;
      push('word', css.slice(i, j));
      i = j;
    } else if (PUNCT.has(c)) {
      toks.push({ t: 'p', v: c });
      i++;
    } else {
      let j = i + 1;
      while (j < n && !special(j)) j++;
      push('word', css.slice(i, j));
      i = j;
    }
  }
  return toks;
}

// ---------------------------------------------------------------------------
// Minifier. Splits the token stream into statements (rules, declarations,
// at-rule statements) the way a browser does, then drops whitespace only where
// CSS syntax ignores it:
//   everywhere      around { } ; and , ; after ( and [ ; before ) and ]
//   declarations    around the first ":" ; before "!" ; between "!" and important
//   selectors       around the combinators > + ~ (not inside :nth-*(), where
//                   "+" belongs to An+B)
//   at-rule heads   after ":" inside plain parentheses, e.g. (min-width: 40em)
// Kept: the descendant space (".a :is(.b)"), the space before "(" ("and (",
// "not ("), spaces in values ("1px solid", "a + b" in calc()), and the one space
// in an empty custom property ("--x: ;").
const SAFE_PREV = new Set(['{', '}', ';', ':', ',', '(', ')', '[', ']', '>', '!']);
const SAFE_NEXT = new Set(['{', '}', ';', ':', ',', ')', '[', ']', '>', '!']);
const RULE_LIST_AT = /^@(-[a-z]+-)?(media|supports|container|layer|scope|starting-style|document|keyframes)$/i;

// Drop comments from a token run. A comment glued between two tokens that would
// merge without it ("a/**/b", "foo/**/(") stays as an empty "/**/".
function dropComments(toks) {
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.t !== 'comment') { out.push(t); continue; }
    const prev = out[out.length - 1];
    let j = i + 1;
    while (j < toks.length && toks[j].t === 'comment') j++;
    const next = toks[j];
    const safe = !prev || !next || prev.t === 'ws' || next.t === 'ws'
      || (prev.t === 'p' && SAFE_PREV.has(prev.v)) || (next.t === 'p' && SAFE_NEXT.has(next.v));
    if (!safe) out.push({ t: 'word', v: '/**/' });
  }
  return out;
}

// Join a token run, keeping a whitespace token only where keep(prev, next, i) says so.
function join(toks, keep) {
  let s = '';
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.t !== 'ws') { s += t.v; continue; }
    let j = i - 1;
    while (j >= 0 && toks[j].t === 'ws') j--;
    let k = i + 1;
    while (k < toks.length && toks[k].t === 'ws') k++;
    const prev = toks[j], next = toks[k];
    if (!prev || !next) continue; // leading or trailing
    if (j !== i - 1) continue;    // already decided for the first token of this run
    if (keep(prev, next, i)) s += ' ';
  }
  return s;
}

const isP = (t, chars) => t && t.t === 'p' && chars.includes(t.v);

// Paren context for each token: the function name that opened the innermost
// "(" (lower case, "" for a plain parenthesis), or null at depth 0.
function parenContext(toks) {
  const ctx = new Array(toks.length);
  const stack = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    ctx[i] = stack.length ? stack[stack.length - 1] : null;
    if (isP(t, '([')) {
      const prev = toks[i - 1];
      stack.push(t.v === '(' && prev && prev.t === 'word' ? prev.v.toLowerCase().replace(/^.*:/, '') : '');
    } else if (isP(t, ')]') && stack.length) stack.pop();
  }
  return ctx;
}

function minSelector(toks) {
  toks = dropComments(toks);
  const ctx = parenContext(toks);
  return join(toks, (prev, next, i) => {
    if (isP(prev, ',([') || isP(next, ',)]')) return false;
    const inNth = ctx[i] && ctx[i].startsWith('nth-');
    if (isP(prev, '>~') || isP(next, '>~')) return false;
    if (!inNth && (isP(prev, '+') || isP(next, '+'))) return false;
    return true;
  });
}

function minAtPrelude(toks) {
  toks = dropComments(toks);
  const ctx = parenContext(toks);
  return join(toks, (prev, next, i) => {
    if (isP(prev, ',([') || isP(next, ',)]')) return false;
    if (isP(prev, ':') && ctx[i] === '') return false; // (min-width: 40em), (display: grid)
    return true;
  });
}

function minValue(toks) {
  return join(toks, (prev, next) => {
    if (isP(prev, ',([') || isP(next, ',)]')) return false;
    if (isP(next, '!')) return false;
    if (isP(prev, '!') && next.t === 'word' && /^important$/i.test(next.v)) return false;
    return true;
  });
}

function minDeclaration(toks) {
  toks = dropComments(toks);
  const colon = toks.findIndex(t => isP(t, ':'));
  if (colon < 0) return minValue(toks); // not a declaration; the browser drops it either way
  const name = join(toks.slice(0, colon), () => true);
  const valueToks = toks.slice(colon + 1);
  const value = minValue(valueToks);
  // "--x: ;" is an empty custom property; "--x:;" was invalid before css-variables-2
  if (!value && name.startsWith('--') && valueToks.length) return `${name}: `;
  return `${name}:${value}`;
}

// A segment's first real token: decides "@rule" vs selector/declaration.
const firstTok = toks => toks.find(t => t.t !== 'ws' && t.t !== 'comment');

export function minifyCss(css) {
  const toks = tokenizeCss(css);
  let pos = 0;

  // kind: 'rules' (top level, @media and friends at top level), 'decls' (style
  // rules, @font-face, keyframe blocks; with nesting they can hold rules too).
  // parts.open: the input ended inside this block, so no "}" is added for it.
  function block(kind, top) {
    const parts = [];
    parts.open = !top;
    while (pos < toks.length) {
      const t = toks[pos];
      if (t.t === 'ws') { pos++; continue; }
      if (t.t === 'comment') {
        if (top && t.v.startsWith('/*!')) parts.push({ v: t.v, sep: false }); // licence comments stay
        pos++;
        continue;
      }
      if (isP(t, '}')) {
        pos++;
        if (!top) { parts.open = false; return parts; }
        parts.push({ v: '}', sep: false }); // stray "}" at the top: keep it, the browser skips it
        continue;
      }
      if (isP(t, ';') && kind === 'decls') { pos++; continue; } // empty declaration
      // Collect up to "{" or ";" or "}" at depth 0. In a rule list, ";" ends only
      // an at-rule: a qualified rule's prelude runs to its "{".
      const start = pos;
      const isAt = t.t === 'word' && t.v.startsWith('@');
      let depth = 0, end = null;
      for (; pos < toks.length; pos++) {
        const u = toks[pos];
        if (u.t !== 'p') continue;
        if (u.v === '(' || u.v === '[') depth++;
        else if ((u.v === ')' || u.v === ']') && depth > 0) depth--;
        else if (depth === 0 && (u.v === '{' || u.v === '}' || (u.v === ';' && (kind === 'decls' || isAt)))) { end = u.v; break; }
      }
      const seg = toks.slice(start, pos);
      if (end === '{') {
        pos++;
        const head = firstTok(seg);
        const name = isAt ? head.v : '';
        const prelude = isAt ? minAtPrelude(seg) : minSelector(seg);
        // a style rule holds declarations; a conditional group rule holds what its parent holds;
        // @keyframes holds keyframe rules; @font-face, @page, @property... hold declarations
        const inner = !isAt ? 'decls' : RULE_LIST_AT.test(name) ? (/keyframes$/i.test(name) ? 'rules' : kind) : 'decls';
        const body = block(inner, false);
        parts.push({ v: `${prelude}{${body.map((p, i) => p.v + (p.sep && i < body.length - 1 ? ';' : '')).join('')}${body.open ? '' : '}'}`, sep: false });
      } else {
        if (end === ';') pos++;
        if (isAt) parts.push({ v: `${minAtPrelude(seg)};`, sep: false });
        else if (kind === 'decls') parts.push({ v: minDeclaration(seg), sep: true });
        else parts.push({ v: minValue(dropComments(seg)), sep: false }); // stray text in a rule list: keep it
      }
    }
    return parts;
  }

  const parts = block('rules', true);
  return parts.map(p => p.v).join('');
}

// The significant token stream: what must survive minification unchanged.
export function significantTokens(css) {
  const toks = tokenizeCss(css).filter(t => t.t !== 'ws' && t.t !== 'comment');
  // ";" right before "}" (or doubled) carries no meaning; the minifier drops it
  return toks.filter((t, i) => !(isP(t, ';') && (isP(toks[i + 1], '};') || isP(toks[i - 1], '{'))) && !(t.t === 'word' && t.v === '/**/'));
}

// ---------------------------------------------------------------------------
// HTML: minify the inline <style> blocks and drop comments. A small scanner,
// not a parser: it only has to find comments, tags and raw-text elements.
const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes', 'plaintext']);
const PROTECTED = /OWNER TO CONFIRM|AMELIA BOOKING WIDGET|sophiie/i;

export function processHtml(html, { keepComments = false } = {}) {
  const n = html.length;
  const lower = html.toLowerCase();
  const styles = [];
  let out = '', i = 0, comments = 0, protectedComments = 0;
  while (i < n) {
    if (html.startsWith('<!--', i)) {
      const e = html.indexOf('-->', i + 4);
      const j = e < 0 ? n : e + 3;
      const c = html.slice(i, j);
      if (keepComments || /^<!--\[if|<!\[endif\]/i.test(c)) { out += c; i = j; continue; }
      comments++;
      if (PROTECTED.test(c)) protectedComments++;
      // a comment alone on its line goes with its line
      const lineStart = out.lastIndexOf('\n') + 1;
      let k = j;
      while (k < n && (html[k] === ' ' || html[k] === '\t')) k++;
      if (/^[ \t]*$/.test(out.slice(lineStart)) && lineStart > 0 && (k >= n || html[k] === '\n' || html[k] === '\r')) {
        out = out.slice(0, lineStart);
        i = html[k] === '\r' && html[k + 1] === '\n' ? k + 2 : Math.min(k + 1, n);
      } else i = j;
      continue;
    }
    if (html[i] === '<' && /[a-zA-Z]/.test(html[i + 1] || '')) {
      let j = i + 1, q = null;
      for (; j < n; j++) {
        const ch = html[j];
        if (q) { if (ch === q) q = null; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '>') break;
      }
      const tag = html.slice(i, j + 1);
      const name = /^<([a-zA-Z][a-zA-Z0-9-]*)/.exec(tag)[1].toLowerCase();
      out += tag;
      i = j + 1;
      if (RAW_TEXT.has(name)) { // "<script ... />" is not self-closing in HTML: its text still follows
        const close = lower.indexOf(`</${name}`, i);
        const k = close < 0 ? n : close;
        const body = html.slice(i, k);
        if (name === 'style') {
          const min = minifyCss(body);
          styles.push({ src: body, min });
          out += min;
        } else out += body;
        i = k;
      }
      continue;
    }
    const next = html.indexOf('<', i + 1);
    const j = next < 0 ? n : next;
    out += html.slice(i, j);
    i = j;
  }
  return { html: out, styles, comments, protectedComments };
}

// ---------------------------------------------------------------------------
// Browser check: Chromium parses source and output; the rules (CSSOM) and the
// DOM minus comments must match.
export async function verifyInBrowser(cssPairs, htmlPairs) {
  const { launch, CHROME } = await import('./lib.mjs');
  if (!CHROME) return { skipped: 'no Chrome or Chromium found (set CHROME_PATH)' };
  const browser = await launch();
  const problems = [];
  try {
    const page = await (await browser.newContext()).newPage();
    await page.setContent('<!doctype html><title>build check</title>');
    await page.evaluate(() => {
      // Chrome re-serialises selectors, media queries and plain values, so those compare exactly. Values holding
      // var() (and custom properties) and @supports / @container conditions keep their text as written: compare
      // those with only the whitespace the minifier may drop taken out (same rules as minValue / minAtPrelude).
      const ws = v => v.replace(/\s+/g, ' ').trim().replace(/ ?, ?/g, ',').replace(/([([]) /g, '$1').replace(/ ([)\]])/g, '$1');
      const normValue = v => ws(v).replace(/ !/g, '!').replace(/! important/gi, '!important');
      const normCond = v => ws(v).replace(/: /g, ':');
      const rules = list => [...list].map(r => {
        const o = { type: r.constructor.name };
        for (const k of ['selectorText', 'keyText', 'name', 'containerName', 'layerName']) if (typeof r[k] === 'string') o[k] = r[k];
        for (const k of ['conditionText', 'containerQuery']) if (typeof r[k] === 'string') o[k] = normCond(r[k]);
        if (r.media) o.media = r.media.mediaText;
        // cssText, not per-property values: a shorthand holding var() reports its longhands as ""
        if (r.style) o.style = normValue(r.style.cssText);
        if (r.cssRules && r.cssRules.length) o.rules = rules(r.cssRules);
        return o;
      });
      window.cssom = text => { const s = new CSSStyleSheet(); s.replaceSync(text); return JSON.stringify(rules(s.cssRules)); };
      window.domOf = html => {
        const d = new DOMParser().parseFromString(html, 'text/html');
        const w = d.createTreeWalker(d, NodeFilter.SHOW_COMMENT);
        const drop = [];
        while (w.nextNode()) drop.push(w.currentNode);
        drop.forEach(c => c.remove());
        d.querySelectorAll('style').forEach(s => { s.textContent = ''; }); // compared through the CSSOM
        d.normalize();
        const t = d.createTreeWalker(d, NodeFilter.SHOW_TEXT);
        while (t.nextNode()) if (!t.currentNode.parentElement?.closest('script, textarea, pre')) t.currentNode.data = t.currentNode.data.replace(/\s+/g, ' ');
        return d.documentElement.outerHTML;
      };
    });
    for (const { name, src, min } of cssPairs) {
      const [a, b] = await page.evaluate(([x, y]) => [window.cssom(x), window.cssom(y)], [src, min]);
      if (a !== b) {
        let k = 0;
        while (k < a.length && a[k] === b[k]) k++;
        problems.push(`${name}: CSSOM differs near ${JSON.stringify(a.slice(Math.max(0, k - 80), k + 80))} vs ${JSON.stringify(b.slice(Math.max(0, k - 80), k + 80))}`);
      }
    }
    for (const { name, src, out } of htmlPairs) {
      const [a, b] = await page.evaluate(([x, y]) => [window.domOf(x), window.domOf(y)], [src, out]);
      if (a !== b) {
        let k = 0;
        while (k < a.length && a[k] === b[k]) k++;
        problems.push(`${name}: DOM differs near ${JSON.stringify(a.slice(Math.max(0, k - 80), k + 80))} vs ${JSON.stringify(b.slice(Math.max(0, k - 80), k + 80))}`);
      }
    }
  } finally {
    await browser.close();
  }
  return { problems };
}

// ---------------------------------------------------------------------------
const gz = buf => zlib.gzipSync(buf, { level: 6 }).length; // level 6: what tools/lib.mjs serves and most hosts use
const br = buf => zlib.brotliCompressSync(buf).length;
const kb = b => `${(b / 1024).toFixed(1)} KB`;
const pct = (a, b) => `${a > b ? '-' : '+'}${Math.abs(Math.round(100 * (a - b) / a))}%`;

function walk(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p, base) : [path.relative(base, p)];
  });
}

export async function build({ outName = 'dist', keepComments = false, verify = true, verbose = false } = {}) {
  // dist/ is wiped first, so refuse anything that is not a plain folder of the repo we can rebuild
  const rel = path.normalize(String(outName));
  if (!/^[A-Za-z0-9._-]+$/.test(rel) || ['site', 'tools', 'node_modules', '.git', '.github', '.loop', '.', '..'].includes(rel)) {
    throw new Error(`--out ${outName}: use a plain folder name such as dist`);
  }
  const outDir = path.join(ROOT, rel);
  fs.rmSync(outDir, { recursive: true, force: true });
  const files = walk(SITE);
  const cssPairs = [], htmlPairs = [], rows = [];
  const tot = { htmlRaw: 0, htmlRawOut: 0, htmlGz: 0, htmlGzOut: 0, comments: 0, protectedComments: 0, styleBlocks: 0, styleRaw: 0, styleRawOut: 0 };
  const tokenProblems = [];
  for (const f of files) {
    const src = path.join(SITE, f), dst = path.join(outDir, f);
    ensureDir(path.dirname(dst));
    const ext = path.extname(f).toLowerCase();
    if (ext === '.css') {
      const text = fs.readFileSync(src, 'utf8');
      const min = minifyCss(text);
      if (JSON.stringify(significantTokens(text)) !== JSON.stringify(significantTokens(min))) tokenProblems.push(`${f}: tokens changed`);
      fs.writeFileSync(dst, min);
      cssPairs.push({ name: f, src: text, min });
      const a = Buffer.from(text), b = Buffer.from(min);
      rows.push({ file: f, raw: a.length, rawOut: b.length, gz: gz(a), gzOut: gz(b), br: br(a), brOut: br(b) });
    } else if (ext === '.html') {
      const text = fs.readFileSync(src, 'utf8');
      const r = processHtml(text, { keepComments });
      r.styles.forEach((s, k) => {
        if (JSON.stringify(significantTokens(s.src)) !== JSON.stringify(significantTokens(s.min))) tokenProblems.push(`${f} <style> #${k + 1}: tokens changed`);
        cssPairs.push({ name: `${f} <style> #${k + 1}`, src: s.src, min: s.min });
        tot.styleRaw += s.src.length; tot.styleRawOut += s.min.length;
      });
      fs.writeFileSync(dst, r.html);
      htmlPairs.push({ name: f, src: text, out: r.html });
      const a = Buffer.from(text), b = Buffer.from(r.html);
      const row = { file: f, raw: a.length, rawOut: b.length, gz: gz(a), gzOut: gz(b), comments: r.comments, styleBlocks: r.styles.length };
      rows.push(row);
      tot.htmlRaw += row.raw; tot.htmlRawOut += row.rawOut; tot.htmlGz += row.gz; tot.htmlGzOut += row.gzOut;
      tot.comments += r.comments; tot.protectedComments += r.protectedComments; tot.styleBlocks += r.styles.length;
    } else {
      fs.copyFileSync(src, dst);
    }
  }
  let check = { skipped: 'off (--no-verify)' };
  if (verify) check = await verifyInBrowser(cssPairs, htmlPairs);
  const report = { out: rel, files: files.length, css: rows.filter(r => r.file.endsWith('.css')), html: rows.filter(r => r.file.endsWith('.html')), totals: tot, tokenProblems, check };
  ensureDir(OUT);
  fs.writeFileSync(path.join(OUT, 'build.json'), JSON.stringify(report, null, 2));

  console.log(`${rel}/: ${files.length} files from site/`);
  for (const r of report.css) {
    console.log(`  ${r.file.padEnd(30)} ${kb(r.raw)} -> ${kb(r.rawOut)} raw (${pct(r.raw, r.rawOut)}), gzip ${kb(r.gz)} -> ${kb(r.gzOut)} (${pct(r.gz, r.gzOut)}), brotli ${kb(r.br)} -> ${kb(r.brOut)}`);
  }
  console.log(`  ${'pages (all .html)'.padEnd(30)} ${kb(tot.htmlRaw)} -> ${kb(tot.htmlRawOut)} raw (${pct(tot.htmlRaw, tot.htmlRawOut)}), gzip ${kb(tot.htmlGz)} -> ${kb(tot.htmlGzOut)} (${pct(tot.htmlGz, tot.htmlGzOut)})`);
  console.log(`  ${tot.styleBlocks} inline <style> blocks ${kb(tot.styleRaw)} -> ${kb(tot.styleRawOut)}; ${tot.comments} HTML comments ${keepComments ? 'kept' : `removed (${tot.protectedComments} of them owner notes or widget markers: those stay in site/)`}`);
  if (verbose) for (const r of report.html) console.log(`    ${r.file.padEnd(32)} ${kb(r.raw).padStart(9)} -> ${kb(r.rawOut).padStart(9)}  gzip ${kb(r.gz).padStart(8)} -> ${kb(r.gzOut).padStart(8)} (${pct(r.gz, r.gzOut)})  ${r.comments} comments, ${r.styleBlocks} style blocks`);
  tokenProblems.forEach(p => console.log(`✗ ${p}`));
  if (check.skipped) console.log(`browser check: skipped, ${check.skipped}`);
  else {
    check.problems.forEach(p => console.log(`✗ ${p}`));
    console.log(`browser check: ${cssPairs.length} stylesheets parse to the same rules, ${htmlPairs.length} pages to the same DOM${check.problems.length ? ` — ${check.problems.length} problem(s)` : ''}`);
  }
  const failed = tokenProblems.length + (check.problems ? check.problems.length : 0);
  console.log(failed ? `\nBUILD FAILED (${failed}): do not deploy ${rel}/` : `\nBUILD OK: serve it with --root ${rel} (shots, audit, lighthouse, probe)`);
  return { report, failed };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = parseArgs();
  const { failed } = await build({
    outName: args.out || 'dist', keepComments: !!args['keep-html-comments'], verify: !args['no-verify'], verbose: !!args.verbose,
  });
  process.exitCode = failed ? 1 : 0;
}
