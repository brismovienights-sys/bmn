import fs from 'fs';
import { serve, launch, newMobileContext, allPages } from '/home/user/bmn/tools/lib.mjs';
const { srv, url } = await serve();
const browser = await launch();
let totalPairs=0, pagesWith=0, diffs=[]; const perPage={};
for (const pg of allPages()) {
  const ctx = await newMobileContext(browser, 390);
  const page = await ctx.newPage();
  await page.goto(url + '/' + pg, { waitUntil: 'load' });
  const r = await page.evaluate(() => {
    const norm = s => s.replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(s => { try { const j = JSON.parse(s.textContent); return j['@graph'] ? j['@graph'] : [j]; } catch (e) { return [{ bad: true }]; } });
    const faqs = ld.filter(n => n['@type'] === 'FAQPage').flatMap(n => n.mainEntity || []);
    const sums = [...document.querySelectorAll('summary')];
    const out = [];
    for (const q of faqs) {
      const name = norm(q.name); const ans = norm(q.acceptedAnswer.text);
      const s = sums.find(x => norm(x.textContent) === name);
      if (!s) { out.push({ q: name, miss: true }); continue; }
      const d = s.closest('details'); const clone = d.cloneNode(true); clone.querySelector('summary').remove();
      const vis = norm(clone.textContent);
      out.push({ q: name, same: vis === ans, vis, ans });
    }
    return { n: faqs.length, visibleQ: sums.length, out };
  });
  if (r.n) { pagesWith++; totalPairs += r.n; perPage[pg] = r.n; for (const o of r.out) if (!o.same) diffs.push({ pg, ...o }); }
  await ctx.close();
}
console.log('pages with FAQPage', pagesWith, 'pairs', totalPairs, JSON.stringify(perPage));
console.log('differences', diffs.length);
for (const d of diffs) { console.log('\n' + d.pg, '|', d.q, d.miss ? '(no visible twin found)' : ''); if (!d.miss) { console.log('  VIS:', d.vis); console.log('  LD :', d.ans); } }
await browser.close(); srv.close();
