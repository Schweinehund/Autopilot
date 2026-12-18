#!/usr/bin/env node
// check-phase-161.21.mjs -- Phase 161.21 structural leaf (recipe 27 RE-264, Draft: the Windows 11 CIS Level 1 ledger and
// the report-only check through Intune)
//
// Standalone and hand-written, modelled on check-phase-161.12.mjs. STRUCTURAL ONLY: it says nothing about whether the
// prose is true. Node built-ins only. It pins no line number and no file length. A missing file is a FAIL naming the
// cause, never a skip.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.21' to CHAIN_EXTRA, never the number: decimal
// members are strings because 161.10 === 161.1 in JavaScript, and the chain builds the file name from the member.
//
// Secrets and shape checks report counts and relative paths, never the matched text.
//
// Checks, in run order (later plans extend this list):
//   V-161.21-FIXTURES   inline fixtures: the manifest helper fires on a duplicate, an out-of-order row, a fourth column,
//                       a lowercase profile and a wrong count, and stays silent on a clean fixture
//   V-161.21-MANIFEST   the numbers-only v5.0.0 manifest: LF only, exact header, 419 rows of number,profile,kind, unique,
//                       in numeric order, 412 Automated and 7 Manual (the 106.x rows), 307 L1, 83 L2 and 29 BL
//
// Usage: node scripts/validation/check-phase-161.21.mjs [--verbose]
// Exit code: 0 if every check passes; 1 if any FAIL.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERBOSE = process.argv.slice(2).includes('--verbose');

// A file is UTF-16LE when it starts with the FF FE byte order mark, else UTF-8.
function decode(buf) {
  return buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8');
}

// Raw text, CRLF kept: the manifest check must see a carriage return to reject it.
function readRaw(rel) {
  const abs = join(ROOT, rel);
  return existsSync(abs) ? decode(readFileSync(abs)) : null;
}

// ── Config ────────────────────────────────────────────────────────────────────────────────────
const MANIFEST = 'scripts/validation/161.21-cis-v5.0.0-manifest.csv';
const MANIFEST_HEADER = 'cis,profile,kind';
const ROW_RE = /^\d+(\.\d+)*,(L1|L2|BL),(A|M)$/;
const EXPECT = { rows: 419, A: 412, M: 7, L1: 307, L2: 83, BL: 29 };
const MANUAL = ['106.1.1', '106.1.2', '106.1.3', '106.2.1.1', '106.2.1.2', '106.2.1.3', '106.2.1.4'];

// ── Manifest helpers ──────────────────────────────────────────────────────────────────────────
// Dotted numbers compared segment by segment as integers: 4.9.1 sorts before 4.10.2; a prefix sorts first.
export function cisCompare(a, b) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
  return x.length - y.length;
}

// Returns { rows, problems }. rows are { cis, profile, kind } for every line that matches the row shape.
export function parseManifest(text) {
  const problems = [];
  const rows = [];
  if (text.includes('\r')) problems.push('carriage return found (LF only)');
  const lines = text.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  if (lines[0] !== MANIFEST_HEADER) problems.push('header is not exactly ' + MANIFEST_HEADER);
  let badShape = 0;
  for (const line of lines.slice(1)) {
    if (!ROW_RE.test(line)) { badShape++; continue; }
    const [cis, profile, kind] = line.split(',');
    rows.push({ cis, profile, kind });
  }
  if (badShape) problems.push('shape: ' + badShape + ' line(s) are not number,(L1|L2|BL),(A|M)');
  return { rows, problems };
}

// parseManifest plus duplicate, order, count and Manual-row problems against the given expectation.
export function analyzeManifest(text, expect, manual) {
  const { rows, problems } = parseManifest(text);
  const seen = new Set();
  let dup = 0;
  for (const r of rows) { if (seen.has(r.cis)) dup++; seen.add(r.cis); }
  if (dup) problems.push('duplicate: ' + dup + ' repeated number(s)');
  let unordered = 0;
  for (let i = 1; i < rows.length; i++) if (cisCompare(rows[i - 1].cis, rows[i].cis) > 0) unordered++;
  if (unordered) problems.push('order: ' + unordered + ' row(s) sort before the row above');
  const n = (f) => rows.filter(f).length;
  const got = { rows: rows.length, A: n((r) => r.kind === 'A'), M: n((r) => r.kind === 'M'), L1: n((r) => r.profile === 'L1'), L2: n((r) => r.profile === 'L2'), BL: n((r) => r.profile === 'BL') };
  const off = Object.keys(expect).filter((k) => got[k] !== expect[k]).map((k) => k + ' ' + got[k] + ' not ' + expect[k]);
  if (off.length) problems.push('count: ' + off.join(', '));
  const man = rows.filter((r) => r.kind === 'M').map((r) => r.cis);
  if (man.join(' ') !== manual.join(' ')) problems.push('manual: the Manual rows are not the expected ' + manual.length);
  return { rows, problems, got };
}

// ── Check registration ────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (name, fn) => CHECKS.push({ name, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.21-FIXTURES ─────────────────────────────────────────────────────────────────────────
check('V-161.21-FIXTURES: the manifest helper fires on a duplicate, an out-of-order row, a fourth column, a lowercase profile and a wrong count, and stays silent on a clean fixture', () => {
  const head = MANIFEST_HEADER + '\n';
  const clean = head + '1.1,L1,A\n4.9.1,L1,A\n4.10.2,L2,A\n6.1,BL,A\n106.1.1,L1,M\n';
  const fx = { expect: { rows: 5, A: 4, M: 1, L1: 3, L2: 1, BL: 1 }, manual: ['106.1.1'] };
  const run = (t, e = fx.expect) => analyzeManifest(t, e, fx.manual).problems.join('; ');
  const cases = [
    ['clean fixture stays silent', run(clean), (p) => p === ''],
    ['duplicate fires', run(clean.replace('4.10.2,L2,A', '4.9.1,L2,A')), (p) => p.includes('duplicate')],
    ['out-of-order fires', run(clean.replace('4.9.1,L1,A\n4.10.2,L2,A', '4.10.2,L2,A\n4.9.1,L1,A')), (p) => p.includes('order')],
    ['fourth column fires', run(clean.replace('6.1,BL,A', '6.1,BL,A,x')), (p) => p.includes('shape')],
    ['lowercase profile fires', run(clean.replace('1.1,L1,A', '1.1,l1,A')), (p) => p.includes('shape')],
    ['wrong expected counts fire', run(clean, { rows: 5, A: 5, M: 0, L1: 3, L2: 1, BL: 1 }), (p) => p.includes('count')],
    ['carriage return fires', run(clean.replace(/\n/g, '\r\n')), (p) => p.includes('carriage return')],
  ];
  const problems = cases.filter(([, p, test]) => !test(p)).map(([name]) => 'fixture failed: ' + name);
  if (cisCompare('4.10.2', '4.9.1') <= 0 || cisCompare('4.9', '4.9.1') >= 0) problems.push('cisCompare is not an integer segment compare');
  return problems.length ? bad(problems) : ok(cases.length + ' fixture cases behave as specified');
});

// ── V-161.21-MANIFEST ─────────────────────────────────────────────────────────────────────────
check('V-161.21-MANIFEST: the numbers-only v5.0.0 manifest has 419 unique rows in numeric order with the pinned counts and the seven Manual rows', () => {
  const text = readRaw(MANIFEST);
  if (text === null) return bad([MANIFEST + ' missing']);
  const a = analyzeManifest(text, EXPECT, MANUAL);
  return a.problems.length ? bad(a.problems) : ok(a.rows.length + ' rows, ' + a.got.A + ' Automated, ' + a.got.M + ' Manual, ' + a.got.L1 + ' L1, ' + a.got.L2 + ' L2, ' + a.got.BL + ' BL');
});

// ── Run ───────────────────────────────────────────────────────────────────────────────────────
let pass = 0, fail = 0;
for (const { name, fn } of CHECKS) {
  let r;
  try { r = fn(); } catch (e) { r = { pass: false, detail: 'threw: ' + e.message }; }
  if (r.pass) pass++; else fail++;
  console.log((r.pass ? 'PASS' : 'FAIL') + '  ' + name);
  if (VERBOSE || !r.pass) console.log('      ' + r.detail);
}
// No check has a skip path, so the third figure is always 0.
console.log('Result: ' + pass + ' PASS, ' + fail + ' FAIL, 0 SKIPPED');
process.exit(fail > 0 ? 1 : 0);
