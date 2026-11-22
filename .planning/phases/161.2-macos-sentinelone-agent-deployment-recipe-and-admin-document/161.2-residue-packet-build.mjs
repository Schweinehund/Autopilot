#!/usr/bin/env node
// 161.2-residue-packet-build.mjs - builds the post-cap residue packet (SC4 close-out, process 10).
// Usage (repo root or phase dir): node 161.2-residue-packet-build.mjs <packet.md>
// An entry = a sentence/cell fragment of recipe 14 or guide 12 that is NOT a substring of any earlier packet
// (12, 14, EDITS, ADVERSARIAL), the two fenced token scripts, and the added lines of 00-overview.md and docs/index.md
// since 91aa0913. Ledger quotes are copied from 161.2-CLAIMS.md by this script. shortcut: the metas below are hand-keyed
// by entry number; a drifted number stops the build on the prefix check.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEntries, CHECKLIST } from './161.2-packet-build.mjs';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const DOCS = { R: 'docs/recipes/14-mac-sentinelone-agent.md', G: 'docs/admin-setup-macos/12-sentinelone-agent-deployment.md', O: 'docs/admin-setup-macos/00-overview.md', I: 'docs/index.md' };
const rd = (p) => readFileSync(p, 'utf8');
const prior = ['12', '14', 'EDITS', 'ADVERSARIAL'].map((x) => rd(join(HERE, `161.2-FACTCHECK-PACKET-${x}.md`))).join('\n');
const SKIP = /^Fact-check note|^None has been judged again/;
const claims = new Map();
for (const l of rd(join(HERE, '161.2-CLAIMS.md')).split(/\r?\n/)) {
  if (!/^\| C-\d{3} \|/.test(l)) continue;
  const c = l.split('|').slice(1, -1).map((x) => x.trim());
  claims.set(c[0], { quote: c[3], url: c[5], msDate: c[6], status: c[7] });
}
// tag -> sources ('S'=structural/instruction no claim, 'R'=reasoning, 'A'=ASSUMED, C-nnn ledger rows)
const M = `R21: C-031 R | R22: S | R42: C-058 R | R64: A | R93: R | R100: C-178 | R104: S | R105: S | R106: S | R107: R | R108: S
R114: C-029 C-022 R | R115: S | R116: C-179 | R119: C-011 R | R129: C-034 C-035 C-036 C-037 C-038 | R135: C-164 C-168 C-169 S
R246: C-004 | R247: R | R248: S | R249: C-001 | R250: S | R251: S | R252: S | R253: R | R254: S | R255: R | R261: S
R277: S | R278: C-024 C-051 | R279: S | R280: C-190 | R281: R | R282: S | R283: S | R284: C-189 | R285: S | R286: C-190 C-189
R306: S | R307: R | R308: S | R309: S | R310: C-187 C-028 | R311: C-187 C-014 | R312: C-014 | R313: C-188 R | R314: S | R315: R | R316: R | R317: S
R324: S | R329: C-187 C-028 | R346: S | R347: S | R348: S | R349: R | R355: S | R361: C-004 C-005 C-079 R | R375: C-029 C-095 | R380: S | R381: S
R382: C-005 C-095 R | R383: S | R384: S | R385: R | R392: R | R393: S | R394: R
G19: C-031 R | G20: S | G28: C-095 C-096 R | G43: C-011 R | G47: R | G49: C-178 | G51: C-179 | G61: S | G62: C-187 | G63: R | G64: C-029 R
G278: S | G281: C-004 | G295: C-002 C-003 R | G328: S | G338: S | G339: S | G341: C-002 R | G348: R | G359: C-003 R | G366: C-005 C-006 R
G371: R | G372: C-001 | G374: C-172 C-013 C-004 R | G404: S | G418: C-029 R | G436: S | G437: S | G438: R | G439: S`;
const map = new Map(M.split(/\||\n/).map((x) => x.trim()).filter(Boolean).map((x) => { const [k, v] = x.split(/:\s*/); return [k, v.split(/\s+/)]; }));
const entries = [];
const seen = new Set();
for (const [tag, rel] of [['R', DOCS.R], ['G', DOCS.G]]) {
  for (const e of parseEntries(rd(join(ROOT, rel)))) {
    if (prior.includes(e.text) || SKIP.test(e.text)) continue;
    const k = tag + e.n;
    if (!map.has(k)) throw new Error('unmapped residue entry ' + k + ': ' + e.text.slice(0, 80));
    seen.add(k);
    entries.push({ k, file: rel, text: e.text, src: map.get(k) });
  }
}
for (const k of map.keys()) if (!seen.has(k)) throw new Error('map names a non-residue entry ' + k);
// fenced token scripts
const fences = [...rd(join(ROOT, DOCS.R)).matchAll(/```bash\n([\s\S]*?)\n```/g)].map((m) => m[1]);
if (fences.length !== 2) throw new Error('expected 2 fenced scripts, got ' + fences.length);
entries.push({ k: 'S1', file: DOCS.R, text: 'FENCED PRE-INSTALL SCRIPT (judge the code against the prose entries about it and the cited rows):\n```bash\n' + fences[0] + '\n```', src: ['C-001', 'C-013', 'C-053', 'C-186', 'A'] });
entries.push({ k: 'S2', file: DOCS.R, text: 'FENCED POST-INSTALL SCRIPT (judge the code against the prose entries about it and the cited rows):\n```bash\n' + fences[1] + '\n```', src: ['C-002', 'C-003', 'A'] });
// wiring-file additions
const added = (f) => execFileSync('git', ['diff', '-U0', '91aa0913', 'HEAD', '--', f], { encoding: 'utf8', cwd: ROOT }).split('\n').filter((l) => /^\+[^+]/.test(l)).map((l) => l.slice(1));
for (const [tag, f] of [['O', DOCS.O], ['I', DOCS.I]]) {
  let n = 0;
  for (const line of added(f)) {
    const t = line.trim();
    const src = /not yet pilot-tested|aiming for/.test(t) ? ['C-031', 'R'] : ['S'];
    entries.push({ k: tag + ++n, file: f, text: t, src });
  }
}
const SINCE = process.argv[3]; // optional: an earlier residue packet; keep only entries whose text it lacks (round 2)
if (SINCE) { const old = rd(SINCE); for (let i = entries.length - 1; i >= 0; i--) if (old.includes('Text: ' + entries[i].text + '\n')) entries.splice(i, 1); }
const L = ['# 161.2 Fact-Check Packet: post-cap residue' + (SINCE ? ', round 2 (re-fixed entries only)' : '') + ' (SC4 close-out)', ''];
L.push('Scope: sentences and fenced scripts of recipe 14 and guide 12 that no earlier packet contained, plus the lines added to 00-overview.md and docs/index.md since 91aa0913.');
for (const f of Object.values(DOCS)) L.push(`${f} sha256: ${createHash('sha256').update(readFileSync(join(ROOT, f))).digest('hex')}`);
L.push(`Entries: ${entries.length}`, '', 'Judge every entry against its Sources and the rubric. Source codes: "none structural" = no claim (instruction, link, description of the document or script); "none reasoning" = class 3; "none ASSUMED" = class 4. A sentence that cites a ledger row is class 1; if it also carries a reasoning label, judge each clause against its own class. For the two fenced scripts, judge whether the prose entries that describe them match the code and the cited rows, and whether any claim in the code comments is stronger than its source.', '', '## Entries', '');
const used = new Set();
entries.forEach((e, i) => {
  const s = [];
  for (const x of e.src) { if (/^C-/.test(x)) { s.push(x); used.add(x); } else s.push({ S: 'none structural', R: 'none reasoning', A: 'none ASSUMED' }[x]); }
  L.push(`### Entry ${i + 1}`, '', `File: ${e.file}`, '', `Text: ${e.text}`, '', `Sources: ${s.join(', ')}`, '');
});
L.push('## Sources', '');
for (const id of [...used].sort()) { const c = claims.get(id); if (!c || /NOT FOUND|PILOT-ONLY/.test(c.status)) throw new Error('bad source ' + id); L.push(`### ${id}`, '', `- Status: ${c.status}`, `- Quote: ${c.quote}`, `- URL: ${c.url}`, `- ms.date: ${c.msDate}`, ''); }
L.push('## Checklist rules', '', ...CHECKLIST, '');
writeFileSync(process.argv[2], L.join('\n'));
console.log('entries', entries.length, 'claims', used.size);
