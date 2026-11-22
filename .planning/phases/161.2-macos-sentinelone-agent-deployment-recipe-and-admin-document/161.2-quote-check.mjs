#!/usr/bin/env node
// 161.2-quote-check.mjs - proves every Quote cell in 161.2-CLAIMS.md is present in its saved source file.
// Node built-ins only. Usage: node 161.2-quote-check.mjs [--self-test]
// Exit 0 when missing is 0, exit 1 otherwise. Prints "found N, missing M" plus the missing row IDs.
// A quote may hold ' ... ' to join segments of one passage; every segment must be found, in order.
// shortcut: the match is substring-after-normalization, not a sentence parser; it proves the bytes
// contain the words, not that the claim reads them correctly (that is the 161.2-09 fact check's job).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"', ndash: '-', mdash: '-' };

export function normalize(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => (ENT[n.toLowerCase()] ?? m))
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // markdown link -> its text
    .replace(/[\u2018\u2019\u201a\u201b]/g, "'")
    .replace(/[\u201c\u201d\u201e]/g, '"')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u200b/g, '') // zero-width space: delete, never a word break
    .replace(/[\u00a0\u2002\u2003\u2009]/g, ' ')
    .replace(/\u00d7/g, 'x')
    .replace(/``/g, '` `') // adjacent code spans stay separate words
    .replace(/\*|__|`/g, '') // emphasis and code ticks
    .replace(/\\([*_`|])/g, '$1')
    .replace(/[|]/g, ' ') // table cell borders in source tables
    .replace(/\s+/g, ' ')
    .trim();
}

export function quoteFound(quote, sourceText) {
  const src = normalize(sourceText);
  let from = 0;
  for (const seg of quote.split(/\s\.\.\.\s/)) {
    const q = normalize(seg);
    if (!q) continue;
    const at = src.indexOf(q, from);
    if (at < 0) return false;
    from = at + q.length;
  }
  return true;
}

export function parseRows(md) {
  const rows = [];
  for (const line of md.split(/\r?\n/)) {
    if (!/^\| C-\d{3} \|/.test(line)) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    rows.push({ id: cells[0], quote: cells[3] ?? '', source: cells[4] ?? '', status: cells[7] ?? '', n: cells.length });
  }
  return rows;
}

function selfTest() {
  const src = 'The **Require device to be marked as compliant** control doesn\u2019t block [Intune](https://x) enrollment. | Team Identifier | `UBF8T346G9` |';
  const t = [
    [quoteFound("control doesn't block Intune enrollment", src), true],
    [quoteFound('Team Identifier UBF8T346G9', src), true],
    [quoteFound('Require device ... block Intune', src), true],
    [quoteFound('block Intune ... Require device', src), false],
    [quoteFound('this string is not there', src), false],
  ];
  const bad = t.filter(([got, want]) => got !== want).length;
  console.log(`self-test: ${t.length - bad} passed, ${bad} failed`);
  return bad === 0;
}

function main() {
  if (process.argv.includes('--self-test')) process.exit(selfTest() ? 0 : 1);
  const claims = readFileSync(join(HERE, '161.2-CLAIMS.md'), 'utf8');
  const rows = parseRows(claims);
  let found = 0;
  const missing = [];
  const cache = new Map();
  for (const r of rows) {
    if (!r.quote) continue;
    const file = join(HERE, 'sources', r.source);
    if (!r.source || !existsSync(file)) { missing.push(`${r.id}(no source file ${r.source || 'cell'})`); continue; }
    if (!cache.has(file)) cache.set(file, readFileSync(file, 'utf8'));
    if (quoteFound(r.quote, cache.get(file))) found++; else missing.push(r.id);
  }
  console.log(`found ${found}, missing ${missing.length}${missing.length ? ': ' + missing.join(' ') : ''}`);
  process.exit(missing.length ? 1 : 0);
}

main();
