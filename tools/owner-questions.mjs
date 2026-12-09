// The owner's question sheet (pass 68, FOUND-2).
//
//   npm run owner               # write owner/questions.md, print the counts; exit 1 on a gap
//   npm run owner -- --check    # the same checks, nothing written
//
// It reads, and never writes, site/. It finds every place a question for the
// owner is waiting:
//   1. every HTML comment in site/*.html that holds OWNER TO CONFIRM
//   2. every "To be completed" box in a clause of site/terms.html (.tc-todo)
//   3. every comment that asks the owner without the marker (see VARIANT)
//   4. every "  - Owner:" Ask line in prompts/backlog/*.md
//   5. the ownerQuestions list in prompts/ledger.json (pass 67's 16)
// and joins them to owner/question-map.json, where each question was written
// by hand once: an id, the question in plain words, why a customer needs it,
// the form of answer wanted, what it covers and the pages it changes.
//
// It fails when something it finds has no question, or more than one; when
// the map covers something that is gone while its question is still open; and
// when an applied answer's sentence is missing from a page its question lists.
//
// A marker is keyed by file plus its comment text with white space collapsed;
// an Ask line by backlog file plus its text. No id is written into site/.
//
// owner/answers.json holds the owner's replies, copied word for word by an
// agent and never composed: [{ id, answer, date, source, applied }]. `applied`
// is empty until the answer is on the pages; then it holds the commit. An
// optional `published` lists the owner's sentences that must show on every
// page the question lists; without it, a question whose only form is "words"
// is checked against `answer` itself.
//
// The sheet never suggests an answer: a tick box names a form of answer.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SITE, parseArgs } from './lib.mjs';

const OWNER_DIR = path.join(ROOT, 'owner');
const MAP_FILE = path.join(OWNER_DIR, 'question-map.json');
const ANSWERS_FILE = path.join(OWNER_DIR, 'answers.json');
const SHEET_FILE = path.join(OWNER_DIR, 'questions.md');
const BACKLOG = path.join(ROOT, 'prompts', 'backlog');
const LEDGER = path.join(ROOT, 'prompts', 'ledger.json');

export const MARKER = 'OWNER TO CONFIRM';
// The unmarked cousins: "Policy: confirm with owner", "confirm date-change terms with owner",
// "owner to decide", "owner to confirm", "NOT claimed, because unconfirmed", "Not claimed anywhere, because unconfirmed".
export const VARIANT = /confirm\b[^.;]{0,40}\bwith owner|owner to (?:decide|confirm)|not claimed\b[^.;]{0,20}\bbecause unconfirmed/i;
const QUOTE_PAGES = ['schools.html', 'corporate.html', 'large-events.html', 'contact.html', 'quote-received.html'];
const PAGE_NAMES = {
  'home-a.html': 'Home', 'packages.html': 'Packages', 'book-now.html': 'Book Now', 'package-cushioned-comfort.html': 'Cushioned Comfort',
  'package-detail.html': 'Luxury Big Bed', 'package-dive-in.html': 'Dive-In', 'package-luxury-picnic.html': 'Luxury Picnic',
  'package-platinum.html': 'Platinum', 'schools.html': 'Schools', 'corporate.html': 'Corporate', 'large-events.html': 'Large Events',
  'contact.html': 'Contact', 'quote-received.html': 'Quote received', 'booking-confirmed.html': 'Booking confirmed', 'faq.html': 'FAQ',
  'guide.html': 'the Guide', 'terms.html': 'Terms', 'about.html': 'About', 'areas.html': 'Areas', 'testimonials.html': 'Testimonials', '404.html': 'the Not found page',
};

const norm = s => s.replace(/\s+/g, ' ').trim();
const visible = html => norm(html
  .replace(/<!--[\s\S]*?-->/g, ' ').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;| /g, ' ').replace(/&amp;/g, '&').replace(/&rsquo;|&#8217;/g, '’'));

// ---- what is waiting, in site/ and in the backlog ----------------------------
export function findSources() {
  const pages = fs.readdirSync(SITE).filter(f => f.endsWith('.html')).sort();
  const markers = [], variants = [], boxes = [];
  let rawMarkers = 0, inComments = 0;
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]);
  for (const f of walk(SITE).filter(f => /\.(html|css|js|mjs|json|svg|txt|xml)$/.test(f))) rawMarkers += fs.readFileSync(f, 'utf8').split(MARKER).length - 1;
  for (const f of pages) {
    const html = fs.readFileSync(path.join(SITE, f), 'utf8');
    for (const m of html.matchAll(/<!--([\s\S]*?)-->/g)) {
      const text = norm(m[1]);
      const line = html.slice(0, m.index).split('\n').length;
      if (text.includes(MARKER)) { markers.push({ file: f, line, text }); inComments += text.split(MARKER).length - 1; }
      else if (VARIANT.test(text)) variants.push({ file: f, line, text });
    }
    if (f === 'terms.html') {
      for (const sec of html.matchAll(/<section class="tc-clause" id="([^"]+)">([\s\S]*?)<\/section>/g)) {
        for (const b of sec[2].matchAll(/<div class="tc-todo[^"]*">\s*<b>To be completed<\/b>\s*<p>([\s\S]*?)<\/p>/g)) {
          boxes.push({ file: f, section: sec[1], text: norm(b[1].replace(/<[^>]+>/g, '')) });
        }
      }
    }
  }
  const asks = [];
  for (const f of fs.readdirSync(BACKLOG).filter(f => f.endsWith('.md')).sort()) {
    let item = '';
    fs.readFileSync(path.join(BACKLOG, f), 'utf8').split('\n').forEach((ln, i) => {
      const h = ln.match(/^## ([A-Z]+-\d+)\./); if (h) item = h[1];
      const a = ln.match(/^  - Owner: (.*)$/); if (a) asks.push({ file: f, item, line: i + 1, text: a[1].trim() });
    });
  }
  const ledger = JSON.parse(fs.readFileSync(LEDGER, 'utf8')).ownerQuestions || [];
  return { pages, markers, variants, boxes, asks, ledger, rawMarkers, inComments };
}

// ---- join the map to what was found -------------------------------------------
export function ownerQueue() {
  const errors = [], notes = [];
  const map = JSON.parse(fs.readFileSync(MAP_FILE, 'utf8'));
  const answers = fs.existsSync(ANSWERS_FILE) ? JSON.parse(fs.readFileSync(ANSWERS_FILE, 'utf8')) : [];
  const src = findSources();
  const byId = new Map(map.questions.map(q => [q.id, q]));
  if (byId.size !== map.questions.length) errors.push('question-map.json: two questions share an id');
  const answered = new Map();
  for (const a of answers) {
    if (!byId.has(a.id)) errors.push(`answers.json: no question has the id "${a.id}"`);
    else if (!a.answer || !a.date || !a.source) errors.push(`answers.json: "${a.id}" needs answer, date and source`);
    else answered.set(a.id, a);
  }

  // index what the map covers
  const cover = { marker: new Map(), box: new Map(), ask: new Map(), ledger: new Map() };
  const claim = (kind, key, id) => { const m = cover[kind]; if (!m.has(key)) m.set(key, []); m.get(key).push(id); };
  for (const q of map.questions) {
    const c = q.covers || {};
    for (const m of c.markers || []) for (const f of m.files) claim('marker', `${f}|${m.text}`, q.id);
    for (const b of c.boxes || []) claim('box', `${b.file}#${b.section}|${b.text}`, q.id);
    for (const a of c.asks || []) claim('ask', `${a.file}|${a.text}`, q.id);
    for (const l of c.ledger || []) claim('ledger', l, q.id);
  }
  for (const d of map.decided || []) for (const l of d.ledger || []) claim('ledger', l, `decided:${d.id}`);

  // every thing found maps to exactly one question
  const seen = { marker: new Set(), box: new Set(), ask: new Set(), ledger: new Set() };
  const need = (kind, key, where, text, paste) => {
    seen[kind].add(key);
    const ids = cover[kind].get(key) || [];
    if (ids.length === 0) errors.push(`${where}: no question covers this ${kind}: "${text.slice(0, 110)}${text.length > 110 ? '…' : ''}"\n    add to one question's covers in owner/question-map.json: ${JSON.stringify(paste)}`);
    else if (ids.length > 1) errors.push(`${where}: ${ids.length} questions cover this ${kind} (${ids.join(', ')}): "${text.slice(0, 80)}…"`);
    return ids[0];
  };
  const perQ = new Map(map.questions.map(q => [q.id, { markers: [], boxes: [], asks: [], ledger: [] }]));
  const add = (id, k, v) => { if (id && perQ.has(id)) perQ.get(id)[k].push(v); };
  let quoteMapped = 0, quoteTotal = 0;
  for (const m of [...src.markers, ...src.variants]) {
    const id = need('marker', `${m.file}|${m.text}`, `site/${m.file}:${m.line}`, m.text, { text: m.text, files: [m.file] });
    add(id, 'markers', m);
    if (QUOTE_PAGES.includes(m.file) && m.text.includes(MARKER)) { quoteTotal++; if (id) quoteMapped++; }
  }
  for (const b of src.boxes) add(need('box', `${b.file}#${b.section}|${b.text}`, `site/${b.file}#${b.section}`, b.text, b), 'boxes', b);
  for (const a of src.asks) add(need('ask', `${a.file}|${a.text}`, `prompts/backlog/${a.file}:${a.line}`, a.text, { file: a.file, item: a.item, text: a.text }), 'asks', a);
  for (const l of src.ledger) add(need('ledger', l, 'prompts/ledger.json ownerQuestions', l, l), 'ledger', l);

  // what the map covers and the repo no longer holds: fine once answered, a gap while open
  for (const kind of Object.keys(cover)) {
    for (const [key, ids] of cover[kind]) {
      if (seen[kind].has(key)) continue;
      for (const id of ids) {
        if (answered.has(id) || id.startsWith('decided:')) notes.push(`${id}: covered ${kind} is gone (answered or decided): ${key.slice(0, 70)}`);
        else errors.push(`question "${id}" covers a ${kind} that is gone, and no answer is recorded: "${key.slice(0, 110)}…"`);
      }
    }
  }
  if (src.rawMarkers !== src.inComments) errors.push(`site/: ${src.rawMarkers} "${MARKER}" in the files, ${src.inComments} inside HTML comments of the pages. One is outside a comment or in a file this tool does not read.`);

  // the map itself
  const first = map.firstTenMinutes || [];
  for (const id of first) if (!byId.has(id)) errors.push(`question-map.json: firstTenMinutes names "${id}", which is not a question`);
  if (first.length !== 10) errors.push(`question-map.json: the first tier holds ${first.length} questions, not ten`);
  if (first[0] !== 'weather') errors.push('question-map.json: the weather question is not first');
  for (const q of map.questions) {
    if (!q.question || !q.why || !(q.answer || []).length) errors.push(`question "${q.id}" needs a question, a why and a form of answer`);
    if (q.tier !== 'first' && !map.restOrder.includes(q.topic)) errors.push(`question "${q.id}": topic "${q.topic}" is not in restOrder`);
    if ((q.tier === 'first') !== first.includes(q.id)) errors.push(`question "${q.id}": tier and firstTenMinutes disagree`);
    for (const p of q.pages || []) if (p !== 'every page' && !src.pages.includes(p)) errors.push(`question "${q.id}" lists ${p}, which is not a page`);
  }

  // an applied answer: every listed page shows the owner's sentence
  let applied = 0;
  for (const [id, a] of answered) {
    if (!a.applied) continue;
    applied++;
    const q = byId.get(id);
    const onlyWords = q.answer.every(x => x.form === 'words');
    const sentences = a.published || (onlyWords ? [a.answer] : []);
    const pages = (q.pages || []).flatMap(p => p === 'every page' ? src.pages : [p]);
    for (const p of new Set(pages)) {
      const text = visible(fs.readFileSync(path.join(SITE, p), 'utf8'));
      for (const s of sentences) if (!text.includes(norm(s))) errors.push(`answer "${id}" is marked applied, but site/${p} does not show the stored sentence: "${norm(s).slice(0, 90)}"`);
    }
  }

  const open = map.questions.filter(q => !answered.has(q.id));
  return {
    map, src, perQ, answered, errors, notes,
    counts: {
      questions: map.questions.length, open: open.length, answered: answered.size, applied,
      firstTier: first.filter(id => !answered.has(id)).length,
      markers: src.markers.length, markerFiles: new Set(src.markers.map(m => m.file)).size,
      markerTexts: new Set(src.markers.map(m => m.text)).size,
      boxes: src.boxes.length, variants: src.variants.length, asks: src.asks.length, ledger: src.ledger.length,
      quoteMapped, quoteTotal,
    },
  };
}

// ---- the sheet -------------------------------------------------------------
const BOX = '☐';
function formLines(q) {
  const out = [];
  for (const a of q.answer) {
    const label = a.label ? `${a.label} ` : '';
    if (a.form === 'ticks') out.push(`- ${label}${a.boxes.map(b => `${BOX} ${b}`).join('   ')}`);
    else if (a.form === 'words') out.push(`- ${label}*A sentence or two in your own words.*`);
    else if (a.form === 'figure') out.push(`- ${label ? `${label}` : ''}*A figure${a.what ? ` (${a.what})` : ''}:* ______`);
    else if (a.form === 'list') out.push(`- ${label}*A short list${a.what ? `: ${a.what}` : ''}.*`);
    else if (a.form === 'send') out.push(`- ${label}*Please send${a.what ? ` ${a.what}` : ''}.*`);
  }
  return out;
}
function pagesLine(q) {
  if (!q.pages || !q.pages.length) return 'no page: it helps us build and measure';
  return q.pages.map(p => p === 'every page' ? 'every page' : (PAGE_NAMES[p] || p)).join(', ');
}
function askedBy(q, found) {
  const items = [...new Set((q.covers.asks || []).map(a => a.item).filter(Boolean))];
  const notes = found.markers.length + found.boxes.length;
  const pages = new Set([...found.markers, ...found.boxes].map(m => m.file)).size;
  const bits = [];
  if (items.length) bits.push(items.join(', '));
  if (notes) bits.push(`${notes} note${notes === 1 ? '' : 's'} on ${pages} page${pages === 1 ? '' : 's'}`);
  if ((q.covers.ledger || []).length) bits.push('pass 67');
  return bits.join('; ');
}
function block(q, n, found, withTopic, level = '###') {
  const lines = [`${level} ${n}. ${q.question}`, ''];
  lines.push(`Why we ask: ${q.why}`, '');
  lines.push(...formLines(q), '');
  if (q.note) lines.push(`Note: ${q.note}`, '');
  lines.push(`Where the answer goes: ${pagesLine(q)}.`);
  lines.push(`Id: \`${q.id}\`${withTopic ? `. Topic: ${q.topic}` : ''}. Asked by: ${askedBy(q, found) || 'the map'}.`, '');
  return lines;
}
export function sheet(r) {
  const { map, perQ, answered, counts: c } = r;
  const open = q => !answered.has(q.id);
  const first = map.firstTenMinutes.map(id => map.questions.find(q => q.id === id)).filter(q => q && open(q));
  const next = map.questions.filter(q => q.tier === 'next' && open(q));
  const rest = map.questions.filter(q => q.tier === 'rest' && open(q));
  const L = [];
  let n = 0;
  L.push('# Questions for the owner', '');
  L.push('This sheet is written by `npm run owner`. Do not edit it by hand: answer in any form you like, in the chat, in an email, or in plain words in `owner/answers.md`. Your words are copied exactly into `owner/answers.json`. Nobody writes, completes or tidies an answer for you.', '');
  L.push('A tick box names a kind of answer. It never suggests one. Where the page has no sentence for your answer yet, we ask for a sentence or two in your own words, because only you may write it.', '');
  L.push(`**Open questions: ${c.open}.** Answered: ${c.answered}. Answers now on the pages: ${c.applied}.`, '');
  L.push('You do not need to answer them all at once. The first ten unblock the most work.', '');
  L.push('## The first ten minutes', '');
  for (const q of first) L.push(...block(q, ++n, perQ.get(q.id), false));
  L.push('## The rest', '');
  if (next.length) {
    L.push('### Start here', '', 'In this order: the open points in the terms, collection and overnight, the ABN, phone hours, the quote reply time, payment terms, licences, documents, reviews, names and a photo. (The fourth open point in the terms, how often a date can move, is in the first ten.)', '');
    for (const q of next) L.push(...block(q, ++n, perQ.get(q.id), true, '####'));
  }
  for (const t of map.restOrder) {
    const qs = rest.filter(q => q.topic === t);
    if (!qs.length) continue;
    L.push(`### ${t[0].toUpperCase()}${t.slice(1)}`, '');
    for (const q of qs) L.push(...block(q, ++n, perQ.get(q.id), false, '####'));
  }
  const done = map.questions.filter(q => !open(q));
  if (done.length) {
    L.push('## Answered', '');
    for (const q of done) { const a = answered.get(q.id); L.push(`- \`${q.id}\` ${q.question} Answered ${a.date} (${a.source}). ${a.applied ? `On the pages since ${a.applied}.` : 'Not on the pages yet.'}`); }
    L.push('');
  }
  const groups = [...new Set((map.decided || []).map(d => d.heading))];
  for (const g of groups) {
    L.push(`## ${g}`, '');
    if (/not reopened/.test(g)) L.push('We do not ask about this again.', '');
    else L.push('These are settled. Tell us only if one has changed.', '');
    for (const d of map.decided.filter(d => d.heading === g)) L.push(`- ${d.decision}`);
    L.push('');
  }
  L.push('## What this sheet covers', '');
  L.push(`- ${c.markers} \`OWNER TO CONFIRM\` notes in ${c.markerFiles} files of \`site/\` (${c.markerTexts} distinct texts).`);
  L.push(`- ${c.boxes} "To be completed" boxes on the Terms page.`);
  L.push(`- ${c.variants} notes that ask you without the marker.`);
  L.push(`- ${c.asks} questions the pass 68 backlog holds for you, and ${c.ledger} that pass 67 left.`);
  L.push(`- Together they come to ${c.questions} distinct questions: each note and each backlog line belongs to exactly one.`, '');
  return L.join('\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = parseArgs();
  const r = ownerQueue();
  const c = r.counts;
  for (const e of r.errors) console.log(`✗ ${e}`);
  for (const n of r.notes) console.log(`· ${n}`);
  console.log(`sources: ${c.markers} OWNER TO CONFIRM comments in ${c.markerFiles} files (${c.markerTexts} distinct texts), ${c.boxes} "To be completed" boxes, ${c.variants} unmarked variants, ${c.asks} "Owner:" Ask lines, ${c.ledger} ledger questions`);
  console.log(`quote-page comments mapped to one question each: ${c.quoteMapped} of ${c.quoteTotal}`);
  console.log(`questions: ${c.questions} distinct; first tier ${c.firstTier}, weather first: ${r.map.firstTenMinutes[0] === 'weather' ? 'yes' : 'NO'}`);
  console.log(`open owner questions: ${c.open} (answered ${c.answered}, applied ${c.applied})`);
  if (r.errors.length) { console.log(`\nOWNER SHEET FAILED (${r.errors.length})`); process.exitCode = 1; }
  else if (!args.check) { fs.writeFileSync(SHEET_FILE, sheet(r)); console.log(`written ${path.relative(ROOT, SHEET_FILE)}`); }
}
