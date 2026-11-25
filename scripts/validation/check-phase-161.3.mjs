#!/usr/bin/env node
// check-phase-161.3.mjs -- Phase 161.3 structural leaf (macOS Palo Alto GlobalProtect deployment recipe)
//
// Standalone and hand-written (D-19); it is not a copy of the 161.2 leaf. Node built-ins only. It launches
// no other process: every check is a static file read. It pins no line number and no file length. The v1.23
// apex is wired by Phase 167, which adds '161.3' to CHAIN_EXTRA; check-phase-159.mjs is not edited here.
//
// STRUCTURAL ONLY: it says nothing about whether the prose is true. The secrets check reports counts per
// rule and never the matched text.
//
// Checks, in run order:
//   V-161.3-FIXTURES       inline fixtures prove the decision-block parser rejects malformed blocks, the
//                          slug model, and that the secrets scanner fires and stays silent where it must
//   V-161.3-REGISTRY       exactly one RE-249 row (file, title, Guide, Draft or Approved equal to the
//                          frontmatter status) and a filename-map row for RE-249
//   V-161.3-FRONTMATTER    nine keys, fixed owner/type/platform/audience, 1 to 90 day review window,
//                          visible block equal to the frontmatter, exactly one H1 equal to the title
//   V-161.3-SUMMARY        the first H2 is "## Summary" and its first prose line opens "Following this recipe yields "
//   V-161.3-DECISIONBLOCK  every Ask-the-admin lead-in: one blank line, a Case 1 or Case 2 table with at least
//                          two data rows, resolving Case 1 branch links; block count at least minDecisionBlocks
//   V-161.3-ANCHORS        every relative link and fragment outside code fences resolves
//   V-161.3-NOTWIRED       none of the three barred hubs names the recipe filename
//   V-161.3-NOSECRETS      no host, IPv4 address, email, GUID, long hex run or certificate-subject shape in the
//                          whole recipe file, code fences included
//   V-161.3-HUBWIRING      each of the five D-19 surfaces names the recipe filename
//
// Usage: node scripts/validation/check-phase-161.3.mjs [--verbose]
// Exit code: 0 if every check passes or is skipped; 1 if any FAIL.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERBOSE = process.argv.slice(2).includes('--verbose');

function readFile(rel) {
  const abs = join(ROOT, rel);
  return existsSync(abs) ? readFileSync(abs, 'utf8').replace(/\r\n/g, '\n') : null;
}

// ── Config ────────────────────────────────────────────────────────────────────────────────────
// Task 2 of 161.3-02 raises minDecisionBlocks to the number of decision blocks the recipe carries.
const RECIPE = {
  id: 'RE-249',
  file: 'docs/recipes/15-mac-palo-alto-globalprotect-vpn.md',
  title: 'Mac with Palo Alto GlobalProtect: Intune Deployment with a Device Certificate',
  minDecisionBlocks: 8,
};
const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';
const BARRED_HUBS = ['docs/common-issues.md', 'docs/quick-ref-l1.md', 'docs/quick-ref-l2.md'];
const CASE1_HEADER = '| Option | When to choose | Consequence if wrong | Branch |';
const CASE2_HEADER = '| Option | When to choose | Recorded as |';
const ALLOWED_HOST_SUFFIXES = [
  'microsoft.com', 'microsoftonline.com', 'apple.com', 'paloaltonetworks.com', 'github.com', 'githubusercontent.com',
];
const FILE_EXTENSIONS = new Set([
  'plist', 'pkg', 'sh', 'md', 'app', 'yaml', 'dtd', 'mobileconfig', 'systemextension', 'txt', 'html', 'json', 'mjs',
]);
// The five surfaces that link the recipe (D-19). Each must contain the recipe filename.
const WIRING = [
  'docs/index.md',
  'docs/admin-setup-macos/00-overview.md',
  'docs/admin-setup-macos/03-configuration-profiles.md',
  'docs/admin-setup-macos/04-app-deployment.md',
  'docs/admin-setup-8021x/04-macos.md',
];
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];

// ── Markdown helpers ──────────────────────────────────────────────────────────────────────────
function fenceMask(lines) {
  const mask = new Array(lines.length).fill(false);
  let fence = null;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^ {0,3}(`{3,}|~{3,})/);
    if (!fence) { if (m) fence = m[1]; }
    else if (m && m[1][0] === fence[0] && m[1].length >= fence.length) fence = null;
    else mask[i] = true;
  }
  return mask;
}

// Minimal GitHub slug model: lowercase, delete every character outside [a-z0-9 _-], spaces to hyphens, no
// collapsing (a spaced em dash therefore yields a double hyphen). check-nav-hub-links.mjs holds the full model.
const stripHeadingText = (raw) => raw.replace(/\*\*/g, '').replace(/`/g, '').trim();
const githubSlug = (text) => text.toLowerCase().replace(/[^a-z0-9 _-]/g, '').replace(/ /g, '-');

function anchorSet(content) {
  const lines = content.split('\n');
  const mask = fenceMask(lines);
  const set = new Set();
  const seen = new Map();
  lines.forEach((line, i) => {
    if (mask[i]) return;
    for (const m of line.matchAll(/<a\s+id\s*=\s*"([A-Za-z0-9_-]+)"\s*>\s*<\/a>/g)) set.add(m[1]);
    const h = line.match(/^#{1,6}\s+(.*)$/);
    if (!h) return;
    const base = githubSlug(stripHeadingText(h[1]));
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    set.add(n === 0 ? base : base + '-' + n);
  });
  return set;
}

function frontmatter(content) {
  const m = content.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].trim();
  }
  return fm;
}

const splitRow = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());

// ── Decision-block parser ─────────────────────────────────────────────────────────────────────
// Returns { problems, count }. A block is an Ask-the-admin lead-in outside a fence.
function checkDecisionBlocks(content) {
  const lines = content.split('\n');
  const mask = fenceMask(lines);
  const anchors = anchorSet(content);
  const problems = [];
  let count = 0;
  for (let i = 0; i < lines.length; i++) {
    if (mask[i] || !/^> \*\*Ask the admin:\*\*/.test(lines[i])) continue;
    count++;
    const tag = 'block at lead-in #' + count;
    if (lines[i + 1] !== '') { problems.push(tag + ': the line after the lead-in is not blank'); continue; }
    const header = (lines[i + 2] ?? '').trim();
    if (header !== CASE1_HEADER && header !== CASE2_HEADER) {
      problems.push(tag + ': no Case 1 or Case 2 table follows the single blank line');
      continue;
    }
    const rows = [];
    for (let j = i + 4; j < lines.length && lines[j].startsWith('|'); j++) rows.push(lines[j]);
    if (!/^\|[\s:|-]+\|$/.test((lines[i + 3] ?? '').trim())) problems.push(tag + ': the header row has no separator row');
    if (rows.length < 2) problems.push(tag + ': fewer than two data rows');
    if (header === CASE1_HEADER) {
      rows.forEach((r, k) => {
        const branch = splitRow(r)[3] ?? '';
        const found = [...branch.matchAll(/\]\(#([^)\s]+)\)/g)];
        if (found.length === 0) problems.push(tag + ': Branch cell of data row ' + (k + 1) + ' holds no in-page link');
        for (const m of found) {
          if (!anchors.has(m[1])) problems.push(tag + ': Branch link #' + m[1] + ' resolves to no heading');
        }
      });
    }
  }
  return { problems, count };
}

// ── Secrets scanner (counts per rule, never the matched text) ─────────────────────────────────
function scanSecrets(text) {
  const c = { host: 0, ipv4: 0, email: 0, guid: 0, hex: 0, subject: 0 };
  for (const line of text.split('\n')) {
    // A designated-requirement line carries OID chains and subject.OU keys: skip rules (a) and (d) only.
    if (!line.includes('anchor apple')) {
      for (const [tok] of line.matchAll(/[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)+/g)) {
        const parts = tok.split('.');
        if (parts.every((p) => /^\d+$/.test(p))) {
          if (parts.length === 4 && parts.every((p) => Number(p) <= 255)) c.ipv4++;
          continue;
        }
        const lower = tok.toLowerCase();
        if (lower.startsWith('com.')) continue;
        const last = parts[parts.length - 1].toLowerCase();
        if (FILE_EXTENSIONS.has(last)) continue;
        if (/^[a-z]{2,}$/.test(last) && !ALLOWED_HOST_SUFFIXES.some((s) => lower === s || lower.endsWith('.' + s))) c.host++;
      }
      for (const [run] of line.matchAll(/\b[0-9a-fA-F]{16,}\b/g)) if (/\d/.test(run) && /[a-fA-F]/.test(run)) c.hex++;
    }
    c.email += (line.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g) ?? []).length;
    c.guid += (line.match(/\b[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}\b/g) ?? []).length;
    c.subject += (line.match(/\b(?:CN|OU|DC)=/g) ?? []).length;
  }
  return c;
}

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (name, fn) => CHECKS.push({ name, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

const recipeText = () => readFile(RECIPE.file);

// ── V-161.3-FIXTURES ──────────────────────────────────────────────────────────────────────────
check('V-161.3-FIXTURES: the decision-block parser rejects malformed blocks and the secrets scanner fires and stays silent where it must', () => {
  const problems = [];
  const lead = '> **Ask the admin:** Which one?';
  const doc = (...rest) => ['# T', '', '## Branch', '', ...rest].join('\n');
  const c2 = [lead, '', CASE2_HEADER, '|---|---|---|', '| a | b | c |', '| d | e | f |'];
  const c1 = (frag) => [lead, '', CASE1_HEADER, '|---|---|---|---|', '| a | b | c | [x](#' + frag + ') |', '| d | e | f | [y](#' + frag + ') |'];
  const expectProblems = (label, lines, want) => {
    const r = checkDecisionBlocks(doc(...lines));
    if ((r.problems.length > 0) !== want) problems.push('parser: ' + label + (want ? ' passed but should fail' : ' failed but should pass'));
  };
  expectProblems('good Case 2 block', c2, false);
  expectProblems('good Case 1 block', c1('branch'), false);
  expectProblems('missing blank line', [lead, CASE2_HEADER, '|---|---|---|', '| a | b | c |', '| d | e | f |'], true);
  expectProblems('blank line then prose', [lead, '', 'Some prose.', CASE2_HEADER, '|---|---|---|', '| a | b | c |', '| d | e | f |'], true);
  expectProblems('missing table', [lead, '', 'Then nothing.'], true);
  expectProblems('Case 1 dead branch', c1('no-such-heading'), true);
  expectProblems('Case 1 linkless Branch cell', [lead, '', CASE1_HEADER, '|---|---|---|---|', '| a | b | c | [x](#branch) |', '| d | e | f | no link here |'], true);
  expectProblems('one data row', [lead, '', CASE2_HEADER, '|---|---|---|', '| a | b | c |'], true);
  if (checkDecisionBlocks(doc('```', ...c2, '```')).count !== 0) problems.push('parser: a lead-in inside a fence was counted');

  if (githubSlug(stripHeadingText('A — B')) !== 'a--b') problems.push('slug: a spaced em dash did not give a double hyphen');
  if (githubSlug(stripHeadingText('Use `lipo` now')) !== 'use-lipo-now') problems.push('slug: inline code was not stripped');

  // Every secret-shaped and dotted-number fixture is assembled at run time, so no matching literal sits in this file.
  const dot = (...p) => p.join('.');
  const fires = {
    host: dot('portal', 'example', 'net'),
    ipv4: dot(192, 0, 2, 1),
    email: 'user' + '@' + dot('example', 'org'),
    guid: ['1a2b3c4d', '1a2b', '1a2b', '1a2b', '1a2b3c4d5e6f'].join('-'),
    hex: 'ab12'.repeat(10),
    subject: 'C' + 'N' + '=' + 'x',
  };
  for (const [rule, sample] of Object.entries(fires)) {
    if (scanSecrets('Use ' + sample + ' here.')[rule] < 1) problems.push('secrets: rule ' + rule + ' did not fire');
  }
  const silent = {
    'a com.-prefixed bundle ID': dot('com', 'paloaltonetworks', 'GlobalProtect', 'client', 'extension'),
    'an allowlisted documentation host': dot('learn', 'microsoft', 'com'),
    'an OID chain': dot(1, 2, 840, 113635, 100, 6, 1, 9),
    'uninstall_gp.sh': 'uninstall_gp' + '.sh',
    'GlobalProtect.app': 'GlobalProtect' + '.app',
    'a version string': '6.2.8-431',
    'a designated-requirement line': 'anchor apple generic and certificate leaf[subject' + '.OU] = ABCDE12345 and ' + dot(1, 2, 840, 113635, 100, 6, 1, 9),
  };
  for (const [label, sample] of Object.entries(silent)) {
    const r = scanSecrets('Use ' + sample + ' here.');
    const total = Object.values(r).reduce((a, b) => a + b, 0);
    if (total !== 0) problems.push('secrets: not silent on ' + label);
  }
  return problems.length ? bad(problems) : ok('8 parser cases, 2 slug cases, 6 secret rules fire, 7 benign shapes stay silent');
});

// ── V-161.3-REGISTRY ──────────────────────────────────────────────────────────────────────────
check('V-161.3-REGISTRY: one exact RE-249 row, Draft or Approved equal to the frontmatter status, and a filename-map row', () => {
  const reg = readFile(RE_INDEX);
  const text = recipeText();
  if (!reg || !text) return bad(['registry or recipe file missing']);
  const rows = reg.split('\n').filter((l) => l.startsWith('| ' + RECIPE.id + ' |'));
  if (rows.length !== 1) return bad(['expected exactly one ' + RECIPE.id + ' row, found ' + rows.length]);
  const [id, path, title, type, status] = splitRow(rows[0]);
  const fm = frontmatter(text);
  const problems = [];
  if (path !== RECIPE.file) problems.push('registry path differs');
  if (title !== RECIPE.title) problems.push('registry title differs');
  if (type !== 'Guide') problems.push('registry doc type is not Guide');
  if (!['Draft', 'Approved'].includes(status)) problems.push('registry status is not Draft or Approved');
  if (!fm || fm.status !== status) problems.push('registry status differs from the frontmatter status');
  if (id !== RECIPE.id) problems.push('registry id differs');
  const map = readFile(FILENAME_MAP);
  if (!map || !map.split('\n').some((l) => l.startsWith('| ' + RECIPE.id + ' |'))) problems.push('filename map has no ' + RECIPE.id + ' row');
  return problems.length ? bad(problems) : ok(RECIPE.id + ' row exact, status ' + status + ', filename-map row present');
});

// ── V-161.3-FRONTMATTER ───────────────────────────────────────────────────────────────────────
check('V-161.3-FRONTMATTER: nine keys, fixed fields, 1 to 90 day review window, visible block and one H1 agree', () => {
  const text = recipeText();
  const fm = text && frontmatter(text);
  if (!fm) return bad(['recipe missing or has no frontmatter']);
  const problems = [];
  const keys = Object.keys(fm);
  if (keys.length !== FM_KEYS.length || FM_KEYS.some((k) => !(k in fm))) problems.push('frontmatter keys are not exactly the nine required keys');
  if (fm.doc_id !== RECIPE.id) problems.push('doc_id is not ' + RECIPE.id);
  if (fm.owner !== 'Intune Admin Lead') problems.push('owner differs');
  if (fm.doc_type !== 'Guide') problems.push('doc_type is not Guide');
  if (fm.platform !== 'macOS') problems.push('platform is not macOS');
  if (fm.audience !== 'admin') problems.push('audience is not admin');
  const days = (Date.parse(fm.review_by) - Date.parse(fm.last_verified)) / 86400000;
  if (!(days >= 1 && days <= 90)) problems.push('review_by minus last_verified is ' + days + ' days, expected 1 to 90');
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^\n+/, '');
  const block = '**Platform:** ' + fm.platform + ' · **Doc Type:** ' + fm.doc_type + ' · **Doc ID:** ' + fm.doc_id + ' · **Status:** ' + fm.status;
  if (body.split('\n')[0] !== block) problems.push('the visible block is not the line built from the frontmatter');
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const h1 = lines.filter((l, i) => !mask[i] && /^# /.test(l));
  if (h1.length !== 1 || h1[0] !== '# ' + RECIPE.title) problems.push('expected exactly one H1 equal to the title, found ' + h1.length);
  return problems.length ? bad(problems) : ok('nine keys, window ' + days + ' days, visible block and H1 agree');
});

// ── V-161.3-SUMMARY ───────────────────────────────────────────────────────────────────────────
check('V-161.3-SUMMARY: the first H2 is "## Summary" and its first prose line opens "Following this recipe yields "', () => {
  const text = recipeText();
  if (!text) return bad(['recipe missing']);
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const h2 = lines.findIndex((l, i) => !mask[i] && /^## /.test(l));
  if (h2 < 0 || lines[h2] !== '## Summary') return bad(['the first H2 outside fences is not "## Summary"']);
  const first = lines.slice(h2 + 1).find((l) => l.trim() !== '');
  if (!first || !first.startsWith('Following this recipe yields ')) return bad(['the first Summary line does not open "Following this recipe yields "']);
  return ok('Summary first, opening sentence form holds');
});

// ── V-161.3-DECISIONBLOCK ─────────────────────────────────────────────────────────────────────
check('V-161.3-DECISIONBLOCK: every Ask-the-admin lead-in has one blank line and a valid table; block count meets the minimum', () => {
  const text = recipeText();
  if (!text) return bad(['recipe missing']);
  const { problems, count } = checkDecisionBlocks(text);
  if (count < RECIPE.minDecisionBlocks) problems.push(count + ' block(s), minimum ' + RECIPE.minDecisionBlocks);
  return problems.length ? bad(problems) : ok(count + ' decision block(s), minimum ' + RECIPE.minDecisionBlocks);
});

// ── V-161.3-ANCHORS ───────────────────────────────────────────────────────────────────────────
check('V-161.3-ANCHORS: every relative link and fragment outside code fences resolves', () => {
  const text = recipeText();
  if (!text) return bad(['recipe missing']);
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const own = anchorSet(text);
  const cache = new Map();
  const problems = [];
  let n = 0;
  lines.forEach((raw, i) => {
    if (mask[i]) return;
    const line = raw.replace(/`[^`]*`/g, '');
    for (const m of line.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const target = m[1];
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue;
      n++;
      const [pathPart, frag] = target.split('#');
      let anchors = own;
      if (pathPart) {
        const rel = join(dirname(RECIPE.file), pathPart).replace(/\\/g, '/');
        if (!existsSync(join(ROOT, rel))) { problems.push('line ' + (i + 1) + ': ' + pathPart + ' does not exist'); continue; }
        if (!frag) continue;
        if (!rel.endsWith('.md')) continue;
        if (!cache.has(rel)) cache.set(rel, anchorSet(readFile(rel)));
        anchors = cache.get(rel);
      }
      if (frag && !anchors.has(frag)) problems.push('line ' + (i + 1) + ': fragment #' + frag + ' resolves to no heading');
    }
  });
  return problems.length ? bad(problems) : ok(n + ' relative link(s) resolve');
});

// ── V-161.3-NOTWIRED ──────────────────────────────────────────────────────────────────────────
check('V-161.3-NOTWIRED: none of the three barred hubs names the recipe filename', () => {
  const name = RECIPE.file.split('/').pop();
  const problems = [];
  for (const hub of BARRED_HUBS) {
    const t = readFile(hub);
    if (t === null) problems.push(hub + ' missing');
    else if (t.includes(name)) problems.push(hub + ' names ' + name);
  }
  return problems.length ? bad(problems) : ok(BARRED_HUBS.length + ' barred hubs name no recipe');
});

// ── V-161.3-NOSECRETS ─────────────────────────────────────────────────────────────────────────
check('V-161.3-NOSECRETS: no host, IPv4, email, GUID, long hex run or certificate-subject shape in the recipe file', () => {
  const text = recipeText();
  if (!text) return bad(['recipe missing']);
  const c = scanSecrets(text);
  const hits = Object.entries(c).filter(([, v]) => v > 0).map(([k, v]) => k + '=' + v);
  return hits.length ? bad(['secret-shaped strings found (counts only): ' + hits.join(', ')]) : ok('0 hits across 6 rules, code fences included');
});

// ── V-161.3-HUBWIRING ─────────────────────────────────────────────────────────────────────────
check('V-161.3-HUBWIRING: each of the five wiring surfaces names the recipe filename', () => {
  const name = RECIPE.file.split('/').pop();
  const problems = WIRING.filter((f) => !(readFile(f) ?? '').includes(name)).map((f) => f + ' does not name ' + name);
  return problems.length ? bad(problems) : ok(WIRING.length + ' surfaces name the recipe');
});

// ── Run ───────────────────────────────────────────────────────────────────────────────────────
let pass = 0, fail = 0, skip = 0;
for (const { name, fn } of CHECKS) {
  let r;
  try { r = fn(); } catch (e) { r = { pass: false, detail: 'threw: ' + e.message }; }
  if (r.skipped) skip++;
  else if (r.pass) pass++;
  else fail++;
  console.log((r.skipped ? 'SKIP' : r.pass ? 'PASS' : 'FAIL') + '  ' + name);
  if (VERBOSE || !r.pass) console.log('      ' + r.detail);
}
console.log('Result: ' + pass + ' PASS, ' + fail + ' FAIL, ' + skip + ' SKIPPED');
process.exit(fail > 0 ? 1 : 0);
