#!/usr/bin/env node
// check-phase-161.10.mjs -- Phase 161.10 structural leaf (macOS Location Services recipe 22, RE-259)
//
// Standalone and hand-written, forked from check-phase-161.9.mjs into a single-document leaf (D-23). Node
// built-ins only. It pins no line number and no file length. Every check is a static file read except
// V-161.10-SCRIPTS, which spawns sh and bash with argument arrays, never a shell option, inside a temporary
// directory removed afterwards. Each spawn times out after 30 s, and each fence copy runs with PATH limited to the
// stub directory.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.10' to CHAIN_EXTRA, never the number: in
// JavaScript 161.10 === 161.1, and the chain builds the file name from the member.
//
// STRUCTURAL ONLY: it says nothing about whether the prose is true. The secrets and community checks report
// counts and the relative paths of offending files, and never the matched text.
//
// COMMUNITY is structural because no forum user name may be committed, and the blobs a needle scan would derive
// from expire (D-27, D-31 C11): it proves the shape of the ten trimmed community copies and that recipe 22 holds
// no @ and no handle-bearing host.
//
// Parts of the 161.9 leaf dropped: the claim check, its file list, its needle list, its counting helper, its
// expected-count constant and its three fixtures. Added: the hazard fixture, the community fixtures, COMMUNITY
// and SCRIPTS.
//
// Changed by quick 261202-pyh (161.10 review): the fence copies run under a stub-only PATH with an absolute-path
// allowlist (WR-03), every community-copy line is scanned (WR-04), spawned shells time out after 30 s (IN-02), the
// report reads both timed files (WR-01, IN-01), and the hazard fixture and the UUID placeholder are gone (PT-7).
// Changed by quick 261203-buk (999.41 PT-2): the stub store is keyed by path, so a stub call forks no key pipeline.
//
// Checks, in run order:
//   V-161.10-FIXTURES            inline fixtures: the decision-block parser, the GUID and serial rules, linkHolds and the
//                                community-copy guard fire or stay silent as required
//   V-161.10-REGISTRY            one exact registry row and filename-map row, and both pipeline canaries equal the registry
//   V-161.10-FRONTMATTER-SUMMARY nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first
//   V-161.10-DECISIONBLOCK       every Ask-the-admin lead-in: one blank line and a Case 2 table; the count meets the floor
//   V-161.10-WIRING              each (surface, filename) pair holds as a resolving link and the three barred hubs name nothing
//   V-161.10-SCRIPTS             both sh fences: rejected forms, bare and stray absolute calls, syntax, and stubbed runs of
//                                both scripts under a stub-only PATH, with a PATH-limit probe
//   V-161.10-NOSECRETS           GUID and serial rules over recipe 22 and the phase directory, plus the placeholder allowlist
//   V-161.10-COMMUNITY           ten trimmed community copies in shape, and recipe 22 holds no @ and no handle-bearing host
//
// Usage: node scripts/validation/check-phase-161.10.mjs [--verbose]
// Exit code: 0 if every check passes; 1 if any FAIL.

import { readFileSync, existsSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, chmodSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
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
// minDecisionBlocks rises as the recipe body lands and ends equal to the authored count (PT-8).
const DOC = {
  id: 'RE-259',
  file: 'docs/recipes/22-mac-location-services.md',
  title: 'Mac Location Services and Automatic Time Zone through Intune',
  summaryOpening: 'Following this recipe yields ',
  minDecisionBlocks: 7,
  mapName: 'mac-location-services-and-automatic-time-zone-through-intune.docx',
};
// [surface, filename the surface must link to], one pair per line. A pair enters this list in the commit that lands its link.
const WIRING = [
  ['docs/recipes/22-mac-location-services.md', '18-mac-ddm-software-updates.md'],
  ['docs/recipes/22-mac-location-services.md', '02-enrollment-profile.md'],
  ['docs/recipes/22-mac-location-services.md', '16-mac-device-name-from-serial.md'],
  ['docs/recipes/22-mac-location-services.md', '17-mac-defender-for-endpoint.md'],
  ['docs/recipes/22-mac-location-services.md', '21-mac-secure-baseline.md'],
  ['docs/recipes/22-mac-location-services.md', '05-compliance-policy.md'],
  ['docs/recipes/22-mac-location-services.md', 'macos-commands.md'],
  ['docs/recipes/22-mac-location-services.md', '12-macos-profile-not-applied.md'],
  ['docs/index.md', '22-mac-location-services.md'],
  ['docs/admin-setup-macos/00-overview.md', '22-mac-location-services.md'],
  ['docs/admin-setup-macos/02-enrollment-profile.md', '22-mac-location-services.md'],
  ['docs/recipes/18-mac-ddm-software-updates.md', '22-mac-location-services.md'],
  ['docs/recipes/21-mac-secure-baseline.md', '22-mac-location-services.md'],
];
const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';
const MAP_SCRIPT = 'scripts/pipeline/build-filename-map.mjs';
const BUNDLE_SCRIPT = 'scripts/pipeline/build-publish-bundle.mjs';
const BARRED_HUBS = ['docs/common-issues.md', 'docs/quick-ref-l1.md', 'docs/quick-ref-l2.md'];
const CASE2_HEADER = '| Option | When to choose | Recorded as |';
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];
const PLACEHOLDERS = ['LOCATION_PILOT_GROUP', 'LOCATION_GROUP', 'TIME_ZONE', 'PROFILES_GROUP', 'BASELINE_PILOT_GROUP', 'BASELINE_GROUP'];
const COMMUNITY_GLOB_PREFIX = '161.10-src-community-';
const EXPECT_COMMUNITY_FILES = 10;
const HANDLE_HOSTS = ['medium.com/@', 'gist.github.com', 'gist.githubusercontent.com'];

// Phase 167 archives phase directories, so the phase directory is resolved at run time from two places, by the
// FULL name: a '161.1' prefix would also match this phase's sibling directories (161.10 === 161.1 in JavaScript).
const PHASE_NAME = '161.10-macos-location-services-enforcement-recipe-through-intune-sc';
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

// ── Link resolution (WR-01) ───────────────────────────────────────────────────────────────────
// shortcut: inline code spans and reference-style links are not parsed, widen if a surface ever uses them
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

// A pair holds only when some link target has no URL scheme, ends in the filename and resolves from the
// surface's own directory to a file that exists.
function linkHolds(surface, text, name) {
  return linkTargets(text).some((t) =>
    !/^[a-z][a-z0-9+.-]*:/i.test(t) && t.split('/').pop() === name && existsSync(resolve(ROOT, dirname(surface), t)));
}

// ── Decision-block parser ─────────────────────────────────────────────────────────────────────
// Returns { problems, count }. A block is an Ask-the-admin lead-in outside a fence. The document uses Case 2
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
      problems.push(tag + ': this document uses Case 2 blocks only, and no Case 2 table follows the single blank line');
      continue;
    }
    const rows = [];
    for (let j = i + 4; j < lines.length && lines[j].startsWith('|'); j++) rows.push(lines[j]);
    if (!/^\|[\s:|-]+\|$/.test((lines[i + 3] ?? '').trim())) problems.push(tag + ': the header row has no separator row');
    if (rows.length < 2) problems.push(tag + ': fewer than two data rows');
  }
  return { problems, count };
}

// ── Community-copy guard (D-27, planner correction P1, 161.10 WR-04) ──────────────────────────
// One trimmed community copy, as an array of lines. Returns the problem kinds only, never the matched text. Lines 4
// and 5 must equal the two fixed literals below (line 4 itself names the removed @mentions, so it is not scanned).
// Every other line is scanned for @, handle-bearing hosts and email patterns, and the body (line 6 onward) also needs
// the L<digits>: prefix. The second gist's body keeps a handle-free forum URL.
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const COMMUNITY_LINE4 = 'Trimmed: verbatim lines kept with their original line numbers; usernames, real names, employers, avatars and @mentions removed. Not a Microsoft or Apple statement.';
const COMMUNITY_LINE5 = 'URL: see 161.10-SOURCES-INDEX.md';
function communityProblems(lines) {
  const kinds = new Set();
  if (lines.length < 6) kinds.add('fewer than six lines');
  if (lines[3] !== COMMUNITY_LINE4) kinds.add('line 4 is not the exact trimmed note');
  if (lines[4] !== COMMUNITY_LINE5) kinds.add('line 5 is not the exact URL pointer');
  lines.forEach((l, i) => {
    if (i === 3 || i === 4 || l.trim() === '') return;
    if (i >= 5 && !/^L[0-9]+: /.test(l)) kinds.add('a body line lacks the L<digits>: prefix');
    if (l.replace(/@<poster>/g, '').includes('@')) kinds.add('a line holds an @ that is not @<poster>');
    if (HANDLE_HOSTS.some((h) => l.includes(h))) kinds.add('a line holds a handle-bearing host');
    if (EMAIL_RE.test(l)) kinds.add('a line holds an email pattern');
  });
  return [...kinds];
}

// ── NOSECRETS rules (counts and paths only, never the matched text) ───────────────────────────
// Every pattern is assembled from pieces, so this file holds no GUID-shaped literal.
const HEX = '[0-9a-fA-F]';
const AN = '[A-Za-z0-9]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
// A serial field name, S/N or a Mac- device name (recipe 16's naming), up to 40 characters on the same line, then a
// 10 to 12 character token that holds a letter and a digit. The letter-plus-digit test sits inside the token group
// as two lookaheads (WR-01 of 161.7), so a plain long word cannot consume the lazy match before a real token. The s/n
// alternative needs no letter, digit or slash before it and a word boundary after it. The Mac- alternative needs no
// letter, digit, slash or hyphen before it, so a recipe slug such as NN-mac-... does not fire (PT-4).
const TOKEN = '(?=' + AN + '*[A-Za-z])(?=' + AN + '*[0-9])' + AN + '{10,12}';
// shortcut: serial values under a table header and images are not scanned; widen if a pilot record ever uses a table
const SERIAL_RE = new RegExp('(?:serial|(?<![A-Za-z0-9/])s\\/n\\b|(?<![A-Za-z0-9/-])Mac-)[^\\n]{0,40}?(?<![A-Za-z0-9])(' + TOKEN + ')(?![A-Za-z0-9])', 'gi');
const SKIP_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.ico', '.zip', '.gz', '.7z', '.tar', '.docx', '.pdf']);
// The secrets rule skips these phase-directory subtrees: they quote saved sources and judge packets.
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
const scanGuid = (text) => [...text.matchAll(GUID_RE)].length;
const scanSerial = (text) => [...text.matchAll(SERIAL_RE)].length;
const textOf = (abs) => decode(readFileSync(abs));
const readable = (files) => files.filter((f) => !SKIP_EXT.has(extname(f).toLowerCase()));

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (name, fn) => CHECKS.push({ name, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.10-FIXTURES ─────────────────────────────────────────────────────────────────────────
const EXPECT_PARSER = 7;
const EXPECT_IDENT = 12;
const EXPECT_LINK = 6;
const EXPECT_COMMUNITY = 8;
check('V-161.10-FIXTURES: 7 parser, 12 identifier, 6 link and 8 community cases fire or stay silent as required', () => {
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

  const fresh = ['1a2b3c4d', '1a2b', '1a2b', '1a2b', '1a2b3c4d5e6f'].join('-');
  const mixedToken = 'AB12'.repeat(2) + 'CD';
  const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('Use ' + fresh + ' here.', 'utf16le')]);
  const label11 = 'baseline' + '26';
  const identCases = [
    ['a GUID fires', scanGuid('Use ' + fresh + ' here.') >= 1],
    ['serial field plus a 10 to 12 character token fires', scanSerial('Serial number: ' + mixedToken) >= 1],
    ['SerialNumber field plus a token fires', scanSerial('SerialNumber = ' + 'Z9'.repeat(5)) >= 1],
    ['a Mac- device name plus a token fires', scanSerial('Mac-' + 'C0'.repeat(5) + ' shows 26.1') >= 1],
    ['the words serial number is plus a token fires', scanSerial('The serial number is ' + 'K7'.repeat(6)) >= 1],
    ['the words serial number plus ordinary words stay silent', scanSerial('The serial number comes from the device record and nowhere else.') === 0],
    ['a long letters-only word after the field stays silent', scanSerial('serial number: ' + 'environment') === 0],
    ['a plain 10 to 12 letter word, then a real token, fires', scanSerial('serial number: ' + 'environment ' + mixedToken) >= 1],
    ['a path such as docs/notes plus a mixed token stays silent', scanSerial('See docs/notes ' + mixedToken + ' for it.') === 0],
    ['a UTF-16LE buffer with a GUID fires after decode (PT-7)', scanGuid(decode(utf16)) >= 1],
    ['the recipe 22 file name, then a 10 to 12 character letters-and-digits token built at run time, stays silent (PT-4)', scanSerial(name + ' sets the ' + label11 + ' label') === 0],
    ['S/N plus a 10 to 12 character token fires (PT-5)', scanSerial('S/N ' + mixedToken) >= 1],
  ];
  for (const [label, passed] of identCases) if (!passed) problems.push('identifier: ' + label + ' failed');

  const target = '21-mac-secure-baseline.md';
  const surface = DOC.file;
  const linkCases = [
    ['a bare file name is not a link', linkHolds(surface, 'see ' + target, target) === false],
    ['a relative link with a fragment to an existing file holds', linkHolds(surface, '[x](' + target + '#step-5)', target) === true],
    ['a link into a wrong directory fails', linkHolds(surface, '[x](../l1-runbooks/' + target + ')', target) === false],
    ['an external URL ending in the file name fails', linkHolds(surface, '[x](https://example.invalid/docs/' + target + ')', target) === false],
    ['the same relative link inside a fenced block fails', linkHolds(surface, ['```', '[x](' + target + ')', '```'].join('\n'), target) === false],
    ['a link to a file that does not exist fails', linkHolds(surface, '[x](99-no-such-file.md)', '99-no-such-file.md') === false],
  ];
  for (const [label, passed] of linkCases) if (!passed) problems.push('link: ' + label + ' failed');

  const head = ['# T', 'fetched x', 'raw sha256 x', COMMUNITY_LINE4, COMMUNITY_LINE5, ''];
  const handle = '@' + ['some', 'one'].join('');
  const email = ['a', 'b'].join('.') + '@' + ['example', 'invalid'].join('.');
  const communityCases = [
    ['a valid copy, whose line 4 names the @mentions and whose body holds @<poster>, is silent', communityProblems([...head, 'L12: thanks @<poster>']).length === 0],
    ['a body line with an @ and a handle built at run time fires', communityProblems([...head, 'L12: thanks ' + handle]).length > 0],
    ['a body line without the L<digits>: prefix fires', communityProblems([...head, 'thanks for this']).length > 0],
    ['a body line holding a handle-bearing host fires', communityProblems([...head, 'L12: see https://' + HANDLE_HOSTS[1] + '/x']).length > 0],
    ['a body line holding an email built at run time fires', communityProblems([...head, 'L12: write to ' + email]).length > 0],
    ['a copy whose line 4 is not the exact trimmed note fires', communityProblems([head[0], head[1], head[2], 'verbatim lines kept', head[4], '', 'L12: ok']).length > 0],
    ['a header line 2 holding a handle-bearing host built at run time fires', communityProblems([head[0], 'fetched https://' + HANDLE_HOSTS[1] + '/x', head[2], head[3], head[4], '', 'L12: ok']).length > 0],
    ['a line 5 with text after the pointer fires', communityProblems([head[0], head[1], head[2], head[3], COMMUNITY_LINE5 + ' see also', '', 'L12: ok']).length > 0],
  ];
  for (const [label, passed] of communityCases) if (!passed) problems.push('community: ' + label + ' failed');

  if (parserN !== EXPECT_PARSER || identCases.length !== EXPECT_IDENT || linkCases.length !== EXPECT_LINK || communityCases.length !== EXPECT_COMMUNITY) {
    problems.push('the label counts differ from the cases run (' + parserN + ' parser, ' + identCases.length + ' identifier, ' + linkCases.length + ' link, ' + communityCases.length + ' community)');
  }
  return problems.length ? bad(problems) : ok(parserN + ' parser cases, ' + identCases.length + ' identifier cases, ' + linkCases.length + ' link cases, ' + communityCases.length + ' community cases');
});

// ── V-161.10-REGISTRY ─────────────────────────────────────────────────────────────────────────
check('V-161.10-REGISTRY: one exact registry row and filename-map row, matching row counts, and both canaries equal the registry', () => {
  const reg = readFile(RE_INDEX);
  const map = readFile(FILENAME_MAP);
  const mapSrc = readFile(MAP_SCRIPT);
  const bundleSrc = readFile(BUNDLE_SCRIPT);
  const text = readFile(DOC.file);
  if (!reg || !map || !mapSrc || !bundleSrc) return bad(['registry, filename map or pipeline script missing']);
  if (!text) return bad([DOC.file + ' missing']);
  const problems = [];
  const regLines = reg.split('\n');
  const mapLines = map.split('\n');
  const rows = regLines.filter((l) => l.startsWith('| ' + DOC.id + ' |'));
  if (rows.length !== 1) return bad(['expected exactly one ' + DOC.id + ' registry row, found ' + rows.length]);
  const fm = frontmatter(text);
  const status = fm ? fm.status : null;
  if (!['Draft', 'Approved'].includes(status)) problems.push('frontmatter status is not Draft or Approved');
  const want = '| ' + [DOC.id, DOC.file, DOC.title, 'Guide', status].join(' | ') + ' |';
  if (rows[0].trim() !== want) problems.push('the ' + DOC.id + ' registry row differs from the row built from the document constants and its frontmatter status');
  const mapRows = mapLines.filter((l) => l.startsWith('| ' + DOC.id + ' |'));
  if (mapRows.length !== 1) problems.push('expected exactly one ' + DOC.id + ' filename-map row, found ' + mapRows.length);
  else {
    const [, path, fileName] = splitRow(mapRows[0]);
    if (path !== DOC.file) problems.push('the filename-map path cell differs from the document path');
    if (fileName !== DOC.mapName) problems.push('the filename-map file name differs from the expected generator output');
  }
  const regCount = regLines.filter((l) => l.startsWith('| RE-')).length;
  const mapCount = mapLines.filter((l) => l.startsWith('| RE-')).length;
  const approved = regLines.filter((l) => /\| Approved \|\s*$/.test(l)).length;
  if (mapCount !== regCount) problems.push('filename-map rows ' + mapCount + ' differ from registry rows ' + regCount);
  const mapLits = [...mapSrc.matchAll(/rows\.length === (\d{3})\b/g)].map((m) => +m[1]);
  const bundleLits = [...bundleSrc.matchAll(/rows\.length === (\d{3}),\s*'rows\.length='/g)].map((m) => +m[1]);
  if (mapLits.length !== 1 || mapLits[0] !== regCount) problems.push('filename-map canary ' + JSON.stringify(mapLits) + ' differs from the registry row count ' + regCount);
  if (bundleLits.length !== 1 || bundleLits[0] !== approved) problems.push('publish-bundle canary ' + JSON.stringify(bundleLits) + ' differs from the registry Approved count ' + approved);
  return problems.length ? bad(problems) : ok(DOC.id + ' ' + status + '; ' + regCount + ' registry rows = ' + mapCount + ' map rows; filename-map canary ' + mapLits[0] + '; publish-bundle canary ' + bundleLits[0] + ' = ' + approved + ' Approved');
});

// ── V-161.10-FRONTMATTER-SUMMARY ──────────────────────────────────────────────────────────────
check('V-161.10-FRONTMATTER-SUMMARY: nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first', () => {
  const problems = [];
  const text = readFile(DOC.file);
  const fm = text && frontmatter(text);
  if (!fm) return bad([DOC.file + ': missing or has no frontmatter']);
  const tag = DOC.id + ': ';
  if (Object.keys(fm).length !== FM_KEYS.length || FM_KEYS.some((k) => !(k in fm))) problems.push(tag + 'frontmatter keys are not exactly the nine required keys');
  if (fm.doc_id !== DOC.id) problems.push(tag + 'doc_id differs');
  if (fm.owner !== 'Intune Admin Lead') problems.push(tag + 'owner differs');
  if (fm.doc_type !== 'Guide') problems.push(tag + 'doc_type is not Guide');
  if (fm.platform !== 'macOS') problems.push(tag + 'platform is not macOS');
  if (fm.audience !== 'admin') problems.push(tag + 'audience is not admin');
  const days = (Date.parse(fm.review_by) - Date.parse(fm.last_verified)) / 86400000;
  if (!(days >= 1 && days <= 90)) problems.push(tag + 'review_by minus last_verified is ' + days + ' days, expected 1 to 90');
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^\n+/, '');
  const block = '**Platform:** ' + fm.platform + ' · **Doc Type:** ' + fm.doc_type + ' · **Doc ID:** ' + fm.doc_id + ' · **Status:** ' + fm.status;
  if (body.split('\n')[0] !== block) problems.push(tag + 'the visible block is not the line built from the frontmatter');
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const h1 = lines.filter((l, i) => !mask[i] && /^# /.test(l));
  if (h1.length !== 1 || h1[0] !== '# ' + DOC.title) problems.push(tag + 'expected exactly one H1 equal to the title, found ' + h1.length);
  const h2 = lines.findIndex((l, i) => !mask[i] && /^## /.test(l));
  if (h2 < 0 || lines[h2] !== '## Summary') problems.push(tag + 'the first H2 outside fences is not "## Summary"');
  else {
    const first = lines.slice(h2 + 1).find((l) => l.trim() !== '');
    if (!first || !first.startsWith(DOC.summaryOpening)) problems.push(tag + 'the first Summary line does not open "' + DOC.summaryOpening + '"');
  }
  return problems.length ? bad(problems) : ok(DOC.id + ' window ' + days + ' days; visible block, H1 and Summary hold');
});

// ── V-161.10-DECISIONBLOCK ────────────────────────────────────────────────────────────────────
check('V-161.10-DECISIONBLOCK: every Ask-the-admin lead-in has one blank line and a Case 2 table; the count meets the floor', () => {
  const text = readFile(DOC.file);
  if (!text) return bad([DOC.file + ' missing']);
  const r = checkDecisionBlocks(text);
  const problems = r.problems.map((p) => DOC.id + ': ' + p);
  if (r.count < DOC.minDecisionBlocks) problems.push(DOC.id + ': ' + r.count + ' block(s), minimum ' + DOC.minDecisionBlocks);
  return problems.length ? bad(problems) : ok(DOC.id + ' ' + r.count + ' block(s), minimum ' + DOC.minDecisionBlocks);
});

// ── V-161.10-WIRING ───────────────────────────────────────────────────────────────────────────
// A pair holds only through linkHolds (WR-01). The barred-hub test stays a plain substring test.
check('V-161.10-WIRING: every (surface, filename) pair holds as a resolving link and no barred hub names recipe 22', () => {
  const problems = WIRING.filter(([f, name]) => !linkHolds(f, readFile(f) ?? '', name)).map(([f, name]) => f + ' holds no resolving link to ' + name);
  // D-19 needle: no other validator reads guide 02's Location Services row (check-phase-97 pins five other needles).
  const g02 = 'docs/admin-setup-macos/02-enrollment-profile.md';
  const g02Rows = (readFile(g02) ?? '').replace(/\r/g, '').split('\n').filter((l) => l.startsWith('| Location Services |'));
  if (g02Rows.length !== 1) problems.push(g02 + ' holds ' + g02Rows.length + ' Location Services rows, expected 1');
  else {
    const row = g02Rows[0];
    if (!row.includes('Show')) problems.push(g02 + ' Location Services row lacks the Show recommendation');
    if (!row.includes('Disables Location Services')) problems.push(g02 + ' Location Services row lacks the skip-key title');
    if (!linkHolds(g02, row, '22-mac-location-services.md')) problems.push(g02 + ' Location Services row holds no resolving link to recipe 22');
  }
  // D-19 and D-25 needles: no validator names the end-user guide, and it never links an admin recipe.
  const eu = 'docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md';
  const euText = (readFile(eu) ?? '').replace(/\r/g, '');
  const euBullets = euText.split('\n').filter((l) => l.startsWith('- Location Services:'));
  if (euBullets.length !== 1 || !euBullets[0].includes('back on')) problems.push(eu + ' lacks the one Location Services bullet that holds the back-on needle');
  if (euText.includes('22-mac-location-services.md')) problems.push(eu + ' names recipe 22 (the end-user guide holds no admin link)');
  const name = DOC.file.split('/').pop();
  for (const hub of BARRED_HUBS) {
    const t = readFile(hub);
    if (t === null) problems.push(hub + ' missing');
    else if (t.includes(name)) problems.push(hub + ' names ' + name);
  }
  return problems.length ? bad(problems) : ok(WIRING.length + ' wiring pairs hold; ' + BARRED_HUBS.length + ' barred hubs name nothing');
});

// ── V-161.10-SCRIPTS ──────────────────────────────────────────────────────────────────────────
// The only check that starts a process (D-21). It extracts the two sh fences from recipe 22 on every run, rewrites each
// absolute command path to a stub under a fresh temporary directory, and runs the copy with sh and an argument array, so
// no real defaults, stat, chown, killall, readlink or sed runs. A fixed first line limits the copy's PATH to the stub
// directory (WR-03), so a bare host command prints "not found" and never runs; only the stubs restore the host PATH.
// A missing shell is a FAIL, never a skip (AS-9).
// The store is keyed by path: a value at store/val<path>/<key>, an owner at store/own<path>/owner; every write makes the path directory.
// shortcut: store paths are not normalized, so a path holding .. would leave the store; normalize if a fence path ever comes from input rather than a constant.
// The stub bodies are held here as strings; they model the 2022 report (a root write leaves root:wheel) and BSD stat.
const STUBS = {
  defaults: String.raw`#!/bin/sh
PATH=$HOST_PATH
echo "defaults $*" >> "$STORE/calls.log"
case "$1" in
  read)
    [ -f "$STORE/val$2/$3" ] || { echo "The domain/default pair of ($2, $3) does not exist" >&2; exit 1; }
    cat "$STORE/val$2/$3" ;;
  write)
    path=$2; key=$3; type=$4; v=$5
    [ "$type" = -bool ] && { [ "$v" = YES ] && v=1 || v=0; }
    case "$STUB_FAIL_WRITE" in *"$key"*) exit 1 ;; esac
    case "$STUB_IGNORE_WRITE" in *"$key"*) exit 0 ;; esac
    case "$path" in *.plist) f=$path ;; *) f=$path.plist ;; esac
    mkdir -p "$STORE/val$path" "$STORE/own$f"
    printf '%s\n' "$v" > "$STORE/val$path/$key"
    printf '%s\n' "root:wheel" > "$STORE/own$f/owner" ;;
esac
`,
  stat: String.raw`#!/bin/sh
PATH=$HOST_PATH
echo "stat $*" >> "$STORE/calls.log"
[ "$1" = -f ] && [ "$2" = '%Su:%Sg' ] || { echo "stub stat: only -f %Su:%Sg is emulated" >&2; exit 2; }
o="$STORE/own$3/owner"
[ -f "$o" ] || { echo "stat: $3: stat: No such file or directory" >&2; exit 1; }
cat "$o"
`,
  chown: String.raw`#!/bin/sh
PATH=$HOST_PATH
echo "chown $*" >> "$STORE/calls.log"
[ "$STUB_CHOWN_FAIL" = 1 ] && exit 1
mkdir -p "$STORE/own$2"
printf '%s\n' "$1" > "$STORE/own$2/owner"
`,
  killall: String.raw`#!/bin/sh
echo "killall $*" >> "$STORE/calls.log"
`,
  readlink: String.raw`#!/bin/sh
echo "/var/db/timezone/zoneinfo/America/Denver"
`,
  sed: String.raw`#!/bin/sh
PATH=$HOST_PATH
exec sed "$@"
`,
};
// Forms the fences must never hold (D-04 to D-06): each names a rejected design, not a style choice.
const REJECTED = [
  ['sudo', /\bsudo\b/],
  ['a recursive chown', /\bchown\s+-[A-Za-z]*R/],
  ['launchctl', /launchctl/],
  ['-currentHost', /-currentHost/],
  ['systemsetup', /systemsetup/],
  ['killall timed', /killall\s+timed\b/],
  ['the network-time key', /TMAutomaticTimeOnlyEnabled/],
  ['the notbackedup file', /notbackedup/],
  ['the per-host UUID file', /com\.apple\.locationd\.[A-Za-z$]/],
  ['the -bool form for Location Services', /LocationServicesEnabled\s+-bool/],
  ['the _locationd user', /_locationd/],
];
const rejectedForms = (text) => REJECTED.filter(([, re]) => re.test(text)).map(([n]) => n);
// A call counts as safe only when the command name sits directly after its own absolute path: the stub rewrite below
// handles exactly those two directories, so any other form (a bare name, /bin/chown) would run the real binary (T-161.10-11).
const ABS_DIR = { defaults: '/usr/bin/', stat: '/usr/bin/', killall: '/usr/bin/', readlink: '/usr/bin/', sed: '/usr/bin/', chown: '/usr/sbin/' };
const CALL_RE = /(^|[\s(|;&{`])((?:\/[A-Za-z0-9._-]+)*\/)?(defaults|stat|chown|killall|readlink|sed)(?=\s)/g;
const bareCalls = (text) => text.split('\n').filter((l) => !/^\s*#/.test(l))
  .reduce((n, l) => n + [...l.matchAll(CALL_RE)].filter((m) => (m[2] ?? '') !== ABS_DIR[m[3]]).length, 0);
// The rewrite handles exactly the six commands under /usr/bin and /usr/sbin; a copy runs the result under a stub-only PATH.
const toStubs = (text) => text.replace(/\/usr\/(?:bin|sbin)\/(defaults|stat|chown|killall|readlink|sed)\b/g, './stubs/$1');
const PREAMBLE = 'HOST_PATH=$PATH; export HOST_PATH; PATH="$PWD/stubs"\n';
// Counts non-comment lines (after the rewrite, and apart from line 1) that call an absolute path outside the six stubs.
const STRAY_ABS_RE = /(?<![A-Za-z0-9._\/-])\/(?:usr|bin|sbin|opt|System|Applications)\//;
const strayAbs = (text) => toStubs(text).split('\n').filter((l, i) => i > 0 && !/^\s*#/.test(l) && STRAY_ABS_RE.test(l)).length;
const shFences = (text) => [...text.matchAll(/^```sh\n([\s\S]*?)^```/gm)].map((m) => m[1]);
const LS_FILE = '/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd';
const TZA_FILE = '/Library/Preferences/com.apple.timezone.auto';
const TIMED_FILE = '/private/var/db/timed/Library/Preferences/com.apple.timed.plist';
const DTP_FILE = '/private/var/db/timed/Library/Preferences/com.apple.preferences.datetime.plist';

// Runs one script copy against the stubs in a fresh directory removed in a finally. Returns the exit code, the spawn
// error code (ETIMEDOUT after 30 s), stdout, stderr and the write calls the stubs logged.
function stubbedRun(text, setup, env = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'loc22-'));
  try {
    mkdirSync(join(dir, 'stubs'));
    mkdirSync(join(dir, 'store', 'val'), { recursive: true });
    mkdirSync(join(dir, 'store', 'own'), { recursive: true });
    for (const [n, body] of Object.entries(STUBS)) {
      writeFileSync(join(dir, 'stubs', n), body);
      chmodSync(join(dir, 'stubs', n), 0o755);
    }
    writeFileSync(join(dir, 'copy.sh'), PREAMBLE + toStubs(text));
    setup({
      val: (p, k, v) => { const d = join(dir, 'store', 'val', p); mkdirSync(d, { recursive: true }); writeFileSync(join(d, k), v + '\n'); },
      own: (p, o) => { const d = join(dir, 'store', 'own', p); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'owner'), o + '\n'); },
    });
    const store = join(dir, 'store').split('\\').join('/');
    const r = spawnSync('sh', ['copy.sh'], { cwd: dir, encoding: 'utf8', timeout: 30000, env: { ...process.env, STORE: store, ...env } });
    const calls = existsSync(join(dir, 'store', 'calls.log')) ? readFileSync(join(dir, 'store', 'calls.log'), 'utf8').split('\n') : [];
    return {
      rc: r.status, err: r.error ? r.error.code : null, out: r.stdout ?? '', errOut: r.stderr ?? '',
      writes: calls.filter((l) => l.startsWith('defaults write')).length,
      chowns: calls.filter((l) => l.startsWith('chown')).length,
      killalls: calls.filter((l) => l.startsWith('killall locationd')).length,
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const allOn = ({ val, own }) => {
  val(LS_FILE, 'LocationServicesEnabled', 1); val(TZA_FILE, 'Active', 1);
  val(TIMED_FILE, 'TMAutomaticTimeZoneEnabled', 1); own(TIMED_FILE, '_timed:_timed');
  val(DTP_FILE, 'timezoneset', 1); own(DTP_FILE, '_timed:_timed');
};
const allOff = () => {};
const rootOwned = (s) => { allOn(s); s.own(TIMED_FILE, 'root:wheel'); };
const rootOwnedDtp = (s) => { allOn(s); s.own(DTP_FILE, 'root:wheel'); };

check('V-161.10-SCRIPTS: both sh fences hold no rejected form, no bare call and no unstubbed absolute path, pass sh -n and bash -n, and behave against stubs under a stub-only PATH', () => {
  const text = readFile(DOC.file);
  if (!text) return bad([DOC.file + ' missing']);
  const fences = shFences(text);
  if (fences.length !== 2) return bad(['expected exactly 2 sh fences, found ' + fences.length]);
  const [enforce, report] = fences;
  const problems = [];
  if (!enforce.includes('LocationServicesEnabled')) problems.push('the first fence holds no LocationServicesEnabled write');
  if (!/\bls=/.test(report)) problems.push('the second fence holds no ls= echo');
  fences.forEach((f, i) => {
    const tag = 'fence ' + (i + 1) + ': ';
    if (!f.startsWith('#!/bin/sh\n')) problems.push(tag + 'does not start #!/bin/sh');
    const rej = rejectedForms(f);
    if (rej.length) problems.push(tag + 'holds rejected form(s): ' + rej.join(', '));
    const bare = bareCalls(f);
    if (bare) problems.push(tag + bare + ' non-comment line(s) call defaults, stat, chown, killall, readlink or sed without an absolute path');
    const stray = strayAbs(f);
    if (stray) problems.push(tag + stray + ' line(s) call an absolute path outside the six stubbed commands');
  });
  // syntax: sh -n and bash -n on each fence, in a temporary directory
  let syntaxOk = 0;
  const dir = mkdtempSync(join(tmpdir(), 'loc22-syn-'));
  try {
    fences.forEach((f, i) => {
      writeFileSync(join(dir, 'x' + i + '.sh'), f);
      for (const shell of ['sh', 'bash']) {
        const r = spawnSync(shell, ['-n', 'x' + i + '.sh'], { cwd: dir, encoding: 'utf8', timeout: 30000 });
        if (r.error) problems.push('the shell ' + shell + ' could not start or timed out (' + r.error.code + ')');
        else if (r.status !== 0) problems.push(shell + ' -n failed on fence ' + (i + 1));
        else syntaxOk++;
      }
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  if (problems.length) return bad(problems);
  // seven enforcement cases: the five from 161.10-02, the failed Location Services write from 161.10-04 and the datetime owner case from quick 261202-pyh
  const cases = [
    ['all on: exit 0, no write, no chown, no killall', stubbedRun(enforce, allOn), (r) => r.rc === 0 && r.writes === 0 && r.chowns === 0 && r.killalls === 0],
    ['all off: exit 0, 4 writes, 2 chown, 1 killall locationd', stubbedRun(enforce, allOff), (r) => r.rc === 0 && r.writes === 4 && r.chowns === 2 && r.killalls === 1],
    ['a write macOS ignores: exit 1', stubbedRun(enforce, allOff, { STUB_IGNORE_WRITE: 'Active' }), (r) => r.rc === 1],
    ['a root-owned timed file: exit 0, 1 write, 1 chown, no killall', stubbedRun(enforce, rootOwned), (r) => r.rc === 0 && r.writes === 1 && r.chowns === 1 && r.killalls === 0],
    ['a root-owned datetime file: exit 0, 1 write, 1 chown, no killall', stubbedRun(enforce, rootOwnedDtp), (r) => r.rc === 0 && r.writes === 1 && r.chowns === 1 && r.killalls === 0],
    ['a failed chown: exit 1', stubbedRun(enforce, allOff, { STUB_CHOWN_FAIL: '1' }), (r) => r.rc === 1],
    ['a failed Location Services write: exit 1, no killall', stubbedRun(enforce, allOff, { STUB_FAIL_WRITE: 'LocationServicesEnabled' }), (r) => r.rc === 1 && r.killalls === 0],
  ];
  for (const [label, r, want] of cases) {
    if (r.err) problems.push('case "' + label + '" could not start sh or timed out (' + r.err + ')');
    else if (r.errOut.includes('not found')) problems.push('case "' + label + '": a command was not found under the stub-only PATH');
    else if (!want(r)) problems.push('case "' + label + '" failed (exit ' + r.rc + ', ' + r.writes + ' writes, ' + r.chowns + ' chown, ' + r.killalls + ' killall)');
  }
  // three harness negatives: each mutation must be present, and must change the outcome, so the harness can fail
  const readBack = /^.*Read-back failed: com\.apple\.timezone\.auto Active.*\n/m;
  const ownerTest = 'if ! on_owned "$file" "$key"; then';
  let negatives = 0;
  if (!readBack.test(enforce)) problems.push('harness negative 1: the Active read-back line is not present to mutate');
  else if (stubbedRun(enforce.replace(readBack, ''), allOff, { STUB_IGNORE_WRITE: 'Active' }).rc !== 0) problems.push('harness negative 1: dropping the Active read-back did not change the ignored-write case');
  else negatives++;
  if (!enforce.includes(ownerTest)) problems.push('harness negative 2: the owner test is not present to mutate');
  else if (stubbedRun(enforce.replace(ownerTest, 'if ! on "$file" "$key"; then'), rootOwned).writes !== 0) problems.push('harness negative 2: the value-only test did not stop the root-owned write');
  else negatives++;
  const dtpClause = ' && on_owned "$DTP" timezoneset';
  const dtpWant = 'ls=1 tzauto=1 tztimed=0 zone=America/Denver\n';
  if (!report.includes(dtpClause)) problems.push('harness negative 3: the datetime clause is not present to mutate in the report');
  else if (stubbedRun(report.replace(dtpClause, ''), rootOwnedDtp).out === dtpWant) problems.push('harness negative 3: dropping the datetime clause from timed_ok did not change the root-owned datetime report');
  else negatives++;
  // PATH-limit probe: the probe line goes before the fence text, whose last line is an exit; the bare touch must not be found
  let probes = 0;
  if (!stubbedRun('touch loc22-probe\n' + enforce, allOn).errOut.includes('not found')) problems.push('PATH-limit probe: a bare host command ran in the fence copy');
  else probes++;
  // one rejected-form fixture: a recursive chown line, a /bin/chown call, a bare chown call or an absolute path outside the six stubs, appended, must be flagged
  const fixture = rejectedForms(enforce + '\n/usr/sbin/chown -R _locationd:_locationd /var/db/locationd\n');
  const strayCall = bareCalls(enforce + '\n/bin/chown x y\n') > bareCalls(enforce) && bareCalls(enforce + '\nchown x y\n') > bareCalls(enforce);
  const strayPath = strayAbs(enforce + '\n/usr/bin/plutil -replace k -bool YES x\n') > strayAbs(enforce) && strayAbs(enforce + '\n/bin/rm -f x\n') > strayAbs(enforce);
  const fixtureFired = fixture.includes('a recursive chown') && strayCall && strayPath ? 1 : 0;
  if (!fixtureFired) problems.push('rejected-form fixture: a recursive chown line, a /bin/chown call, a bare chown call or a stray absolute path was not flagged');
  // the report in four states
  let states = 0;
  for (const [label, setup, want] of [['on', allOn, 'ls=1 tzauto=1 tztimed=1 zone=America/Denver'], ['off', allOff, 'ls=0 tzauto=0 tztimed=0 zone=America/Denver'], ['root-owned timed file', rootOwned, 'ls=1 tzauto=1 tztimed=0 zone=America/Denver'], ['root-owned datetime file', rootOwnedDtp, 'ls=1 tzauto=1 tztimed=0 zone=America/Denver']]) {
    const r = stubbedRun(report, setup);
    if (r.err || r.rc !== 0 || r.errOut.includes('not found') || r.out !== want + '\n') problems.push('report in the ' + label + ' state did not print exactly one line in the expected format');
    else states++;
  }
  if (problems.length) return bad(problems);
  return ok('2 fences; syntax ' + syntaxOk + ' of 4; ' + cases.length + ' cases; ' + negatives + ' harness negatives caught; ' + probes + ' PATH-limit probe held; ' + fixtureFired + ' rejected-form fixture fired; report ' + states + ' states');
});

// ── V-161.10-NOSECRETS ────────────────────────────────────────────────────────────────────────
check('V-161.10-NOSECRETS: no GUID or serial value in recipe 22 or the phase directory, and only the allowed placeholders in recipe 22', () => {
  if (!PHASE_DIR) return bad(['phase directory not found at either ' + PHASE_DIR_CANDIDATES.join(' or ')]);
  const phaseAbs = join(ROOT, PHASE_DIR);
  const files = walk(phaseAbs, []).filter((f) => !SKIP_DIRS.has(relative(phaseAbs, f).split(/[\\/]/)[0]));
  if (existsSync(join(ROOT, DOC.file))) files.push(join(ROOT, DOC.file));
  const count = { GUID: 0, SERIAL: 0 };
  const paths = new Set();
  for (const f of readable(files)) {
    const text = textOf(f);
    const g = scanGuid(text);
    const s = scanSerial(text);
    count.GUID += g;
    count.SERIAL += s;
    if (g + s > 0) paths.add(rel(f));
  }
  const hits = Object.entries(count).filter(([, v]) => v > 0).map(([k, v]) => k + '=' + v);
  const problems = [];
  if (hits.length) problems.push('hits (counts only): ' + hits.join(', ') + '; files: ' + [...paths].join(', '));
  const recipe = readFile(DOC.file) ?? '';
  const stray = [...recipe.matchAll(/<([A-Z][A-Z0-9_]*)>/g)].filter((m) => !PLACEHOLDERS.includes(m[1])).length;
  if (stray > 0) problems.push(DOC.file + ' holds ' + stray + ' angle-bracket placeholder(s) outside the allowlist');
  if (problems.length) return bad(problems);
  return ok('GUID 0, SERIAL 0 across ' + files.length + ' files; placeholders within the ' + PLACEHOLDERS.length + '-name allowlist; empty GUID and serial allowlist; phase directory ' + PHASE_DIR);
});

// ── V-161.10-COMMUNITY ────────────────────────────────────────────────────────────────────────
check('V-161.10-COMMUNITY: ten trimmed community copies in shape, and recipe 22 holds no @ and no handle-bearing host', () => {
  if (!PHASE_DIR) return bad(['phase directory not found at either ' + PHASE_DIR_CANDIDATES.join(' or ')]);
  const dir = join(ROOT, PHASE_DIR, 'sources');
  const names = existsSync(dir) ? readdirSync(dir).filter((n) => n.startsWith(COMMUNITY_GLOB_PREFIX) && n.endsWith('.txt')) : [];
  const problems = [];
  if (names.length !== EXPECT_COMMUNITY_FILES) problems.push(names.length + ' community copies found, expected ' + EXPECT_COMMUNITY_FILES);
  for (const n of names) {
    const kinds = communityProblems(readFile(rel(join(dir, n))).split('\n'));
    if (kinds.length) problems.push(rel(join(dir, n)) + ': ' + kinds.join(', '));
  }
  const recipe = readFile(DOC.file) ?? '';
  if (recipe.includes('@')) problems.push(DOC.file + ' holds an @ character');
  if (HANDLE_HOSTS.some((h) => recipe.includes(h))) problems.push(DOC.file + ' holds a handle-bearing host');
  return problems.length ? bad(problems) : ok(names.length + ' community copies in shape; recipe 22 holds no @ and no handle-bearing host');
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
