// Screenshots as a phone user sees them: one viewport-sized frame per screen,
// scrolled in place so sticky headers and bottom bars show where they sit.
// Also writes a contact sheet per page (all frames tiled) for a quick overview.
//
//   node tools/shoot.mjs --pages home-a,faq --widths 360,390 --label before
//   node tools/shoot.mjs --pages all --widths 390 --no-sheet
//   node tools/shoot.mjs --pages home-a --widths 390 --root dist --label dist   # the npm run build output
//
// Output: .loop/shots/<label>/<width>/<page>--NN.png and <page>--sheet.png
import fs from 'node:fs';
import path from 'node:path';
import { serve, siteRoot, launch, newMobileContext, settle, pickPages, parseArgs, OUT, ensureDir } from './lib.mjs';

const args = parseArgs();
const pages = pickPages(args.pages || args._[0]);
const widths = String(args.widths || '390').split(',').map(Number);
const label = args.label || 'current';
const maxFrames = Number(args.max || 30);
const dpr = Number(args.dpr || 1);
const wantSheet = !args['no-sheet'];
const wantFrames = !args['sheet-only'];

const { srv, url } = await serve(0, siteRoot(args));
const browser = await launch();

async function sheet(ctx, files, w, vh, out) {
  const n = files.length;
  const cols = Math.max(1, Math.min(n, Math.round(Math.sqrt(n * vh / w))));
  const cellW = Math.min(w, Math.floor(1800 / cols));
  const html = `<!doctype html><meta charset=utf-8><style>
    body{margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${cellW}px);gap:6px;padding:6px;width:max-content}
    figure{margin:0;position:relative}img{display:block;width:${cellW}px}
    figcaption{position:absolute;top:2px;left:2px;background:#000c;color:#fff;font:600 12px/1.2 system-ui;padding:2px 5px;border-radius:3px}
  </style>${files.map((f, i) => `<figure><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"><figcaption>${i + 1}</figcaption></figure>`).join('')}`;
  const p = await ctx.newPage();
  await p.setViewportSize({ width: 200, height: 200 });
  await p.setContent(html, { waitUntil: 'load' });
  await p.screenshot({ path: out, fullPage: true });
  await p.close();
}

for (const w of widths) {
  const ctx = await newMobileContext(browser, w, { deviceScaleFactor: dpr });
  const sheetCtx = await browser.newContext({ deviceScaleFactor: 1 });
  const dir = ensureDir(path.join(OUT, 'shots', label, String(w)));
  for (const p of pages) {
    const base = p.replace(/\.html$/, '');
    const page = await ctx.newPage();
    try {
      await page.goto(`${url}/${p}`, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
      await settle(page);
      for (const f of fs.readdirSync(dir)) if (f.startsWith(`${base}--`)) fs.unlinkSync(path.join(dir, f));
      const { h, vh } = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, vh: window.innerHeight }));
      const n = Math.min(Math.ceil(h / vh), maxFrames);
      const files = [];
      for (let i = 0; i < n; i++) {
        await page.evaluate(y => window.scrollTo({ top: y, left: 0, behavior: 'instant' }), i * vh);
        await page.waitForTimeout(450);
        const f = path.join(dir, `${base}--${String(i + 1).padStart(2, '0')}.png`);
        await page.screenshot({ path: f });
        files.push(f);
      }
      if (wantSheet && files.length) await sheet(sheetCtx, files, w, vh, path.join(dir, `${base}--sheet.png`));
      if (!wantFrames) files.forEach(f => fs.unlinkSync(f));
      console.log(`${w}px ${p}: ${n} frames${h / vh > maxFrames ? ` (capped; page is ${Math.ceil(h / vh)} screens)` : ''}`);
    } catch (e) {
      console.error(`${w}px ${p}: ${e.message}`);
    } finally {
      await page.close();
    }
  }
  await ctx.close();
  await sheetCtx.close();
}

await browser.close();
srv.close();
