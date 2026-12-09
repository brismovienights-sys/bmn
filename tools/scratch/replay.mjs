// Raw copy of the scratch harness that measured GUARD-1's "before": 0 of 12 stopped (9 Dec 2026).
// Not a tool: no check may call it. GUARD-1 promotes it to tools/mutate.mjs (npm run mutate).
//
// It copies site/, tools/ and package.json to .loop/replay/ (git-ignored), applies one replay at a
// time, and runs the gate there: `node tools/check.mjs`, then `node tools/audit.mjs` on the pages
// the edit touches. A replay is "stopped" when either exits with an error. site/ is never edited.
//
//   node tools/scratch/replay.mjs            all twelve
//   node tools/scratch/replay.mjs 1,7        only these
//   node tools/scratch/replay.mjs 7 apply    apply one and leave it in .loop/replay/ to look at
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = path.join(ROOT, 'site');
const WORK = path.join(ROOT, '.loop', 'replay');
const ALL = fs.readdirSync(SRC).filter(f => f.endsWith('.html')).map(f => f.replace('.html', ''));

// [file, 'r' (replace the one occurrence) | 'd' (delete the one line that holds it), find, replacement]
const R = [
  { n: 1, what: 'a unit splits from its number', pages: ['contact'], edits: [['contact.html', 'r', 'balance 48&nbsp;hours before', 'balance 48 hours before']] },
  { n: 2, what: 'a structured-data price drifts', pages: ['package-detail'], edits: [['package-detail.html', 'r', '"price": "550",', '"price": "560",']] },
  { n: 3, what: 'one copy of a shared script changes', pages: ['faq'], edits: [['faq.html', 'r', "if (e.target.closest && e.target.closest('a')) {", "if (e.target.tagName === 'A') {"]] },
  { n: 4, what: 'a heading is lost from the outline', pages: ['book-now'], edits: [['book-now.html', 'r', '<legend><h2 class="bk-picks__h">1. Choose a package</h2></legend>', '<legend>1. Choose a package</legend>']] },
  { n: 5, what: 'a drawn arrow joins a link name', pages: ALL, edits: [['design-system.css', 'r', 'content: " \\2192"; content: " \\2192" / "";', 'content: " \\2192";']] },
  { n: 6, what: 'a desktop hero shifts when the font arrives', pages: ['package-dive-in'], edits: [['package-dive-in.html', 'd', '.pd-hero .bmn-btn-row { flex-direction: column; align-items: flex-start; }']] },
  { n: 7, what: 'the phone number splits across lines', pages: ALL, edits: [['design-system.css', 'd', ':is(p, li) a[href^="tel:"]:not(.bmn-btn) { white-space: nowrap; }']] },
  { n: 8, what: 'the FAQ icon vanishes in forced colours', pages: ALL, edits: [['design-system.css', 'd', ':root .bmn-faq__q::after { forced-color-adjust: none;'], ['design-system.css', 'd', ':root .bmn-faq__item[open] .bmn-faq__q::after {']] },
  { n: 9, what: 'a keyboard focus ring is clipped', pages: ['home-a'], edits: [['home-a.html', 'd', '.feature:has(.bmn-vid__link:focus-visible), .feature:has(.bmn-vid__link > iframe:focus-visible) {'], ['home-a.html', 'd', '.feature__media .bmn-vid__link:focus-visible, .feature__media .bmn-vid__link:has(> iframe:focus-visible) { outline: none; }']] },
  { n: 10, what: 'a fact is hidden on phones', pages: ['home-a'], edits: [['home-a.html', 'd', '.pkg-grid .pkg-byo { display: inline; }']] },
  { n: 11, what: 'a mount point loses its marker attribute', pages: ['packages'], edits: [['packages.html', 'r', '<div class="bmn-slot" id="ameliaSlot" data-integration="amelia">', '<div class="bmn-slot" id="ameliaSlot">']] },
  { n: 12, what: 'a chosen state vanishes in the dark theme', pages: ['packages'], edits: [['packages.html', 'd', ':root:not([data-theme="light"]) .pk-picker button[aria-pressed="true"] {']] },
];

const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
const mode = process.argv[3] || 'gate';

function prepare() {
  fs.mkdirSync(path.join(WORK, 'site'), { recursive: true });
  fs.mkdirSync(path.join(WORK, 'tools'), { recursive: true });
  for (const f of fs.readdirSync(path.join(ROOT, 'tools'))) {
    const s = path.join(ROOT, 'tools', f);
    if (fs.statSync(s).isFile()) fs.copyFileSync(s, path.join(WORK, 'tools', f));
  }
  fs.copyFileSync(path.join(ROOT, 'package.json'), path.join(WORK, 'package.json'));
  for (const [name, target] of [['node_modules', path.join(ROOT, 'node_modules')], [path.join('site', 'assets'), path.join(SRC, 'assets')]]) {
    const link = path.join(WORK, name);
    if (!fs.existsSync(link)) fs.symlinkSync(target, link, 'dir');
  }
}
// Fresh copies of the pages and the stylesheet. assets/ is a link: the replays never touch it.
function reset() {
  for (const f of fs.readdirSync(SRC)) {
    const s = path.join(SRC, f);
    if (fs.statSync(s).isFile()) fs.copyFileSync(s, path.join(WORK, 'site', f));
  }
}
function apply(r) {
  for (const [file, kind, find, rep] of r.edits) {
    const p = path.join(WORK, 'site', file);
    let t = fs.readFileSync(p, 'utf8');
    if (kind === 'r') {
      const c = t.split(find).length - 1;
      if (c !== 1) throw new Error(`replay ${r.n}: "${find}" occurs ${c} times in ${file}; the page has changed, so write the edit again`);
      t = t.replace(find, rep);
    } else {
      const lines = t.split('\n');
      const hit = lines.filter(l => l.includes(find));
      if (hit.length !== 1) throw new Error(`replay ${r.n}: "${find}" is on ${hit.length} lines of ${file}; the page has changed, so write the edit again`);
      t = lines.filter(l => !l.includes(find)).join('\n');
    }
    fs.writeFileSync(p, t);
  }
}

prepare();
const out = [];
for (const r of R) {
  if (only && !only.includes(r.n)) continue;
  reset();
  apply(r);
  if (mode === 'apply') { console.log(`applied replay ${r.n} in ${WORK}`); break; }
  const c = spawnSync('node', ['tools/check.mjs'], { cwd: WORK, encoding: 'utf8' });
  const a = spawnSync('node', ['tools/audit.mjs', '--pages', r.pages.join(',')], { cwd: WORK, encoding: 'utf8' });
  const row = { n: r.n, what: r.what, check: c.status, audit: a.status, stopped: c.status !== 0 || a.status !== 0 };
  out.push(row);
  console.log(JSON.stringify(row));
}
if (mode !== 'apply') {
  reset();
  console.log(`stopped: ${out.filter(o => o.stopped).length} of ${out.length}`);
}
