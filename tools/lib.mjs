// Shared helpers for the check loop: a static server for site/, a browser
// launcher that works behind the sandbox proxy, and the page list.
import http from 'node:http';
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SITE = path.join(ROOT, 'site');
export const OUT = path.join(ROOT, '.loop');

export const CHROME = process.env.CHROME_PATH || [
  '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',
  '/opt/pw-browsers/chromium/chrome-linux64/chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].find(p => fs.existsSync(p));

// Every page in site/, home first.
export function allPages() {
  const pages = fs.readdirSync(SITE).filter(f => f.endsWith('.html') && f !== 'index.html').sort();
  return ['home-a.html', ...pages.filter(p => p !== 'home-a.html')];
}

// "home-a.html,faq.html" | "all" | undefined -> list of pages
export function pickPages(arg) {
  if (!arg || arg === 'all') return allPages();
  return arg.split(',').map(s => s.trim()).filter(Boolean).map(s => s.endsWith('.html') ? s : `${s}.html`);
}

export function parseArgs(argv = process.argv.slice(2)) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      out[k] = v ?? (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true);
    } else out._.push(a);
  }
  return out;
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm', '.json': 'application/json', '.woff2': 'font/woff2',
  '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml',
};

// The folder to serve: site/ by default, or `--root <dir>`, e.g. --root dist
// after `npm run build` (pass 67: so the minified build can be shot, audited
// and measured like the source).
export function siteRoot(args = {}) {
  if (!args.root || args.root === true) return SITE;
  const dir = path.resolve(ROOT, String(args.root));
  if (!fs.existsSync(path.join(dir, 'home-a.html'))) {
    throw new Error(`--root ${args.root}: no home-a.html in ${dir}${/dist/.test(String(args.root)) ? ' (run npm run build first)' : ''}`);
  }
  return dir;
}

// Static server for site/ (or another root) with long-lived caching and gzip
// for text, like a real host, so speed numbers are not skewed by the test server.
const gzCache = new Map();
export function serve(port = 0, root = SITE) {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (p === '/') p = '/home-a.html';
      const f = path.join(root, p);
      if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
        res.statusCode = 404; return res.end('not found');
      }
      const type = TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream';
      res.setHeader('content-type', type);
      res.setHeader('cache-control', /\.html$/.test(f) ? 'no-cache' : 'public, max-age=31536000');
      if (/^(text\/|application\/(json|xml)|image\/svg)/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) {
        const st = fs.statSync(f);
        const key = `${f}:${st.mtimeMs}`;
        if (!gzCache.has(key)) gzCache.set(key, zlib.gzipSync(fs.readFileSync(f), { level: 6 }));
        res.setHeader('content-encoding', 'gzip');
        res.setHeader('vary', 'accept-encoding');
        return res.end(gzCache.get(key));
      }
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(port, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}` }));
  });
}

// Chromium behind the sandbox's TLS-inspecting proxy: route through it so
// Google Fonts load (the real fonts matter for layout), and accept its CA.
// pass 67: `fontconfig` swaps the system fonts Chromium sees (Linux only), via
// FONTCONFIG_FILE; tools/fonts-android.mjs writes an Android-like set.
// pass 68: `offline` is for the tools that compare layouts exactly (compose, the
// phone lock): no proxy, and every host name but this machine fails to resolve,
// so nothing outside the repo can change a measurement between two runs.
export async function launch({ fontconfig, offline } = {}) {
  const proxy = offline ? null : (process.env.HTTPS_PROXY || process.env.https_proxy);
  return chromium.launch({
    executablePath: CHROME,
    args: ['--disable-dev-shm-usage', '--font-render-hinting=none', ...(offline ? ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] : [])],
    proxy: proxy ? { server: proxy, bypass: '127.0.0.1,localhost' } : undefined,
    env: fontconfig ? { ...process.env, FONTCONFIG_FILE: fontconfig } : undefined,
  });
}

export const VIEWPORTS = {
  360: { width: 360, height: 780 },   // small Android
  390: { width: 390, height: 844 },   // iPhone 12-15
  412: { width: 412, height: 915 },   // pass 67: Pixel 6-8 and most current Android phones
  430: { width: 430, height: 932 },   // iPhone Pro Max
  768: { width: 768, height: 1024 },  // tablet portrait
  1440: { width: 1440, height: 900 }, // laptop
};

export async function newMobileContext(browser, width = 390, extra = {}) {
  const vp = VIEWPORTS[width] || { width: Number(width), height: 844 };
  const mobile = vp.width < 768;
  return browser.newContext({
    viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile,
    ignoreHTTPSErrors: true, locale: 'en-AU', ...extra,
  });
}

// Scroll the whole page in steps so lazy backgrounds and images load, then return to top.
export async function settle(page, step = 500, pause = 120) {
  await page.evaluate(async ({ step, pause }) => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); await sleep(pause); }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); await sleep(300);
  }, { step, pause });
  await page.evaluate(() => document.fonts && document.fonts.ready);
}

export function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); return d; }

// pass 68: the clock the layout tools give every page, so text a page writes
// from the date (the footer year) is the same on every run. Only Date is
// pinned; timers, transitions and observers run as usual.
export const FIXED_NOW = '2026-07-01T02:00:00Z';

// pass 68: wait until the page has stopped moving: fonts in, every scroll
// watcher told where the page now is, every image that has started loading
// done, no transition or animation still running, then two frames. A box read
// before this can be a box half-way through a slide, or a sticky bar that has
// not yet heard that the page is back at the top.
export async function atRest(page, { images = true, timeout = 8000 } = {}) {
  await page.evaluate(async ({ images, timeout }) => {
    const frame = () => new Promise(r => requestAnimationFrame(() => r()));
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    // A new IntersectionObserver hears about its target in the next round of
    // notifications: the round in which the page's own observers (the sticky
    // bar, lazy backgrounds) hear where the page now is. A frame after that
    // they have acted, and what they started shows up as a running transition.
    const watchers = () => Promise.race([sleep(1500), new Promise(r => {
      if (!('IntersectionObserver' in window)) return r();
      const io = new IntersectionObserver(() => { io.disconnect(); r(); });
      io.observe(document.documentElement);
    })]);
    const end = performance.now() + timeout;
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await frame(); await watchers(); await frame();
    const busy = () => (images && [...document.images].some(i => i.currentSrc && !i.complete))
      || document.getAnimations().some(a => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().endTime));
    while (busy() && performance.now() < end) await sleep(40);
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await watchers(); await frame(); await frame();
  }, { images, timeout });
}

// pass 68: every page the layout tools measure, with home once per lane (the
// lane switch reorders its sections: ORDER in site/home-a.html). "home-a.html"
// is the Home lane as the page opens; the other two open through ?for=.
export const HOME_LANES = ['home-a.html', 'home-a.html?for=school', 'home-a.html?for=office'];
export function withLanes(pages) {
  return pages.flatMap(p => (p === 'home-a.html' ? HOME_LANES : [p]));
}
