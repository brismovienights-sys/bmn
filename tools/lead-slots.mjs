// Lead photo slots and the photos whose screen is blurred (pass 68, PHOTO-1).
//
//   node tools/lead-slots.mjs            # list every lead slot; exit 1 if one shows a blurred photo
//   node tools/lead-slots.mjs --quiet    # only the flagged slots and the totals
//   node tools/lead-slots.mjs --json     # the same as JSON
//
// A lead slot is a picture a visitor meets first:
//   hero   the first <section> of a page (every photo file its markup names, at any width)
//   card   a package card's photo (.bmn-pkg__media): packages, home's swipe row, the cross-sell rows
//   film   a featured film's poster (.bmn-vid--feature) outside the hero; inside it, it is the hero
//   share  the page's share picture (og:image)
// A slot is flagged when it names a file on tools/blurred-photos.json. The count is by file, not by
// label: taking the "Screen blurred" pill off does not clear a slot. Gallery and row photos are not
// lead slots; they keep their pill.
//
// It also checks the list's clean crops (a blurred photo recut so the screen is out of frame): the
// cut must not touch the screen box recorded for its source, and the files must exist.
//
// Static: it reads site/*.html and never opens a browser. HTML comments are skipped, so sample
// markup in a comment is not a slot.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SITE, allPages, parseArgs } from './lib.mjs';

const args = parseArgs();
const LIST = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'blurred-photos.json'), 'utf8'));
const blurred = new Map();                       // file name -> photo name
for (const p of LIST.photos) for (const f of p.files) blurred.set(f, p.name);

const PHOTO = /assets\/photos\/([A-Za-z0-9_.-]+\.(?:jpe?g|png|webp|avif))/g;
const photosIn = s => [...new Set([...s.matchAll(PHOTO)].map(m => m[1]))];
const label = tag => (tag.match(/aria-label="([^"]*)"/) || [])[1] || '';

const slots = [];
const problems = [];
for (const page of allPages()) {
  const html = fs.readFileSync(path.join(SITE, page), 'utf8').replace(/<!--[\s\S]*?-->/g, '');

  // hero: the first section of the page
  const hero = html.match(/<section\b[\s\S]*?<\/section>/);
  const heroEnd = hero ? hero.index + hero[0].length : 0;
  slots.push({ page, kind: 'hero', what: hero ? (hero[0].match(/class="([^"]*)"/) || [])[1] : 'no section', files: hero ? photosIn(hero[0]) : [] });

  // package cards
  for (const m of html.matchAll(/<[a-z]+\b[^>]*\bbmn-pkg__media\b[^>]*>/g)) {
    if (m.index < heroEnd) continue;
    slots.push({ page, kind: 'card', what: label(m[0]) || 'package card', files: photosIn(m[0]) });
  }

  // featured film posters outside the hero
  for (const m of html.matchAll(/<figure\b[^>]*\bbmn-vid--feature\b[\s\S]*?<\/figure>/g)) {
    if (m.index < heroEnd) continue;
    slots.push({ page, kind: 'film', what: label(m[0]) || 'featured film', files: photosIn(m[0]) });
  }

  // share picture
  const og = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/);
  if (og) {
    const rel = og[1].replace(/^https?:\/\/[^/]+\//, '');
    const exists = fs.existsSync(path.join(SITE, rel));
    slots.push({ page, kind: 'share', what: rel, files: exists ? [path.basename(rel)] : [], missing: !exists });
  }
}
for (const s of slots) s.blurred = s.files.filter(f => blurred.has(f));

// clean crops: the cut stays clear of the source's screen, and the files are there
for (const c of LIST.cleanCrops || []) {
  const src = LIST.photos.find(p => p.files.includes(c.from));
  const where = `clean crop ${c.files[0]}`;
  if (!src) { problems.push(`${where}: its source ${c.from} is not on the list`); continue; }
  if (!src.screen) { problems.push(`${where}: ${c.from} has no screen box recorded`); continue; }
  const [cl, ct, cr, cb] = c.box, [sl, st, sr, sb] = src.screen;
  if (cl < sr && sl < cr && ct < sb && st < cb) problems.push(`${where}: the cut [${c.box}] overlaps the screen [${src.screen}] of ${c.from}`);
  for (const f of c.files) {
    if (!fs.existsSync(path.join(SITE, 'assets', 'photos', f))) problems.push(`${where}: ${f} is missing`);
    if (blurred.has(f)) problems.push(`${where}: ${f} is also listed as blurred`);
  }
}

const flagged = slots.filter(s => s.blurred.length);
const byKind = k => slots.filter(s => s.kind === k);
const totals = {
  slots: slots.length, heroes: byKind('hero').length, cards: byKind('card').length, films: byKind('film').length, shares: byKind('share').length,
  blurred: flagged.length, blurredHeroes: flagged.filter(s => s.kind === 'hero').length, blurredCards: flagged.filter(s => s.kind === 'card').length,
  blurredFilms: flagged.filter(s => s.kind === 'film').length, blurredShares: flagged.filter(s => s.kind === 'share').length,
  shareFiles: new Set(byKind('share').map(s => s.what)).size, shareFilesMissing: new Set(slots.filter(s => s.missing).map(s => s.what)).size,
};

if (args.json) {
  console.log(JSON.stringify({ totals, flagged, problems, slots }, null, 1));
} else {
  for (const s of args.quiet ? flagged : slots) {
    const mark = s.blurred.length ? 'BLURRED' : s.missing ? 'no file' : s.files.length ? 'ok     ' : 'no photo';
    const files = s.blurred.length ? s.blurred.join(', ') : s.files.join(', ');
    console.log(`${mark.padEnd(8)} ${s.kind.padEnd(5)} ${s.page.padEnd(30)} ${files}${s.kind === 'card' || s.kind === 'film' ? `  (${s.what})` : s.missing ? s.what : ''}`);
  }
  console.log(`\n${totals.slots} lead slots: ${totals.heroes} heroes, ${totals.cards} package cards, ${totals.films} featured film poster(s) outside a hero, ${totals.shares} share pictures (${totals.shareFiles} files, ${totals.shareFilesMissing} of them missing).`);
  console.log(`Lead slots that show a photo whose screen is blurred: ${totals.blurred} (heroes ${totals.blurredHeroes}, package cards ${totals.blurredCards}, film posters ${totals.blurredFilms}, share pictures ${totals.blurredShares}).`);
  for (const p of problems) console.log(`PROBLEM  ${p}`);
}
process.exit(flagged.length || problems.length ? 1 : 0);
