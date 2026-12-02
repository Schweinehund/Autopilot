// Scratchpad: finds each ledger quote's line in its saved source and prints the ledger rows.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FILES, SPEC } from './ledger-spec.mjs';

export const SRC = 'D:/claude/Autopilot/.planning/phases/161.10-macos-location-services-enforcement-recipe-through-intune-sc/sources';
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const norm = (s) => String(s)
  .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
  .replace(/[\u201C\u201D\u201E]/g, '"')
  .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (m, e) => (e[0] === '#'
    ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
    : ENT[e.toLowerCase()]))
  .replace(/\*\*|__|\*/g, '')
  .replace(/\s+/g, ' ')
  .trim();

const cache = {};
// Community copies carry "L<N>: " prefixes; the original number is N and the text follows.
export function load(file) {
  if (cache[file]) return cache[file];
  const raw = readFileSync(join(SRC, file), 'utf8').replace(/\r\n/g, '\n').split('\n');
  const lines = raw.map((l, i) => {
    const m = l.match(/^L(\d+): ?(.*)$/);
    return m ? { n: +m[1], t: m[2] } : { n: i + 1, t: l };
  });
  return (cache[file] = lines);
}

// Returns [firstLine, lastLine] of the first place at or after `after` that holds the quote, else null.
export function locate(file, quote, after = 0) {
  const lines = load(file).filter((l) => l.n >= after);
  const q = norm(quote);
  for (let i = 0; i < lines.length; i++) if (norm(lines[i].t).includes(q)) return [lines[i].n, lines[i].n];
  for (let w = 2; w <= 8; w++) {
    for (let i = 0; i + w <= lines.length; i++) {
      if (norm(lines.slice(i, i + w).map((l) => l.t).join(' ')).includes(q)) return [lines[i].n, lines[i + w - 1].n];
    }
  }
  return null;
}

if (process.argv[2]) {
  const rows = [];
  const miss = [];
  for (const [id, short, supports, quote, after] of SPEC) {
    const at = locate(FILES[short], quote, after || 0);
    if (!at) { miss.push(id); continue; }
    const lab = at[0] === at[1] ? short + ':' + at[0] : short + ':' + at[0] + '-' + at[1];
    const q = quote.includes('`') ? '`` ' + quote + ' ``' : '`' + quote + '`';
    rows.push('- **' + id + '** ' + supports + '. Line ' + lab + '. Source: `' + FILES[short] + '`. Quote: ' + q);
  }
  writeFileSync(process.argv[2], rows.join('\n') + '\n');
  console.log('rows', rows.length, 'unlocated', miss.join(' ') || 'none');
}
