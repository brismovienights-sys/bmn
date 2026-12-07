// An Android-like font set for the audit (Linux only): Noto Serif and Roboto,
// nothing else, with serif, sans-serif and the usual web-safe names pointed at
// them, and plain greyscale rendering. Chromium then paints the fallback faces an
// Android phone paints before Fraunces and Source Sans 3 arrive, so font-swap
// layout shift reads the way it does on a phone (pass 67, font-fallback-android).
//
//   node tools/fonts-android.mjs                    # writes .loop/fonts/android.conf (+ 4 fonts)
//   node tools/audit.mjs --fontconfig .loop/fonts/android.conf --widths 360,390,412,430
//   FONTCONFIG_FILE=.loop/fonts/android.conf node tools/audit.mjs   # the same
//
// Downloads the four TTFs (OFL) from Google Fonts with curl, which uses the
// proxy and CA settings of the machine. They stay in .loop/ (git-ignored).
// Any fontconfig file works with --fontconfig, e.g. one listing fonts copied
// from a real phone. Check the local() names in design-system.css on a real
// Android 12+ phone once: Roboto ships there as a variable font.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { OUT, ensureDir } from './lib.mjs';

const base = ensureDir(path.join(OUT, 'fonts'));
const dir = ensureDir(path.join(base, 'android'));
const cache = ensureDir(path.join(base, 'cache'));
const conf = path.join(base, 'android.conf');

const curl = args => spawnSync('curl', ['-sS', '--fail', '--max-time', '60', ...args], { encoding: 'utf8' });
const fail = msg => { console.error(`✗ ${msg}`); process.exit(1); };

// Google Fonts answers non-browser clients with whole TTF files, one per weight
const cssRes = curl(['https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;700&family=Roboto:wght@400;700']);
if (cssRes.error) fail('curl not found: install it, or write a fontconfig file by hand (see tools/audit.mjs)');
if (cssRes.status !== 0) fail(`could not reach fonts.googleapis.com: ${cssRes.stderr.trim()}`);
const faces = [...cssRes.stdout.matchAll(/@font-face\s*{([^}]*)}/g)].map(m => ({
  family: /font-family:\s*'([^']+)'/.exec(m[1])?.[1],
  weight: /font-weight:\s*(\d+)/.exec(m[1])?.[1],
  url: /url\((https:[^)]+\.ttf)\)/.exec(m[1])?.[1],
})).filter(f => f.family && f.weight && f.url);
if (faces.length !== 4) fail(`expected 4 TTF faces from Google Fonts, got ${faces.length}`);
for (const f of faces) {
  const file = path.join(dir, `${f.family.replace(/\s+/g, '')}-${f.weight === '700' ? 'Bold' : 'Regular'}.ttf`);
  const r = curl(['-o', file, f.url]);
  if (r.status !== 0) fail(`download failed: ${f.url} ${r.stderr.trim()}`);
  console.log(`${path.relative(process.cwd(), file)}  ${fs.statSync(file).size} B`);
}

const x = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const alias = (name, to, how = 'accept') => `  <alias binding="same"><family>${name}</family><${how}><family>${to}</family></${how}></alias>`;
fs.writeFileSync(conf, `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<!-- Android-like font set for tools/audit.mjs, written by tools/fonts-android.mjs -->
<fontconfig>
  <dir>${x(dir)}</dir>
  <cachedir>${x(cache)}</cachedir>
${alias('serif', 'Noto Serif', 'prefer')}
${alias('sans-serif', 'Roboto', 'prefer')}
${alias('monospace', 'Roboto', 'prefer')}
${['Times New Roman', 'Times', 'Georgia'].map(n => alias(n, 'Noto Serif')).join('\n')}
${['Arial', 'Helvetica'].map(n => alias(n, 'Roboto')).join('\n')}
  <match target="font">
    <edit name="antialias" mode="assign"><bool>true</bool></edit>
    <edit name="hinting" mode="assign"><bool>false</bool></edit>
    <edit name="hintstyle" mode="assign"><const>hintnone</const></edit>
    <edit name="autohint" mode="assign"><bool>false</bool></edit>
    <edit name="rgba" mode="assign"><const>none</const></edit>
    <edit name="lcdfilter" mode="assign"><const>lcdnone</const></edit>
  </match>
</fontconfig>
`);
const list = spawnSync('fc-list', [':', 'family', 'postscriptname'], { env: { ...process.env, FONTCONFIG_FILE: conf }, encoding: 'utf8' });
if (!list.error) console.log(list.stdout.trim().split('\n').sort().map(l => `  ${l}`).join('\n'));
console.log(`\n${path.relative(process.cwd(), conf)} written. Use it with:\n  node tools/audit.mjs --fontconfig ${path.relative(process.cwd(), conf)} --widths 360,390,412,430`);
