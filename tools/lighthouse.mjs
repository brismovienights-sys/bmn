// Lighthouse, mobile profile (simulated slow 4G, mid-range phone), per page.
//
//   node tools/lighthouse.mjs                    # every page
//   node tools/lighthouse.mjs --pages home-a,packages
//   node tools/lighthouse.mjs --root dist        # the npm run build output (minified CSS, no HTML comments)
//
// Output: .loop/lighthouse/<page>.json (scores, metrics, failing audits) and
// .loop/lighthouse/summary.json.
import fs from 'node:fs';
import path from 'node:path';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { serve, siteRoot, pickPages, parseArgs, OUT, SITE, ensureDir, CHROME } from './lib.mjs';

// Pages that ask search engines not to index them (404, thank-you pages, terms):
// Lighthouse marks them down for it, which is intended, so the report says so.
const isNoindex = p => { try { return /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(fs.readFileSync(path.join(SITE, p), 'utf8')); } catch { return false; } };

const args = parseArgs();
const pages = pickPages(args.pages || args._[0]);
const root = siteRoot(args);
// pass 67: --root runs (e.g. dist) go to .loop/lighthouse-<root>/ so they never overwrite the site's numbers
const LH_DIR = path.join(OUT, root === SITE ? 'lighthouse' : `lighthouse-${path.basename(root)}`);

const METRICS = ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index'];

export async function runLighthouse({ pages: ps = pages, quiet = false } = {}) {
  const { srv, url } = await serve(0, root);
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  const chrome = await chromeLauncher.launch({
    chromePath: CHROME,
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--ignore-certificate-errors',
      ...(proxy ? [`--proxy-server=${proxy}`, '--proxy-bypass-list=127.0.0.1;localhost'] : [])],
  });
  const out = [];
  ensureDir(LH_DIR);
  try {
    for (const p of ps) {
      try {
        const res = await lighthouse(`${url}/${p}`, {
          port: chrome.port, output: 'json', logLevel: 'error',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        });
        const lhr = res.lhr;
        const scores = Object.fromEntries(Object.entries(lhr.categories).map(([k, c]) => [k, Math.round((c.score ?? 0) * 100)]));
        const metrics = Object.fromEntries(METRICS.map(m => [m, { v: lhr.audits[m]?.numericValue, d: lhr.audits[m]?.displayValue }]));
        const failing = {};
        for (const [cat, c] of Object.entries(lhr.categories)) {
          failing[cat] = c.auditRefs
            .map(ref => lhr.audits[ref.id])
            .filter(a => a && a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable' && a.scoreDisplayMode !== 'manual')
            .map(a => ({ id: a.id, title: a.title, score: a.score, display: a.displayValue || '' }));
        }
        const lcpEl = lhr.audits['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet
          || lhr.audits['lcp-breakdown-insight']?.details?.items?.find?.(i => i.type === 'node')?.snippet || null;
        const r = { page: p, scores, metrics, failing, lcpElement: lcpEl, noindex: isNoindex(p), warnings: lhr.runWarnings || [] };
        fs.writeFileSync(path.join(LH_DIR, p.replace(/\.html$/, '.json')), JSON.stringify(r, null, 2));
        if (args.full) fs.writeFileSync(path.join(LH_DIR, p.replace(/\.html$/, '.lhr.json')), JSON.stringify(lhr));
        out.push(r);
        if (!quiet) console.log(`${p.padEnd(32)} perf ${String(scores.performance).padStart(3)}  a11y ${String(scores.accessibility).padStart(3)}  bp ${String(scores['best-practices']).padStart(3)}  seo ${String(scores.seo).padStart(3)}${r.noindex ? ' (noindex, expected)' : ''}  LCP ${metrics['largest-contentful-paint'].d}  CLS ${metrics['cumulative-layout-shift'].d}  TBT ${metrics['total-blocking-time'].d}`);
      } catch (e) {
        console.error(`${p}: lighthouse failed: ${e.message}`);
        out.push({ page: p, error: e.message });
      }
    }
  } finally {
    await chrome.kill();
    srv.close();
  }
  fs.writeFileSync(path.join(LH_DIR, 'summary.json'), JSON.stringify(out, null, 2));
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await runLighthouse();
}
