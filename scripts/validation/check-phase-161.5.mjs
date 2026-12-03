#!/usr/bin/env node
// check-phase-161.5.mjs -- Phase 161.5 structural leaf (macOS Microsoft Defender for Endpoint documents)
//
// Standalone and hand-written from check-phase-161.3.mjs (D-17). Node built-ins only. It launches no other
// process: every check is a static file read. It pins no line number and no file length. The v1.23 apex is
// wired by Phase 167, which adds '161.5' to CHAIN_EXTRA; check-phase-159.mjs is not edited here.
//
// STRUCTURAL ONLY: it says nothing about whether the prose is true. The secrets check reports counts per
// rule and the relative paths of offending files, and never the matched text.
//
// Checks, in run order:
//   V-161.5-FIXTURES       inline fixtures prove the decision-block parser rejects malformed blocks, the slug
//                          model, and that each secrets rule fires and stays silent where it must
//   V-161.5-REGISTRY       for each DOCS entry: exactly one registry row (file, title, Guide, Draft or Approved
//                          equal to the frontmatter status) and a filename-map row
//   V-161.5-FRONTMATTER    nine keys, fixed owner/type/platform/audience, 1 to 90 day review window,
//                          visible block equal to the frontmatter, exactly one H1 equal to the title
//   V-161.5-SUMMARY        the first H2 is "## Summary"; where summaryOpening is set, its first prose line opens so
//   V-161.5-DECISIONBLOCK  every Ask-the-admin lead-in: one blank line, a Case 1 or Case 2 table with at least
//                          two data rows, resolving Case 1 branch links; block count at least minDecisionBlocks
//   V-161.5-NOTWIRED       none of the three barred hubs names a DOCS filename
//   V-161.5-NOSECRETS      D-17 guard over docs/ and the phase directory: FIELD, FILENAME and GUID rules, with
//                          every GUID in the saved sources/ read at run time as the allowlist
//   V-161.5-HUBWIRING      each (surface, filename) pair in WIRING holds: index and macOS overview name both
//                          documents, recipes 14 and 15 name recipe 17, recipe 17 names guide 13, guide 13
//                          names recipes 14, 15 and 17
//
// Usage: node scripts/validation/check-phase-161.5.mjs [--verbose]
// Exit code: 0 if every check passes; 1 if any FAIL.

import { readFileSync, existsSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve, relative, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERBOSE = process.argv.slice(2).includes('--verbose');

function readFile(rel) {
  const abs = join(ROOT, rel);
  return existsSync(abs) ? readFileSync(abs, 'utf8').replace(/\r\n/g, '\n') : null;
}

// ── Config ────────────────────────────────────────────────────────────────────────────────────
const DOCS = [
  {
    id: 'RE-251',
    file: 'docs/recipes/17-mac-defender-for-endpoint.md',
    title: 'Mac with Microsoft Defender for Endpoint: Intune Onboarding',
    summaryOpening: 'Following this recipe yields ',
    minDecisionBlocks: 5,
  },
  {
    id: 'RE-252',
    file: 'docs/admin-setup-macos/13-defender-for-endpoint-configuration.md',
    title: 'macOS Microsoft Defender for Endpoint Configuration',
    minDecisionBlocks: 0,
  },
];
const RECIPE17 = '17-mac-defender-for-endpoint.md';
const GUIDE13 = '13-defender-for-endpoint-configuration.md';
const WIRING = [
  ['docs/index.md', RECIPE17], ['docs/index.md', GUIDE13],
  ['docs/admin-setup-macos/00-overview.md', RECIPE17], ['docs/admin-setup-macos/00-overview.md', GUIDE13],
  ['docs/recipes/14-mac-sentinelone-agent.md', RECIPE17],
  ['docs/recipes/15-mac-palo-alto-globalprotect-vpn.md', RECIPE17],
  ['docs/recipes/' + RECIPE17, GUIDE13],
  ['docs/admin-setup-macos/' + GUIDE13, '14-mac-sentinelone-agent.md'],
  ['docs/admin-setup-macos/' + GUIDE13, '15-mac-palo-alto-globalprotect-vpn.md'],
  ['docs/admin-setup-macos/' + GUIDE13, RECIPE17],
];
const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';
const BARRED_HUBS = ['docs/common-issues.md', 'docs/quick-ref-l1.md', 'docs/quick-ref-l2.md'];
const CASE1_HEADER = '| Option | When to choose | Consequence if wrong | Branch |';
const CASE2_HEADER = '| Option | When to choose | Recorded as |';
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];

// Phase 167 archives phase directories, so the phase directory is resolved at run time from two places (D-22).
const PHASE_NAME = '161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu';
const PHASE_DIR_CANDIDATES = [
  '.planning/phases/' + PHASE_NAME,
  '.planning/milestones/v1.23-phases/' + PHASE_NAME,
];
const PHASE_DIR = PHASE_DIR_CANDIDATES.find((d) => existsSync(join(ROOT, d))) ?? null;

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

// ── NOSECRETS rules (D-17; counts and paths only, never the matched text) ─────────────────────
// Every pattern is assembled from pieces, so this file holds no GUID, no long hex run and no onboarding file name.
const HEX = '[0-9a-fA-F]';
const GUID_SRC = HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + GUID_SRC + '(?![0-9A-Za-z])', 'g');
const FIELD_RE = new RegExp(
  '\\b(?:org_id|edr_machine_id|machine_guid)\\b[^A-Za-z0-9]{0,100}(' + GUID_SRC + '|' + HEX + '{32,})(?![0-9A-Za-z])', 'g');
const NAME_STEMS = [['Windows', 'Defender', 'ATP', 'Onboarding'].join('').toLowerCase(), ['off', 'boarding'].join('')];
const SKIP_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.ico', '.zip', '.gz', '.7z', '.tar', '.docx', '.pdf']);

// Every upper-cased GUID in the saved sources/ files: Microsoft's sample UUIDs, which RESEARCH and the fact-check
// packet quote (PT-2). Read at run time, so this file holds no literal.
function allowlist() {
  const set = new Set();
  if (!PHASE_DIR) return set;
  const dir = join(ROOT, PHASE_DIR, 'sources');
  if (!existsSync(dir)) return set;
  for (const f of walk(dir, [])) {
    if (SKIP_EXT.has(extname(f).toLowerCase())) continue;
    for (const m of readFileSync(f, 'utf8').matchAll(GUID_RE)) set.add(m[0].toUpperCase());
  }
  return set;
}

function scanField(text, allow) {
  let n = 0;
  for (const m of text.matchAll(FIELD_RE)) if (!allow.has(m[1].toUpperCase())) n++;
  return n;
}
function scanGuid(text, allow) {
  let n = 0;
  for (const m of text.matchAll(GUID_RE)) if (!allow.has(m[0].toUpperCase())) n++;
  return n;
}
// The off-boarding stem spares .md names: a runbook may use the word; Microsoft's package is not expected to be Markdown [ASSUMED] (999.13 PT-8).
function fileNameHit(base) {
  const b = base.toLowerCase();
  return b.includes(NAME_STEMS[0]) || (b.includes(NAME_STEMS[1]) && extname(base).toLowerCase() !== '.md');
}

function walk(absDir, out) {
  for (const name of readdirSync(absDir)) {
    const abs = join(absDir, name);
    const st = statSync(abs);
    if (st.isDirectory()) walk(abs, out);
    else if (st.isFile()) out.push(abs);
  }
  return out;
}
const rel = (abs) => relative(ROOT, abs).split('\\').join('/');

// The GUID rule skips these phase-directory subtrees: they quote Microsoft's samples and saved evidence.
const GUID_SKIP_DIRS = new Set(['sources', 'factcheck', 'discuss']);
// Every file under docsAbs and phaseAbs, plus the subset the GUID rule covers: the two documents (docFiles) and
// the phase-directory files outside GUID_SKIP_DIRS.
function collect(docsAbs, phaseAbs, docFiles) {
  const guidFiles = new Set(docFiles);
  const phaseFiles = walk(phaseAbs, []);
  for (const f of phaseFiles) if (!GUID_SKIP_DIRS.has(relative(phaseAbs, f).split(/[\\/]/)[0])) guidFiles.add(f);
  return { files: [...walk(docsAbs, []), ...phaseFiles], guidFiles };
}
// The file-name rule runs on every path before the binary skip (PT-1); only the content read skips binaries.
function scanFiles(files, guidFiles, allow) {
  const count = { FIELD: 0, FILENAME: 0, GUID: 0 };
  const paths = new Set();
  for (const f of files) {
    if (fileNameHit(basename(f))) { count.FILENAME++; paths.add(rel(f)); }
    if (SKIP_EXT.has(extname(f).toLowerCase())) continue;
    const text = readFileSync(f, 'utf8');
    const nf = scanField(text, allow);
    const ng = guidFiles.has(f) ? scanGuid(text, allow) : 0;
    count.FIELD += nf;
    count.GUID += ng;
    if (nf + ng > 0) paths.add(rel(f));
  }
  return { count, paths };
}

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (name, fn) => CHECKS.push({ name, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.5-FIXTURES ──────────────────────────────────────────────────────────────────────────
check('V-161.5-FIXTURES: the decision-block parser rejects malformed blocks and each secrets rule fires and stays silent where it must', () => {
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
  // Three data rows, so only the separator rule (not the two-data-row rule) can fail this table.
  expectProblems('no separator row', [lead, '', CASE2_HEADER, '| a | b | c |', '| d | e | f |', '| g | h | i |'], true);
  if (checkDecisionBlocks(doc('```', ...c2, '```')).count !== 0) problems.push('parser: a lead-in inside a fence was counted');

  if (githubSlug(stripHeadingText('A — B')) !== 'a--b') problems.push('slug: a spaced em dash did not give a double hyphen');
  if (githubSlug(stripHeadingText('Use `lipo` now')) !== 'use-lipo-now') problems.push('slug: inline code was not stripped');

  const allow = allowlist();
  if (allow.size === 0) problems.push('allowlist: no GUID read from the saved sources');
  const inList = [...allow][0] ?? '';
  const fresh = ['1a2b3c4d', '1a2b', '1a2b', '1a2b', '1a2b3c4d5e6f'].join('-');
  const longHex = 'ab12'.repeat(10);
  const padded = 'org_id'.padEnd(44) + ': "' + fresh + '"';
  const fires = {
    'FIELD: org_id plus a GUID': scanField('org_id ' + fresh, allow),
    'FIELD: a line in the sample layout': scanField(padded, allow),
    'FIELD: edr_machine_id plus a 40-character hex run': scanField('edr_machine_id: ' + longHex, allow),
    'GUID: a GUID outside the allowlist': scanGuid('Use ' + fresh + ' here.', allow),
  };
  for (const [label, n] of Object.entries(fires)) if (n < 1) problems.push('secrets: ' + label + ' did not fire');
  const quiet = {
    'FIELD: org_id plus the word unavailable': scanField('org_id : unavailable', allow),
    'FIELD: machine_guid plus an allowlisted GUID': inList ? scanField('machine_guid ' + inList, allow) : 1,
    'GUID: an allowlisted GUID': inList ? scanGuid('Use ' + inList + ' here.', allow) : 1,
    'FIELD: a short hex run': scanField('org_id ' + 'ab12'.repeat(4), allow),
  };
  for (const [label, n] of Object.entries(quiet)) if (n !== 0) problems.push('secrets: ' + label + ' did not stay silent');
  const gateway = 'Gateway' + ['Windows', 'Defender', 'ATP', 'Onboarding'].join('') + 'Package.zip';
  if (!fileNameHit(gateway)) problems.push('secrets: FILENAME did not fire on the gateway onboarding package name');
  if (!fileNameHit('x-' + ['Off', 'boarding'].join('') + '.xml')) problems.push('secrets: FILENAME did not fire on an off-boarding basename');
  if (fileNameHit('161.5-src-ms-mde-offboard.md')) problems.push('secrets: FILENAME fired on the saved offboard source');
  if (fileNameHit('mac-' + ['off', 'boarding'].join('') + '-runbook.md')) problems.push('secrets: FILENAME fired on a .md off-boarding document name');
  if (!fileNameHit(['Windows', 'Defender', 'ATP', 'Onboarding'].join('') + '-notes.md')) problems.push('secrets: FILENAME did not fire on a .md onboarding name');

  // The real scan path (collect + scanFiles) over a temp tree: a binary-extension onboarding name must be flagged
  // (PT-1), and a prose identifier must be flagged in the phase directory but not under sources/ (PT-2).
  const tmp = mkdtempSync(join(tmpdir(), 'check-1615-'));
  try {
    const docsT = join(tmp, 'docs'), phaseT = join(tmp, 'phase');
    for (const d of [docsT, join(phaseT, 'sources')]) mkdirSync(d, { recursive: true });
    writeFileSync(join(docsT, gateway), 'x');
    writeFileSync(join(phaseT, 'note.md'), 'The org ID was ' + fresh + ' on the pilot Mac.\n');
    writeFileSync(join(phaseT, 'sources', 'sample.md'), 'Sample ' + fresh + '\n');
    const c = collect(docsT, phaseT, []);
    const r = scanFiles(c.files, c.guidFiles, allow);
    if (r.count.FILENAME !== 1) problems.push('secrets: the real scan path did not flag the .zip onboarding name once (got ' + r.count.FILENAME + ')');
    if (r.count.GUID !== 1) problems.push('secrets: the phase-directory GUID scan did not flag exactly the prose identifier outside sources/ (got ' + r.count.GUID + ')');
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  return problems.length ? bad(problems) : ok('10 parser cases, 2 slug cases, allowlist of ' + allow.size + ', 4 rules fire, 4 stay silent, 5 file-name cases, real scan path 2 cases');
});

// ── V-161.5-REGISTRY ──────────────────────────────────────────────────────────────────────────
check('V-161.5-REGISTRY: one exact registry row per document, Draft or Approved equal to the frontmatter status, and a filename-map row', () => {
  const reg = readFile(RE_INDEX);
  const map = readFile(FILENAME_MAP);
  if (!reg || !map) return bad(['registry or filename map missing']);
  const problems = [];
  const done = [];
  for (const d of DOCS) {
    const text = readFile(d.file);
    if (!text) { problems.push(d.file + ' missing'); continue; }
    const rows = reg.split('\n').filter((l) => l.startsWith('| ' + d.id + ' |'));
    if (rows.length !== 1) { problems.push('expected exactly one ' + d.id + ' row, found ' + rows.length); continue; }
    const [id, path, title, type, status] = splitRow(rows[0]);
    const fm = frontmatter(text);
    if (path !== d.file) problems.push(d.id + ': registry path differs');
    if (title !== d.title) problems.push(d.id + ': registry title differs');
    if (type !== 'Guide') problems.push(d.id + ': registry doc type is not Guide');
    if (!['Draft', 'Approved'].includes(status)) problems.push(d.id + ': registry status is not Draft or Approved');
    if (!fm || fm.status !== status) problems.push(d.id + ': registry status differs from the frontmatter status');
    if (id !== d.id) problems.push(d.id + ': registry id differs');
    if (!map.split('\n').some((l) => l.startsWith('| ' + d.id + ' |'))) problems.push('filename map has no ' + d.id + ' row');
    done.push(d.id + ' ' + status);
  }
  return problems.length ? bad(problems) : ok(done.join(', ') + '; filename-map rows present');
});

// ── V-161.5-FRONTMATTER ───────────────────────────────────────────────────────────────────────
check('V-161.5-FRONTMATTER: nine keys, fixed fields, 1 to 90 day review window, visible block and one H1 agree', () => {
  const problems = [];
  const done = [];
  for (const d of DOCS) {
    const text = readFile(d.file);
    const fm = text && frontmatter(text);
    if (!fm) { problems.push(d.id + ': file missing or has no frontmatter'); continue; }
    const keys = Object.keys(fm);
    if (keys.length !== FM_KEYS.length || FM_KEYS.some((k) => !(k in fm))) problems.push(d.id + ': frontmatter keys are not exactly the nine required keys');
    if (fm.doc_id !== d.id) problems.push(d.id + ': doc_id differs');
    if (fm.owner !== 'Intune Admin Lead') problems.push(d.id + ': owner differs');
    if (fm.doc_type !== 'Guide') problems.push(d.id + ': doc_type is not Guide');
    if (fm.platform !== 'macOS') problems.push(d.id + ': platform is not macOS');
    if (fm.audience !== 'admin') problems.push(d.id + ': audience is not admin');
    const days = (Date.parse(fm.review_by) - Date.parse(fm.last_verified)) / 86400000;
    if (!(days >= 1 && days <= 90)) problems.push(d.id + ': review_by minus last_verified is ' + days + ' days, expected 1 to 90');
    const body = text.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^\n+/, '');
    const block = '**Platform:** ' + fm.platform + ' · **Doc Type:** ' + fm.doc_type + ' · **Doc ID:** ' + fm.doc_id + ' · **Status:** ' + fm.status;
    if (body.split('\n')[0] !== block) problems.push(d.id + ': the visible block is not the line built from the frontmatter');
    const lines = text.split('\n');
    const mask = fenceMask(lines);
    const h1 = lines.filter((l, i) => !mask[i] && /^# /.test(l));
    if (h1.length !== 1 || h1[0] !== '# ' + d.title) problems.push(d.id + ': expected exactly one H1 equal to the title, found ' + h1.length);
    done.push(d.id + ' window ' + days + ' days');
  }
  return problems.length ? bad(problems) : ok(done.join(', ') + '; visible block and H1 agree');
});

// ── V-161.5-SUMMARY ───────────────────────────────────────────────────────────────────────────
check('V-161.5-SUMMARY: the first H2 is "## Summary" and, where required, its first prose line opens as specified', () => {
  const problems = [];
  for (const d of DOCS) {
    const text = readFile(d.file);
    if (!text) { problems.push(d.id + ': file missing'); continue; }
    const lines = text.split('\n');
    const mask = fenceMask(lines);
    const h2 = lines.findIndex((l, i) => !mask[i] && /^## /.test(l));
    if (h2 < 0 || lines[h2] !== '## Summary') { problems.push(d.id + ': the first H2 outside fences is not "## Summary"'); continue; }
    if (d.summaryOpening) {
      const first = lines.slice(h2 + 1).find((l) => l.trim() !== '');
      if (!first || !first.startsWith(d.summaryOpening)) problems.push(d.id + ': the first Summary line does not open "' + d.summaryOpening + '"');
    }
  }
  return problems.length ? bad(problems) : ok('Summary first in ' + DOCS.length + ' document(s), opening form holds');
});

// ── V-161.5-DECISIONBLOCK ─────────────────────────────────────────────────────────────────────
check('V-161.5-DECISIONBLOCK: every Ask-the-admin lead-in has one blank line and a valid table; block count meets the minimum', () => {
  const problems = [];
  const done = [];
  for (const d of DOCS) {
    const text = readFile(d.file);
    if (!text) { problems.push(d.id + ': file missing'); continue; }
    const r = checkDecisionBlocks(text);
    for (const p of r.problems) problems.push(d.id + ': ' + p);
    if (r.count < d.minDecisionBlocks) problems.push(d.id + ': ' + r.count + ' block(s), minimum ' + d.minDecisionBlocks);
    done.push(d.id + ' ' + r.count + ' block(s), minimum ' + d.minDecisionBlocks);
  }
  return problems.length ? bad(problems) : ok(done.join('; '));
});

// ── V-161.5-NOTWIRED ──────────────────────────────────────────────────────────────────────────
check('V-161.5-NOTWIRED: none of the three barred hubs names a document filename', () => {
  const problems = [];
  for (const hub of BARRED_HUBS) {
    const t = readFile(hub);
    if (t === null) { problems.push(hub + ' missing'); continue; }
    for (const d of DOCS) {
      const name = d.file.split('/').pop();
      if (t.includes(name)) problems.push(hub + ' names ' + name);
    }
  }
  return problems.length ? bad(problems) : ok(BARRED_HUBS.length + ' barred hubs name none of ' + DOCS.length + ' document(s)');
});

// ── V-161.5-NOSECRETS ─────────────────────────────────────────────────────────────────────────
check('V-161.5-NOSECRETS: no organization or machine identifier value, onboarding file name or stray GUID in docs/ or the phase directory', () => {
  if (!PHASE_DIR) return bad(['phase directory not found at either ' + PHASE_DIR_CANDIDATES.join(' or ')]);
  const allow = allowlist();
  if (allow.size === 0) return bad(['the GUID allowlist read empty from ' + PHASE_DIR + '/sources']);
  const docAbs = DOCS.map((d) => join(ROOT, d.file)).filter((f) => existsSync(f));
  const { files, guidFiles } = collect(join(ROOT, 'docs'), join(ROOT, PHASE_DIR), docAbs);
  const { count, paths } = scanFiles(files, guidFiles, allow);
  const hits = Object.entries(count).filter(([, v]) => v > 0).map(([k, v]) => k + '=' + v);
  if (hits.length) return bad(['hits (counts only): ' + hits.join(', ') + '; files: ' + [...paths].join(', ')]);
  return ok('FIELD 0, FILENAME 0, GUID 0 across ' + files.length + ' files (GUID rule on ' + guidFiles.size + '); allowlist ' + allow.size + '; phase directory ' + PHASE_DIR);
});

// ── V-161.5-HUBWIRING ─────────────────────────────────────────────────────────────────────────
check('V-161.5-HUBWIRING: every (surface, filename) wiring pair holds, so a dropped link fails the leaf', () => {
  const problems = WIRING.filter(([f, name]) => !(readFile(f) ?? '').includes(name)).map(([f, name]) => f + ' does not name ' + name);
  return problems.length ? bad(problems) : ok(WIRING.length + ' wiring pairs hold');
});

// ── Run ───────────────────────────────────────────────────────────────────────────────────────
let pass = 0, fail = 0;
for (const { name, fn } of CHECKS) {
  let r;
  try { r = fn(); } catch (e) { r = { pass: false, detail: 'threw: ' + e.message }; }
  if (r.pass) pass++;
  else fail++;
  console.log((r.pass ? 'PASS' : 'FAIL') + '  ' + name);
  if (VERBOSE || !r.pass) console.log('      ' + r.detail);
}
// SKIPPED stays in the Result line: every leaf prints this format and the Phase 167 needle reads it.
console.log('Result: ' + pass + ' PASS, ' + fail + ' FAIL, 0 SKIPPED');
process.exit(fail > 0 ? 1 : 0);
