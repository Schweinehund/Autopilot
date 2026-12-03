#!/usr/bin/env node
// check-phase-161.9.mjs -- Phase 161.9 structural leaf (macOS secure baseline recipe 21, RE-257)
//
// Standalone and hand-written, forked from check-phase-161.8.mjs into a single-document leaf (D-28). Node
// built-ins only. It starts no other process: every check is a static file read. It pins no line number and no
// file length. The v1.23 apex is wired by Phase 167, which adds '161.9' to CHAIN_EXTRA; check-phase-159.mjs is
// not edited here.
//
// STRUCTURAL ONLY: it says nothing about whether the prose is true. The secrets check reports counts and the
// relative paths of offending files, and never the matched text.
//
// No tenant check (D-31 item 9): the source todo holds no backtick span, so there is no needle to derive. The
// identifier guard is the GUID rule and the serial rule, and the 161.8 leaf's docs-wide tenant check already
// reads recipe 21 for its own needle.
//
// Parts of the 161.8 leaf dropped: the TENANT check, deriveNeedles, countOccurrences, the todo constants and the
// second document. Parts fixed: WR-01 (a wiring pair held for a wrong directory, an external URL, a fenced link
// or a missing target; linkHolds resolves the target from the surface's own directory and needs the file),
// WR-04 (the registry check compared a row prefix; it now compares the whole row, the filename-map path cell and
// both row counts), and PT-8 (the decision-block floor equals the authored block count).
// Added by quick 261128-cfx (161.9 PT-7): V-161.9-NOCLAIM fails if the firewall claim that SBL-02 removed returns to guide 03 or guide 06.
// Added by quick 261203-buh (backlog 999.39): WR-01 (links in code spans, fences and HTML comments never count, a fragment must be a real anchor, and every relative link of recipe 21 resolves), IN-03 (wiring pairs pin a repo-relative path), IN-01 (a fence closes only on a bare line, and a repeated frontmatter key is reported) and IN-02 (NOSECRETS scans recipe 21, the five other edited docs and the phase directory outside sources/, against a digest allowlist).
//
// Checks, in run order:
//   V-161.9-FIXTURES            inline fixtures prove the decision-block parser rejects malformed blocks and keeps a fence open past
//                               an info-string line, the GUID and serial rules fire and stay silent where they must, linkHolds
//                               pins the resolved path and rejects masked, dangling and wrong-directory links, and the
//                               removed-claim needles fire on the removed text and stay silent on the sourced text
//   V-161.9-REGISTRY            one exact registry row and filename-map row, and both pipeline canaries equal the registry
//   V-161.9-FRONTMATTER-SUMMARY nine keys, no repeated key, fixed fields, 1 to 90 day window, visible block, one H1, Summary first
//   V-161.9-DECISIONBLOCK       every Ask-the-admin lead-in: one blank line and a Case 2 table; the count meets the floor
//   V-161.9-WIRING              every relative link and anchor in recipe 21 resolves, each (surface, target path) pair holds as a
//                               resolving link, and the three barred hubs name nothing
//   V-161.9-NOSECRETS           GUID and serial rules over recipe 21, the five other docs this phase edited and the phase directory
//                               outside sources/, with a SHA-256 digest allowlist of three Microsoft-published GUIDs
//   V-161.9-NOCLAIM             guide 03 and guide 06 hold none of the three removed firewall-claim phrases
//
// Usage: node scripts/validation/check-phase-161.9.mjs [--verbose]
// Exit code: 0 if every check passes; 1 if any FAIL.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
  id: 'RE-257',
  file: 'docs/recipes/21-mac-secure-baseline.md',
  title: 'Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune',
  summaryOpening: 'Following this recipe yields ',
  minDecisionBlocks: 18,
  mapName: 'mac-secure-baseline-firewall-gatekeeper-screen-lock-and-restrictions-through-intune.docx',
};
// [surface, repo-relative target path the surface must link to], one pair per line. A pair enters this list in the commit that lands its link.
const WIRING = [
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/recipes/11-mac-platform-sso-secure-enclave-key.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/recipes/12-mac-platform-sso-password-sync.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/recipes/13-macos-zero-trust-compliant-device-access.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/recipes/17-mac-defender-for-endpoint.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/recipes/18-mac-ddm-software-updates.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/recipes/19-mac-filevault.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/admin-setup-macos/03-configuration-profiles.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/admin-setup-macos/13-defender-for-endpoint-configuration.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/admin-setup-macos/07-platform-sso-setup.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/admin-setup-macos/05-compliance-policy.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/l1-runbooks/12-macos-profile-not-applied.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/l1-runbooks/14-macos-compliance-access-blocked.md'],
  ['docs/recipes/21-mac-secure-baseline.md', 'docs/l2-runbooks/13-macos-compliance.md'],
  ['docs/index.md', 'docs/recipes/21-mac-secure-baseline.md'],
  ['docs/admin-setup-macos/00-overview.md', 'docs/recipes/21-mac-secure-baseline.md'],
  ['docs/admin-setup-macos/03-configuration-profiles.md', 'docs/recipes/21-mac-secure-baseline.md'],
  ['docs/recipes/13-macos-zero-trust-compliant-device-access.md', 'docs/recipes/21-mac-secure-baseline.md'],
];
const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';
const MAP_SCRIPT = 'scripts/pipeline/build-filename-map.mjs';
const BUNDLE_SCRIPT = 'scripts/pipeline/build-publish-bundle.mjs';
const BARRED_HUBS = ['docs/common-issues.md', 'docs/quick-ref-l1.md', 'docs/quick-ref-l2.md'];
const CASE2_HEADER = '| Option | When to choose | Recorded as |';
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];
// SBL-02 removed an unsourced firewall claim from guide 03 and guide 06 (161.9 PT-7). The needles are literal phrases, never
// the bare words, because guide 03's delivery-channel paragraph legitimately names APNs and IME.
const CLAIM_FILES = ['docs/admin-setup-macos/03-configuration-profiles.md', 'docs/admin-setup-macos/06-config-failures.md'];
const CLAIM_NEEDLES = ['break MDM communication', 'without MDM exceptions', '(APNs, IME)'];
// Whitespace runs collapse to one space and case folds, so a phrase wrapped across a line break still counts.
function claimHits(text) {
  const s = text.replace(/\s+/g, ' ').toLowerCase();
  return CLAIM_NEEDLES.reduce((n, x) => n + s.split(x.toLowerCase()).length - 1, 0);
}

// Phase 167 archives phase directories, so the phase directory is resolved at run time from two places.
const PHASE_NAME = '161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee';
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
    const m = lines[i].match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (!fence) { if (m) fence = m[1]; }
    // CommonMark: a closing fence takes no info string, so a line of backticks plus js stays inside the fence.
    else if (m && m[1][0] === fence[0] && m[1].length >= fence.length && m[2].trim() === '') fence = null;
    else mask[i] = true;
  }
  return mask;
}

function frontmatter(content) {
  const m = content.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const fm = {};
  const repeated = [];
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (!kv) continue;
    if (kv[1] in fm && !repeated.includes(kv[1])) repeated.push(kv[1]);
    fm[kv[1]] = kv[2].trim();
  }
  return { fm, repeated };
}

const splitRow = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());

// ── GitHub anchor model (copied from check-phase-161.2.mjs: githubSlug, stripHeadingText, computeAnchorSetFromContent) ──
function githubSlug(text) {
  return text.toLowerCase().replace(/[^a-z0-9 _-]/g, '').replace(/ /g, '-');
}
const stripHeadingText = (raw) => raw.replace(/\*\*/g, '').replace(/`/g, '').trim();
// Explicit <a id> anchors verbatim, plus every heading's slug with encounter-order dedup (-1, -2, ...), fences masked.
function computeAnchorSetFromContent(content) {
  const set = new Set();
  const lines = content.split('\n');
  const mask = fenceMask(lines);
  for (let i = 0; i < lines.length; i++) {
    if (mask[i]) continue;
    for (const m of lines[i].matchAll(/<a\s+id\s*=\s*"([a-zA-Z0-9_-]+)"\s*>\s*<\/a>/g)) set.add(m[1]);
  }
  const seen = new Map();
  for (let i = 0; i < lines.length; i++) {
    if (mask[i]) continue;
    const m = lines[i].match(/^#{1,6}\s+(.*)$/);
    if (!m) continue;
    const base = githubSlug(stripHeadingText(m[1]));
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    set.add(count === 0 ? base : base + '-' + count);
  }
  return set;
}

// ── Link resolution (WR-01) ───────────────────────────────────────────────────────────────────
const hasScheme = (t) => /^[a-z][a-z0-9+.-]*:/i.test(t);

// Raw link targets, fragment kept. Fenced lines, single-line inline code spans and HTML comments (one line or several) never count.
// shortcut: reference-style links and code spans that cross a line break are not parsed, widen if a surface ever uses them
function linkRefs(text) {
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const kept = lines.map((l, i) => (mask[i] ? '' : l.replace(/`[^`\n]*`/g, (s) => ' '.repeat(s.length))));
  const clean = kept.join('\n').replace(/<!--[\s\S]*?-->/g, (s) => s.replace(/[^\n]/g, ' '));
  return [...clean.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
}

// Repo-relative forward-slash path the target resolves to from the surface's own directory, or null when the target has a URL
// scheme, is not an existing regular file, or carries a fragment that is not an anchor of the target file.
function resolveRef(surface, target) {
  if (hasScheme(target)) return null;
  const i = target.indexOf('#');
  const file = i < 0 ? target : target.slice(0, i);
  const frag = i < 0 ? '' : target.slice(i + 1);
  const abs = file === '' ? resolve(ROOT, surface) : resolve(ROOT, dirname(surface), file);
  if (!existsSync(abs) || !statSync(abs).isFile()) return null;
  if (frag !== '' && !computeAnchorSetFromContent(readFile(rel(abs)) ?? '').has(frag)) return null;
  return rel(abs);
}

// A pair holds when some link in the surface resolves to exactly the pinned repo-relative path.
function linkHolds(surface, text, target) {
  return linkRefs(text).some((t) => resolveRef(surface, t) === target);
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

// ── NOSECRETS rules (counts and paths only, never the matched text) ───────────────────────────
// Every pattern is assembled from pieces, so this file holds no GUID-shaped literal; the allowlist holds digests, never values.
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
// The secrets rule skips sources/ only: saved Microsoft pages carry page-metadata GUIDs.
const SKIP_DIRS = new Set(['sources']);
// Recipe 21 plus the five other docs this phase edited; each one that exists is scanned.
const SCAN_DOCS = [
  DOC.file,
  'docs/index.md',
  'docs/admin-setup-macos/00-overview.md',
  'docs/admin-setup-macos/03-configuration-profiles.md',
  'docs/admin-setup-macos/06-config-failures.md',
  'docs/recipes/13-macos-zero-trust-compliant-device-access.md',
];
const sha256 = (s) => createHash('sha256').update(s).digest('hex');
// SHA-256 digests of lower-cased GUIDs that Microsoft publishes. The values sit in saved sources, so no GUID literal is held here.
const GUID_ALLOW = new Set([
  // Microsoft Learn page-metadata id, held by .planning/phases/161.9-*/sources/161.9-src-ms-intune-es-firewall.md
  '555f0397b4f146cff2bc5657b9a8470e5f78f36f90b8a42f5ed92c7f53b48dae',
  // Microsoft Learn page-metadata id, held by .planning/phases/161.9-*/sources/161.9-src-ms-intune-es-firewall.md
  '02d8616d6648ce049d03c7065311682f0c1082a39b45164d7f85ef3d6feb6e92',
  // Microsoft's published authenticator id that recipe 13 quotes, held by .planning/phases/161.1-*/sources/161.1-src-entra-psso.txt
  '0525e80ccc3195f55b3f6984ebdd24edb64c59d64cb726025beaeba183cd09bd',
]);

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
const scanGuid = (text, allow = GUID_ALLOW) => [...text.matchAll(GUID_RE)].filter((m) => !allow.has(sha256(m[0].toLowerCase()))).length;
const scanSerial = (text) => [...text.matchAll(SERIAL_RE)].length;
const textOf = (abs) => decode(readFileSync(abs));
const readable = (files) => files.filter((f) => !SKIP_EXT.has(extname(f).toLowerCase()));

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (name, fn) => CHECKS.push({ name, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.9-FIXTURES ──────────────────────────────────────────────────────────────────────────
const EXPECT_PARSER = 9;
const EXPECT_IDENT = 13;
const EXPECT_LINK = 11;
const EXPECT_CLAIM = 3;
check('V-161.9-FIXTURES: 9 parser cases, 13 identifier cases, 11 link cases and 3 claim cases fire or stay silent as required', () => {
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
  const rep2 = ['---', 'status: Draft', 'status: Approved', '---', ''].join('\n');
  const repKeys = frontmatter(rep2)?.repeated ?? [];
  if (!(repKeys.length === 1 && repKeys[0] === 'status')) problems.push('parser: a repeated frontmatter key was not reported');
  const infoFenced = checkDecisionBlocks(doc('```', '```js', ...c2, '```')).count === 0;
  if (!infoFenced) problems.push('parser: a line with an info string closed the fence');
  const parserN = parserCases.length + 3;

  const fresh = ['1a2b3c4d', '1a2b', '1a2b', '1a2b', '1a2b3c4d5e6f'].join('-');
  const mixedToken = 'AB12'.repeat(2) + 'CD';
  const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('Use ' + fresh + ' here.', 'utf16le')]);
  const label11 = 'baseline' + '26';
  const identCases = [
    ['a GUID fires', scanGuid('Use ' + fresh + ' here.') >= 1],
    ['a GUID whose digest is in the allow set stays silent', scanGuid('Use ' + fresh + ' here.', new Set([sha256(fresh.toLowerCase())])) === 0],
    ['serial field plus a 10 to 12 character token fires', scanSerial('Serial number: ' + mixedToken) >= 1],
    ['SerialNumber field plus a token fires', scanSerial('SerialNumber = ' + 'Z9'.repeat(5)) >= 1],
    ['a Mac- device name plus a token fires', scanSerial('Mac-' + 'C0'.repeat(5) + ' shows 26.1') >= 1],
    ['the words serial number is plus a token fires', scanSerial('The serial number is ' + 'K7'.repeat(6)) >= 1],
    ['the words serial number plus ordinary words stay silent', scanSerial('The serial number comes from the device record and nowhere else.') === 0],
    ['a long letters-only word after the field stays silent', scanSerial('serial number: ' + 'environment') === 0],
    ['a plain 10 to 12 letter word, then a real token, fires', scanSerial('serial number: ' + 'environment ' + mixedToken) >= 1],
    ['a path such as docs/notes plus a mixed token stays silent', scanSerial('See docs/notes ' + mixedToken + ' for it.') === 0],
    ['a UTF-16LE buffer with a GUID fires after decode (PT-7)', scanGuid(decode(utf16)) >= 1],
    ['the recipe 21 file name, then a 10 to 12 character letters-and-digits token built at run time, stays silent (PT-4)', scanSerial(name + ' sets the ' + label11 + ' label') === 0],
    ['S/N plus a 10 to 12 character token fires (PT-5)', scanSerial('S/N ' + mixedToken) >= 1],
  ];
  for (const [label, passed] of identCases) if (!passed) problems.push('identifier: ' + label + ' failed');

  const file19 = '19-mac-filevault.md';
  const target = 'docs/recipes/' + file19;
  const surface = DOC.file;
  const ovMac = 'docs/admin-setup-macos/00-overview.md';
  const linkCases = [
    ['a bare file name is not a link', linkHolds(surface, 'see ' + file19, target) === false],
    ['a relative link with a real fragment to an existing file holds', linkHolds(surface, '[x](' + file19 + '#summary)', target) === true],
    ['a link with a dangling fragment fails', linkHolds(surface, '[y](' + file19 + '#nope-no-such-anchor)', target) === false],
    ['a link wrapped in inline code fails', linkHolds(surface, '`[x](' + file19 + ')`', target) === false],
    ['a link inside a one-line HTML comment fails', linkHolds(surface, '<!-- [y](' + file19 + ') -->', target) === false],
    ['a link inside a two-line HTML comment fails', linkHolds(surface, ['<!--', '[y](' + file19 + ')', '-->'].join('\n'), target) === false],
    ['a same-named file in another directory fails', linkHolds(surface, '[x](../admin-setup-ios/00-overview.md)', ovMac) === false],
    ['the same file name in the pinned directory holds', linkHolds(surface, '[x](../admin-setup-macos/00-overview.md)', ovMac) === true],
    ['an external URL ending in the file name fails', linkHolds(surface, '[x](https://example.invalid/docs/' + file19 + ')', target) === false],
    ['the same relative link inside a fenced block fails', linkHolds(surface, ['```', '[x](' + file19 + ')', '```'].join('\n'), target) === false],
    ['a link to a file that does not exist fails', linkHolds(surface, '[x](99-no-such-file.md)', 'docs/recipes/99-no-such-file.md') === false],
  ];
  for (const [label, passed] of linkCases) if (!passed) problems.push('link: ' + label + ' failed');

  const claimCases = [
    ['the removed guide 06 row fires', claimHits('| Firewall blocks incoming without MDM exceptions | Intune | Device stops checking in; app deployment fails |') >= 1],
    ['the removed callout tail, wrapped across a line break, fires', claimHits('can break MDM\ncommunication and app deployment.') >= 1],
    ['the current sourced callout joined with the delivery-channel sentence stays silent', claimHits('Setting Block all incoming connections to Yes blocks all sharing services, including screen sharing and remote access. If a profile fails to deliver, troubleshoot APNs connectivity, not the IME agent.') === 0],
  ];
  for (const [label, passed] of claimCases) if (!passed) problems.push('claim: ' + label + ' failed');

  if (parserN !== EXPECT_PARSER || identCases.length !== EXPECT_IDENT || linkCases.length !== EXPECT_LINK || claimCases.length !== EXPECT_CLAIM) {
    problems.push('the label counts differ from the cases run (' + parserN + ' parser, ' + identCases.length + ' identifier, ' + linkCases.length + ' link, ' + claimCases.length + ' claim)');
  }
  return problems.length ? bad(problems) : ok(parserN + ' parser cases, ' + identCases.length + ' identifier cases, ' + linkCases.length + ' link cases, ' + claimCases.length + ' claim cases');
});

// ── V-161.9-REGISTRY ──────────────────────────────────────────────────────────────────────────
check('V-161.9-REGISTRY: one exact registry row and filename-map row, matching row counts, and both canaries equal the registry', () => {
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
  const fm = frontmatter(text)?.fm;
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

// ── V-161.9-FRONTMATTER-SUMMARY ───────────────────────────────────────────────────────────────
check('V-161.9-FRONTMATTER-SUMMARY: nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first', () => {
  const problems = [];
  const text = readFile(DOC.file);
  const parsed = text && frontmatter(text);
  if (!parsed) return bad([DOC.file + ': missing or has no frontmatter']);
  const { fm, repeated } = parsed;
  const tag = DOC.id + ': ';
  if (repeated.length) problems.push(tag + 'frontmatter repeats key(s): ' + repeated.join(', '));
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

// ── V-161.9-DECISIONBLOCK ─────────────────────────────────────────────────────────────────────
check('V-161.9-DECISIONBLOCK: every Ask-the-admin lead-in has one blank line and a Case 2 table; the count meets the floor', () => {
  const text = readFile(DOC.file);
  if (!text) return bad([DOC.file + ' missing']);
  const r = checkDecisionBlocks(text);
  const problems = r.problems.map((p) => DOC.id + ': ' + p);
  if (r.count < DOC.minDecisionBlocks) problems.push(DOC.id + ': ' + r.count + ' block(s), minimum ' + DOC.minDecisionBlocks);
  return problems.length ? bad(problems) : ok(DOC.id + ' ' + r.count + ' block(s), minimum ' + DOC.minDecisionBlocks);
});

// ── V-161.9-WIRING ────────────────────────────────────────────────────────────────────────────
// Every relative link of recipe 21 must resolve, with its fragment (WR-01). A pair holds only through linkHolds. The barred-hub
// test stays a plain substring test.
check('V-161.9-WIRING: every relative link and anchor in recipe 21 resolves, every (surface, target) pair holds as a resolving link, and no barred hub names recipe 21', () => {
  const problems = [];
  const doc = readFile(DOC.file);
  let nRel = 0, nAnchored = 0;
  if (doc === null) problems.push(DOC.file + ' missing');
  else {
    for (const t of linkRefs(doc)) {
      if (hasScheme(t)) continue;
      nRel++;
      if (t.includes('#')) nAnchored++;
      if (resolveRef(DOC.file, t) === null) problems.push(DOC.file + ': link ' + t + ' does not resolve');
    }
  }
  for (const [f, target] of WIRING) if (!linkHolds(f, readFile(f) ?? '', target)) problems.push(f + ' holds no resolving link to ' + target);
  const name = DOC.file.split('/').pop();
  for (const hub of BARRED_HUBS) {
    const t = readFile(hub);
    if (t === null) problems.push(hub + ' missing');
    else if (t.includes(name)) problems.push(hub + ' names ' + name);
  }
  return problems.length ? bad(problems) : ok(nRel + ' relative links in recipe 21 resolve, ' + nAnchored + ' of them anchored; ' + WIRING.length + ' wiring pairs hold; ' + BARRED_HUBS.length + ' barred hubs name nothing');
});

// ── V-161.9-NOSECRETS ─────────────────────────────────────────────────────────────────────────
check('V-161.9-NOSECRETS: no GUID outside the digest allowlist and no serial value in recipe 21, the five other docs this phase edited, or the phase directory outside sources/', () => {
  if (!PHASE_DIR) return bad(['phase directory not found at either ' + PHASE_DIR_CANDIDATES.join(' or ')]);
  const phaseAbs = join(ROOT, PHASE_DIR);
  const files = walk(phaseAbs, []).filter((f) => !SKIP_DIRS.has(relative(phaseAbs, f).split(/[\\/]/)[0]));
  for (const d of SCAN_DOCS) if (existsSync(join(ROOT, d))) files.push(join(ROOT, d));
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
  if (hits.length) return bad(['hits (counts only): ' + hits.join(', ') + '; files: ' + [...paths].join(', ')]);
  return ok('GUID 0, SERIAL 0 across ' + files.length + ' files; ' + GUID_ALLOW.size + '-entry allowlist (SHA-256 digests of Microsoft-published GUIDs); phase directory ' + PHASE_DIR);
});

// ── V-161.9-NOCLAIM ───────────────────────────────────────────────────────────────────────────
check('V-161.9-NOCLAIM: guide 03 and guide 06 hold none of the three removed firewall-claim phrases', () => {
  const problems = [];
  for (const f of CLAIM_FILES) {
    const text = readFile(f);
    if (text === null) { problems.push(f + ' missing'); continue; }
    const n = claimHits(text);
    if (n > 0) problems.push(f + ' holds ' + n + ' hit(s) of the removed claim');
  }
  return problems.length ? bad(problems) : ok('0 hits of ' + CLAIM_NEEDLES.length + ' phrases across ' + CLAIM_FILES.length + ' files');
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
