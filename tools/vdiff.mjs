// Visual diff between two screenshot runs (see shoot.mjs labels).
//
//   node tools/vdiff.mjs --a before --b after --width 1440
//   node tools/vdiff.mjs --a before --b after --width 390 --pages home-a,faq
//
// For each page: compares frame NN of run A with frame NN of run B, reports
// the share of pixels that changed, and writes .loop/vdiff/<a>-<b>/<width>/
// <page>.png showing the changed frames side by side (A | B | changes in red).
// Use it to confirm a "mobile only" change left desktop untouched.
import fs from 'node:fs';
import path from 'node:path';
import { launch, parseArgs, OUT, ensureDir } from './lib.mjs';

const args = parseArgs();
const A = args.a || 'before', B = args.b || 'current';
const width = String(args.width || '1440');
const threshold = Number(args.threshold || 0.5); // % of pixels before a frame counts as changed
const dirA = path.join(OUT, 'shots', A, width), dirB = path.join(OUT, 'shots', B, width);
if (!fs.existsSync(dirA) || !fs.existsSync(dirB)) {
  console.error(`need screenshots in ${dirA} and ${dirB} (run tools/shoot.mjs with --label ${A} / ${B})`);
  process.exit(2);
}
const framesOf = (dir, page) => fs.readdirSync(dir).filter(f => f.startsWith(`${page}--`) && /--\d+\.png$/.test(f)).sort();
const pagesA = new Set(fs.readdirSync(dirA).map(f => f.split('--')[0]));
const pages = (args.pages ? String(args.pages).split(',').map(p => p.replace(/\.html$/, '')) : [...pagesA].sort())
  .filter(p => pagesA.has(p) && framesOf(dirB, p).length);
const outDir = ensureDir(path.join(OUT, 'vdiff', `${A}-${B}`, width));

const browser = await launch();
const page = await (await browser.newContext()).newPage();
await page.setContent('<!doctype html><body></body>');
await page.evaluate(() => {
  const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  window.cmp = async (a, b) => {
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    const w = Math.max(ia.width, ib.width), h = Math.max(ia.height, ib.height);
    const ca = new OffscreenCanvas(w, h), cb = new OffscreenCanvas(w, h);
    const xa = ca.getContext('2d'), xb = cb.getContext('2d');
    xa.fillStyle = xb.fillStyle = '#ff00ff'; xa.fillRect(0, 0, w, h); xb.fillRect(0, 0, w, h);
    xa.drawImage(ia, 0, 0); xb.drawImage(ib, 0, 0);
    const da = xa.getImageData(0, 0, w, h), db = xb.getImageData(0, 0, w, h);
    const out = xb.getImageData(0, 0, w, h);
    let changed = 0;
    for (let i = 0; i < da.data.length; i += 4) {
      const d = Math.abs(da.data[i] - db.data[i]) + Math.abs(da.data[i + 1] - db.data[i + 1]) + Math.abs(da.data[i + 2] - db.data[i + 2]);
      if (d > 96) { changed++; out.data[i] = 255; out.data[i + 1] = 0; out.data[i + 2] = 0; }
      else { out.data[i] = out.data[i] * 0.35 + 165; out.data[i + 1] = out.data[i + 1] * 0.35 + 165; out.data[i + 2] = out.data[i + 2] * 0.35 + 165; }
    }
    const co = new OffscreenCanvas(w, h); co.getContext('2d').putImageData(out, 0, 0);
    const blob = await co.convertToBlob({ type: 'image/png' });
    const diff = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
    return { pct: +(100 * changed / (w * h)).toFixed(2), diff };
  };
});

const b64 = f => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
const rows = [];
for (const p of pages) {
  const fa = framesOf(dirA, p), fb = framesOf(dirB, p);
  const n = Math.max(fa.length, fb.length);
  const changed = [];
  let maxPct = 0;
  for (let i = 0; i < n; i++) {
    if (!fa[i] || !fb[i]) { changed.push({ i, pct: 100, a: fa[i], b: fb[i], diff: null }); maxPct = 100; continue; }
    const r = await page.evaluate(([a, b]) => window.cmp(a, b), [b64(path.join(dirA, fa[i])), b64(path.join(dirB, fb[i]))]);
    maxPct = Math.max(maxPct, r.pct);
    if (r.pct >= threshold) changed.push({ i, pct: r.pct, a: fa[i], b: fb[i], diff: r.diff });
  }
  rows.push({ page: p, framesA: fa.length, framesB: fb.length, changed: changed.length, maxPct });
  const outFile = path.join(outDir, `${p}.png`);
  if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
  if (changed.length) {
    const cell = Number(width) > 800 ? 560 : 300;
    const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#1d1d1d;color:#fff;font:600 13px system-ui;padding:8px;width:max-content}
      .r{display:grid;grid-template-columns:repeat(3,${cell}px);gap:6px;margin-bottom:10px}.r img{width:${cell}px;display:block;background:#333}
      h2{font-size:13px;margin:4px 0}</style>
      <h2>${p} @ ${width}px: ${A} | ${B} | changed pixels in red</h2>
      ${changed.slice(0, 12).map(c => `<h2>frame ${c.i + 1}: ${c.pct}% changed</h2><div class=r>${c.a ? `<img src="${b64(path.join(dirA, c.a))}">` : '<div></div>'}${c.b ? `<img src="${b64(path.join(dirB, c.b))}">` : '<div></div>'}${c.diff ? `<img src="${c.diff}">` : '<div>missing frame</div>'}</div>`).join('')}`;
    const sheet = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
    await sheet.setContent(html, { waitUntil: 'load' });
    await sheet.screenshot({ path: outFile, fullPage: true });
    await sheet.close();
  }
  console.log(`${p.padEnd(30)} frames ${String(fa.length).padStart(2)}→${String(fb.length).padEnd(2)}  changed ${String(changed.length).padStart(2)}  max ${maxPct}%`);
}
await browser.close();
fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(rows, null, 2));
console.log(`\nside-by-sides for changed pages: ${path.relative(process.cwd(), outDir)}/<page>.png`);
