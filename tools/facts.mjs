// Static checks, no browser: business facts, owner markers, links and assets.
//
//   node tools/facts.mjs                    # check; exit 1 on errors
//   node tools/facts.mjs --update-baseline  # after an owner-approved change
//
// Errors: a package/add-on/deposit/balance/phone that disagrees with
// tools/facts.json; a new dollar amount that was not on the site before; an
// OWNER TO CONFIRM note, booking placeholder or Sophiie mount that went
// missing; a broken internal link, anchor or asset; duplicate ids; the word
// "insurance" anywhere outside a comment (pass 68).
import fs from 'node:fs';
import path from 'node:path';
import { SITE, ROOT, parseArgs } from './lib.mjs';

const args = parseArgs();
const FACTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'facts.json'), 'utf8'));
const BASELINE_FILE = path.join(ROOT, 'tools', 'facts-baseline.json');

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const strip = html => html
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&ndash;|&#8211;/g, '–').replace(/&mdash;|&#8212;/g, '—')
  .replace(/\s+/g, ' ');
const lineOf = (s, i) => s.slice(0, i).split('\n').length;

export function collect() {
  const files = fs.readdirSync(SITE).filter(f => f.endsWith('.html')).sort();
  const pages = {};
  for (const f of files) pages[f] = fs.readFileSync(path.join(SITE, f), 'utf8');
  return pages;
}

function idsOf(html) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<template[\s\S]*?<\/template>/gi, '');
  const ids = [...clean.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const names = [...clean.matchAll(/<a\s[^>]*name="([^"]+)"/g)].map(m => m[1]);
  return { ids, all: new Set([...ids, ...names]) };
}

export function runFacts({ quiet = false } = {}) {
  const pages = collect();
  const errors = [], warns = [], info = {};
  const err = (f, msg) => errors.push(`${f}: ${msg}`);
  const warn = (f, msg) => warns.push(`${f}: ${msg}`);

  const dollars = {};       // amount -> pages
  const markers = {};       // marker -> {page: count}
  const cta = {};
  const idCache = {};

  for (const [f, html] of Object.entries(pages)) {
    const text = strip(html);
    const sources = [['text', text], ['html', html]];

    // packages: "Name ($550)", "Name $550", "Name: $550", "Name <small>$550</small>"
    for (const [name, price] of Object.entries(FACTS.packages)) {
      const re = new RegExp(`${esc(name)}(?![\\w-])\\s*[(:–—-]?\\s*\\$(\\d[\\d,]*)`, 'g');
      for (const [kind, src] of sources) {
        for (const m of src.matchAll(re)) {
          const v = Number(m[1].replace(/,/g, ''));
          // "Book Platinum $100 now, $550 due ..." is the deposit wording, checked below
          if (v === FACTS.deposit && /^\s*(now|deposit|to hold|holds)/i.test(src.slice(m.index + m[0].length, m.index + m[0].length + 12))) continue;
          if (v !== price) err(f, `${name} shown as $${v} (facts.json says $${price})${kind === 'html' ? ` near line ${lineOf(src, m.index)}` : ''}`);
        }
      }
    }
    // "$100 now, $550 due" next to a package must add up to its price
    for (const [name, price] of Object.entries(FACTS.packages)) {
      const re = new RegExp(`${esc(name)}(?![\\w-])[^$]{0,40}\\$(\\d+)\\s*(?:now|today|deposit)[^$]{0,20}\\$(\\d[\\d,]*)\\s*(?:due|later|balance|on the day)`, 'gi');
      for (const m of text.matchAll(re)) {
        const a = Number(m[1]), b = Number(m[2].replace(/,/g, ''));
        if (a !== FACTS.deposit) err(f, `${name}: "${m[0].slice(0, 70)}" deposit should be $${FACTS.deposit}`);
        else if (a + b !== price) err(f, `${name}: "${m[0].slice(0, 70)}" adds to $${a + b}, package is $${price}`);
      }
    }
    // add-ons: "popcorn machine ($60" — Platinum exception allowed
    for (const [name, price] of Object.entries(FACTS.addons)) {
      const re = new RegExp(`${esc(name)}\\s*\\(\\$(\\d+)`, 'gi');
      for (const m of text.matchAll(re)) {
        const v = Number(m[1]);
        if (v !== price && v !== FACTS.addonPriceWithPlatinum) err(f, `${name} shown as $${v} (facts.json says $${price})`);
      }
    }
    // deposit
    for (const m of text.matchAll(/\$(\d+)\s+deposit|deposit\s+(?:of\s+|is\s+)?\$(\d+)/gi)) {
      const v = Number(m[1] || m[2]);
      if (v !== FACTS.deposit) err(f, `deposit shown as $${v} (facts.json says $${FACTS.deposit})`);
    }
    // balance timing
    for (const m of text.matchAll(/balance[^.]{0,60}?(\d+)\s*(hours|hrs|days)/gi)) {
      const n = Number(m[1]);
      if (!(n === FACTS.balanceHours && /h/.test(m[2]))) err(f, `balance timing "${m[0].slice(0, 80)}" (facts.json says ${FACTS.balanceHours} hours before)`);
    }
    // phone
    for (const m of html.matchAll(/href="tel:([^"]+)"/g)) {
      const digits = m[1].replace(/[^\d+]/g, '').replace(/^\+61/, '');
      if (digits !== FACTS.phone.tel) err(f, `tel: link to ${m[1]} (facts.json says ${FACTS.phone.tel})`);
    }
    for (const m of text.matchAll(/\b1[38]00[\s-]?\d{3}[\s-]?\d{3}\b/g)) {
      if (m[0].replace(/\D/g, '') !== FACTS.phone.tel) err(f, `phone number ${m[0]} (facts.json says ${FACTS.phone.display})`);
    }
    // pass 68 (FOUND-2): insurance stays off the site, by the owner's decision of 4 Oct 2026
    // (ledger: insurance-off-site). Comments may say so; nothing a visitor, a screen reader
    // or a search engine reads may: visible text, alt and label text, meta tags and JSON-LD.
    const shown = html.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, c => c.replace(/[^\n]/g, ' '));
    for (const m of shown.matchAll(/\binsur(?:ance|ances|ed|er|ers|es|ing)\b/gi)) {
      err(f, `"${m[0]}" near line ${lineOf(shown, m.index)}: insurance is not mentioned on the site (decided by the owner, 4 Oct 2026)`);
    }
    // every dollar amount on the page
    for (const m of text.matchAll(/\$(\d[\d,]*(?:\.\d{2})?)/g)) {
      const v = m[1].replace(/,/g, '');
      (dollars[v] ||= new Set()).add(f);
    }
    // markers the owner and the WordPress build rely on
    for (const mk of Object.keys(FACTS.keepMarkers)) {
      const n = html.split(mk).length - 1;
      if (n) (markers[mk] ||= {})[f] = n;
    }
    // CTA wording, for consistency reports
    for (const l of FACTS.ctaLabels) {
      const n = (text.match(new RegExp(`\\b${esc(l)}\\b`, 'g')) || []).length;
      if (n) cta[l] = (cta[l] || 0) + n;
    }

    // ids and links
    const { ids, all } = idsOf(html);
    idCache[f] = all;
    const dup = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
    if (dup.length) err(f, `duplicate id(s): ${dup.join(', ')}`);

    // basic head hygiene
    if (!/<meta\s+name="viewport"/i.test(html)) err(f, 'no viewport meta');
    if (!/<title>[^<]{3,}<\/title>/i.test(html)) err(f, 'no <title>');
    if (!/<meta\s+name="description"\s+content="[^"]{20,}"/i.test(html)) warn(f, 'no meta description');
    if (!/<html[^>]*\slang="/i.test(html)) err(f, 'no <html lang>');
    for (const m of html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/gi)) err(f, `<img> without alt near line ${lineOf(html, m.index)}`);
    for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) if (!/rel="[^"]*noopener/.test(m[0])) warn(f, `target=_blank without rel=noopener near line ${lineOf(html, m.index)}`);
  }

  // link + asset check (after ids are known for every page)
  const refRe = /\s(?:href|src|poster|data-src|action)="([^"]+)"|\ssrcset="([^"]+)"|url\(\s*['"]?([^'")]+)['"]?\s*\)/g;
  const checkRef = (f, raw, ln) => {
    const ref = raw.trim().replace(/&amp;/g, '&');
    if (!ref || /^(https?:|\/\/|mailto:|tel:|sms:|data:|javascript:|about:|blob:)/i.test(ref) || ref.includes('${') || ref.includes('{{')) return;
    if (ref === '#' || ref === '#top' || ref === '#main-content') { if (ref !== '#main-content' || idCache[f]?.has('main-content')) return; }
    const [p, frag] = ref.split('#');
    const target = p ? path.normalize(path.join(path.dirname(path.join(SITE, f)), p.split('?')[0])) : path.join(SITE, f);
    if (p) {
      if (!target.startsWith(SITE)) return err(f, `link leaves the site: ${ref} (line ${ln})`);
      if (!fs.existsSync(target)) return err(f, `missing file: ${ref} (line ${ln})`);
    }
    if (frag && target.endsWith('.html')) {
      const ids = idCache[path.relative(SITE, target)];
      if (ids && !ids.has(decodeURIComponent(frag))) err(f, `missing anchor: ${ref} (line ${ln})`);
    }
  };
  for (const [f, html] of Object.entries(pages)) {
    const scan = html.replace(/<script(?![^>]*type="application\/ld\+json")[\s\S]*?<\/script>/gi, m => m.replace(/[^\n]/g, ' ')).replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ' '));
    for (const m of scan.matchAll(refRe)) {
      const ln = lineOf(scan, m.index);
      if (m[2]) m[2].split(',').forEach(part => checkRef(f, part.trim().split(/\s+/)[0], ln));
      else checkRef(f, m[1] || m[3], ln);
    }
  }
  const css = fs.readFileSync(path.join(SITE, 'design-system.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
    const ref = m[1];
    if (/^(data:|https?:|#)/.test(ref)) continue;
    if (!fs.existsSync(path.join(SITE, ref.split(/[?#]/)[0]))) err('design-system.css', `missing asset: ${ref} (line ${lineOf(css, m.index)})`);
  }

  // compare against the recorded baseline
  const now = {
    dollars: Object.fromEntries(Object.entries(dollars).sort(([a], [b]) => Number(a) - Number(b)).map(([k, v]) => [k, [...v].sort()])),
    markers,
  };
  if (args['update-baseline']) {
    fs.writeFileSync(BASELINE_FILE, JSON.stringify(now, null, 2) + '\n');
    if (!quiet) console.log(`baseline written to ${path.relative(ROOT, BASELINE_FILE)}`);
  } else if (fs.existsSync(BASELINE_FILE)) {
    const base = JSON.parse(fs.readFileSync(BASELINE_FILE, 'utf8'));
    for (const v of Object.keys(now.dollars)) if (!base.dollars[v]) err(now.dollars[v].join(', '), `new dollar amount $${v}: prices come from the owner (tools/facts.json); if approved, run facts.mjs --update-baseline`);
    for (const v of Object.keys(base.dollars)) if (!now.dollars[v]) warn('site', `$${v} no longer appears anywhere (was on ${base.dollars[v].join(', ')})`);
    for (const [mk, perPage] of Object.entries(base.markers)) {
      for (const [f, n] of Object.entries(perPage)) {
        const have = now.markers[mk]?.[f] || 0;
        if (have < n) err(f, `"${mk}" count fell from ${n} to ${have} (${FACTS.keepMarkers[mk]})`);
      }
    }
  } else warn('tools', 'no facts-baseline.json yet; run node tools/facts.mjs --update-baseline');

  info.cta = cta;
  info.ownerNotes = Object.values(markers['OWNER TO CONFIRM'] || {}).reduce((a, b) => a + b, 0);
  info.pages = Object.keys(pages).length;
  return { errors, warns, info };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { errors, warns, info } = runFacts();
  for (const e of errors) console.log(`✗ ${e}`);
  for (const w of warns) console.log(`· ${w}`);
  console.log(`\nfacts: ${info.pages} pages, ${errors.length} error(s), ${warns.length} warning(s); ${info.ownerNotes} OWNER TO CONFIRM notes; CTA wording ${JSON.stringify(info.cta)}`);
  if (errors.length) process.exitCode = 1;
}
