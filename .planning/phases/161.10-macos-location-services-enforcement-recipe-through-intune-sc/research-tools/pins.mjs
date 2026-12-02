// Scratchpad pin-residency: for each pin, count live occurrences in docs/**/*.md and inside the given edit ranges.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = 'D:/claude/Autopilot';
const pins = fs.readFileSync(ROOT + '/scripts/docs-style/_CONTENT-PINS.txt', 'utf8').split(/\r?\n/).filter((l) => l !== '');
const R = {
  'docs/admin-setup-macos/02-enrollment-profile.md': [[164, 164], [256, 262]],
  'docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md': [[80, 80], [197, 205]],
  'docs/recipes/18-mac-ddm-software-updates.md': [[263, 270]],
  'docs/recipes/21-mac-secure-baseline.md': [[417, 431]],
  'docs/index.md': [[296, 297], [399, 405]],
  'docs/admin-setup-macos/00-overview.md': [[84, 85], [101, 108]],
};
function walk(d, o = []) { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); const s = fs.statSync(p); if (s.isDirectory()) walk(p, o); else if (p.endsWith('.md')) o.push(p); } return o; }
const files = walk(ROOT + '/docs').map((p) => p.split(path.sep).join('/'));
const text = new Map(files.map((f) => [f, fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')]));
const count = (s, n) => (n ? s.split(n).length - 1 : 0);
let zero = 0, atRisk = 0, touching = 0; const tl = [];
for (const pin of pins) {
  let total = 0; for (const t of text.values()) total += count(t, pin);
  if (total === 0) zero++;
  let inRange = 0;
  for (const [rel, ranges] of Object.entries(R)) { const lines = text.get(ROOT + '/' + rel).split('\n'); for (const [a, b] of ranges) inRange += count(lines.slice(a - 1, b).join('\n'), pin); }
  if (inRange > 0) { touching++; tl.push(pin.slice(0, 60) + ' total=' + total + ' inRange=' + inRange); if (inRange >= total) atRisk++; }
}
console.log(JSON.stringify({ pins: pins.length, zero, atRisk, touching, docs: files.length }));
console.log(tl.join('\n'));
