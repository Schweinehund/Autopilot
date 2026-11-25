#!/usr/bin/env node
// 161.5 quote checker (Phase 161.5, plan 01, D-17).
// This file is a copy of the 161.3 checker made for Phase 161.5 under D-17; the logic is unchanged.
//
// Usage:
//   node 161.5-quote-check.mjs <ledger.md>                  prove every ledger quote against its saved source
//   node 161.5-quote-check.mjs --context <N> <ledger.md>    print N characters of source around each quote
//   node 161.5-quote-check.mjs --self-test                  run the seven in-memory behavior cases
//
// A ledger row is a line of the shape
//   - **L01** <what it supports>. Source: `<file>`. Quote: `<text>`
// (ID = one family letter L, M or A plus two or more digits). The source file is read from the
// `sources/` directory that sits next to the ledger. Quote and source are normalized the same way
// before a case-sensitive substring test. Exit 1 on any missing quote, empty quote, duplicate ID,
// unreadable source or malformed row, or when no row was found at all.

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';

const ROW_START = /^- \*\*([LMA]\d{2,})\*\*(\s|$)/;
const ROW_FULL = /^- \*\*([LMA]\d{2,})\*\*\s.*?Source: `([^`]+)`\.\s*Quote:\s?(.*)$/;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function normalize(s) {
  return String(s)
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    // single pass, so "&amp;lt;" decodes to "&lt;" and never to "<"
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (m, e) => {
      if (e[0] === '#') {
        const cp = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : m;
      }
      return ENTITIES[e.toLowerCase()];
    })
    .replace(/\*\*|__|\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// A field opening with two backticks and a space ends at the closing space and two backticks;
// otherwise one backtick is stripped from each end.
function parseQuoteField(field) {
  const f = field.replace(/\s+$/, '');
  if (f.startsWith('`` ') && f.endsWith(' ``')) return f.slice(3, Math.max(3, f.length - 3));
  return f.replace(/^`/, '').replace(/`$/, '');
}

function parseLedger(text) {
  const rows = [];
  const errors = [];
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  lines.forEach((line, i) => {
    if (!ROW_START.test(line)) return;
    const m = line.match(ROW_FULL);
    if (!m) {
      errors.push({ id: line.match(ROW_START)[1], reason: 'malformed row (no Source/Quote fields), line ' + (i + 1) });
      return;
    }
    rows.push({ id: m[1], file: m[2], quote: parseQuoteField(m[3]), line: i + 1 });
  });
  return { rows, errors };
}

// readSource(file) returns the source text or throws.
function evaluate(ledgerText, readSource, contextChars) {
  const { rows, errors: parseErrors } = parseLedger(ledgerText);
  const errors = [...parseErrors];
  const missing = [];
  const out = []; // per-row records in ledger order, for --context
  let found = 0;
  const seen = new Set();
  const cache = new Map();
  for (const r of rows) {
    const rec = { id: r.id, file: r.file, status: 'found', excerpt: '' };
    out.push(rec);
    if (seen.has(r.id)) { errors.push({ id: r.id, reason: 'duplicate ID' }); rec.status = 'error'; continue; }
    seen.add(r.id);
    const q = normalize(r.quote);
    if (!q) { errors.push({ id: r.id, reason: 'empty quote' }); rec.status = 'error'; continue; }
    let src = cache.get(r.file);
    if (src === undefined) {
      try { src = normalize(readSource(r.file)); } catch (e) {
        errors.push({ id: r.id, reason: 'unreadable source ' + r.file + ' (' + (e && e.code ? e.code : 'read error') + ')' });
        rec.status = 'error'; continue;
      }
      cache.set(r.file, src);
    }
    const at = src.indexOf(q);
    if (at < 0) { missing.push({ id: r.id, file: r.file }); rec.status = 'missing'; continue; }
    found++;
    if (contextChars !== undefined) {
      rec.excerpt = src.slice(Math.max(0, at - contextChars), at) + '[[' + q + ']]' + src.slice(at + q.length, at + q.length + contextChars);
    }
  }
  const exit = missing.length > 0 || errors.length > 0 || found === 0 ? 1 : 0;
  return { found, missing, errors, out, exit };
}

function selfTest() {
  const cases = [];
  const ledger = (quote, id = 'L01') => '- **' + id + '** x. Source: `s.txt`. Quote: ' + quote + '\n';
  const run = (quote, source) => evaluate(ledger(quote), () => source);
  cases.push(['1 curly quotes in source', () => run('`it\'s "x"`', 'it\u2019s \u201Cx\u201D').found === 1]);
  cases.push(['2 ampersand entity in source', () => run('`Tom & Jerry`', 'Tom &amp; Jerry').found === 1]);
  cases.push(['3 emphasis markers in source', () => run('`a bold word`', 'a **bold** word').found === 1]);
  cases.push(['4 line wrap in source', () => run('`one two three`', 'one two\n   three').found === 1]);
  cases.push(['5 absent quote is missing, exit 1', () => { const r = run('`not there`', 'something else'); return r.missing.length === 1 && r.exit === 1; }]);
  cases.push(['6 empty quote is an error, exit 1', () => { const r = run('``', 'anything'); return r.errors.length === 1 && r.errors[0].reason === 'empty quote' && r.exit === 1; }]);
  cases.push(['7 double-backtick quote keeps inner backticks', () => {
    const p = parseLedger(ledger('`` run `codesign -r -` now ``')).rows[0];
    return p.quote === 'run `codesign -r -` now' && run('`` run `codesign -r -` now ``', 'x run `codesign -r -` now y').found === 1;
  }]);
  let pass = 0;
  for (const [name, fn] of cases) {
    let ok = false;
    try { ok = fn(); } catch { ok = false; }
    if (ok) pass++; else console.error('self-test FAIL: case ' + name);
  }
  console.log('self-test: ' + pass + ' passed, ' + (cases.length - pass) + ' failed');
  return pass === cases.length ? 0 : 1;
}

function main(argv) {
  if (argv.includes('--self-test')) return selfTest();
  let contextChars;
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--context') {
      const n = Number(argv[++i]);
      if (!Number.isInteger(n) || n < 0) { console.error('usage: --context <non-negative integer> <ledger.md>'); return 2; }
      contextChars = n;
    } else rest.push(argv[i]);
  }
  if (rest.length !== 1) { console.error('usage: node 161.5-quote-check.mjs [--context <N>] <ledger.md> | --self-test'); return 2; }
  const ledgerPath = resolve(rest[0]);
  let text;
  try { text = readFileSync(ledgerPath, 'utf8'); } catch (e) { console.error('cannot read ledger ' + ledgerPath + ': ' + e.message); return 2; }
  const srcDir = join(dirname(ledgerPath), 'sources');
  const res = evaluate(text, (f) => readFileSync(join(srcDir, f), 'utf8'), contextChars);
  if (contextChars !== undefined) {
    for (const rec of res.out) {
      console.log('### ' + rec.id + ' | ' + rec.file);
      console.log(rec.status === 'found' ? rec.excerpt : rec.status === 'missing' ? 'MISSING' : '');
      console.log('');
    }
    for (const e of res.errors) console.error('ERROR ' + e.id + ': ' + e.reason);
    for (const m of res.missing) console.error('MISSING ' + m.id + ' (' + m.file + ')');
  } else {
    for (const m of res.missing) console.log('MISSING ' + m.id + ' (' + m.file + ')');
    for (const e of res.errors) console.log('ERROR ' + e.id + ': ' + e.reason);
  }
  console.log('found ' + res.found + ', missing ' + res.missing.length);
  return res.exit;
}

process.exitCode = main(process.argv.slice(2));
