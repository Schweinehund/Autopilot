#!/usr/bin/env node
// check-phase-161.6.mjs -- Phase 161.6 structural leaf (macOS declarative software update recipe 18, RE-253)
//
// Standalone and hand-written from check-phase-161.5.mjs (D-23). Node built-ins only. It launches no other
// process: every check is a static file read. It pins no line number and no file length. The v1.23 apex is
// wired by Phase 167, which adds '161.6' to CHAIN_EXTRA; check-phase-159.mjs is not edited here.
//
// STRUCTURAL ONLY: it says nothing about whether the prose is true. The secrets check reports counts per
// rule and the relative paths of offending files, and never the matched text.
//
// Checks, in run order:
//   V-161.6-FIXTURES            inline fixtures prove the decision-block parser rejects malformed blocks, the identifier
//                               rules fire and stay silent where they must, linkHolds resolves exact paths, and
//                               registryCounts reads the registry the way the generator does
//   V-161.6-REGISTRY            one exact RE-253 registry row (Draft or Approved equal to the frontmatter status), a
//                               filename-map row, and both pipeline canaries equal to the registry's live counts
//                               (rows and Approved counted with the generator's row filter and column split)
//   V-161.6-FRONTMATTER-SUMMARY nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first
//   V-161.6-DECISIONBLOCK       every Ask-the-admin lead-in: one blank line and a valid table; count meets the floor;
//                               no blockquote line mentions ask the admin in any other spelling
//   V-161.6-WIRING              each (surface, path) pair holds as a resolving markdown link and the three barred hubs
//                               name nothing
//   V-161.6-NOSECRETS           GUID and field-anchored serial rules over recipe 18 and the phase directory; the
//                               GUID allowlist size is pinned; files that start with the FF FE byte order mark are
//                               decoded as UTF-16LE
//
// Usage: node scripts/validation/check-phase-161.6.mjs [--verbose]
// Exit code: 0 if every check passes; 1 if any FAIL.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERBOSE = process.argv.slice(2).includes('--verbose');

// A file is UTF-16LE when it starts with the FF FE byte order mark, else UTF-8 (PT-7).
function decode(buf) {
  return buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8');
}

function readFile(rel) {
  const abs = join(ROOT, rel);
  return existsSync(abs) ? decode(readFileSync(abs)).replace(/\r\n/g, '\n') : null;
}

// ── Config ────────────────────────────────────────────────────────────────────────────────────
const DOC = {
  id: 'RE-253',
  file: 'docs/recipes/18-mac-ddm-software-updates.md',
  title: 'Mac with Declarative Software Updates: Intune Enforcement and Settings',
  summaryOpening: 'Following this recipe yields ',
  minDecisionBlocks: 7,
};
// [surface, repo-relative path the surface must link to]
const WIRING = [
  [DOC.file, 'docs/recipes/05-enterprise-update-plan.md'],
  [DOC.file, 'docs/operations/patch-management/02-macos-update-enforcement.md'],
  ['docs/recipes/05-enterprise-update-plan.md', DOC.file],
  ['docs/operations/patch-management/02-macos-update-enforcement.md', DOC.file],
  ['docs/index.md', DOC.file],
  ['docs/admin-setup-macos/00-overview.md', DOC.file],
  ['docs/operations/patch-management/00-overview.md', DOC.file],
  ['docs/operations/drift-migration/02-macos-drift-detection.md', DOC.file],
];
const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';
const MAP_SCRIPT = 'scripts/pipeline/build-filename-map.mjs';
const BUNDLE_SCRIPT = 'scripts/pipeline/build-publish-bundle.mjs';
const BARRED_HUBS = ['docs/common-issues.md', 'docs/quick-ref-l1.md', 'docs/quick-ref-l2.md'];
const CASE1_HEADER = '| Option | When to choose | Consequence if wrong | Branch |';
const CASE2_HEADER = '| Option | When to choose | Recorded as |';
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];

// Phase 167 archives phase directories, so the phase directory is resolved at run time from two places.
const PHASE_NAME = '161.6-macos-software-update-enforcement-recipe-using-declarative-d';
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

// Minimal GitHub slug model: lowercase, delete every character outside [a-z0-9 _-], spaces to hyphens.
const githubSlug = (text) => text.replace(/\*\*/g, '').replace(/`/g, '').trim().toLowerCase().replace(/[^a-z0-9 _-]/g, '').replace(/ /g, '-');

function anchorSet(lines, mask) {
  const set = new Set();
  const seen = new Map();
  lines.forEach((line, i) => {
    const h = mask[i] ? null : line.match(/^#{1,6}\s+(.*)$/);
    if (!h) return;
    const base = githubSlug(h[1]);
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

// ── Link resolution (WR-04) ───────────────────────────────────────────────────────────────────
// shortcut: inline code spans, reference-style links and HTML comments are not parsed, widen if a surface ever uses them
function linkTargets(text) {
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (mask[i]) continue;
    for (const m of lines[i].matchAll(/\]\(([^)\s]+)\)/g)) out.push(m[1].split('#')[0]);
  }
  return out;
}

// A pair holds only when some link target has no URL scheme, resolves from the surface's own directory to exactly
// the repo-relative target path, and that file exists. Comparing full paths closes the same-basename gap.
function linkHolds(surface, text, target) {
  const want = resolve(ROOT, target);
  return existsSync(want) && linkTargets(text).some((t) => !/^[a-z][a-z0-9+.-]*:/i.test(t) && resolve(ROOT, dirname(surface), t) === want);
}

// ── Registry counts (IN-02) ───────────────────────────────────────────────────────────────────
// Twin of parseRegistry in scripts/pipeline/build-filename-map.mjs: the same line filter and the same split on every
// pipe, where part 5 is the Status cell. The leaf stays standalone, so it replicates the rule rather than importing it.
function registryCounts(text) {
  const rows = text.split(/\r?\n/).filter((l) => /^\|\s*RE-\d+\s*\|/.test(l));
  return { rows: rows.length, approved: rows.filter((l) => l.split('|').map((s) => s.trim())[5] === 'Approved').length };
}

// ── Decision-block parser ─────────────────────────────────────────────────────────────────────
// Returns { problems, count, case1 }. A block is an Ask-the-admin lead-in outside a fence.
function checkDecisionBlocks(content) {
  const lines = content.split('\n');
  const mask = fenceMask(lines);
  const anchors = anchorSet(lines, mask);
  const problems = [];
  let count = 0;
  let case1 = 0;
  let loose = 0;
  for (let i = 0; i < lines.length; i++) {
    if (!mask[i] && /^ {0,3}>.*ask the admin/i.test(lines[i])) loose++;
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
      case1++;
      rows.forEach((r, k) => {
        const found = [...(splitRow(r)[3] ?? '').matchAll(/\]\(#([^)\s]+)\)/g)];
        if (found.length === 0) problems.push(tag + ': Branch cell of data row ' + (k + 1) + ' holds no in-page link');
        for (const m of found) if (!anchors.has(m[1])) problems.push(tag + ': Branch link #' + m[1] + ' resolves to no heading');
      });
    }
  }
  if (case1 > 1) problems.push(case1 + ' Case 1 blocks, at most one is allowed');
  if (loose !== count) problems.push(loose + ' blockquote line(s) mention ask the admin, ' + count + ' spelled as the exact lead-in (IN-01)');
  return { problems, count, case1 };
}

// ── NOSECRETS rules (counts and paths only, never the matched text) ───────────────────────────
// Every pattern is assembled from pieces, so this file holds no GUID literal.
const HEX = '[0-9a-fA-F]';
const AN = '[A-Za-z0-9]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
// A serial field name, S/N or a Mac- device name (recipe 16's naming), up to 40 characters on the same line, then a
// 10 to 12 character token that holds a letter and a digit. The letter-plus-digit test sits inside the token group
// as two lookaheads (WR-01), so a plain long word cannot consume the lazy match before a real token. The s/n
// alternative needs no letter, digit or slash before it and a word boundary after it (WR-02).
const TOKEN = '(?=' + AN + '*[A-Za-z])(?=' + AN + '*[0-9])' + AN + '{10,12}';
// shortcut: a serial wrapped onto the next line is not matched, widen if a pilot record ever wraps one
const SERIAL_RE = new RegExp('(?:serial|(?<![A-Za-z0-9/])s\\/n\\b|\\bMac-)[^\\n]{0,40}?(?<![A-Za-z0-9])(' + TOKEN + ')(?![A-Za-z0-9])', 'gi');
const SKIP_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.ico', '.zip', '.gz', '.7z', '.tar', '.docx', '.pdf']);
// The GUID and serial rules skip these phase-directory subtrees: they quote saved sources and judge packets.
const SKIP_DIRS = new Set(['sources', 'factcheck', 'discuss']);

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

// Every upper-cased GUID in the saved sources/ files (the page-metadata GUIDs in the saved pages, not sample values),
// read at run time. A new saved source can add GUIDs, so EXPECT_ALLOWLIST pins the size (WR-03).
function allowlist() {
  const set = new Set();
  const dir = PHASE_DIR && join(ROOT, PHASE_DIR, 'sources');
  if (!dir || !existsSync(dir)) return set;
  for (const f of walk(dir, [])) {
    if (SKIP_EXT.has(extname(f).toLowerCase())) continue;
    for (const m of decode(readFileSync(f)).matchAll(GUID_RE)) set.add(m[0].toUpperCase());
  }
  return set;
}
const scanGuid = (text, allow) => [...text.matchAll(GUID_RE)].filter((m) => !allow.has(m[0].toUpperCase())).length;
const scanSerial = (text) => [...text.matchAll(SERIAL_RE)].length;

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (name, fn) => CHECKS.push({ name, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.6-FIXTURES ──────────────────────────────────────────────────────────────────────────
const EXPECT_PARSER = 9;
const EXPECT_IDENT = 12;
const EXPECT_LINK = 6;
const EXPECT_REGISTRY = 2;
check('V-161.6-FIXTURES: 9 parser cases, 12 identifier cases, 6 link cases and 2 registry cases fire or stay silent as required', () => {
  const problems = [];
  const lead = '> **Ask the admin:** Which one?';
  const doc = (...rest) => ['# T', '', '## Branch', '', ...rest].join('\n');
  const c2 = [lead, '', CASE2_HEADER, '|---|---|---|', '| a | b | c |', '| d | e | f |'];
  const c1 = (frag) => [lead, '', CASE1_HEADER, '|---|---|---|---|', '| a | b | c | [x](#' + frag + ') |', '| d | e | f | [y](#' + frag + ') |'];
  const parserCases = [
    ['good Case 2 block', doc(...c2), false],
    ['good Case 1 block', doc(...c1('branch')), false],
    ['missing blank line', doc(lead, CASE2_HEADER, '|---|---|---|', '| a | b | c |', '| d | e | f |'), true],
    ['lead-in with no table', doc(lead, '', 'Some prose.'), true],
    ['Case 1 dead branch', doc(...c1('no-such-heading')), true],
    ['one data row', doc(lead, '', CASE2_HEADER, '|---|---|---|', '| a | b | c |'), true],
    ['table with no separator row', doc(lead, '', CASE2_HEADER, '| a | b | c |', '| d | e | f |', '| g | h | i |'), true],
    ['lead-in with the colon outside the bold, then a valid table', doc('> **Ask the admin**: Which one?', '', ...c2.slice(2)), true],
  ];
  for (const [label, text, want] of parserCases) {
    if ((checkDecisionBlocks(text).problems.length > 0) !== want) problems.push('parser: ' + label + (want ? ' passed but should fail' : ' failed but should pass'));
  }
  const fenced = checkDecisionBlocks(doc('```', ...c2, '```')).count === 0;
  if (!fenced) problems.push('parser: a lead-in inside a fence was counted');
  const parserN = parserCases.length + 1;

  const allow = allowlist();
  if (allow.size === 0) problems.push('allowlist: no GUID read from the saved sources');
  const inList = [...allow][0] ?? '';
  const fresh = ['1a2b3c4d', '1a2b', '1a2b', '1a2b', '1a2b3c4d5e6f'].join('-');
  const mixedToken = 'AB12'.repeat(2) + 'CD';
  const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('Use ' + fresh + ' here.', 'utf16le')]);
  const identCases = [
    ['GUID outside the allowlist fires', scanGuid('Use ' + fresh + ' here.', allow) >= 1],
    ['allowlisted GUID stays silent', inList !== '' && scanGuid('Use ' + inList + ' here.', allow) === 0],
    ['serial field plus a 10 to 12 character token fires', scanSerial('Serial number: ' + mixedToken) >= 1],
    ['SerialNumber field plus a token fires', scanSerial('SerialNumber = ' + 'Z9'.repeat(5)) >= 1],
    ['a Mac- device name plus a token fires', scanSerial('Mac-' + 'C0'.repeat(5) + ' shows 26.1') >= 1],
    ['the words serial number is plus a token fires', scanSerial('The serial number is ' + 'K7'.repeat(6)) >= 1],
    ['the words serial number plus ordinary words stay silent', scanSerial('The serial number comes from the device record and nowhere else.') === 0],
    ['a long letters-only word after the field stays silent', scanSerial('serial number: ' + 'environment') === 0],
    ['a plain 10 to 12 letter word, then a real token, fires (WR-01)', scanSerial('serial number: ' + 'environment ' + mixedToken) >= 1],
    ['a path such as docs/notes plus a mixed token stays silent (WR-02)', scanSerial('See docs/notes ' + mixedToken + ' for it.') === 0],
    ['a UTF-16LE buffer with a GUID outside the allowlist fires after decode (PT-7)', scanGuid(decode(utf16), allow) >= 1],
    ['S/N plus a 10 to 12 character token fires (WR-02 boundary)', scanSerial('S/N ' + mixedToken) >= 1],
  ];
  for (const [label, passed] of identCases) if (!passed) problems.push('identifier: ' + label + ' failed');

  const plan = 'docs/recipes/05-enterprise-update-plan.md';
  const overview = 'docs/operations/patch-management/00-overview.md';
  const linkCases = [
    ['a bare file name is not a link', linkHolds(DOC.file, 'see 05-enterprise-update-plan.md', plan) === false],
    ['a relative link with a fragment to the exact target holds', linkHolds('docs/index.md', '[x](recipes/' + DOC.file.split('/').pop() + '#step-5)', DOC.file) === true],
    ['a link to a same-named file in another existing directory fails', linkHolds(DOC.file, '[x](../admin-setup-macos/00-overview.md)', overview) === false],
    ['an external URL ending in the file name fails', linkHolds(DOC.file, '[x](https://example.invalid/docs/recipes/05-enterprise-update-plan.md)', plan) === false],
    ['the right relative link inside a fenced block fails', linkHolds(DOC.file, ['```', '[x](05-enterprise-update-plan.md)', '```'].join('\n'), plan) === false],
    ['a link to a target path that does not exist fails', linkHolds(DOC.file, '[x](99-no-such-file.md)', 'docs/recipes/99-no-such-file.md') === false],
  ];
  for (const [label, passed] of linkCases) if (!passed) problems.push('link: ' + label + ' failed');

  const regRow = '|  RE-1 | p | t | Guide | Approved | extra |';
  const registryCases = [
    ['a row with two leading spaces, Approved in the fifth cell and a sixth cell counts as 1 row and 1 Approved', JSON.stringify(registryCounts(regRow)) === '{"rows":1,"approved":1}'],
    ['a prose line whose id has no digits counts as 0 rows', registryCounts('| RE-x | p | t | Guide | Approved |').rows === 0],
  ];
  for (const [label, passed] of registryCases) if (!passed) problems.push('registry: ' + label + ' failed');

  if (parserN !== EXPECT_PARSER || identCases.length !== EXPECT_IDENT || linkCases.length !== EXPECT_LINK || registryCases.length !== EXPECT_REGISTRY) {
    problems.push('the label counts differ from the cases run (' + parserN + ' parser, ' + identCases.length + ' identifier, ' + linkCases.length + ' link, ' + registryCases.length + ' registry)');
  }
  return problems.length ? bad(problems) : ok(parserN + ' parser cases, ' + identCases.length + ' identifier cases, ' + linkCases.length + ' link cases, ' + registryCases.length + ' registry cases, allowlist of ' + allow.size);
});

// ── V-161.6-REGISTRY ──────────────────────────────────────────────────────────────────────────
check('V-161.6-REGISTRY: one exact RE-253 row, a filename-map row, and both canaries equal the registry', () => {
  const reg = readFile(RE_INDEX);
  const map = readFile(FILENAME_MAP);
  const text = readFile(DOC.file);
  const mapSrc = readFile(MAP_SCRIPT);
  const bundleSrc = readFile(BUNDLE_SCRIPT);
  if (!reg || !map || !text || !mapSrc || !bundleSrc) return bad(['registry, filename map, recipe or pipeline script missing']);
  const problems = [];
  const rows = reg.split('\n').filter((l) => l.startsWith('| ' + DOC.id + ' |'));
  if (rows.length !== 1) return bad(['expected exactly one ' + DOC.id + ' row, found ' + rows.length]);
  const [id, path, title, type, status] = splitRow(rows[0]);
  const fm = frontmatter(text);
  if (id !== DOC.id) problems.push('registry id differs');
  if (path !== DOC.file) problems.push('registry path differs');
  if (title !== DOC.title) problems.push('registry title differs');
  if (type !== 'Guide') problems.push('registry doc type is not Guide');
  if (!['Draft', 'Approved'].includes(status)) problems.push('registry status is not Draft or Approved');
  if (!fm || fm.status !== status) problems.push('registry status differs from the frontmatter status');
  if (!map.split('\n').some((l) => l.startsWith('| ' + DOC.id + ' |'))) problems.push('filename map has no ' + DOC.id + ' row');
  const { rows: regRows, approved } = registryCounts(reg);
  const mapLits = [...mapSrc.matchAll(/rows\.length === (\d{3})\b/g)].map((m) => +m[1]);
  const bundleLits = [...bundleSrc.matchAll(/rows\.length === (\d{3}),\s*'rows\.length='/g)].map((m) => +m[1]);
  if (mapLits.length !== 1 || mapLits[0] !== regRows) problems.push('filename-map canary ' + JSON.stringify(mapLits) + ' differs from the registry row count ' + regRows);
  if (bundleLits.length !== 1 || bundleLits[0] !== approved) problems.push('publish-bundle canary ' + JSON.stringify(bundleLits) + ' differs from the registry Approved count ' + approved);
  return problems.length ? bad(problems) : ok(DOC.id + ' ' + status + '; filename-map canary ' + mapLits[0] + ' = ' + regRows + ' rows; publish-bundle canary ' + bundleLits[0] + ' = ' + approved + ' Approved');
});

// ── V-161.6-FRONTMATTER-SUMMARY ───────────────────────────────────────────────────────────────
check('V-161.6-FRONTMATTER-SUMMARY: nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first', () => {
  const text = readFile(DOC.file);
  const fm = text && frontmatter(text);
  if (!fm) return bad([DOC.file + ': missing or has no frontmatter']);
  const problems = [];
  if (Object.keys(fm).length !== FM_KEYS.length || FM_KEYS.some((k) => !(k in fm))) problems.push('frontmatter keys are not exactly the nine required keys');
  if (fm.doc_id !== DOC.id) problems.push('doc_id differs');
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
  if (h1.length !== 1 || h1[0] !== '# ' + DOC.title) problems.push('expected exactly one H1 equal to the title, found ' + h1.length);
  const h2 = lines.findIndex((l, i) => !mask[i] && /^## /.test(l));
  if (h2 < 0 || lines[h2] !== '## Summary') problems.push('the first H2 outside fences is not "## Summary"');
  else {
    const first = lines.slice(h2 + 1).find((l) => l.trim() !== '');
    if (!first || !first.startsWith(DOC.summaryOpening)) problems.push('the first Summary line does not open "' + DOC.summaryOpening + '"');
  }
  return problems.length ? bad(problems) : ok('window ' + days + ' days; visible block, H1 and Summary opening hold');
});

// ── V-161.6-DECISIONBLOCK ─────────────────────────────────────────────────────────────────────
check('V-161.6-DECISIONBLOCK: every Ask-the-admin lead-in has one blank line and a valid table; count meets the floor', () => {
  const text = readFile(DOC.file);
  if (!text) return bad([DOC.file + ' missing']);
  const r = checkDecisionBlocks(text);
  const problems = [...r.problems];
  if (r.count < DOC.minDecisionBlocks) problems.push(r.count + ' block(s), minimum ' + DOC.minDecisionBlocks);
  return problems.length ? bad(problems) : ok(r.count + ' block(s), ' + r.case1 + ' Case 1, minimum ' + DOC.minDecisionBlocks);
});

// ── V-161.6-WIRING ────────────────────────────────────────────────────────────────────────────
check('V-161.6-WIRING: every (surface, target) pair holds as a resolving link and no barred hub names recipe 18', () => {
  const problems = WIRING.filter(([f, target]) => !linkHolds(f, readFile(f) ?? '', target)).map(([f, target]) => f + ' holds no resolving link to ' + target);
  const name = DOC.file.split('/').pop();
  for (const hub of BARRED_HUBS) {
    const t = readFile(hub);
    if (t === null) problems.push(hub + ' missing');
    else if (t.includes(name)) problems.push(hub + ' names ' + name);
  }
  return problems.length ? bad(problems) : ok(WIRING.length + ' wiring pairs hold; ' + BARRED_HUBS.length + ' barred hubs name nothing');
});

// ── V-161.6-NOSECRETS ─────────────────────────────────────────────────────────────────────────
const EXPECT_ALLOWLIST = 28;
check('V-161.6-NOSECRETS: no stray GUID and no serial value in recipe 18 or the phase directory', () => {
  if (!PHASE_DIR) return bad(['phase directory not found at either ' + PHASE_DIR_CANDIDATES.join(' or ')]);
  const allow = allowlist();
  if (allow.size !== EXPECT_ALLOWLIST) return bad(['the GUID allowlist holds ' + allow.size + ', the pin is ' + EXPECT_ALLOWLIST + '; a new saved source must bump EXPECT_ALLOWLIST in the same commit']);
  const phaseAbs = join(ROOT, PHASE_DIR);
  const files = walk(phaseAbs, []).filter((f) => !SKIP_DIRS.has(relative(phaseAbs, f).split(/[\\/]/)[0]));
  if (existsSync(join(ROOT, DOC.file))) files.push(join(ROOT, DOC.file));
  const count = { GUID: 0, SERIAL: 0 };
  const paths = new Set();
  for (const f of files) {
    if (SKIP_EXT.has(extname(f).toLowerCase())) continue;
    const text = decode(readFileSync(f));
    const g = scanGuid(text, allow);
    const s = scanSerial(text);
    count.GUID += g;
    count.SERIAL += s;
    if (g + s > 0) paths.add(rel(f));
  }
  const hits = Object.entries(count).filter(([, v]) => v > 0).map(([k, v]) => k + '=' + v);
  if (hits.length) return bad(['hits (counts only): ' + hits.join(', ') + '; files: ' + [...paths].join(', ')]);
  return ok('GUID 0, SERIAL 0 across ' + files.length + ' files; allowlist ' + allow.size + ' (pin ' + EXPECT_ALLOWLIST + '); phase directory ' + PHASE_DIR);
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
// No check has a skip path, so the third figure is always 0 (backlog 999.13 PT-8).
console.log('Result: ' + pass + ' PASS, ' + fail + ' FAIL, 0 SKIPPED');
process.exit(fail > 0 ? 1 : 0);
