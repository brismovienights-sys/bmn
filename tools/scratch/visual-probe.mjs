// Scan-only probe: dark-mode frames of two pages at 390, plus a census of box styles and tap feedback.
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, newMobileContext, settle } from '/home/user/bmn/tools/lib.mjs';
const OUT = '/tmp/claude-0/s/025426619972/scratchpad/opp-visual/dark';
const pages = ['home-a.html', 'package-detail.html'];
const { srv, url } = await serve(0);
const browser = await launch();
const res = {};
for (const scheme of ['dark', 'light']) {
  const ctx = await newMobileContext(browser, 390, { colorScheme: scheme });
  for (const p of pages) {
    const page = await ctx.newPage();
    await page.goto(`${url}/${p}`, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await settle(page);
    const base = p.replace('.html', '');
    if (scheme === 'dark') {
      const { h, vh } = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, vh: innerHeight }));
      const n = Math.min(Math.ceil(h / vh), 14);
      for (let i = 0; i < n; i++) {
        await page.evaluate(y => scrollTo({ top: y, left: 0, behavior: 'instant' }), i * vh);
        await page.waitForTimeout(350);
        await page.screenshot({ path: path.join(OUT, `${base}--${String(i + 1).padStart(2, '0')}.png`) });
      }
    } else {
      // census of visible "boxes": elements with a border or shadow and a radius, grouped by their look
      res[p] = await page.evaluate(() => {
        const looks = new Map(); const sections = [];
        const vis = el => { const r = el.getBoundingClientRect(); return r.width > 120 && r.height > 40; };
        for (const el of document.querySelectorAll('main *, footer *')) {
          if (!vis(el)) continue;
          const s = getComputedStyle(el);
          if (s.display === 'none' || s.visibility === 'hidden') continue;
          const hasBorder = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none';
          const hasShadow = s.boxShadow !== 'none';
          const rad = parseFloat(s.borderTopLeftRadius) || 0;
          const bg = s.backgroundColor;
          const filled = bg !== 'rgba(0, 0, 0, 0)';
          if (!(rad >= 6 && (hasBorder || hasShadow || filled))) continue;
          if (/^(A|BUTTON|INPUT|SUMMARY|IMG|VIDEO|SPAN|LABEL)$/.test(el.tagName)) continue;
          const key = [`r${Math.round(rad)}`, hasBorder ? `b${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}` : 'b0', hasShadow ? 'sh:' + s.boxShadow.slice(0, 60) : 'sh0', filled ? bg : 'bg0'].join(' | ');
          const cls = (el.className && el.className.baseVal === undefined ? el.className : '').toString().split(/\s+/).filter(Boolean).slice(0, 3).join('.');
          if (!looks.has(key)) looks.set(key, { n: 0, cls: new Set() });
          const o = looks.get(key); o.n++; if (o.cls.size < 6) o.cls.add(cls || el.tagName.toLowerCase());
        }
        for (const sec of document.querySelectorAll('main > section, main > div, main > header')) {
          const r = sec.getBoundingClientRect(); const s = getComputedStyle(sec);
          sections.push({ cls: sec.className.toString().slice(0, 60), h: Math.round(r.height), bg: s.backgroundColor, bgi: s.backgroundImage.slice(0, 30), imgs: sec.querySelectorAll('img, video, .has-photo').length, pt: s.paddingTop, pb: s.paddingBottom });
        }
        const foot = document.querySelector('footer'); const fh = foot ? Math.round(foot.getBoundingClientRect().height) : 0;
        const radii = new Map();
        for (const el of document.querySelectorAll('main *')) { const s = getComputedStyle(el); const r = s.borderTopLeftRadius; if (r !== '0px' && vis(el)) radii.set(r, (radii.get(r) || 0) + 1); }
        const fs_ = new Map();
        for (const el of document.querySelectorAll('main h1, main h2, main h3, main h4, main p, main li')) { const s = getComputedStyle(el); const k = `${s.fontFamily.split(',')[0].replace(/"/g, '')} ${s.fontSize}/${s.fontWeight}`; fs_.set(k, (fs_.get(k) || 0) + 1); }
        return { looks: [...looks].map(([k, v]) => ({ look: k, n: v.n, cls: [...v.cls] })).sort((a, b) => b.n - a.n), sections, footerH: fh, pageH: document.documentElement.scrollHeight, radii: [...radii].sort((a, b) => b[1] - a[1]), type: [...fs_].sort((a, b) => b[1] - a[1]) };
      });
      // tap feedback: what changes on :active for the primary button?
      res[p].active = await page.evaluate(() => {
        const out = []; for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; } const walk = rs => { for (const r of rs) { if (r.cssRules) walk(r.cssRules); if (r.selectorText && /:active/.test(r.selectorText)) out.push(r.selectorText.slice(0, 90) + ' { ' + r.style.cssText.slice(0, 110) + ' }'); } }; walk(rules); } return out; });
    }
    await page.close();
  }
  await ctx.close();
}
fs.writeFileSync(path.join(OUT, '..', 'census.json'), JSON.stringify(res, null, 1));
await browser.close(); srv.close();
console.log('done');
