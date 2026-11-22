#!/usr/bin/env node
// 161.2-adversarial-packet-build.mjs - builds the one-round packet for the adversarial-review fixes (161.2-10, D-07, D-39).
// Usage (from the repository root): node 161.2-adversarial-packet-build.mjs <packet.md>
// Every added line in `git diff -U0 HEAD` over the three files becomes one entry; ledger quotes, URLs and ms.dates are
// copied from 161.2-CLAIMS.md by this script, never retyped. All matching RULES are unioned; a line that matches none
// stops the build. shortcut: a '+' line byte-identical to a '-' line in the same hunk is skipped as a newline artifact.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { CHECKLIST } from './161.2-packet-build.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FILES = ['docs/recipes/14-mac-sentinelone-agent.md', 'docs/admin-setup-macos/12-sentinelone-agent-deployment.md', 'docs/index.md'];
const RULES = [
  [/^applies_to:/, ['C-031']],
  [/^\| \[Mac with SentinelOne Agent/, ['C-031', 'none reasoning']],
  [/Autopilot ConfidentialClient|add the Intune Provisioning Client as an owner/i, ['C-021', 'C-027', 'C-178']],
  [/scope group/, ['C-179']],
  [/status gate protects|added to the (main|Step 3) group after/, ['C-014', 'C-028', 'none reasoning']],
  [/FilterGrade/, ['C-183', 'C-184']],
  [/Another vendor's filter is present/, ['C-045', 'C-134', 'C-183', 'C-184', 'none reasoning']],
  [/No other content filter/, ['none structural']],
  [/ShowInLockScreen/, ['C-185', 'C-169']],
  [/refuses a symlink|^if \[ -L|^rm -f "\$TOKEN_FILE"|^set -C|Recipe 14 delivers the token/, ['C-001', 'C-013', 'none reasoning']],
  [/post-install script runs after a successful/, ['C-177', 'C-002', 'C-003', 'none reasoning']],
  [/Run script as signed-in user|pre-install script runs as root/, ['C-186', 'C-053']],
  [/sudo test -e|No token file remains/, ['C-002', 'C-003', 'none reasoning']],
  [/token step that (exits 0|fails silently)/, ['C-002', 'C-003', 'none reasoning']],
  [/pre-install write that fails/, ['C-172', 'C-013', 'none reasoning']],
  [/\*\*Sync\*\* from the admin center|Check status/, ['C-016', 'C-173', 'C-180']],
  [/profiles removed before the agent|Removing a Mac removes/, ['C-029', 'C-022', 'none reasoning']],
  [/The PKG uploaded to Intune/, ['C-005', 'C-006', 'none reasoning']],
  [/Allow User Overrides|Allowed Team Identifiers/, ['C-049', 'C-059', 'C-181', 'C-182']],
  [/CodeRequirement|FDA_n_REQUIREMENT|FILTER_PROVIDER_REQUIREMENT/, ['C-063', 'none ASSUMED']],
  [/universal/, ['none ASSUMED']],
  [/Only profile 1 has a Settings catalog path/, ['C-049', 'C-164', 'C-168', 'C-169', 'none reasoning']],
  [/Check that the Intune management agent/, ['C-023', 'C-176']],
  [/Six caveats/, ['none structural']],
  [/dynamic group|enrollment time grouping.*page.*states that with enrollment/, ['C-009', 'C-010', 'C-011', 'none reasoning']],
  [/Steps 1 to 6 build the same six profiles/, ['none reasoning']],
];

const out = process.argv[2];
if (!out) { console.error('usage: <packet.md>'); process.exit(2); }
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
  let minus = [], plus = [], hunk = false;
  const flush = () => {
    for (const p of plus) {
      if (!p.trim() || minus.includes(p)) continue;
      const src = [...new Set(RULES.filter(([re]) => re.test(p)).flatMap(([, s]) => s))];
      if (!src.length) throw new Error(`no rule for ${f}: ${p.slice(0, 120)}`);
      entries.push({ file: f, before: minus.filter((m) => !plus.includes(m)), after: p, src });
    }
    minus = []; plus = [];
  };
  for (const l of git('diff', '-U0', 'HEAD', '--', f).split('\n')) {
    if (l.startsWith('@@')) { if (hunk) flush(); hunk = true; continue; }
    if (!hunk || l.startsWith('+++') || l.startsWith('---')) continue;
    if (l.startsWith('+')) plus.push(l.slice(1)); else if (l.startsWith('-')) minus.push(l.slice(1));
  }
  if (hunk) flush();
}
const used = new Set();
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const L = ['# 161.2 Fact-Check Packet: adversarial-review fixes (plan 161.2-10)', ''];
L.push(`Diff: git diff -U0 HEAD over ${FILES.length} files (the fixes are uncommitted when this packet is built)`, `HEAD SHA: ${head}`);
for (const f of FILES) L.push(`${f} sha256: ${sha(f)}`);
L.push(`Entries: ${entries.length}`, '');
L.push('Judge the AFTER text of every entry against its Sources and the rubric. BEFORE shows the removed text, if any.');
L.push('An entry that names a "none" class has no source row; apply the rubric class that its text belongs to (none reasoning: class 3; none ASSUMED: class 4; none structural: no claim).', '', '## Entries', '');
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
