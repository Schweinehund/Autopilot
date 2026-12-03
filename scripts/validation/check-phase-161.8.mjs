#!/usr/bin/env node
// check-phase-161.8.mjs -- Phase 161.8 structural leaf (macOS Microsoft 365 apps recipe 20 and guide 14, RE-255 and RE-256)
//
// Standalone and hand-written from check-phase-161.7.mjs (D-30). Node built-ins only. It starts no other
// process: every check is a static file read. It pins no line number and no file length. The v1.23 apex is
// wired by Phase 167, which adds '161.8' to CHAIN_EXTRA; check-phase-159.mjs is not edited here.
//
// STRUCTURAL ONLY: it says nothing about whether the prose is true. The secrets and tenant checks report counts
// and the relative paths of offending files, and never the matched text.
//
// Parts of the 161.7 leaf dropped: the recovery-key rule (FileVault's) and the GUID allowlist with its size pin
// (D-34: the two documents print no Microsoft sample value, so the allowlist is empty and has no code).
// Part added: deriveNeedles and V-161.8-TENANT, a run-time tenant-string guard whose needle is never written down.
//
// Checks, in run order:
//   V-161.8-FIXTURES            inline fixtures prove the decision-block parser rejects malformed blocks, the GUID and
//                               serial rules fire and stay silent where they must, the link test tells a markdown link
//                               from a bare file name, and the tenant-needle derivation behaves on synthetic text
//   V-161.8-REGISTRY            per document one whole registry row (status taken from the frontmatter) and one whole
//                               filename-map row (Output Filename pinned in DOCS); the map's RE row count equals the
//                               registry's, and both pipeline canaries equal the registry's live counts
//   V-161.8-FRONTMATTER-SUMMARY nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first
//   V-161.8-DECISIONBLOCK       every Ask-the-admin lead-in: one blank line and a Case 2 table; counts meet the floors
//   V-161.8-WIRING              each (surface, path) pair holds when an unfenced relative link resolves to the pinned path and that path exists; the three barred hubs name nothing
//   V-161.8-NOSECRETS           GUID and serial rules over both documents and the phase directory
//   V-161.8-TENANT              the tenant-string needles, derived at run time from the source todo, occur nowhere
//
// Usage: node scripts/validation/check-phase-161.8.mjs [--verbose]
// Exit code: 0 if every check passes; 1 if any FAIL.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERBOSE = process.argv.slice(2).includes('--verbose');

// A file is UTF-16LE when it starts with the FF FE byte order mark, else UTF-8 (PT-7).
// A UTF-16 file with no BOM, or a big-endian one, decodes with interleaved NUL characters, and stripping them restores its ASCII text for the scans (IN-04).
function decode(buf) {
  const s = buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8');
  return s.replace(/\0/g, '');
}

function readFile(rel) {
  const abs = join(ROOT, rel);
  return existsSync(abs) ? decode(readFileSync(abs)).replace(/\r\n/g, '\n') : null;
}

// ── Config ────────────────────────────────────────────────────────────────────────────────────
// Each floor equals the document's live block count, so a deleted or reformatted lead-in fails (999.32 PT-8). docx is the filename map's pinned Output Filename.
const DOCS = [
  {
    id: 'RE-255',
    file: 'docs/recipes/20-mac-microsoft-365-apps.md',
    title: 'Mac with Microsoft 365 Apps: Intune Deployment and Configuration',
    summaryOpening: 'Following this recipe yields ',
    docx: 'mac-with-microsoft-365-apps-intune-deployment-and-configuration.docx',
    minDecisionBlocks: 12,
  },
  {
    id: 'RE-256',
    file: 'docs/admin-setup-macos/14-microsoft-365-apps-configuration.md',
    title: 'macOS Microsoft 365 Apps Configuration',
    docx: 'macos-microsoft-365-apps-configuration.docx',
    minDecisionBlocks: 1,
  },
];
// [surface, repo-relative path the surface must link to]. A pair enters this list in the commit that lands its link.
const WIRING = [
  ['docs/recipes/20-mac-microsoft-365-apps.md', 'docs/l1-runbooks/12-macos-profile-not-applied.md'],
  ['docs/recipes/20-mac-microsoft-365-apps.md', 'docs/l1-runbooks/13-macos-app-not-installed.md'],
  ['docs/recipes/20-mac-microsoft-365-apps.md', 'docs/l1-runbooks/35-macos-sso-sign-in-failure.md'],
  ['docs/recipes/20-mac-microsoft-365-apps.md', 'docs/admin-setup-macos/14-microsoft-365-apps-configuration.md'],
  ['docs/recipes/20-mac-microsoft-365-apps.md', 'docs/admin-setup-macos/13-defender-for-endpoint-configuration.md'],
  ['docs/recipes/20-mac-microsoft-365-apps.md', 'docs/admin-setup-macos/03-configuration-profiles.md'],
  ['docs/recipes/20-mac-microsoft-365-apps.md', 'docs/admin-setup-macos/09-enterprise-sso-plugin-migration.md'],
  ['docs/recipes/20-mac-microsoft-365-apps.md', 'docs/recipes/17-mac-defender-for-endpoint.md'],
  ['docs/recipes/20-mac-microsoft-365-apps.md', 'docs/recipes/11-mac-platform-sso-secure-enclave-key.md'],
  ['docs/recipes/20-mac-microsoft-365-apps.md', 'docs/recipes/12-mac-platform-sso-password-sync.md'],
  ['docs/admin-setup-macos/14-microsoft-365-apps-configuration.md', 'docs/recipes/20-mac-microsoft-365-apps.md'],
  ['docs/admin-setup-macos/14-microsoft-365-apps-configuration.md', 'docs/recipes/17-mac-defender-for-endpoint.md'],
  ['docs/admin-setup-macos/14-microsoft-365-apps-configuration.md', 'docs/admin-setup-macos/13-defender-for-endpoint-configuration.md'],
  ['docs/admin-setup-macos/14-microsoft-365-apps-configuration.md', 'docs/admin-setup-macos/03-configuration-profiles.md'],
  ['docs/admin-setup-macos/14-microsoft-365-apps-configuration.md', 'docs/admin-setup-macos/09-enterprise-sso-plugin-migration.md'],
  ['docs/admin-setup-macos/14-microsoft-365-apps-configuration.md', 'docs/l1-runbooks/12-macos-profile-not-applied.md'],
  ['docs/admin-setup-macos/14-microsoft-365-apps-configuration.md', 'docs/l1-runbooks/13-macos-app-not-installed.md'],
  ['docs/admin-setup-macos/14-microsoft-365-apps-configuration.md', 'docs/l1-runbooks/35-macos-sso-sign-in-failure.md'],
  ['docs/index.md', 'docs/recipes/20-mac-microsoft-365-apps.md'],
  ['docs/index.md', 'docs/admin-setup-macos/14-microsoft-365-apps-configuration.md'],
  ['docs/admin-setup-macos/00-overview.md', 'docs/recipes/20-mac-microsoft-365-apps.md'],
  ['docs/admin-setup-macos/00-overview.md', 'docs/admin-setup-macos/14-microsoft-365-apps-configuration.md'],
  ['docs/admin-setup-macos/04-app-deployment.md', 'docs/recipes/20-mac-microsoft-365-apps.md'],
  ['docs/admin-setup-macos/04-app-deployment.md', 'docs/admin-setup-macos/14-microsoft-365-apps-configuration.md'],
  ['docs/recipes/05-enterprise-update-plan.md', 'docs/recipes/20-mac-microsoft-365-apps.md'],
  ['docs/recipes/17-mac-defender-for-endpoint.md', 'docs/recipes/20-mac-microsoft-365-apps.md'],
  ['docs/recipes/17-mac-defender-for-endpoint.md', 'docs/admin-setup-macos/14-microsoft-365-apps-configuration.md'],
  ['docs/admin-setup-macos/13-defender-for-endpoint-configuration.md', 'docs/recipes/20-mac-microsoft-365-apps.md'],
  ['docs/admin-setup-macos/13-defender-for-endpoint-configuration.md', 'docs/admin-setup-macos/14-microsoft-365-apps-configuration.md'],
];
const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';
const MAP_SCRIPT = 'scripts/pipeline/build-filename-map.mjs';
const BUNDLE_SCRIPT = 'scripts/pipeline/build-publish-bundle.mjs';
const BARRED_HUBS = ['docs/common-issues.md', 'docs/quick-ref-l1.md', 'docs/quick-ref-l2.md'];
const CASE2_HEADER = '| Option | When to choose | Recorded as |';
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];

// Phase 167 archives phase directories, so the phase directory is resolved at run time from two places.
const PHASE_NAME = '161.8-macos-microsoft-365-apps-deployment-and-configuration-docume';
const PHASE_DIR_CANDIDATES = [
  '.planning/phases/' + PHASE_NAME,
  '.planning/milestones/v1.23-phases/' + PHASE_NAME,
];
const PHASE_DIR = PHASE_DIR_CANDIDATES.find((d) => existsSync(join(ROOT, d))) ?? null;

// The source todo is cited by path only. It stays in pending/ or completed/ for as long as this leaf runs.
const TODO_NAME = '2026-11-26-add-macos-microsoft-365-apps-and-configuration-recipe.md';
const TODO_CANDIDATES = [
  '.planning/todos/pending/' + TODO_NAME,
  '.planning/todos/completed/' + TODO_NAME,
];
// The count of todo spans that occur in no docs/ file and no saved source, measured by plan 161.8-01 as 1.
// 0 since 04838ebd (2026-12-02): the repo is public, so the one tenant group name was scrubbed from the todo
// itself; no tenant string is left to derive, and the count still fails if a new backticked span qualifies.
const EXPECT_TENANT_SPANS = 0;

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

// Key lines inside the frontmatter block, kept outside frontmatter()'s object so a repeated key is visible (IN-02).
function fmKeyLines(content) {
  const m = content.match(/^---\n([\s\S]*?)\n---\n/);
  return m ? m[1].split('\n').filter((l) => /^[A-Za-z_]+:/.test(l)).length : 0;
}

const rel = (abs) => relative(ROOT, abs).split('\\').join('/');

// A link holds when it sits outside a fence, has no URL scheme, and resolves from the surface's directory to exactly the pinned path, which must exist.
// Equality on the resolved path rejects a wrong directory independently of existence, and keeps case exact on both platforms (WR-01).
function linksTo(surface, text, target) {
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const open = lines.filter((l, i) => !mask[i]).join('\n');
  for (const m of open.matchAll(/\]\(([^)\s]+)\)/g)) {
    const t = m[1].split('#')[0];
    if (t === '' || /^[a-z][a-z0-9+.-]*:/i.test(t)) continue;
    if (rel(resolve(ROOT, dirname(surface), t)) === target && existsSync(join(ROOT, target))) return true;
  }
  return false;
}

// ── Decision-block parser ─────────────────────────────────────────────────────────────────────
// Returns { problems, count }. A block is an Ask-the-admin lead-in outside a fence. Both documents use Case 2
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
      problems.push(tag + ': these documents use Case 2 blocks only, and no Case 2 table follows the single blank line');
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
// Every pattern is assembled from pieces, so this file holds no GUID-shaped literal.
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
const scanGuid = (text) => [...text.matchAll(GUID_RE)].length;
const scanSerial = (text) => [...text.matchAll(SERIAL_RE)].length;
const textOf = (abs) => decode(readFileSync(abs));
const readable = (files) => files.filter((f) => !SKIP_EXT.has(extname(f).toLowerCase()));

// ── Tenant needles ────────────────────────────────────────────────────────────────────────────
// Every single-backtick span of the todo that occurs in none of the corpus texts and none of the saved source texts is a
// tenant-specific string. The span text is never printed, stored or compared with a literal.
function deriveNeedles(todoText, corpusTexts, sourceTexts) {
  const spans = new Set();
  for (const m of todoText.matchAll(/(?<!`)`([^`\n]+)`(?!`)/g)) if (m[1].trim() !== '') spans.add(m[1]);
  return [...spans].filter((s) => !corpusTexts.some((t) => t.includes(s)) && !sourceTexts.some((t) => t.includes(s)));
}
const countOccurrences = (needles, texts) => needles.reduce((n, s) => n + texts.reduce((k, t) => k + (t.split(s).length - 1), 0), 0);

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (name, fn) => CHECKS.push({ name, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.8-FIXTURES ──────────────────────────────────────────────────────────────────────────
const EXPECT_PARSER = 7;
const EXPECT_IDENT = 13;
const EXPECT_LINK = 6;
const EXPECT_TENANT = 4;
check('V-161.8-FIXTURES: ' + EXPECT_PARSER + ' parser cases, ' + EXPECT_IDENT + ' identifier cases, ' + EXPECT_LINK + ' link cases and ' + EXPECT_TENANT + ' tenant cases fire or stay silent as required', () => {
  const problems = [];
  const name = DOCS[0].file.split('/').pop();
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
  const utf16Bare = Buffer.from('Use ' + fresh + ' here.', 'utf16le');
  const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('Use ' + fresh + ' here.', 'utf16le')]);
  const mauLabel = 'autoupdate' + '2';
  const identCases = [
    ['a GUID fires', scanGuid('Use ' + fresh + ' here.') >= 1],
    ['serial field plus a 10 to 12 character token fires', scanSerial('Serial number: ' + mixedToken) >= 1],
    ['SerialNumber field plus a token fires', scanSerial('SerialNumber = ' + 'Z9'.repeat(5)) >= 1],
    ['a Mac- device name plus a token fires', scanSerial('Mac-' + 'C0'.repeat(5) + ' shows 26.1') >= 1],
    ['the words serial number is plus a token fires', scanSerial('The serial number is ' + 'K7'.repeat(6)) >= 1],
    ['the words serial number plus ordinary words stay silent', scanSerial('The serial number comes from the device record and nowhere else.') === 0],
    ['a long letters-only word after the field stays silent', scanSerial('serial number: ' + 'environment') === 0],
    ['a plain 10 to 12 letter word, then a real token, fires (WR-01)', scanSerial('serial number: ' + 'environment ' + mixedToken) >= 1],
    ['a path such as docs/notes plus a mixed token stays silent (WR-02)', scanSerial('See docs/notes ' + mixedToken + ' for it.') === 0],
    ['a UTF-16LE buffer with a GUID fires after decode (PT-7)', scanGuid(decode(utf16)) >= 1],
    ['a UTF-16LE buffer with no byte order mark and a GUID fires after decode (IN-04)', scanGuid(decode(utf16Bare)) >= 1],
    ['the recipe file name, then sets the and the 11-character update domain label, stays silent (PT-4)', scanSerial(name + ' sets the ' + mauLabel + ' preference domain') === 0],
    ['S/N plus a 10 to 12 character token fires (PT-5)', scanSerial('S/N ' + mixedToken) >= 1],
  ];
  for (const [label, passed] of identCases) if (!passed) problems.push('identifier: ' + label + ' failed');

  const surface = DOCS[1].file;
  const target = DOCS[0].file;
  const fenceLine = '`'.repeat(3);
  const linkCases = [
    ['a bare file name is not a link (PT-5)', linksTo(surface, 'see ' + name, target) === false],
    ['a relative link with a fragment is a link (PT-5)', linksTo(surface, '[x](../recipes/' + name + '#step-5)', target) === true],
    ['a link into the wrong directory is not a link to the target (WR-01)', linksTo(surface, '[x](../admin-setup-ios/00-overview.md)', 'docs/admin-setup-macos/00-overview.md') === false],
    ['an external URL that would resolve onto the target is not a link (WR-01)', linksTo(surface, '[x](https://example.com/../../../recipes/' + name + ')', target) === false],
    ['a link inside a fence is not a link (WR-01)', linksTo(surface, [fenceLine, '[x](../recipes/' + name + '#step-5)', fenceLine].join('\n'), target) === false],
    ['a link to a path that resolves equal but does not exist is not a link (WR-01)', linksTo(surface, '[x](../recipes/99-not-a-file.md)', 'docs/recipes/99-not-a-file.md') === false],
  ];
  for (const [label, passed] of linkCases) if (!passed) problems.push('link: ' + label + ' failed');

  // Synthetic todo and synthetic texts, built at run time from pieces that are not real tenant values.
  const spanA = ['alpha', 'one'].join('_');
  const spanB = ['beta', 'two'].join('_');
  const spanC = ['gamma', 'three'].join('_');
  const todo = 'Use `' + spanA + '` and `' + spanB + '` and `' + spanC + '` here.';
  const corpus = ['text with ' + spanA + ' inside'];
  const sources = ['a source with ' + spanB + ' inside'];
  const needles = deriveNeedles(todo, corpus, sources);
  const phaseTexts = ['one ' + spanC + ' and again ' + spanC, 'none here'];
  const tenantCases = [
    ['a span present in the corpus is not a needle', !needles.includes(spanA)],
    ['a span present only in a source is not a needle', !needles.includes(spanB)],
    ['a span absent from both is a needle and is counted in a phase text', needles.length === 1 && needles[0] === spanC && countOccurrences(needles, phaseTexts) === 2],
    ['a todo with no backtick span yields no needle', deriveNeedles('no spans in this text at all', corpus, sources).length === 0],
  ];
  for (const [label, passed] of tenantCases) if (!passed) problems.push('tenant: ' + label + ' failed');

  if (parserN !== EXPECT_PARSER || identCases.length !== EXPECT_IDENT || linkCases.length !== EXPECT_LINK || tenantCases.length !== EXPECT_TENANT) {
    problems.push('the label counts differ from the cases run (' + parserN + ' parser, ' + identCases.length + ' identifier, ' + linkCases.length + ' link, ' + tenantCases.length + ' tenant)');
  }
  return problems.length ? bad(problems) : ok(parserN + ' parser cases, ' + identCases.length + ' identifier cases, ' + linkCases.length + ' link cases, ' + tenantCases.length + ' tenant cases');
});

// ── V-161.8-REGISTRY ──────────────────────────────────────────────────────────────────────────
check('V-161.8-REGISTRY: one whole registry row and filename-map row per document, equal row counts, and both canaries equal the registry', () => {
  const reg = readFile(RE_INDEX);
  const map = readFile(FILENAME_MAP);
  const mapSrc = readFile(MAP_SCRIPT);
  const bundleSrc = readFile(BUNDLE_SCRIPT);
  if (!reg || !map || !mapSrc || !bundleSrc) return bad(['registry, filename map or pipeline script missing']);
  const problems = [];
  const seen = [];
  for (const d of DOCS) {
    const text = readFile(d.file);
    if (!text) { problems.push(d.file + ' missing'); continue; }
    const fm = frontmatter(text);
    const status = fm ? fm.status : undefined;
    if (!['Draft', 'Approved'].includes(status)) { problems.push(d.id + ': the frontmatter status is not Draft or Approved'); continue; }
    const rows = reg.split('\n').filter((l) => l.startsWith('| ' + d.id + ' |'));
    if (rows.length !== 1) { problems.push('expected exactly one ' + d.id + ' row, found ' + rows.length); continue; }
    const want = '| ' + [d.id, d.file, d.title, 'Guide', status].join(' | ') + ' |';
    if (rows[0] !== want) problems.push(d.id + ': the registry row differs from the expected row ' + want);
    const mapRows = map.split('\n').filter((l) => l.startsWith('| ' + d.id + ' |'));
    const wantMap = '| ' + [d.id, d.file, d.docx].join(' | ') + ' |';
    if (mapRows.length !== 1 || mapRows[0] !== wantMap) problems.push(d.id + ': the filename map needs exactly one row equal to ' + wantMap + ', found ' + mapRows.length + ' row(s)');
    seen.push(d.id + ' ' + status);
  }
  const regRows = reg.split('\n').filter((l) => l.startsWith('| RE-')).length;
  const mapN = map.split('\n').filter((l) => l.startsWith('| RE-')).length;
  if (mapN !== regRows) problems.push('filename map holds ' + mapN + ' RE rows, registry holds ' + regRows);
  const approved = reg.split('\n').filter((l) => /\| Approved \|\s*$/.test(l)).length;
  const mapLits = [...mapSrc.matchAll(/rows\.length === (\d{3})\b/g)].map((m) => +m[1]);
  const bundleLits = [...bundleSrc.matchAll(/rows\.length === (\d{3}),\s*'rows\.length='/g)].map((m) => +m[1]);
  if (mapLits.length !== 1 || mapLits[0] !== regRows) problems.push('filename-map canary ' + JSON.stringify(mapLits) + ' differs from the registry row count ' + regRows);
  if (bundleLits.length !== 1 || bundleLits[0] !== approved) problems.push('publish-bundle canary ' + JSON.stringify(bundleLits) + ' differs from the registry Approved count ' + approved);
  return problems.length ? bad(problems) : ok(seen.join(', ') + '; filename map ' + mapN + ' rows = registry ' + regRows + ' rows; filename-map canary ' + mapLits[0] + ' = ' + regRows + ' rows; publish-bundle canary ' + bundleLits[0] + ' = ' + approved + ' Approved');
});

// ── V-161.8-FRONTMATTER-SUMMARY ───────────────────────────────────────────────────────────────
check('V-161.8-FRONTMATTER-SUMMARY: nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first', () => {
  const problems = [];
  const notes = [];
  for (const d of DOCS) {
    const text = readFile(d.file);
    const fm = text && frontmatter(text);
    if (!fm) { problems.push(d.file + ': missing or has no frontmatter'); continue; }
    const tag = d.id + ': ';
    const keyLines = fmKeyLines(text);
    if (keyLines !== FM_KEYS.length) problems.push(tag + 'frontmatter holds ' + keyLines + ' key lines, expected ' + FM_KEYS.length + ' (a repeated key)');
    if (Object.keys(fm).length !== FM_KEYS.length || FM_KEYS.some((k) => !(k in fm))) problems.push(tag + 'frontmatter keys are not exactly the nine required keys');
    if (fm.doc_id !== d.id) problems.push(tag + 'doc_id differs');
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
    if (h1.length !== 1 || h1[0] !== '# ' + d.title) problems.push(tag + 'expected exactly one H1 equal to the title, found ' + h1.length);
    const h2 = lines.findIndex((l, i) => !mask[i] && /^## /.test(l));
    if (h2 < 0 || lines[h2] !== '## Summary') problems.push(tag + 'the first H2 outside fences is not "## Summary"');
    else if (d.summaryOpening) {
      const first = lines.slice(h2 + 1).find((l) => l.trim() !== '');
      if (!first || !first.startsWith(d.summaryOpening)) problems.push(tag + 'the first Summary line does not open "' + d.summaryOpening + '"');
    }
    notes.push(d.id + ' window ' + days + ' days');
  }
  return problems.length ? bad(problems) : ok(notes.join('; ') + '; visible block, H1 and Summary hold');
});

// ── V-161.8-DECISIONBLOCK ─────────────────────────────────────────────────────────────────────
check('V-161.8-DECISIONBLOCK: every Ask-the-admin lead-in has one blank line and a Case 2 table; counts meet the floors', () => {
  const problems = [];
  const notes = [];
  for (const d of DOCS) {
    const text = readFile(d.file);
    if (!text) { problems.push(d.file + ' missing'); continue; }
    const r = checkDecisionBlocks(text);
    for (const p of r.problems) problems.push(d.id + ': ' + p);
    if (r.count < d.minDecisionBlocks) problems.push(d.id + ': ' + r.count + ' block(s), minimum ' + d.minDecisionBlocks);
    notes.push(d.id + ' ' + r.count + ' block(s), minimum ' + d.minDecisionBlocks);
  }
  return problems.length ? bad(problems) : ok(notes.join('; '));
});

// ── V-161.8-WIRING ────────────────────────────────────────────────────────────────────────────
// A pair holds only when linksTo resolves an unfenced relative link to the pinned path (WR-01). The barred-hub test stays a plain substring test.
check('V-161.8-WIRING: every (surface, path) pair holds as a resolving link and no barred hub names either document', () => {
  const problems = WIRING.filter(([f, target]) => !linksTo(f, readFile(f) ?? '', target)).map(([f, target]) => f + ' holds no link to ' + target);
  for (const d of DOCS) {
    const name = d.file.split('/').pop();
    for (const hub of BARRED_HUBS) {
      const t = readFile(hub);
      if (t === null) problems.push(hub + ' missing');
      else if (t.includes(name)) problems.push(hub + ' names ' + name);
    }
  }
  return problems.length ? bad(problems) : ok(WIRING.length + ' wiring pairs hold; ' + BARRED_HUBS.length + ' barred hubs name neither document');
});

// ── V-161.8-NOSECRETS ─────────────────────────────────────────────────────────────────────────
check('V-161.8-NOSECRETS: no GUID or serial value in either document or the phase directory', () => {
  if (!PHASE_DIR) return bad(['phase directory not found at either ' + PHASE_DIR_CANDIDATES.join(' or ')]);
  const phaseAbs = join(ROOT, PHASE_DIR);
  const files = walk(phaseAbs, []).filter((f) => !SKIP_DIRS.has(relative(phaseAbs, f).split(/[\\/]/)[0]));
  for (const d of DOCS) if (existsSync(join(ROOT, d.file))) files.push(join(ROOT, d.file));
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
  return ok('GUID 0, SERIAL 0 across ' + files.length + ' files; empty allowlist; phase directory ' + PHASE_DIR);
});

// ── V-161.8-TENANT ────────────────────────────────────────────────────────────────────────────
check('V-161.8-TENANT: the tenant strings derived from the source todo occur nowhere in docs/ or the phase directory', () => {
  if (!PHASE_DIR) return bad(['phase directory not found at either ' + PHASE_DIR_CANDIDATES.join(' or ')]);
  const todoRel = TODO_CANDIDATES.find((c) => existsSync(join(ROOT, c)));
  if (!todoRel) return bad(['source todo found at neither ' + TODO_CANDIDATES.join(' nor ') + '; it must stay in pending/ or completed/ for this check to hold']);
  const phaseAbs = join(ROOT, PHASE_DIR);
  const docsFiles = readable(walk(join(ROOT, 'docs'), []));
  const phaseFiles = readable(walk(phaseAbs, []));
  const sourceFiles = phaseFiles.filter((f) => relative(phaseAbs, f).split(/[\\/]/)[0] === 'sources');
  const scanFiles = phaseFiles.filter((f) => relative(phaseAbs, f).split(/[\\/]/)[0] !== 'sources');
  const needles = deriveNeedles(decode(readFileSync(join(ROOT, todoRel))), docsFiles.map(textOf), sourceFiles.map(textOf));
  const problems = [];
  const hits = [];
  let total = 0;
  for (const f of [...docsFiles, ...scanFiles]) {
    const n = countOccurrences(needles, [textOf(f)]);
    if (n > 0) { total += n; hits.push(rel(f)); }
  }
  if (needles.length !== EXPECT_TENANT_SPANS) {
    problems.push(needles.length + ' qualifying span(s) in ' + todoRel + ', expected ' + EXPECT_TENANT_SPANS + '; a leak into docs/ removes a span from qualifying, deleting the last docs/ occurrence of another todo span adds one (the old Microsoft AutoUpdate row name, which 161.8-03 keeps only in recipe 17\'s dated note, is such a span), and the todo must stay in pending/ or completed/');
  }
  if (total > 0) problems.push('tenant string occurrences (counts only): ' + total + '; files: ' + hits.join(', '));
  if (problems.length) return bad(problems);
  return ok(needles.length + ' span(s), 0 occurrences across ' + (docsFiles.length + scanFiles.length) + ' files; todo read from ' + todoRel.split('/').slice(0, -1).join('/'));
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
