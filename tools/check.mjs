// The fast gate: run after every edit and in CI. About a minute.
//
//   npm run check
//
// 1. facts.mjs (prices, terms, owner markers, links, assets, ids)
// 2. a quick browser pass over every page at 360px and 1440px: no sideways
//    scroll, no console errors or failed requests from this site.
// Exit code 1 on any error.
import { runFacts } from './facts.mjs';
import { serve, launch, newMobileContext, allPages, parseArgs } from './lib.mjs';

const args = parseArgs();
let failed = 0;

const facts = runFacts({ quiet: true });
facts.errors.forEach(e => console.log(`✗ ${e}`));
facts.warns.forEach(w => console.log(`· ${w}`));
console.log(`facts: ${facts.errors.length} error(s), ${facts.warns.length} warning(s), ${facts.info.ownerNotes} owner notes kept`);
failed += facts.errors.length;

if (!args['no-browser']) {
  const { srv, url } = await serve();
  const browser = await launch();
  const pages = allPages();
  const widths = String(args.widths || '360,1440').split(',').map(Number);
  const jobs = widths.flatMap(w => pages.map(p => ({ p, w })));
  const problems = [];
  let i = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (i < jobs.length) {
      const { p, w } = jobs[i++];
      const ctx = await newMobileContext(browser, w);
      const page = await ctx.newPage();
      const errs = [];
      page.on('console', m => {
        if (m.type() !== 'error') return;
        const loc = m.location()?.url || '';
        if (loc.startsWith(url) && !/favicon/.test(loc)) errs.push(`console: ${m.text().slice(0, 160)}`);
      });
      page.on('pageerror', e => errs.push(`script error: ${e.message.slice(0, 160)}`));
      page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(url) && !/favicon/.test(r.url())) errs.push(`HTTP ${r.status()} ${r.url().replace(url + '/', '')}`); });
      try {
        await page.goto(`${url}/${p}`, { waitUntil: 'load', timeout: 30000 });
        await page.waitForTimeout(400);
        const over = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth);
        if (over > 1) errs.push(`page scrolls sideways by ${over}px`);
      } catch (e) { errs.push(`load failed: ${e.message.slice(0, 120)}`); }
      await ctx.close();
      for (const e of errs) problems.push(`${p} @${w}: ${e}`);
    }
  }));
  await browser.close();
  srv.close();
  problems.forEach(e => console.log(`✗ ${e}`));
  console.log(`browser: ${pages.length} pages × ${widths.join('/')}px, ${problems.length} problem(s)`);
  failed += problems.length;
}

console.log(failed ? `\nCHECK FAILED (${failed})` : '\nCHECK PASSED');
process.exitCode = failed ? 1 : 0;
