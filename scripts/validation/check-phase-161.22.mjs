#!/usr/bin/env node
// check-phase-161.22.mjs -- Phase 161.22 structural leaf (recipe 28, the Windows 11 CIS Level 1 settings catalog delivery)
//
// Standalone and hand-written, modelled on check-phase-161.21.mjs. STRUCTURAL ONLY: it says nothing about whether the prose is
// true. Node built-ins only. It reads no phase-directory file. A missing file is a FAIL naming the cause, never a skip.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.22' to CHAIN_EXTRA, never the number: decimal members are
// strings because 161.22 === 161.220 in JavaScript, and the chain builds the file name from the member.
//
// Secrets and shape checks report counts and relative paths, never the matched text.
//
// Checks, in run order (later plans extend this list):
//   V-161.22-POLICIES   every policy body under the delivery folder parses, uses LF only, and has a placeholder name, the
//                       windows10 platform and a non-empty settings array
//
// Usage: node scripts/validation/check-phase-161.22.mjs [--verbose]
// Exit code: 0 if every check passes; 1 if any FAIL.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERBOSE = process.argv.slice(2).includes('--verbose');
const POL = 'assets/recipes/28-windows-11-cis-l1-delivery/policies';
// The compliance body and the ring PATCH body are not configuration policies; they have no settings array.
const NOT_POLICY = new Set(['compliance.json', 'ring.json']);

// A file is UTF-16LE when it starts with the FF FE byte order mark, else UTF-8.
function decode(buf) {
  return buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8');
}
const readRaw = (rel) => (existsSync(join(ROOT, rel)) ? decode(readFileSync(join(ROOT, rel))) : null);

// Pure: files is { name: text }. Returns the problems with the policy bodies in it.
export function policyShapeProblems(files) {
  const P = [];
  for (const [name, text] of Object.entries(files)) {
    if (!name.endsWith('.json')) continue;
    if (/\r/.test(text)) P.push(`${name}: carriage return`);
    let b;
    try { b = JSON.parse(text); } catch { P.push(`${name}: does not parse`); continue; }
    if (NOT_POLICY.has(name)) continue;
    if (typeof b.name !== 'string' || !/^<POLICY_NAME_[A-Z_]+>$/.test(b.name)) P.push(`${name}: name is not a POLICY_NAME placeholder`);
    if (b.platforms !== 'windows10') P.push(`${name}: platforms is not windows10`);
    if (!Array.isArray(b.settings) || !b.settings.length) P.push(`${name}: settings is empty`);
  }
  return P;
}

function polFiles() {
  const dir = join(ROOT, POL);
  if (!existsSync(dir)) return null;
  return Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => [f, readRaw(`${POL}/${f}`)]));
}

// ── Check registration ───────────────────────────────────────────────
const CHECKS = [];
const check = (id, desc, fn) => CHECKS.push({ name: id + ': ' + desc, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

check('V-161.22-POLICIES', 'every policy body parses, uses LF only, has a placeholder name, the windows10 platform and a non-empty settings array', () => {
  const files = polFiles();
  if (!files || !Object.keys(files).length) return bad([POL + ' has no policy file']);
  const p = policyShapeProblems(files);
  return p.length ? bad(p) : ok(Object.keys(files).length + ' bodies checked');
});

// ── Run ──────────────────────────────────────────────────────────────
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
