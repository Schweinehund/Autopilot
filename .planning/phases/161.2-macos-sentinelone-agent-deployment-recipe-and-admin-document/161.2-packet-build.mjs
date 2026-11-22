#!/usr/bin/env node
// 161.2-packet-build.mjs - turns a recipe plus a sentence-to-claim map into a fact-check packet (D-36).
// Node built-ins only; reads local files and writes one packet, nothing else.
// Usage: node 161.2-packet-build.mjs --self-test
//        node 161.2-packet-build.mjs entries <recipe.md>
//        node 161.2-packet-build.mjs build <recipe.md> <map.txt> <packet.md>
// shortcut: sentence splitting is the plan's literal rule (terminal . ! ? then whitespace), so an
// abbreviation such as "e.g. " splits an entry in two; map the halves separately, do not change the rule.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const NONE_CLASSES = ['reasoning', 'not-pilot-tested', 'structural', 'link-only'];
const PILOT_HEADING = '## Task 2 (161.2-06): Pilot outcome';

export const CHECKLIST = [
  '1. No hedge is promoted: "should", "might", "not confirmed" and "reasoning" wording must not become "must", "will" or a plain assertion.',
  "2. The not-pilot-tested statement is present unless that recipe's own pilot ran.",
  '3. No pilot claim appears that is absent from the pilot record.',
  '4. No SentinelOne identifier, token file path, sentinelctl verb, console step or uninstall behavior is stated as fact unless it carries a **[PILOT]** marker traceable to the pilot record or is written as an instruction to read it on the Mac.',
  '5. No token, passphrase, hostname, site or group name, agent UUID or tenant identifier appears.',
];

export function parseEntries(md) {
  const lines = md.split(/\r?\n/);
  let i = 0;
  if (lines[0] === '---') {
    i = lines.indexOf('---', 1) + 1;
    if (i === 0) i = lines.length; // unterminated frontmatter swallows the file, so build finds 0 entries and fails
  }
  const strip = (l) => l.replace(/^\s*(>\s*)+/, '').trim();
  const isSep = (l) => /^\|[\s:|-]+\|$/.test(strip(l));
  const out = [];
  const push = (text) => {
    const t = text.trim();
    if (t) out.push({ n: out.length + 1, text: t });
  };
  let fence = false;
  for (; i < lines.length; i++) {
    const l = strip(lines[i]);
    if (/^```/.test(l)) { fence = !fence; continue; }
    if (fence || !l || /^#{1,6}\s/.test(l) || /^\*\*Platform:\*\*/.test(l) || /^(-{3,}|\*{3,})$/.test(l)) continue;
    if (l.startsWith('|')) {
      if (isSep(lines[i]) || (i + 1 < lines.length && isSep(lines[i + 1]))) continue; // separator row, header row
      for (const c of l.replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/)) push(c);
      continue;
    }
    const body = l.replace(/^([-*+]|\d+\.)\s+/, '');
    for (const s of body.split(/(?<=[.!?])\s+/)) push(s);
  }
  return out;
}

function parseClaims(md) {
  const rows = new Map();
  for (const line of md.split(/\r?\n/)) {
    if (!/^\| C-\d{3} \|/.test(line)) continue;
    const c = line.split('|').slice(1, -1).map((x) => x.trim());
    if (c.length !== 9) throw new Error(`ledger row ${c[0]} has ${c.length} cells, expected 9`);
    rows.set(c[0], { id: c[0], quote: c[3], url: c[5], msDate: c[6], status: c[7] });
  }
  return rows;
}

function parsePilot(md) {
  const at = md.indexOf(PILOT_HEADING);
  if (at < 0) return { declined: true, items: new Map() };
  const section = md.slice(at + PILOT_HEADING.length).split(/^## /m)[0];
  const items = new Map();
  for (const line of section.split(/\r?\n/)) {
    const m = /^\|\s*(\d+)\s*\|/.exec(line);
    if (m) items.set(Number(m[1]), line.trim());
  }
  return { declined: /^(Outcome:\s*)?DECLINED/m.test(section), items };
}

export function buildPacket({ recipeText, recipePath, recipeSha, mapText, claimsMd, evidenceMd }) {
  const errors = [];
  const entries = parseEntries(recipeText);
  const claims = parseClaims(claimsMd);
  const pilot = parsePilot(evidenceMd);
  const mapped = new Map();
  for (const raw of mapText.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = /^(\d+):\s*(.+)$/.exec(line);
    if (!m) { errors.push(`unparseable map line: ${line}`); continue; }
    const n = Number(m[1]);
    if (n < 1 || n > entries.length) { errors.push(`map line for nonexistent entry ${n}`); continue; }
    if (mapped.has(n)) { errors.push(`entry ${n} mapped twice`); continue; }
    const refs = { claims: [], pilots: [], nones: [] };
    for (const tok of m[2].split(',').map((x) => x.trim())) {
      let t;
      if (/^C-\d{3}$/.test(tok)) refs.claims.push(tok);
      else if ((t = /^pilot (\d+)$/.exec(tok))) refs.pilots.push(Number(t[1]));
      else if ((t = /^none (\S+)$/.exec(tok)) && NONE_CLASSES.includes(t[1])) refs.nones.push(t[1]);
      else errors.push(`entry ${n}: unrecognized source ${JSON.stringify(tok)}`);
    }
    mapped.set(n, refs);
  }
  for (const e of entries) if (!mapped.has(e.n)) errors.push(`entry ${e.n} has no map line`);
  const usedClaims = new Set();
  const usedPilots = new Set();
  for (const [n, r] of mapped) {
    for (const id of r.claims) {
      const row = claims.get(id);
      if (!row) errors.push(`entry ${n}: claim ${id} is not in the ledger`);
      else if (row.status === 'NOT FOUND' || row.status === 'WRONG') errors.push(`entry ${n}: claim ${id} has status ${row.status}`);
      usedClaims.add(id);
    }
    for (const p of r.pilots) {
      if (pilot.declined) errors.push(`entry ${n}: pilot ${p} cited but the pilot section is absent or DECLINED`);
      else if (!pilot.items.has(p)) errors.push(`entry ${n}: pilot item ${p} is not in the pilot section`);
      usedPilots.add(p);
    }
    if (!r.claims.length && !r.pilots.length && !r.nones.length) errors.push(`entry ${n}: map line names no source`);
  }
  if (errors.length) return { ok: false, errors };
  const L = [];
  L.push(`# 161.2 Fact-Check Packet: ${recipePath.split('/').pop()}`, '');
  L.push(`Recipe: ${recipePath}`, `Recipe sha256: ${recipeSha}`, `Entries: ${entries.length}`, '');
  L.push('Judge every entry against the Sources appendix and the rubric. An entry that names a "none" class has no');
  L.push('source row; apply the rubric class that its text belongs to.', '', '## Entries', '');
  for (const e of entries) {
    const r = mapped.get(e.n);
    const src = [...r.claims, ...r.pilots.map((p) => `pilot ${p}`), ...r.nones.map((c) => `none ${c}`)];
    L.push(`### Entry ${e.n}`, '', `Fragment: ${e.text}`, '', `Sources: ${src.join(', ')}`, '');
  }
  L.push('## Sources', '');
  for (const id of [...usedClaims].sort()) {
    const row = claims.get(id);
    L.push(`### ${id}`, '', `- Status: ${row.status}`, `- Quote: ${row.quote}`, `- URL: ${row.url}`, `- ms.date: ${row.msDate}`, '');
  }
  for (const p of [...usedPilots].sort((a, b) => a - b)) L.push(`### Pilot item ${p}`, '', pilot.items.get(p), '');
  L.push('## Checklist rules', '', ...CHECKLIST, '');
  const refs = [...mapped.values()].reduce((a, r) => a + r.claims.length, 0);
  return { ok: true, packet: L.join('\n'), stats: { entries: entries.length, mapped: mapped.size, refs } };
}

function selfTest() {
  const claims = [
    '| ID | Recipe | Claim | Quote | Source file | URL | ms.date | Status | Used by |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    '| C-001 | 11 | fixture claim | Microsoft doesn’t block it. | s.txt | https://example.test/a | 2026-01-01 | CONFIRMED | 11 |',
    '| C-002 | 11 | bad fixture | gone | s.txt | https://example.test/b | 2026-01-01 | NOT FOUND | 11 |',
  ].join('\n');
  const evidence = [
    '## Task 2 (161.2-06): Pilot outcome', '', 'Outcome: PILOT RUN on a test Mac.', '',
    '| # | Item | Reading |', '|---|------|---------|', '| 3 | Lines | `registrationCompleted` true |', '',
    '## Next section', '',
  ].join('\n');
  const recipe = [
    '---', 'title: x', '---', '', '**Platform:** macOS', '', '# Heading', '',
    '> First sentence. Second sentence!', '', '| H1 | H2 |', '|---|---|', '| cell one | cell two |', '',
  ].join('\n');
  const base = { recipeText: recipe, recipePath: 'docs/recipes/x.md', recipeSha: 'abc', claimsMd: claims, evidenceMd: evidence };
  const okMap = '1: C-001\n2: none reasoning\n3: pilot 3\n4: none structural, C-001\n';
  const t = [];
  t.push([parseEntries(recipe).map((e) => e.text).join('|'), 'First sentence.|Second sentence!|cell one|cell two']);
  const full = buildPacket({ ...base, mapText: okMap });
  t.push([full.ok, true]);
  t.push([full.ok && full.packet.includes('- Quote: Microsoft doesn’t block it.\n'), true]);
  t.push([full.ok && full.packet.includes('Recipe sha256: abc'), true]);
  t.push([buildPacket({ ...base, mapText: okMap.replace('4: none structural, C-001\n', '') }).ok, false]); // unmapped entry
  t.push([buildPacket({ ...base, mapText: okMap.replace('1: C-001', '1: C-009') }).ok, false]); // unknown claim ID
  t.push([buildPacket({ ...base, mapText: okMap.replace('1: C-001', '1: C-002') }).ok, false]); // NOT FOUND row
  t.push([buildPacket({ ...base, mapText: okMap + '5: none structural\n' }).ok, false]); // nonexistent entry
  t.push([buildPacket({ ...base, mapText: okMap.replace('pilot 3', 'pilot 9') }).ok, false]); // absent pilot item
  const declinedEv = evidence.replace('Outcome: PILOT RUN on a test Mac.', 'DECLINED 2026-01-01 (fixture)');
  t.push([buildPacket({ ...base, evidenceMd: declinedEv, mapText: okMap }).ok, false]); // pilot cited under the bare-DECLINED form 161.2-06 wrote
  const bad = t.filter(([got, want]) => got !== want);
  for (const [got, want] of bad) console.log(`FAIL: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
  console.log(`self-test: ${t.length - bad.length} passed, ${bad.length} failed`);
  return bad.length === 0;
}

function cli() {
  const [mode, recipePath, mapPath, outPath] = process.argv.slice(2);
  if (mode === '--self-test') return selfTest() ? 0 : 1;
  if (mode === 'entries' && recipePath) {
    for (const e of parseEntries(readFileSync(recipePath, 'utf8'))) console.log(`${e.n}\t${e.text}`);
    return 0;
  }
  if (mode === 'build' && recipePath && mapPath && outPath) {
    const bytes = readFileSync(recipePath);
    const r = buildPacket({
      recipeText: bytes.toString('utf8'),
      recipePath: recipePath.replace(/\\/g, '/'),
      recipeSha: createHash('sha256').update(bytes).digest('hex'),
      mapText: readFileSync(mapPath, 'utf8'),
      claimsMd: readFileSync(join(HERE, '161.2-CLAIMS.md'), 'utf8'),
      evidenceMd: readFileSync(join(HERE, '161.2-EVIDENCE.md'), 'utf8'),
    });
    if (!r.ok) {
      for (const e of r.errors) console.error(e);
      console.error(`refused: ${r.errors.length} errors, nothing written`);
      return 1;
    }
    writeFileSync(outPath, r.packet, 'utf8');
    console.log(`entries ${r.stats.entries}, mapped ${r.stats.mapped}, claim refs ${r.stats.refs}, unmapped 0`);
    return 0;
  }
  console.error('usage: --self-test | entries <recipe.md> | build <recipe.md> <map.txt> <packet.md>');
  return 2;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(cli()); // guarded so the edits-packet builder can import CHECKLIST
