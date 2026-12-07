// One full round of the loop: facts, mobile audit, Lighthouse, screenshots,
// then a report that compares against the saved baseline.
//
//   node tools/loop.mjs --save-baseline     # first run: record "before"
//   node tools/loop.mjs                     # later runs: report vs baseline
//   node tools/loop.mjs --pages home-a,faq --no-lh --no-shots
//   node tools/loop.mjs --root dist --label dist --no-lh   # measure the npm run build output
//
// Output: .loop/report.md (human summary) and .loop/report.json.
import fs from 'node:fs';
import path from 'node:path';
import { runFacts } from './facts.mjs';
import { runAudit } from './audit.mjs';
import { runLighthouse } from './lighthouse.mjs';
import { pickPages, parseArgs, OUT, ensureDir } from './lib.mjs';
import { spawnSync } from 'node:child_process';

const args = parseArgs();
const pages = pickPages(args.pages);
const widths = String(args.widths || '360,390').split(',').map(Number);
ensureDir(OUT);

console.log('— facts');
const facts = runFacts({ quiet: true });
console.log(`  ${facts.errors.length} error(s), ${facts.warns.length} warning(s)`);

console.log('— mobile audit');
const { results } = await runAudit({ pages, widths, quiet: true });

let lh = [];
if (!args['no-lh']) {
  console.log('— lighthouse (mobile)');
  lh = await runLighthouse({ pages, quiet: true });
}

if (!args['no-shots']) {
  console.log('— screenshots');
  spawnSync(process.execPath, [path.join(path.dirname(new URL(import.meta.url).pathname), 'shoot.mjs'), '--pages', pages.join(','), '--widths', String(args['shot-widths'] || '390'), '--label', String(args.label || 'current'), ...(args.root ? ['--root', String(args.root)] : [])], { stdio: 'inherit' });
}

// ---- metrics per page ------------------------------------------------------
const metrics = {};
for (const p of pages) {
  const a = results.filter(r => r.page === p);
  const l = lh.find(r => r.page === p && !r.error);
  metrics[p] = {
    errors: a.reduce((n, r) => n + r.errors.length, 0),
    warns: a.reduce((n, r) => n + r.warns.length, 0),
    axe: [...new Set(a.flatMap(r => (r.axe || []).map(v => v.id)))],
    tapsUnder44: Math.max(0, ...a.map(r => r.taps?.length || 0)),
    smallText: Math.max(0, ...a.map(r => r.smallCount || 0)),
    smallReadingPct: Math.max(0, ...a.map(r => r.bodyText?.smallPct || 0)),
    cls: Math.max(0, ...a.map(r => r.cls?.total || 0)),
    screens390: a.find(r => r.width === 390)?.screens ?? null,
    weightKB: Math.max(0, ...a.map(r => (r.weight ? Math.round(r.weight.total / 1024) : 0))),
    noindex: !!l?.noindex,
    lh: l ? { ...l.scores, lcp: l.metrics['largest-contentful-paint'].v, cls: l.metrics['cumulative-layout-shift'].v, tbt: l.metrics['total-blocking-time'].v, fcp: l.metrics['first-contentful-paint'].v } : null,
    issues: a.flatMap(r => [...r.errors.map(e => `✗ ${r.width}: ${e}`), ...r.warns.map(w => `· ${r.width}: ${w}`)]),
  };
}
const report = { facts, metrics };
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
const baseFile = path.join(OUT, 'baseline.json');
if (args['save-baseline']) fs.writeFileSync(baseFile, JSON.stringify(report, null, 2));
const base = fs.existsSync(baseFile) && !args['save-baseline'] ? JSON.parse(fs.readFileSync(baseFile, 'utf8')) : null;

// ---- markdown --------------------------------------------------------------
const fmt = (v, d = 0) => (v === null || v === undefined ? '–' : typeof v === 'number' ? v.toFixed(d) : v);
const delta = (now, was, d = 0, lowerBetter = true) => {
  if (was === null || was === undefined || now === null || now === undefined) return fmt(now, d);
  const diff = now - was;
  if (Math.abs(diff) < Math.pow(10, -d) / 2) return fmt(now, d);
  const good = lowerBetter ? diff < 0 : diff > 0;
  return `${fmt(now, d)} (${good ? '▲' : '▼'}${diff > 0 ? '+' : ''}${diff.toFixed(d)})`;
};
const lines = [];
lines.push('# Loop report', '');
lines.push(`Pages: ${pages.length} · widths ${widths.join('/')}px · facts: ${facts.errors.length} error(s), ${facts.warns.length} warning(s), ${facts.info.ownerNotes} owner notes kept`, '');
if (facts.errors.length) lines.push('## Fact errors', ...facts.errors.map(e => `- ${e}`), '');
lines.push('| Page | Errors | Warnings | Perf | A11y | BP | SEO | LCP s | CLS | Taps<44 | Small text | <15px reading % | Screens @390 | KB |');
lines.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const tot = { errors: 0, warns: 0 };
for (const p of pages) {
  const m = metrics[p], b = base?.metrics?.[p];
  tot.errors += m.errors; tot.warns += m.warns;
  lines.push(`| ${p} | ${delta(m.errors, b?.errors)} | ${delta(m.warns, b?.warns)} | ${delta(m.lh?.performance, b?.lh?.performance, 0, false)} | ${delta(m.lh?.accessibility, b?.lh?.accessibility, 0, false)} | ${delta(m.lh?.['best-practices'], b?.lh?.['best-practices'], 0, false)} | ${delta(m.lh?.seo, b?.lh?.seo, 0, false)}${m.noindex ? ' ⁿ' : ''} | ${delta(m.lh ? m.lh.lcp / 1000 : null, b?.lh ? b.lh.lcp / 1000 : null, 1)} | ${delta(m.cls, b?.cls, 3)} | ${delta(m.tapsUnder44, b?.tapsUnder44)} | ${delta(m.smallText, b?.smallText)} | ${delta(m.smallReadingPct, b?.smallReadingPct)} | ${delta(m.screens390, b?.screens390, 1)} | ${delta(m.weightKB, b?.weightKB)} |`);
}
lines.push('', `Totals: ${tot.errors} error(s), ${tot.warns} warning(s)`, '');
if (pages.some(p => metrics[p].noindex)) lines.push('ⁿ noindex page: Lighthouse lowers SEO for it on purpose.', '');
lines.push('## Issues by page', '');
for (const p of pages) if (metrics[p].issues.length) lines.push(`### ${p}`, ...metrics[p].issues.map(i => `- ${i}`), '');
fs.writeFileSync(path.join(OUT, 'report.md'), lines.join('\n'));
console.log(`\nreport: .loop/report.md — ${tot.errors} error(s), ${tot.warns} warning(s) across ${pages.length} pages`);
