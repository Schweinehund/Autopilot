#!/usr/bin/env node
// check-phase-161.7.mjs -- Phase 161.7 structural leaf (macOS FileVault recipe 19, RE-254)
//
// Standalone and hand-written from check-phase-161.6.mjs (D-20). Node built-ins only. It launches no other
// process: every check is a static file read. It pins no line number and no file length. The v1.23 apex is
// wired by Phase 167, which adds '161.7' to CHAIN_EXTRA; check-phase-159.mjs is not edited here.
//
// STRUCTURAL ONLY: it says nothing about whether the prose is true. The secrets check reports counts per
// rule and the relative paths of offending files, and never the matched text.
//
// Checks, in run order:
//   V-161.7-FIXTURES            inline fixtures prove the decision-block parser rejects malformed blocks and the
//                               GUID, serial and recovery-key rules fire and stay silent where they must, and the wiring
//                               link test tells a markdown link from a bare file name
//   V-161.7-REGISTRY            one exact RE-254 registry row (Draft or Approved equal to the frontmatter status), a
//                               filename-map row, and both pipeline canaries equal to the registry's live counts
//   V-161.7-FRONTMATTER-SUMMARY nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first
//   V-161.7-DECISIONBLOCK       every Ask-the-admin lead-in: one blank line and a Case 2 table; count meets the floor
//   V-161.7-WIRING              each (surface, filename) pair holds as a link target and the three barred hubs name nothing
//   V-161.7-NOSECRETS           GUID, serial and recovery-key rules over recipe 19 and the phase directory
//
// Usage: node scripts/validation/check-phase-161.7.mjs [--verbose]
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
  id: 'RE-254',
  file: 'docs/recipes/19-mac-filevault.md',
  title: 'Mac with FileVault: Intune Enforcement and Recovery Key Escrow',
  summaryOpening: 'Following this recipe yields ',
  minDecisionBlocks: 9,
};
// [surface, filename the surface must link to]
const WIRING = [
  [DOC.file, '02-enrollment-profile.md'],
  [DOC.file, '13-macos-zero-trust-compliant-device-access.md'],
  [DOC.file, '36-macos-secure-enclave-key.md'],
  [DOC.file, '37-macos-local-password-reset.md'],
  [DOC.file, '03-configuration-profiles.md'],
  [DOC.file, '05-compliance-policy.md'],
  ['docs/index.md', '19-mac-filevault.md'],
  ['docs/admin-setup-macos/00-overview.md', '19-mac-filevault.md'],
  ['docs/admin-setup-macos/03-configuration-profiles.md', '19-mac-filevault.md'],
  ['docs/admin-setup-macos/05-compliance-policy.md', '19-mac-filevault.md'],
  ['docs/recipes/11-mac-platform-sso-secure-enclave-key.md', '19-mac-filevault.md'],
  ['docs/recipes/12-mac-platform-sso-password-sync.md', '19-mac-filevault.md'],
  ['docs/recipes/13-macos-zero-trust-compliant-device-access.md', '19-mac-filevault.md'],
];
const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';
const MAP_SCRIPT = 'scripts/pipeline/build-filename-map.mjs';
const BUNDLE_SCRIPT = 'scripts/pipeline/build-publish-bundle.mjs';
const BARRED_HUBS = ['docs/common-issues.md', 'docs/quick-ref-l1.md', 'docs/quick-ref-l2.md'];
const CASE2_HEADER = '| Option | When to choose | Recorded as |';
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];

// Phase 167 archives phase directories, so the phase directory is resolved at run time from two places.
const PHASE_NAME = '161.7-macos-filevault-disk-encryption-recipe-through-intune';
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
// Returns { problems, count }. A block is an Ask-the-admin lead-in outside a fence. Recipe 19 uses Case 2
// blocks only, so a lead-in followed by any other header is a problem.
function checkDecisionBlocks(content) {
  const lines = content.split('\n');
  const mask = fenceMask(lines);
  const problems = [];
  let count = 0;
  for (let i = 0; i < lines.length; i++) {
    if (mask[i] || !/^> \*\*Ask the admin:\*\*/.test(lines[i])) continue;
    count++;
    const tag = 'block at lead-in #' + count;
    if (lines[i + 1] !== '') { problems.push(tag + ': the line after the lead-in is not blank'); continue; }
    if ((lines[i + 2] ?? '').trim() !== CASE2_HEADER) {
      problems.push(tag + ': recipe 19 uses Case 2 blocks only, and no Case 2 table follows the single blank line');
      continue;
    }
    const rows = [];
    for (let j = i + 4; j < lines.length && lines[j].startsWith('|'); j++) rows.push(lines[j]);
    if (!/^\|[\s:|-]+\|$/.test((lines[i + 3] ?? '').trim())) problems.push(tag + ': the header row has no separator row');
    if (rows.length < 2) problems.push(tag + ': fewer than two data rows');
  }
  return { problems, count };
}

// ── NOSECRETS rules (counts and paths only, never the matched text) ───────────────────────────
// Every pattern is assembled from pieces, so this file holds no GUID- or key-shaped literal.
const HEX = '[0-9a-fA-F]';
const AN = '[A-Za-z0-9]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
// A serial field name, S/N or a Mac- device name (recipe 16's naming), up to 40 characters on the same line, then a
// 10 to 12 character token that holds a letter and a digit. The letter-plus-digit test sits inside the token group
// as two lookaheads (WR-01), so a plain long word cannot consume the lazy match before a real token. The s/n
// alternative needs no letter, digit or slash before it and a word boundary after it (WR-02). The Mac-
// alternative needs no letter, digit, slash or hyphen before it, so a recipe slug such as NN-mac-... does not fire (PT-4).
const TOKEN = '(?=' + AN + '*[A-Za-z])(?=' + AN + '*[0-9])' + AN + '{10,12}';
// shortcut: serial values under a table header and images are not scanned; widen if a pilot record ever uses a table
const SERIAL_RE = new RegExp('(?:serial|(?<![A-Za-z0-9/])s\\/n\\b|(?<![A-Za-z0-9/-])Mac-)[^\\n]{0,40}?(?<![A-Za-z0-9])(' + TOKEN + ')(?![A-Za-z0-9])', 'gi');
// Recovery key (D-20): six groups of four joined by hyphens or single spaces, or exactly 24 letters and digits, each hit counted
// only when the match holds a letter and a digit.
const KEY_DASH_RE = new RegExp('(?<![A-Za-z0-9-])' + AN + '{4}(?:[- ]' + AN + '{4}){5}(?![A-Za-z0-9-])', 'g');
const KEY_FLAT_RE = new RegExp('(?<![A-Za-z0-9])' + AN + '{24}(?![A-Za-z0-9])', 'g');
const mixed = (s) => /[A-Za-z]/.test(s) && /[0-9]/.test(s);
const SKIP_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.ico', '.zip', '.gz', '.7z', '.tar', '.docx', '.pdf']);
// The rules skip these phase-directory subtrees: they quote saved sources and judge packets.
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

// Every upper-cased GUID in the saved sources/ files (Microsoft's sample values), read at run time.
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
const scanKey = (text) => [...text.matchAll(KEY_DASH_RE), ...text.matchAll(KEY_FLAT_RE)].filter((m) => mixed(m[0])).length;

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (name, fn) => CHECKS.push({ name, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.7-FIXTURES ──────────────────────────────────────────────────────────────────────────
const EXPECT_PARSER = 7;
const EXPECT_IDENT = 13;
const EXPECT_KEY = 8;
const EXPECT_LINK = 2;
check('V-161.7-FIXTURES: 7 parser cases, 13 identifier cases, 8 recovery-key cases and 2 link cases fire or stay silent as required', () => {
  const problems = [];
  const name = DOC.file.split('/').pop();
  const lead = '> **Ask the admin:** Which one?';
  const doc = (...rest) => ['# T', '', '## Branch', '', ...rest].join('\n');
  const c2 = [lead, '', CASE2_HEADER, '|---|---|---|', '| a | b | c |', '| d | e | f |'];
  const case1Header = '| Option | When to choose | Consequence if wrong | Branch |';
  const parserCases = [
    ['good Case 2 block', doc(...c2), false],
    ['missing blank line', doc(lead, CASE2_HEADER, '|---|---|---|', '| a | b | c |', '| d | e | f |'), true],
    ['lead-in with no table', doc(lead, '', 'Some prose.'), true],
    ['one data row', doc(lead, '', CASE2_HEADER, '|---|---|---|', '| a | b | c |'), true],
    ['table with no separator row', doc(lead, '', CASE2_HEADER, '| a | b | c |', '| d | e | f |', '| g | h | i |'), true],
    ['Case 1 header', doc(lead, '', case1Header, '|---|---|---|---|', '| a | b | c | d |', '| e | f | g | h |'), true],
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
    ['the recipe file name, then sets the and a 10-character payload word, stays silent (PT-4)', scanSerial(name + ' sets the ' + 'FileVault' + '2' + ' payload') === 0],
    ['S/N plus a 10 to 12 character token fires (PT-5)', scanSerial('S/N ' + mixedToken) >= 1],
  ];
  for (const [label, passed] of identCases) if (!passed) problems.push('identifier: ' + label + ' failed');

  const dashed = (n, group) => Array(n).fill(group).join('-');
  const keyCases = [
    ['six dash-joined groups of four, letters and digits, fires', scanKey('Key ' + dashed(6, 'AB12')) >= 1],
    ['an undashed 24-character mixed token fires', scanKey('Key ' + 'AB12'.repeat(6)) >= 1],
    ['24 letters stay silent', scanKey('Key ' + 'ABCD'.repeat(6)) === 0],
    ['24 digits stay silent', scanKey('Key ' + '1234'.repeat(6)) === 0],
    ['six dash-joined groups of letters only stay silent', scanKey('Key ' + dashed(6, 'ABCD')) === 0],
    ['a 25-character mixed token stays silent', scanKey('Key ' + 'AB12'.repeat(6) + 'Z') === 0],
    ['seven dash-joined mixed groups stay silent', scanKey('Key ' + dashed(7, 'AB12')) === 0],
    ['six space-joined groups of four, letters and digits, fires (PT-7)', scanKey('Key ' + Array(6).fill('AB12').join(' ')) >= 1],
  ];
  for (const [label, passed] of keyCases) if (!passed) problems.push('key: ' + label + ' failed');

  const linkCases = [
    ['a bare file name is not a link (PT-5)', linksTo('see ' + name, name) === false],
    ['a relative link with a fragment is a link (PT-5)', linksTo('[x](../recipes/' + name + '#step-5)', name) === true],
  ];
  for (const [label, passed] of linkCases) if (!passed) problems.push('link: ' + label + ' failed');

  if (parserN !== EXPECT_PARSER || identCases.length !== EXPECT_IDENT || keyCases.length !== EXPECT_KEY || linkCases.length !== EXPECT_LINK) {
    problems.push('the label counts differ from the cases run (' + parserN + ' parser, ' + identCases.length + ' identifier, ' + keyCases.length + ' key, ' + linkCases.length + ' link)');
  }
  return problems.length ? bad(problems) : ok(parserN + ' parser cases, ' + identCases.length + ' identifier cases, ' + keyCases.length + ' key cases, ' + linkCases.length + ' link cases, allowlist of ' + allow.size);
});

// ── V-161.7-REGISTRY ──────────────────────────────────────────────────────────────────────────
check('V-161.7-REGISTRY: one exact RE-254 row, a filename-map row, and both canaries equal the registry', () => {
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
  const regRows = reg.split('\n').filter((l) => l.startsWith('| RE-')).length;
  const approved = reg.split('\n').filter((l) => /\| Approved \|\s*$/.test(l)).length;
  const mapLits = [...mapSrc.matchAll(/rows\.length === (\d{3})\b/g)].map((m) => +m[1]);
  const bundleLits = [...bundleSrc.matchAll(/rows\.length === (\d{3}),\s*'rows\.length='/g)].map((m) => +m[1]);
  if (mapLits.length !== 1 || mapLits[0] !== regRows) problems.push('filename-map canary ' + JSON.stringify(mapLits) + ' differs from the registry row count ' + regRows);
  if (bundleLits.length !== 1 || bundleLits[0] !== approved) problems.push('publish-bundle canary ' + JSON.stringify(bundleLits) + ' differs from the registry Approved count ' + approved);
  return problems.length ? bad(problems) : ok(DOC.id + ' ' + status + '; filename-map canary ' + mapLits[0] + ' = ' + regRows + ' rows; publish-bundle canary ' + bundleLits[0] + ' = ' + approved + ' Approved');
});

// ── V-161.7-FRONTMATTER-SUMMARY ───────────────────────────────────────────────────────────────
check('V-161.7-FRONTMATTER-SUMMARY: nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first', () => {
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

// ── V-161.7-DECISIONBLOCK ─────────────────────────────────────────────────────────────────────
check('V-161.7-DECISIONBLOCK: every Ask-the-admin lead-in has one blank line and a Case 2 table; count meets the floor', () => {
  const text = readFile(DOC.file);
  if (!text) return bad([DOC.file + ' missing']);
  const r = checkDecisionBlocks(text);
  const problems = [...r.problems];
  if (r.count < DOC.minDecisionBlocks) problems.push(r.count + ' block(s), minimum ' + DOC.minDecisionBlocks);
  return problems.length ? bad(problems) : ok(r.count + ' block(s), minimum ' + DOC.minDecisionBlocks);
});

// ── V-161.7-WIRING ────────────────────────────────────────────────────────────────────────────
// A pair holds only when the surface has a markdown link whose target path ends in the filename, optionally
// followed by a fragment (WR-04). The barred-hub test stays a plain substring test.
const linksTo = (text, name) => new RegExp('\\]\\((?:[^)\\s]*\\/)?' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:#[^)\\s]*)?\\)').test(text);
check('V-161.7-WIRING: every (surface, filename) pair holds as a link target and no barred hub names recipe 19', () => {
  const problems = WIRING.filter(([f, name]) => !linksTo(readFile(f) ?? '', name)).map(([f, name]) => f + ' holds no link to ' + name);
  const name = DOC.file.split('/').pop();
  for (const hub of BARRED_HUBS) {
    const t = readFile(hub);
    if (t === null) problems.push(hub + ' missing');
    else if (t.includes(name)) problems.push(hub + ' names ' + name);
  }
  return problems.length ? bad(problems) : ok(WIRING.length + ' wiring pairs hold; ' + BARRED_HUBS.length + ' barred hubs name nothing');
});

// ── V-161.7-NOSECRETS ─────────────────────────────────────────────────────────────────────────
// The allowlist is the set of GUIDs in the saved sources (page metadata and Microsoft sample values). A new saved
// source can add GUIDs, so the pin below must be bumped in the same commit that saves it (WR-03).
const EXPECT_ALLOWLIST = 55;
check('V-161.7-NOSECRETS: no stray GUID, serial value or recovery key in recipe 19 or the phase directory', () => {
  if (!PHASE_DIR) return bad(['phase directory not found at either ' + PHASE_DIR_CANDIDATES.join(' or ')]);
  const allow = allowlist();
  if (allow.size === 0) return bad(['the GUID allowlist read empty from ' + PHASE_DIR + '/sources']);
  if (allow.size !== EXPECT_ALLOWLIST) return bad(['the GUID allowlist holds ' + allow.size + ', the pin is ' + EXPECT_ALLOWLIST + '; a new saved source must bump EXPECT_ALLOWLIST in the same commit']);
  const phaseAbs = join(ROOT, PHASE_DIR);
  const files = walk(phaseAbs, []).filter((f) => !SKIP_DIRS.has(relative(phaseAbs, f).split(/[\\/]/)[0]));
  if (existsSync(join(ROOT, DOC.file))) files.push(join(ROOT, DOC.file));
  const count = { GUID: 0, SERIAL: 0, KEY: 0 };
  const paths = new Set();
  for (const f of files) {
    if (SKIP_EXT.has(extname(f).toLowerCase())) continue;
    const text = decode(readFileSync(f));
    const g = scanGuid(text, allow);
    const s = scanSerial(text);
    const k = scanKey(text);
    count.GUID += g;
    count.SERIAL += s;
    count.KEY += k;
    if (g + s + k > 0) paths.add(rel(f));
  }
  const hits = Object.entries(count).filter(([, v]) => v > 0).map(([k, v]) => k + '=' + v);
  if (hits.length) return bad(['hits (counts only): ' + hits.join(', ') + '; files: ' + [...paths].join(', ')]);
  return ok('GUID 0, SERIAL 0, KEY 0 across ' + files.length + ' files; allowlist ' + allow.size + ' (pin ' + EXPECT_ALLOWLIST + '); phase directory ' + PHASE_DIR);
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
