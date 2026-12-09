// Read-only journey measurements at 390 px. Writes nothing under /home/user/bmn.
import { serve, launch, newMobileContext, settle } from '/home/user/bmn/tools/lib.mjs';
import fs from 'node:fs';

const OUTDIR = '/tmp/claude-0/s/025426619972/scratchpad/audit/convert';
const { srv, url } = await serve();
const browser = await launch();
const ctx = await newMobileContext(browser, 390);

async function waitStill(page) {
  // wait until scrollY stops changing (smooth scroll)
  let last = -1, same = 0;
  await page.waitForLoadState('load').catch(() => {});
  for (let i = 0; i < 60; i++) {
    let y;
    try { y = await page.evaluate(() => window.scrollY); } catch (e) { await page.waitForTimeout(300); continue; }
    if (y === last) { if (++same >= 4) break; } else same = 0;
    last = y;
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(250);
}

async function state(page, actionSel) {
  return page.evaluate((actionSel) => {
    const vh = window.innerHeight;
    const nav = document.querySelector('.bmn-nav');
    const navB = nav ? nav.getBoundingClientRect().bottom : 0;
    const bar = document.querySelector('.bmn-stickybar');
    let barInfo = null;
    if (bar) {
      const cs = getComputedStyle(bar);
      const r = bar.getBoundingClientRect();
      const visible = cs.display !== 'none' && cs.visibility !== 'hidden' && r.top < vh - 2;
      barInfo = { visible, top: Math.round(r.top), h: Math.round(r.height), text: bar.innerText.replace(/\s+/g, ' ').trim() };
    }
    const a = actionSel ? document.querySelector(actionSel) : null;
    let act = null;
    if (a) {
      const r = a.getBoundingClientRect();
      const usableBottom = barInfo && barInfo.visible ? barInfo.top : vh;
      act = {
        top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height),
        fullyVisible: r.top >= navB && r.bottom <= usableBottom,
        topVisible: r.top >= navB && r.top < usableBottom,
        extraScroll: Math.max(0, Math.round(r.top - (usableBottom - 40))),
        coveredByBar: !!(barInfo && barInfo.visible && r.bottom > barInfo.top && r.top < vh),
      };
    }
    // what heading is at the top of the usable screen
    const els = document.elementsFromPoint(195, navB + 20);
    const top = els.find(e => /^H[1-4]$/.test(e.tagName)) || els[0];
    return { scrollY: Math.round(scrollY), vh, navB: Math.round(navB), url: location.href.replace(/^https?:\/\/[^/]+/, ''), bar: barInfo, action: act, atTop: top ? (top.tagName + ': ' + (top.innerText || '').slice(0, 60).replace(/\s+/g, ' ')) : null };
  }, actionSel);
}

const results = {};
async function journey(name, pageFile, steps) {
  const page = await ctx.newPage();
  await page.goto(`${url}/${pageFile}`, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
  await settle(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(400);
  const log = [];
  for (const s of steps) {
    if (s.tap) {
      const loc = page.locator(s.tap).filter({ visible: true }).first();
      await loc.scrollIntoViewIfNeeded().catch(() => {});
      const label = (await loc.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
      await loc.tap({ timeout: 5000 }).catch(e => log.push({ err: String(e).slice(0, 200) }));
      await waitStill(page);
      const st = await state(page, s.action);
      log.push({ step: 'tap ' + s.tap, label, ...st });
      if (s.shot) await page.screenshot({ path: `${OUTDIR}/${s.shot}.png` });
    } else if (s.scrollTo) {
      await page.evaluate(sel => { const e = document.querySelector(sel); if (e) { const r = e.getBoundingClientRect(); window.scrollTo({ top: scrollY + r.top - innerHeight / 2 + r.height / 2, behavior: 'instant' }); } }, s.scrollTo);
      await page.waitForTimeout(700);
      const st = await state(page, s.action || s.scrollTo);
      log.push({ step: 'scrollTo ' + s.scrollTo, ...st });
      if (s.shot) await page.screenshot({ path: `${OUTDIR}/${s.shot}.png` });
    } else if (s.state) {
      const st = await state(page, s.action);
      log.push({ step: 'state', ...st });
      if (s.shot) await page.screenshot({ path: `${OUTDIR}/${s.shot}.png` });
    }
  }
  results[name] = log;
  await page.close();
}

const AM_HOME = '#panel-home .bmn-slot';
await journey('home: hero Pick a date', 'home-a.html', [
  { state: true, action: AM_HOME },
  { tap: '.hero__cta a[href="#book"]', action: AM_HOME, shot: 'j-home-pickdate' },
]);
await journey('home: Book Cushioned Comfort card', 'home-a.html', [
  { tap: 'a[data-pkg^="Cushioned"]', action: AM_HOME, shot: 'j-home-bookcard' },
]);
await journey('home: lane School then hero CTA', 'home-a.html', [
  { tap: '#lane-pick label.lane:nth-child(2)', action: '#panel-school [data-sophiie-form]', shot: 'j-home-lane-school' },
  { tap: '.hero__cta a[data-cta-lane="school"]', action: '#panel-school [data-sophiie-form]', shot: 'j-home-lane-school-cta' },
]);
await journey('home: sticky bar when Amelia ticket on screen', 'home-a.html', [
  { scrollTo: AM_HOME, action: AM_HOME, shot: 'j-home-ticket' },
  { scrollTo: '#parties h2', action: AM_HOME },
]);
await journey('packages: hero Pick a date & pay deposit', 'packages.html', [
  { state: true, action: '#ameliaSlot' },
  { tap: '.pk-hero a[href="#book"]', action: '#ameliaSlot', shot: 'j-packages-hero' },
]);
await journey('packages: Book this one (Big Bed card)', 'packages.html', [
  { tap: '#pkg-bigbed a[data-book]', action: '#ameliaSlot', shot: 'j-packages-card' },
]);
await journey('packages: compare Book $350', 'packages.html', [
  { scrollTo: '.pk-compare', action: '.pk-compare a[data-book="Cushioned Comfort"]', shot: 'j-packages-compare' },
]);
await journey('package-detail: hero Pick a date & pay $100', 'package-detail.html', [
  { state: true, action: '.bmn-slot[data-integration=amelia]', shot: 'j-pd-landing' },
  { tap: '.pd-hero a[href="#book"]', action: '.bmn-slot[data-integration=amelia]', shot: 'j-pd-hero' },
  { scrollTo: '.bmn-slot[data-integration=amelia]', action: '.bmn-slot[data-integration=amelia]', shot: 'j-pd-amelia' },
]);
await journey('package-platinum: hero', 'package-platinum.html', [
  { tap: '.pd-hero a[href="#book"]', action: '.bmn-slot[data-integration=amelia]' },
  { scrollTo: '.bmn-slot[data-integration=amelia]', action: '.bmn-slot[data-integration=amelia]' },
]);
await journey('book-now: sticky Pick a date', 'book-now.html', [
  { state: true, action: '#amelia-slot' },
  { tap: '.bmn-stickybar a', action: '#amelia-slot', shot: 'j-booknow-sticky' },
  { tap: 'label.bk-pick:nth-of-type(2) .bk-pick__name', action: '#bk-next a', shot: 'j-booknow-picked' },
  { tap: '#bk-next a', action: '#amelia-slot', shot: 'j-booknow-next' },
]);
await journey('schools: hero Get a school quote', 'schools.html', [
  { tap: '.hero a[href="#quote"].bmn-btn--lg', action: '[data-sophiie-form]', shot: 'j-schools-hero' },
]);
await journey('corporate: hero Get a corporate quote', 'corporate.html', [
  { tap: '.hero a[href="#quote"].bmn-btn--lg', action: '[data-sophiie-form]', shot: 'j-corp-hero' },
]);
await journey('large-events: hero Get a quote', 'large-events.html', [
  { tap: '.hero a[href="#quote"].bmn-btn--lg', action: '[data-sophiie-form]', shot: 'j-large-hero' },
]);
await journey('contact: picker A school, then Get a school quote', 'contact.html', [
  { tap: '#picker button[data-route="school"]', action: '#route-school a[href="#quote"]', shot: 'j-contact-picker' },
  { tap: '#route-school a[href="#quote"]', action: '[data-sophiie-form]', shot: 'j-contact-quote' },
]);
await journey('book-now: lane links to schools.html#quote', 'book-now.html', [
  { tap: 'a[href="schools.html#quote"]', action: '[data-sophiie-form]', shot: 'j-booknow-to-schools' },
]);

fs.writeFileSync(`${OUTDIR}/journeys.json`, JSON.stringify(results, null, 1));
for (const [k, v] of Object.entries(results)) {
  console.log('\n## ' + k);
  for (const s of v) console.log(JSON.stringify(s));
}
await browser.close();
srv.close();
