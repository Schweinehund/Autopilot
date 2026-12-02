#!/usr/bin/env node
// 161.10 line-label check (proposed phase-local wrapper; the 161.5 checker stays untouched and is run by path).
//
// Usage: node 161.10-line-check.mjs <ledger.md>
//
// The 161.5 checker proves that each quote occurs somewhere in its saved source. It never reads the "Line short:N" label,
// so a wrong label passes. This wrapper adds one proof per row: the quote sits on the labeled line or line range.
// Community copies are trimmed and carry "L<N>: " prefixes, where N is the line number in the full pre-trim page; the
// label refers to N. Every other source is numbered by its own physical lines.
// It spawns nothing and edits nothing. Exit 1 if any label does not hold or any row is malformed.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
// Same normalization as 161.5-quote-check.mjs.
const norm = (s) => String(s)
  .replace(/[‘’‚‛]/g, "'")
  .replace(/[“”„]/g, '"')
  .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (m, e) => (e[0] === '#'
    ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
    : ENT[e.toLowerCase()]))
  .replace(/\*\*|__|\*/g, '')
  .replace(/\s+/g, ' ')
  .trim();

const ROW = /^- \*\*([LMA]\d{2,})\*\*\s.*?\bLine (?:[A-Za-z0-9]+):(\d+)(?:-(\d+))?\.\s*Source: `([^`]+)`\.\s*Quote:\s?(.*)$/;
const unquote = (f) => { const t = f.replace(/\s+$/, ''); return t.startsWith('`` ') && t.endsWith(' ``') ? t.slice(3, -3) : t.replace(/^`/, '').replace(/`$/, ''); };

const ledger = resolve(process.argv[2] || '');
const srcDir = join(dirname(ledger), 'sources');
const cache = new Map();
const numbered = (file) => {
  if (!cache.has(file)) {
    cache.set(file, readFileSync(join(srcDir, file), 'utf8').replace(/\r\n/g, '\n').split('\n').map((t, i) => {
      const m = t.match(/^L(\d+): ?(.*)$/);
      return m ? { n: +m[1], t: m[2] } : { n: i + 1, t };
    }));
  }
  return cache.get(file);
};

let rows = 0;
const bad = [];
for (const line of readFileSync(ledger, 'utf8').replace(/\r\n/g, '\n').split('\n')) {
  if (!/^- \*\*[LMA]\d{2,}\*\*(\s|$)/.test(line)) continue;
  rows++;
  const m = line.match(ROW);
  if (!m) { bad.push(line.slice(0, 12) + ' malformed (no Line label, Source or Quote)'); continue; }
  const [, id, a, b, file, field] = m;
  const from = +a;
  const to = b ? +b : +a;
  const held = norm(numbered(file).filter((l) => l.n >= from && l.n <= to).map((l) => l.t).join(' '));
  if (!held.includes(norm(unquote(field)))) bad.push(id + ' label ' + from + (b ? '-' + b : '') + ' does not hold the quote in ' + file);
}
for (const x of bad) console.log('BAD ' + x);
console.log('line-check: ' + rows + ' rows, ' + bad.length + ' bad');
process.exitCode = bad.length || rows === 0 ? 1 : 0;
