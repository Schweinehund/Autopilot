#!/usr/bin/env node
// 161.2-edits-packet-build.mjs - builds 161.2-FACTCHECK-PACKET-EDITS.md from `git diff -U0 <baseline>..HEAD` (D-07).
// Usage: node 161.2-edits-packet-build.mjs <baseline-sha> <packet.md>
// Node built-ins only. Every changed ('+') line becomes one entry; ledger quotes, URLs and ms.dates are copied
// from 161.2-CLAIMS.md by this script, never retyped. A line no RULES entry matches stops the build.
// shortcut: a '+' line byte-identical to a '-' line in the same hunk is a trailing-newline artifact and is skipped, not judged.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHECKLIST } from './161.2-packet-build.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FILES = [
  'docs/admin-setup-macos/04-app-deployment.md',
  'docs/admin-setup-macos/03-configuration-profiles.md',
  'docs/admin-setup-macos/06-config-failures.md',
  'docs/l1-runbooks/13-macos-app-not-installed.md',
  'docs/admin-setup-macos/00-overview.md',
  'docs/decision-trees/06-macos-triage.md',
  'docs/index.md',
  'docs/_registry/RE-index.md',
];
// first match wins; sources are ledger IDs or "none <class>"
const RULES = [
  [/not yet pilot-tested/, ['none not-pilot-tested']],
  [/\*\*macOS app \(PKG\)\*\*\.$/, ['C-105', 'C-107']],
  [/^\| 2026-11-22 \|/, ['none structural']],
  [/^\| RE-24[78] \|/, ['none structural']],
  [/^- \[.*\]\(.*\) -- /, ['none link-only']],
  [/^For the SentinelOne agent's Full Disk Access/, ['none link-only']],
  [/Ignore app version/, ['C-005', 'C-006', 'none reasoning']],
  [/pre-install token step that exits 0/, ['C-001', 'C-002', 'C-003', 'none reasoning']],
  [/A SentinelOne agent app shows \*\*Installed\*\*/, ['C-001', 'C-002', 'C-003', 'none reasoning']],
  [/^\| \[Mac with SentinelOne Agent/, ['none structural']],
];

const [base, out] = process.argv.slice(2);
if (!base || !out) { console.error('usage: <baseline-sha> <packet.md>'); process.exit(2); }
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 26 });
const head = git('rev-parse', 'HEAD').trim();

const claims = new Map();
for (const line of readFileSync(join(HERE, '161.2-CLAIMS.md'), 'utf8').split(/\r?\n/)) {
  if (!/^\| C-\d{3} \|/.test(line)) continue;
  const c = line.split('|').slice(1, -1).map((x) => x.trim());
  if (c.length !== 9) throw new Error(`ledger row ${c[0]} has ${c.length} cells`);
  claims.set(c[0], { id: c[0], claim: c[2], quote: c[3], url: c[5], msDate: c[6], status: c[7] });
}

const entries = [];
for (const f of FILES) {
  const diff = git('diff', '-U0', `${base}..HEAD`, '--', f);
  let minus = [], plus = [], hunk = false;
  const flush = () => {
    for (const p of plus) {
      if (!p.trim() || minus.includes(p)) continue; // blank line or newline artifact
      const rule = RULES.find(([re]) => re.test(p));
      if (!rule) throw new Error(`no rule for ${f}: ${p.slice(0, 120)}`);
      entries.push({ file: f, before: minus.filter((m) => !plus.includes(m)), after: p, src: rule[1] });
    }
    minus = []; plus = [];
  };
  for (const l of diff.split('\n')) {
    if (l.startsWith('@@')) { if (hunk) flush(); hunk = true; continue; }
    if (!hunk || l.startsWith('+++') || l.startsWith('---')) continue;
    if (l.startsWith('+')) plus.push(l.slice(1)); else if (l.startsWith('-')) minus.push(l.slice(1));
  }
  if (hunk) flush();
}

const used = new Set();
const L = [`# 161.2 Fact-Check Packet: edits to existing documents`, ''];
L.push(`Diff: git diff -U0 ${base}..HEAD over ${FILES.length} files`, `HEAD SHA: ${head}`, `Entries: ${entries.length}`, '');
L.push('Judge the AFTER text of every entry against its Sources and the rubric. BEFORE shows the removed text, if any.');
L.push('An entry that names a "none" class has no source row; apply the rubric class that its text belongs to.', '', '## Entries', '');
entries.forEach((e, i) => {
  for (const s of e.src) if (/^C-/.test(s)) { if (!claims.has(s)) throw new Error(`unknown claim ${s}`); used.add(s); }
  L.push(`### Entry ${i + 1}`, '', `File: ${e.file}`, `Before: ${e.before.length ? e.before.join(' / ') : '(none; new line)'}`, `After: ${e.after}`, '', `Sources: ${e.src.join(', ')}`, '');
});
L.push('## Sources', '');
for (const id of [...used].sort()) {
  const r = claims.get(id);
  L.push(`### ${id}`, '', `- Status: ${r.status}`, `- Claim: ${r.claim}`, `- Quote: ${r.quote}`, `- URL: ${r.url}`, `- ms.date: ${r.msDate}`, '');
}
L.push('## Checklist rules', '', ...CHECKLIST, '');
writeFileSync(out, L.join('\n'), 'utf8');
console.log(`entries ${entries.length}, claim rows ${used.size}, head ${head.slice(0, 8)}`);
