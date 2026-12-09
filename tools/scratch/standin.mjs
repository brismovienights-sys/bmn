import { serve, launch } from '/home/user/bmn/tools/lib.mjs';
const { srv, url } = await serve();
const browser = await launch();
for (const scheme of ['light','dark']) {
const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, colorScheme: scheme });
const page = await ctx.newPage();
await page.goto(`${url}/package-dive-in.html`, { waitUntil: 'load' });
const r = await page.evaluate(() => {
  const s = document.querySelector('.bmn-slot[data-integration="amelia"]');
  // what a developer does: replaces the placeholder text with the plugin's markup, keeps the element
  s.innerHTML = '<div class="amelia-standin" style="background:#fff;color:#1a2c50"><div class="hd">December 2026</div><div class="grid" style="display:grid;grid-template-columns:repeat(7,1fr)">' +
    Array.from({length: 35}, (_, i) => `<button type="button" style="aspect-ratio:1;border:0;background:none;font:inherit;text-transform:inherit;letter-spacing:inherit">${i + 1}</button>`).join('') + '</div><p class="hint">Select a date to continue</p></div>';
  const w = s.querySelector('.amelia-standin'), g = w.querySelector('.grid'), b = g.querySelector('button'), hint = w.querySelector('.hint'), hd = w.querySelector('.hd');
  const cs = getComputedStyle(hint), hs = getComputedStyle(hd);
  const sb = s.getBoundingClientRect(), wb = w.getBoundingClientRect(), bb = b.getBoundingClientRect();
  return { slotW: Math.round(sb.width), widgetW: Math.round(wb.width), dayW: Math.round(bb.width * 10) / 10, dayH: Math.round(bb.height * 10) / 10,
    hintTransform: cs.textTransform, hintLetterSpacing: cs.letterSpacing, hintFont: cs.fontFamily.slice(0, 24), hintWeight: cs.fontWeight, hintAlign: cs.textAlign, hdFontSize: hs.fontSize,
    slotBorder: getComputedStyle(s).borderStyle, widgetLeft: Math.round(wb.left), bodyBg: getComputedStyle(s.closest('.ticket__main') || s.parentElement).backgroundColor };
});
console.log(scheme, JSON.stringify(r));
if (scheme==='dark') await page.locator('.bmn-slot[data-integration="amelia"]').screenshot({ path: '/tmp/claude-0/s/025426619972/scratchpad/p68/review-A/standin-dark-360.png' });
else await page.locator('.bmn-slot[data-integration="amelia"]').screenshot({ path: '/tmp/claude-0/s/025426619972/scratchpad/p68/review-A/standin-light-360.png' });
await ctx.close();
}
await browser.close(); srv.close();
