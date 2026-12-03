#!/usr/bin/env node
// check-phase-161.11.mjs -- Phase 161.11 structural leaf (recipe 20 RE-255, guide 14 RE-256 and the end-user guide
// RE-258, all Draft: the macOS Outlook and OneDrive first-run configuration)
//
// Standalone and hand-written, forked from check-phase-161.10.mjs into a three-document leaf (D-21). STRUCTURAL ONLY: it
// says nothing about whether the prose is true. Node built-ins only. It pins no line number and no file length. Every
// check is a static read except V-161.11-SCRIPT, which spawns sh (and bash, for one syntax check) with argument arrays,
// never a shell option, inside a temporary directory removed in a finally block. Each spawn times out after 30 s, and each
// copy of the fence runs with PATH limited to the stub directory. A missing shell is a FAIL naming the cause, never a skip.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.11' to CHAIN_EXTRA, never the number: decimal
// members are strings because 161.10 === 161.1 in JavaScript, and the chain builds the file name from the member.
//
// Secrets and placeholder checks report counts and relative paths, never the matched text.
//
// Parts of the 161.10 leaf dropped: WIRING, BARRED_HUBS, COMMUNITY and communityProblems, the defaults, stat, chown,
// killall, readlink and sed stubs with their cases, and the canary-bump expectations. Added: a three-document DOCS array,
// three pinned registry rows, the placeholder rule, ASBUILT and the OneDrive stubs (pgrep, open, sleep), and, from the
// 161.8 leaf, the tenant-string derivation that runs inside V-161.11-NOSECRETS.
//
// Checks, in run order:
//   V-161.11-FIXTURES            inline fixtures: parser, identifier, placeholder, rewrite and tenant cases fire or stay silent
//   V-161.11-REGISTRY            the RE-255, RE-256 and RE-258 rows verbatim and Draft, and both pipeline canaries
//   V-161.11-FRONTMATTER-SUMMARY nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first (x3)
//   V-161.11-DECISIONBLOCK       every Ask-the-admin lead-in: one blank line and a Case 2 table; counts meet the floors
//   V-161.11-STRUCTURE           recipe 20 holds the new rows, keys, needles and the eight-row Step 8 table; guide 14 holds its rows
//   V-161.11-COUNTS              every moved count string is gone and its new form present
//   V-161.11-SCRIPT              the one sh fence: syntax, a rewrite with counted paths, three stubbed cases, two negatives
//   V-161.11-ASBUILT             the fence equals the saved as-built copy after CRLF normalization
//   V-161.11-NOSECRETS           GUID and serial rules, the placeholder token set, the placeholder-only domain and tenant values,
//                                and the tenant strings derived from the 161.8 source todo
//
// Usage: node scripts/validation/check-phase-161.11.mjs [--verbose]
// Exit code: 0 if every check passes; 1 if any FAIL.

import { readFileSync, existsSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, chmodSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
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
// minDecisionBlocks equals the Ask-the-admin count the 161.11-01 baseline recorded for each document.
const DOCS = [
  {
    id: 'RE-255',
    file: 'docs/recipes/20-mac-microsoft-365-apps.md',
    title: 'Mac with Microsoft 365 Apps: Intune Deployment and Configuration',
    row: '| RE-255 | docs/recipes/20-mac-microsoft-365-apps.md | Mac with Microsoft 365 Apps: Intune Deployment and Configuration | Guide | Draft |',
    audience: 'admin',
    summaryOpening: 'Following this recipe yields ',
    minDecisionBlocks: 12,
  },
  {
    id: 'RE-256',
    file: 'docs/admin-setup-macos/14-microsoft-365-apps-configuration.md',
    title: 'macOS Microsoft 365 Apps Configuration',
    row: '| RE-256 | docs/admin-setup-macos/14-microsoft-365-apps-configuration.md | macOS Microsoft 365 Apps Configuration | Guide | Draft |',
    audience: 'admin',
    minDecisionBlocks: 1,
  },
  {
    id: 'RE-258',
    file: 'docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md',
    title: 'Set up your new work Mac: Setup Assistant and first sign-in',
    row: '| RE-258 | docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md | Set up your new work Mac: Setup Assistant and first sign-in | Guide | Draft |',
    audience: 'end-user',
  },
];
const RECIPE = DOCS[0];
const GUIDE = DOCS[1];
const END_USER = DOCS[2];
const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';
const MAP_SCRIPT = 'scripts/pipeline/build-filename-map.mjs';
const BUNDLE_SCRIPT = 'scripts/pipeline/build-publish-bundle.mjs';
const CASE2_HEADER = '| Option | When to choose | Recorded as |';
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];
const PLACEHOLDERS = ['CORPORATE_DOMAIN', 'TENANT_ID', 'OFFICE_APP_GROUP', 'OFFICE_PROFILES_GROUP', 'OFFICE_USERS', 'PROFILES_GROUP'];
const OK_DOMAIN = ['your corporate domain', '<CORPORATE_DOMAIN>'];
const OK_TENANT = ['your tenant ID', '<TENANT_ID>'];
const AS_BUILT = 'discuss/161.11-as-built-onedrive-start.sh';
const APP = '/Applications/OneDrive.app';

// Phase 167 archives phase directories, so the phase directory is resolved at run time from two places, by the
// FULL name: a '161.1' prefix would also match this phase's sibling directories (161.10 === 161.1 in JavaScript).
const PHASE_NAME = '161.11-macos-outlook-and-onedrive-first-run-configuration-through-i';
const PHASE_DIR_CANDIDATES = [
  '.planning/phases/' + PHASE_NAME,
  '.planning/milestones/v1.23-phases/' + PHASE_NAME,
];
const PHASE_DIR = PHASE_DIR_CANDIDATES.find((d) => existsSync(join(ROOT, d))) ?? null;
const PHASE_DIR_MISSING = 'phase directory not found at either ' + PHASE_DIR_CANDIDATES.join(' or ');

// The 161.8 source todo is cited by path only. It stays in pending/ or completed/ for as long as this leaf runs.
const TODO_NAME = '2026-11-26-add-macos-microsoft-365-apps-and-configuration-recipe.md';
const TODO_CANDIDATES = [
  '.planning/todos/pending/' + TODO_NAME,
  '.planning/todos/completed/' + TODO_NAME,
];
// The 161.8 leaf pins 0 since its todo was scrubbed for the public repository; the count still fails if a new backticked span qualifies.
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

const splitRow = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());

// ── Decision-block parser ─────────────────────────────────────────────────────────────────────
// Returns { problems, count }. A block is an Ask-the-admin lead-in outside a fence. The documents use Case 2 blocks
// only, so a lead-in followed by any other header is a problem.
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
// Every pattern is assembled from pieces, so this file holds no GUID-shaped literal.
const HEX = '[0-9a-fA-F]';
const AN = '[A-Za-z0-9]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
// A serial field name, S/N or a Mac- device name (recipe 16's naming), up to 40 characters on the same line, then a
// 10 to 12 character token that holds a letter and a digit. The letter-plus-digit test sits inside the token group as
// two lookaheads, so a plain long word cannot consume the lazy match before a real token. The s/n alternative needs no
// letter, digit or slash before it and a word boundary after it. The Mac- alternative needs no letter, digit, slash or
// hyphen before it, so a recipe slug such as NN-mac-... does not fire. A team ID is such a token too (Pitfall 4).
const TOKEN = '(?=' + AN + '*[A-Za-z])(?=' + AN + '*[0-9])' + AN + '{10,12}';
// shortcut: serial values under a table header and images are not scanned; widen if a pilot record ever uses a table
const SERIAL_RE = new RegExp('(?:serial|(?<![A-Za-z0-9/])s\\/n\\b|(?<![A-Za-z0-9/-])Mac-)[^\\n]{0,40}?(?<![A-Za-z0-9])(' + TOKEN + ')(?![A-Za-z0-9])', 'gi');
const SKIP_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.ico', '.zip', '.gz', '.7z', '.tar', '.docx', '.pdf']);
// R-Q16: the secrets rule skips only the saved-source subtree, which quotes Microsoft and Apple pages.
const SKIP_DIRS = new Set(['sources']);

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

// Every single-backtick span of the todo that occurs in none of the corpus texts and none of the saved source texts is a
// tenant-specific string. The span text is never printed, stored or compared with a literal.
function deriveNeedles(todoText, corpusTexts, sourceTexts) {
  const spans = new Set();
  for (const m of todoText.matchAll(/(?<!`)`([^`\n]+)`(?!`)/g)) if (m[1].trim() !== '') spans.add(m[1]);
  return [...spans].filter((s) => !corpusTexts.some((t) => t.includes(s)) && !sourceTexts.some((t) => t.includes(s)));
}
const countOccurrences = (needles, texts) => needles.reduce((n, s) => n + texts.reduce((k, t) => k + (t.split(s).length - 1), 0), 0);

// R-Q16 placeholder rule: returns the problem kinds only. Every angle-bracket token of uppercase letters, digits and
// underscores is a known placeholder; each AllowedEmailDomains string, each AllowTenantList key and each
// KFMSilentOptIn string reads as a placeholder phrase.
function placeholderProblems(text) {
  const kinds = new Set();
  for (const m of text.matchAll(/<([A-Z][A-Z0-9_]*)>/g)) if (!PLACEHOLDERS.includes(m[1])) kinds.add('an angle-bracket token outside the placeholder set');
  for (const m of text.matchAll(/<key>AllowedEmailDomains<\/key>\s*<array>([\s\S]*?)<\/array>/g)) {
    for (const s of m[1].matchAll(/<string>(.*?)<\/string>/g)) if (!OK_DOMAIN.includes(s[1].trim())) kinds.add('an AllowedEmailDomains string that is not a placeholder phrase');
  }
  for (const m of text.matchAll(/<key>AllowTenantList<\/key>\s*<dict>\s*<key>(.*?)<\/key>/g)) if (!OK_TENANT.includes(m[1].trim())) kinds.add('an AllowTenantList key that is not a placeholder phrase');
  for (const m of text.matchAll(/<key>KFMSilentOptIn<\/key>\s*<string>(.*?)<\/string>/g)) if (!OK_TENANT.includes(m[1].trim())) kinds.add('a KFMSilentOptIn value that is not a placeholder phrase');
  return [...kinds];
}

// ── Start-script fence rules and stubs (D-21) ─────────────────────────────────────────────────
// The stub bodies are held here as strings: shell builtins only, each logging its name and arguments.
const STUBS = {
  pgrep: '#!/bin/sh\necho "pgrep $*" >> "$STORE/calls.log"\nexit "${STUB_PGREP_RC:-1}"\n',
  open: '#!/bin/sh\necho "open $*" >> "$STORE/calls.log"\n',
  sleep: '#!/bin/sh\necho "sleep $*" >> "$STORE/calls.log"\n',
};
// A fixed first line limits the copy's PATH to the stub directory, so a bare host command prints "not found" and never runs.
const PREAMBLE = 'PATH="$PWD/stubs"\n';
// Rewrites exactly the two absolute command paths and every occurrence of the app path, and returns the counts.
function toStubs(text) {
  const n = { pgrep: 0, open: 0, app: text.split(APP).length - 1 };
  let t = text.replace(/\/usr\/bin\/(pgrep|open)\b/g, (_, c) => { n[c]++; return './stubs/' + c; });
  t = t.split(APP).join('./app/OneDrive.app');
  return { text: t, n };
}
// Counts non-comment lines (after the rewrite, and apart from line 1) that still call an absolute path.
const STRAY_ABS_RE = /(?<![A-Za-z0-9._\/-])\/(?:usr|bin|sbin|opt|System|Applications)\//;
const strayAbs = (text) => toStubs(text).text.split('\n').filter((l, i) => i > 0 && !/^\s*#/.test(l) && STRAY_ABS_RE.test(l)).length;
const shFences = (text) => [...text.matchAll(/^```sh\n([\s\S]*?)^```/gm)].map((m) => m[1]);

// Runs one script copy against the stubs in a fresh directory removed in a finally. Returns the exit code, the spawn
// error code (ETIMEDOUT after 30 s, ENOENT when sh is missing), the combined output and the stub call log.
function stubbedRun(text, { present = true, pgrepRc = 1 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'od161-'));
  try {
    mkdirSync(join(dir, 'stubs'));
    mkdirSync(join(dir, 'store'));
    for (const [n, body] of Object.entries(STUBS)) {
      writeFileSync(join(dir, 'stubs', n), body);
      chmodSync(join(dir, 'stubs', n), 0o755);
    }
    if (present) {
      mkdirSync(join(dir, 'app', 'OneDrive.app', 'Contents', 'MacOS'), { recursive: true });
      const exe = join(dir, 'app', 'OneDrive.app', 'Contents', 'MacOS', 'OneDrive');
      writeFileSync(exe, '#!/bin/sh\n');
      chmodSync(exe, 0o755);
    }
    writeFileSync(join(dir, 'copy.sh'), PREAMBLE + toStubs(text).text);
    const store = join(dir, 'store').split('\\').join('/');
    const r = spawnSync('sh', ['copy.sh'], { cwd: dir, encoding: 'utf8', timeout: 30000, env: { ...process.env, STORE: store, STUB_PGREP_RC: String(pgrepRc) } });
    const logFile = join(dir, 'store', 'calls.log');
    const log = existsSync(logFile) ? readFileSync(logFile, 'utf8').split('\n').filter(Boolean) : [];
    return {
      rc: r.status, err: r.error ? r.error.code : null, out: (r.stdout ?? '') + (r.stderr ?? ''), log,
      n: (p) => log.filter((l) => l === p || l.startsWith(p + ' ')).length,
    };
  } finally {
    try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* leave the directory; a cleanup error never replaces the run result */ }
  }
}

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (name, fn) => CHECKS.push({ name, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.11-FIXTURES ─────────────────────────────────────────────────────────────────────────
const EXPECT_PARSER = 7;
const EXPECT_IDENT = 14;
const EXPECT_PLACEHOLDER = 3;
const EXPECT_REWRITE = 3;
const EXPECT_TENANT = 4;
check('V-161.11-FIXTURES: 7 parser, 14 identifier, 3 placeholder, 3 rewrite and 4 tenant cases fire or stay silent as required', () => {
  const problems = [];
  const name = RECIPE.file.split('/').pop();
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
  const teamId = ['UBF8T', '346G9'].join('');
  const composed = 'com.microsoft.OneDrive.FileProvider (' + teamId + ')';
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
    ['the recipe 20 file name, then a 10 to 12 character letters-and-digits token built at run time, stays silent (PT-4)', scanSerial(name + ' sets the ' + label11 + ' label') === 0],
    ['S/N plus a 10 to 12 character token fires (PT-5)', scanSerial('S/N ' + mixedToken) >= 1],
    ['a field word within 40 characters before a team ID fires (Pitfall 4)', scanSerial('The serial number is (' + teamId + ')') >= 1],
    ['the composed identifier after "The as-built string is" stays silent (D-06)', scanSerial('The as-built string is ' + composed + '.') === 0],
  ];
  for (const [label, passed] of identCases) if (!passed) problems.push('identifier: ' + label + ' failed');

  const domainDoc = (s) => '<key>AllowedEmailDomains</key>\n<array>\n    <string>' + s + '</string>\n</array>';
  const placeholderCases = [
    ['"your corporate domain" in an AllowedEmailDomains array stays silent', placeholderProblems(domainDoc('your corporate domain')).length === 0],
    ['<CORPORATE_DOMAIN> in an AllowedEmailDomains array stays silent', placeholderProblems(domainDoc('<CORPORATE_DOMAIN>')).length === 0],
    ['a domain-shaped string built at run time in an AllowedEmailDomains array fires', placeholderProblems(domainDoc(['example', 'invalid'].join('.'))).length > 0],
  ];
  for (const [label, passed] of placeholderCases) if (!passed) problems.push('placeholder: ' + label + ' failed');

  const saved = PHASE_DIR ? readFile(PHASE_DIR + '/' + AS_BUILT) : null;
  const rewriteCases = [];
  if (saved === null) problems.push('rewrite: the saved as-built copy is missing (' + (PHASE_DIR ?? PHASE_DIR_MISSING) + ')');
  else {
    const r = toStubs(saved);
    rewriteCases.push(['the saved copy rewrites 1 pgrep path, 1 open path and 2 app paths, with no stray absolute path', r.n.pgrep === 1 && r.n.open === 1 && r.n.app === 2 && strayAbs(saved) === 0]);
    rewriteCases.push(['a copy with one extra absolute command path is flagged by the stray-path rule', strayAbs(saved + '/usr/bin/touch x\n') === 1]);
    rewriteCases.push(['a document with two sh fences is flagged by the fence-count rule', shFences('```sh\n' + saved + '```\n\n```sh\n' + saved + '```\n').length === 2]);
  }
  for (const [label, passed] of rewriteCases) if (!passed) problems.push('rewrite: ' + label + ' failed');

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

  if (parserN !== EXPECT_PARSER || identCases.length !== EXPECT_IDENT || placeholderCases.length !== EXPECT_PLACEHOLDER || (saved !== null && rewriteCases.length !== EXPECT_REWRITE) || tenantCases.length !== EXPECT_TENANT) {
    problems.push('the label counts differ from the cases run (' + parserN + ' parser, ' + identCases.length + ' identifier, ' + placeholderCases.length + ' placeholder, ' + rewriteCases.length + ' rewrite, ' + tenantCases.length + ' tenant)');
  }
  return problems.length ? bad(problems) : ok(parserN + ' parser, ' + identCases.length + ' identifier, ' + placeholderCases.length + ' placeholder, ' + rewriteCases.length + ' rewrite and ' + tenantCases.length + ' tenant cases');
});

// ── V-161.11-REGISTRY ─────────────────────────────────────────────────────────────────────────
check('V-161.11-REGISTRY: the RE-255, RE-256 and RE-258 rows verbatim and Draft, matching row counts, and both canaries equal the registry', () => {
  const reg = readFile(RE_INDEX);
  const map = readFile(FILENAME_MAP);
  const mapSrc = readFile(MAP_SCRIPT);
  const bundleSrc = readFile(BUNDLE_SCRIPT);
  if (!reg || !map || !mapSrc || !bundleSrc) return bad(['registry, filename map or pipeline script missing']);
  const problems = [];
  const regLines = reg.split('\n');
  const mapLines = map.split('\n');
  for (const d of DOCS) {
    const n = regLines.filter((l) => l.trim() === d.row).length;
    if (n !== 1) problems.push(d.id + ': the pinned registry row occurs ' + n + ' times, expected 1');
    if (!d.row.endsWith('| Guide | Draft |')) problems.push(d.id + ': the pinned row does not end "| Guide | Draft |"');
  }
  const regCount = regLines.filter((l) => l.startsWith('| RE-')).length;
  const mapCount = mapLines.filter((l) => l.startsWith('| RE-')).length;
  const approved = regLines.filter((l) => /\| Approved \|\s*$/.test(l)).length;
  if (mapCount !== regCount) problems.push('filename-map rows ' + mapCount + ' differ from registry rows ' + regCount);
  const mapLits = [...mapSrc.matchAll(/rows\.length === (\d{3})\b/g)].map((m) => +m[1]);
  const bundleLits = [...bundleSrc.matchAll(/rows\.length === (\d{3}),\s*'rows\.length='/g)].map((m) => +m[1]);
  if (mapLits.length !== 1 || mapLits[0] !== regCount) problems.push('filename-map canary ' + JSON.stringify(mapLits) + ' differs from the registry row count ' + regCount);
  if (bundleLits.length !== 1 || bundleLits[0] !== approved) problems.push('publish-bundle canary ' + JSON.stringify(bundleLits) + ' differs from the registry Approved count ' + approved);
  return problems.length ? bad(problems) : ok(DOCS.map((d) => d.id).join(', ') + ' verbatim and Draft; ' + regCount + ' registry rows = ' + mapCount + ' map rows; filename-map canary ' + mapLits[0] + '; publish-bundle canary ' + bundleLits[0] + ' = ' + approved + ' Approved');
});

// ── V-161.11-FRONTMATTER-SUMMARY ──────────────────────────────────────────────────────────────
check('V-161.11-FRONTMATTER-SUMMARY: nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first', () => {
  const problems = [];
  const details = [];
  for (const d of DOCS) {
    const text = readFile(d.file);
    const fm = text && frontmatter(text);
    if (!fm) { problems.push(d.file + ': missing or has no frontmatter'); continue; }
    const tag = d.id + ': ';
    if (Object.keys(fm).length !== FM_KEYS.length || FM_KEYS.some((k) => !(k in fm))) problems.push(tag + 'frontmatter keys are not exactly the nine required keys');
    if (fm.doc_id !== d.id) problems.push(tag + 'doc_id differs');
    if (fm.owner !== 'Intune Admin Lead') problems.push(tag + 'owner differs');
    if (fm.doc_type !== 'Guide') problems.push(tag + 'doc_type is not Guide');
    if (fm.platform !== 'macOS') problems.push(tag + 'platform is not macOS');
    if (fm.audience !== d.audience) problems.push(tag + 'audience is not ' + d.audience);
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
    details.push(d.id + ' window ' + days + ' days');
  }
  return problems.length ? bad(problems) : ok(details.join('; ') + '; visible blocks, H1s and Summary hold');
});

// ── V-161.11-DECISIONBLOCK ────────────────────────────────────────────────────────────────────
check('V-161.11-DECISIONBLOCK: every Ask-the-admin lead-in has one blank line and a Case 2 table; the counts meet the floors', () => {
  const problems = [];
  const details = [];
  for (const d of DOCS.filter((x) => x.minDecisionBlocks)) {
    const text = readFile(d.file);
    if (!text) { problems.push(d.file + ' missing'); continue; }
    const r = checkDecisionBlocks(text);
    for (const p of r.problems) problems.push(d.id + ': ' + p);
    if (r.count < d.minDecisionBlocks) problems.push(d.id + ': ' + r.count + ' block(s), minimum ' + d.minDecisionBlocks);
    details.push(d.id + ' ' + r.count + ' block(s), minimum ' + d.minDecisionBlocks);
  }
  return problems.length ? bad(problems) : ok(details.join('; '));
});

// ── V-161.11-STRUCTURE ────────────────────────────────────────────────────────────────────────
// Static reads of recipe 20, guide 14 and the end-user guide. Each need() is one needle: a count of them is reported, and a differing document fails by
// name. The composed File Provider identifier is built from pieces, so no tool that scans this file sees the team ID.
// Counts measured in the baseline copy of recipe 20 (git show 51ff8ceb): 7 Verification items, 7 failure-table data rows.
const BASE_VERIFICATION_ITEMS = 7;
const BASE_FAILURE_ROWS = 7;
const NOTIF_KEYS = ['BundleIdentifier', 'NotificationsEnabled', 'AlertType', 'BadgesEnabled', 'SoundsEnabled', 'ShowInNotificationCenter', 'ShowInLockScreen'];
const COMPOSED_ID = 'com.microsoft.OneDrive.FileProvider (' + ['UBF8T', '346G9'].join('') + ')';
// The lines of one section: from its heading to the next heading of level 1 to 3 outside a fence.
function sectionLines(text, prefix) {
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const start = lines.findIndex((l, i) => !mask[i] && l.startsWith(prefix));
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) if (!mask[i] && /^#{1,3} /.test(lines[i])) { end = i; break; }
  return lines.slice(start, end);
}
check('V-161.11-STRUCTURE: recipe 20 holds the eight-row Step 8 table, the new keys and profiles, the Silent pairing and the identifier once, and guide 14 and the end-user guide hold their new rows and sentences', () => {
  const text = readFile(RECIPE.file);
  if (!text) return bad([RECIPE.file + ' missing']);
  const problems = [];
  let needles = 0;
  const need = (cond, msg) => { needles++; if (!cond) problems.push(msg); };
  const s7 = sectionLines(text, '### Step 7:');
  const s8 = sectionLines(text, '### Step 8:');
  if (!s7 || !s8) return bad(['the Step 7 or Step 8 heading is missing']);
  const s7Text = s7.join('\n');
  // recipe 20 Step 7 and Step 8: the Step 8 table, the Step 7 keys, the Silent row, the identifier, the File Provider and notification keys
  const table = s8.filter((l) => l.startsWith('|'));
  const data = table.slice(2).map(splitRow);
  need(data.length === 8, 'the Step 8 table holds ' + data.length + ' data rows, expected 8');
  need(data.filter((c) => c[0].includes('Microsoft OneDrive File Provider') && c[1].includes('com.apple.fileproviderd') && c[2].includes('<OFFICE_APP_GROUP>')).length === 1, 'no single Step 8 row for the File Provider profile');
  need(data.filter((c) => c[0].includes('Microsoft OneDrive Notifications') && c[1].includes('com.apple.notificationsettings') && c[2].includes('<OFFICE_APP_GROUP>')).length === 1, 'no single Step 8 row for the notifications profile');
  const startS7 = text.split('\n').findIndex((l) => l.startsWith('### Step 7:'));
  const afterS7 = text.split('\n').slice(startS7);
  const open = afterS7.findIndex((l) => l === '```xml');
  const close = open < 0 ? -1 : afterS7.findIndex((l, i) => i > open && l === '```');
  const firstXml = open < 0 || close < 0 ? '' : afterS7.slice(open, close).join('\n');
  need(/<key>DisableTutorial<\/key>\s*<true\/>/.test(firstXml), 'the first Step 7 xml fence lacks DisableTutorial followed by <true/>');
  need(/<key>DisableFREAnimation<\/key>\s*<integer>1<\/integer>/.test(firstXml), 'the first Step 7 xml fence lacks DisableFREAnimation followed by <integer>1</integer>');
  const folder = (name) => s7.filter((l) => l.startsWith('| ' + name + ' ') || l.startsWith('| ' + name + '|'));
  need(folder('Silent').length === 1 && folder('Silent')[0].includes('KFMSilentOptInWithNotification'), 'the Silent row does not hold KFMSilentOptInWithNotification exactly once as a row');
  need(folder('Off').length === 1 && !folder('Off')[0].includes('KFMSilentOptInWithNotification'), 'the Off row holds KFMSilentOptInWithNotification or is missing');
  need(folder('Wizard').length === 1 && !folder('Wizard')[0].includes('KFMSilentOptInWithNotification'), 'the Wizard row holds KFMSilentOptInWithNotification or is missing');
  need(text.split(COMPOSED_ID).length - 1 === 1, 'the composed File Provider identifier does not occur exactly once');
  need(s7Text.includes('ManagementDomainAutoEnablementList'), 'Step 7 lacks ManagementDomainAutoEnablementList');
  for (const k of NOTIF_KEYS) need(s7Text.includes('`' + k + '`'), 'Step 7 lacks the notification key ' + k);
  // recipe 20 Step 9, Step 10, Verification, Rollback and the failure rows
  const s9 = sectionLines(text, '### Step 9:');
  const s10 = sectionLines(text, '### Step 10:');
  const ver = sectionLines(text, '## Verification');
  const fail = sectionLines(text, '## Configuration-Caused Failures');
  if (!s9 || !s10 || !ver || !fail) return bad(['the Step 9, Step 10, Verification or Configuration-Caused Failures heading is missing']);
  need(s9.join('\n').includes('On a Mac below macOS 26.4, a File Provider row that reads other than **Succeeded**'), 'Step 9 lacks the below-26.4 sentence');
  need(s10.join('\n').includes('OneDrive start script') && s10.join('\n').includes('<OFFICE_APP_GROUP>'), 'Step 10 lacks the OneDrive start script assignment to <OFFICE_APP_GROUP>');
  need(s10.join('\n').includes("The OneDrive start script isn't part of this widening"), 'Step 10 lacks the one-sentence widening exclusion');
  need(text.split('\n').filter((l) => l.startsWith('**Rung 5:')).length === 1, 'the document does not hold exactly one Rung 5');
  const failRows = fail.filter((l) => l.startsWith('|'));
  for (const n of ['The File Provider identifier is wrong.', 'The OneDrive start script times out.', 'An Outlook domain is missing from', 'A second notifications profile names']) {
    need(failRows.filter((l) => l.startsWith('| ' + n)).length === 1, 'the failure table lacks the row that starts "' + n + '"');
  }
  need(failRows.length - 2 >= BASE_FAILURE_ROWS + 4, 'the failure table holds ' + (failRows.length - 2) + ' data rows, expected at least ' + (BASE_FAILURE_ROWS + 4));
  const items = ver.filter((l) => /^\d+\. \*\*/.test(l)).length;
  need(items >= BASE_VERIFICATION_ITEMS + 4, 'the Verification list holds ' + items + ' items, expected at least ' + (BASE_VERIFICATION_ITEMS + 4));
  // guide 14 (RE-256) and the end-user guide (RE-258)
  const guideText = readFile(GUIDE.file);
  const euText = readFile(END_USER.file);
  if (!guideText || !euText) return bad([GUIDE.file + ' or ' + END_USER.file + ' missing']);
  const norm = (t) => t.replace(new RegExp('[' + String.fromCharCode(8216, 8217) + ']', 'g'), "'").replace(/\*\*|__|\*|`/g, '').replace(/\s+/g, ' ');
  const g1 = sectionLines(guideText, '## Configuration: OneDrive');
  const g2 = sectionLines(guideText, '## Configuration: Outlook');
  const g3 = sectionLines(guideText, '### One profile for each domain');
  if (!g1 || !g2 || !g3) return bad(['guide 14 lacks the Configuration: OneDrive, Configuration: Outlook or One profile for each domain heading']);
  const oneDrive = g1.join('\n');
  const keyRow = (k) => g1.filter((l) => l.startsWith('| `' + k + '` |')).map(splitRow);
  for (const [k, value] of [['DisableTutorial', '`true`'], ['DisableFREAnimation', '`1`'], ['KFMSilentOptInWithNotification', null], ['DisableAutoConfig', 'Unset'], ['KFMSilentOptIn', 'Unset']]) {
    const rows = keyRow(k);
    need(rows.length === 1 && rows[0].length === 5 && (value === null || rows[0][1] === value), 'guide 14 Configuration: OneDrive lacks exactly one five-column row for ' + k + (value ? ' with the value ' + value : ''));
  }
  need(keyRow('KFMSilentOptInWithNotification').length === 1 && keyRow('KFMSilentOptInWithNotification')[0][1].includes('Silent'), 'guide 14 KFMSilentOptInWithNotification row does not tie its value to the Silent row');
  for (const n of ['26.213.1101', 'ManagementDomainAutoEnablementList', 'com.apple.notificationsettings', 'OneDrive start script', "a third enables its File Provider domain", '14-mac-sentinelone-agent.md', '#step-7-build-the-onedrive-profiles-and-the-start-script']) {
    need(oneDrive.includes(n), 'guide 14 Configuration: OneDrive lacks "' + n + '"');
  }
  need(/^\*\*\[PILOT\]\*\* On 2026-12-02/m.test(g2.join('\n')) && norm(g2.join('\n')).includes('Preference file'), 'guide 14 Configuration: Outlook lacks the bold dated PILOT beside Preference file');
  need(g3.join('\n').includes('`multiple: false`') && g3.join('\n').includes('`multiple: true`'), 'guide 14 One profile for each domain lacks the multiple: false and multiple: true carve-out');
  need(norm(euText).includes(norm('OneDrive starts on its own after your Mac finishes installing it, which can be some time after you first log in.')), 'the end-user guide lacks the R-N3 start sentence');
  need(norm(euText).includes(norm("If your organization moves your Desktop and Documents folders into OneDrive, OneDrive does it after you sign in, and a notification tells you when it's done.")), 'the end-user guide lacks the R-N3 conditional folder-move sentence');
  // guide 14 carries recipe 20's new failure rows, Verification checks and Renewal row, and states the one-profile rule
  const gVer = sectionLines(guideText, '## Verification');
  const gFail = sectionLines(guideText, '## Configuration-Caused Failures');
  const gRen = sectionLines(guideText, '## Renewal / Maintenance');
  if (!gVer || !gFail || !gRen) return bad(['guide 14 lacks the Verification, Configuration-Caused Failures or Renewal / Maintenance heading']);
  const gRows = gFail.filter((l) => l.startsWith('|'));
  for (const n of ['The File Provider identifier is wrong.', 'The OneDrive start script times out.', 'An Outlook domain is missing from', 'A second notifications profile names']) {
    need(gRows.filter((l) => l.startsWith('| ' + n)).length === 1, 'guide 14 failure table lacks the row that starts "' + n + '"');
  }
  for (const n of ['The File Provider effect.', "OneDrive's notifications entry.", "The start script's status.", 'The Outlook domain list.']) {
    need(gVer.filter((l) => l.startsWith('- **' + n)).length === 1, 'guide 14 Verification lacks the bullet that starts "' + n + '"');
  }
  need(gRows.filter((l) => l.startsWith('| Two profiles write one preference domain') && l.includes('`multiple: false`')).length === 1, 'guide 14 one-profile failure row lacks `multiple: false`');
  need(gRen.filter((l) => l.startsWith('|') && l.includes('9e7fdbe2')).length >= 1, 'guide 14 Renewal / Maintenance lacks the row that names commit 9e7fdbe2');
  return problems.length ? bad(problems) : ok(needles + ' needles hold');
});

// ── V-161.11-COUNTS ───────────────────────────────────────────────────────────────────────────
// [label, old string, new string]. A null old string means the row keeps the existing string and only the new one is
// checked; a null new string means only the old one is checked. The rows come from RESEARCH Edit Sites rows #1 to #5,
// #7 to #16 and M3 (recipe 20 only: rows #6 and #17 to #20 and M1 and M5 belong to guide 14 and the hubs).
const MOVED = [
  ['#1 applies_to', 'with five Custom preference profiles assigned first', 'with seven Custom profiles assigned first'],
  ['#2 Summary', 'Five Custom preference profiles configure them', 'Seven Custom profiles configure them'],
  ['#3 how to use', 'Step 8 creates and assigns the five Custom profiles', 'Step 8 creates and assigns the seven Custom profiles'],
  ['M3 steps intro', 'Steps 4 to 7 build the preference profiles, Step 8', 'Steps 4 to 7 build the profiles and the OneDrive start script, Step 8'],
  ['#4 Step 7 heading', '### Step 7: Build the two OneDrive profiles', '### Step 7: Build the OneDrive profiles and the start script'],
  ['#5 second profile kept', null, "The second profile is OneDrive's background-services profile."],
  ['#5 third profile', null, 'The third profile'],
  ['#5 fourth profile', null, 'The fourth profile'],
  ['#7 Step 8 heading', '### Step 8: Create and assign the five profiles', '### Step 8: Create and assign the seven profiles'],
  ['#8 Step 8 intro', 'for each of the five preference domains', 'for each of the seven payload types in the table below'],
  ['#9 profiles in the tenant', 'the tenant holds six profiles while each Mac gets five', 'the tenant holds eight profiles while each Mac gets seven'],
  ['#10 Step 9 check 1', 'each of the five profiles', 'each of the seven profiles'],
  ['#11 Step 9 check 2', 'all five profiles', 'all seven profiles'],
  ['#12 Step 9 pilot-Mac branch', 'the four profiles other than Microsoft AutoUpdate', 'the six profiles other than Microsoft AutoUpdate'],
  ['#13 Step 10 widening', 'assign the four profiles that Step 8 gives to', 'assign the six profiles that Step 8 gives to'],
  ['#14 Step 10 Defender Macs', 'this puts the four profiles on Defender Macs', 'this puts the six profiles on Defender Macs'],
  ['#15 Verification check 2', 'All five read **Succeeded**', 'All seven read **Succeeded**'],
  ['#16 OpenAtLogin row', 'Use the background-services profile in Step 7. |', 'Use the background-services profile in Step 7, which permits OneDrive to run at login, and the Step 7 start script, which starts it after the suite installs. |'],
];
// The same shape for the other documents (RESEARCH rows #6, #17 to #20, M1 and M5 and the Version History rows):
// [file, label, old string, new string].
const MOVED_OTHER = [
  ['docs/index.md', '#19 index recipe 20 row', 'after five Custom preference profiles that configure Microsoft AutoUpdate', 'after seven Custom profiles that configure Microsoft AutoUpdate'],
  ['docs/index.md', 'index Version History row', null, '| 2026-12-03 | Phase 161.11: the recipe 20 row counts seven Custom profiles | -- |'],
  ['docs/admin-setup-macos/00-overview.md', '#20 overview recipe 20 entry', 'after five Custom preference profiles that configure Microsoft AutoUpdate', 'after seven Custom profiles that configure Microsoft AutoUpdate'],
  ['docs/admin-setup-macos/00-overview.md', 'overview Version History row', null, '| 2026-12-03 | Phase 161.11: the recipe 20 entry counts seven Custom profiles | -- |'],
  // guide 14 (RE-256): rows #6, #17 (which covers M5), #18 and M1, then the appended Version History row
  [GUIDE.file, '#17 and M5 guide 14 intro', 'five Custom profiles', 'seven Custom profiles that land first'],
  [GUIDE.file, '#6 guide 14 profile list', "and a second profile carries OneDrive's background-services permission", "a second profile carries OneDrive's background-services permission, a third enables its File Provider domain, and a fourth sets its notifications"],
  [GUIDE.file, '#18 guide 14 key count', 'carries two keys', 'carries four keys in the design default, plus the Folder Backup keys of the row you choose: two for Silent, one for Wizard'],
  [GUIDE.file, 'M1 guide 14 domain list', 'The five domains are', 'The seven payload types are'],
  [GUIDE.file, 'guide 14 Version History row', null, '| 2026-12-03 | Phase 161.11: the guide counts seven Custom profiles and covers the three new OneDrive keys, the File Provider and notifications profiles, the start script and the Outlook Preference file object |'],
  // end-user guide (RE-258): R-N3's two sentences replace the old ones
  [END_USER.file, 'R-N3 OneDrive start sentence', 'OneDrive starts on its own shortly after you first log in.', 'OneDrive starts on its own after your Mac finishes installing it, which can be some time after you first log in.'],
  [END_USER.file, 'R-N3 folder-move sentence', 'After you sign in, OneDrive moves your Desktop and Documents folders into OneDrive automatically', "If your organization moves your Desktop and Documents folders into OneDrive, OneDrive does it after you sign in, and a notification tells you when it's done."],
  [END_USER.file, 'end-user Version History row', null, '| 2026-12-03 | Phase 161.11: Sign in to OneDrive says that OneDrive starts after your Mac finishes installing it and that the folder move depends on your organization | -- |'],
];
const occurrences = (text, s) => text.split(s).length - 1;
check('V-161.11-COUNTS: every moved count string is gone and its new form is present', () => {
  const text = readFile(RECIPE.file);
  if (!text) return bad([RECIPE.file + ' missing']);
  const problems = [];
  for (const [label, oldS, newS] of MOVED) {
    if (oldS !== null && occurrences(text, oldS) !== 0) problems.push(label + ': the old string still occurs ' + occurrences(text, oldS) + ' time(s)');
    if (newS !== null && occurrences(text, newS) < 1) problems.push(label + ': the new string is missing');
  }
  for (const [file, label, oldS, newS] of MOVED_OTHER) {
    const t = readFile(file);
    if (!t) { problems.push(file + ' missing'); continue; }
    if (oldS !== null && occurrences(t, oldS) !== 0) problems.push(label + ' (' + file + '): the old string still occurs ' + occurrences(t, oldS) + ' time(s)');
    if (newS !== null && occurrences(t, newS) < 1) problems.push(label + ' (' + file + '): the new string is missing');
  }
  return problems.length ? bad(problems) : ok((MOVED.length + MOVED_OTHER.length) + ' moved');
});


// ── V-161.11-SCRIPT ───────────────────────────────────────────────────────────────────────────
// The only check that starts a process (D-21). It extracts the one sh fence from recipe 20 on every run, rewrites the two
// absolute command paths and the app path in a temporary copy only (the counts are asserted), and runs the copy with sh and
// an argument array under a stub-only PATH. Case 3 runs 90 stubbed sleeps, about 5 s on
// Windows (RESEARCH Pitfall 11); never shorten it by editing the script, lowering the bound or swapping the stub for a
// shell function. A missing shell is a FAIL, never a skip.
check('V-161.11-SCRIPT: the one sh fence passes sh -n and bash -n, rewrites with counted paths, and behaves against stubs under a stub-only PATH', () => {
  const text = readFile(RECIPE.file);
  if (!text) return bad([RECIPE.file + ' missing']);
  const fences = shFences(text);
  if (fences.length !== 1) return bad(['expected exactly 1 sh fence, found ' + fences.length]);
  const fence = fences[0];
  const problems = [];
  if (!fence.startsWith('#!/bin/sh\n')) problems.push('the fence does not start #!/bin/sh');
  const rw = toStubs(fence).n;
  if (rw.pgrep !== 1 || rw.open !== 1 || rw.app !== 2) problems.push('the rewrite counts are ' + rw.pgrep + '/' + rw.open + '/' + rw.app + ', expected 1/1/2');
  const stray = strayAbs(fence);
  if (stray) problems.push(stray + ' non-comment line(s) call an absolute path outside the two stubbed commands');
  // syntax: sh -n and bash -n on the fence, in a temporary directory
  let syntaxOk = 0;
  const dir = mkdtempSync(join(tmpdir(), 'od161-syn-'));
  try {
    writeFileSync(join(dir, 'x.sh'), fence);
    for (const shell of ['sh', 'bash']) {
      const r = spawnSync(shell, ['-n', 'x.sh'], { cwd: dir, encoding: 'utf8', timeout: 30000 });
      if (r.error) problems.push('the shell ' + shell + ' could not start or timed out (' + r.error.code + ')');
      else if (r.status !== 0) problems.push(shell + ' -n failed on the fence');
      else syntaxOk++;
    }
  } finally {
    try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* leave the directory; a cleanup error never replaces the run result */ }
  }
  if (problems.length) return bad(problems);
  const cases = [
    ['case 1: app present, OneDrive not running: one pgrep then one open of the temporary app path, no sleep, exit 0',
      stubbedRun(fence, { present: true, pgrepRc: 1 }),
      (r) => r.rc === 0 && r.log.length === 2 && r.log[0] === 'pgrep -xq OneDrive' && /^open -a \.\/app\/OneDrive\.app$/.test(r.log[1]) && r.n('sleep') === 0],
    ['case 2: app present, OneDrive running: one pgrep, no open, exit 0',
      stubbedRun(fence, { present: true, pgrepRc: 0 }),
      (r) => r.rc === 0 && r.log.length === 1 && r.n('pgrep') === 1 && r.n('open') === 0],
    ['case 3: app absent: exactly 90 sleeps, no pgrep and no open, exit 1, the 45-minute message',
      stubbedRun(fence, { present: false }),
      (r) => r.rc === 1 && r.n('sleep') === 90 && r.n('pgrep') === 0 && r.n('open') === 0 && r.out.includes('OneDrive not installed after 45 minutes')],
  ];
  for (const [label, r, want] of cases) {
    if (r.err) problems.push('"' + label + '" could not start sh or timed out (' + r.err + ')');
    else if (r.out.includes('not found')) problems.push('"' + label + '": a command was not found under the stub-only PATH');
    else if (!want(r)) problems.push('"' + label + '" failed (exit ' + r.rc + ', log ' + r.log.length + ' line(s))');
  }
  if (problems.length) return bad(problems);
  // two harness negatives: each must be able to fail, so the harness can fail
  let negatives = 0;
  const guard = ' || /usr/bin/open';
  if (!fence.includes(guard)) problems.push('harness negative 1: the guard before the open call is not present to mutate');
  else if (stubbedRun(fence.replace(guard, ' ; /usr/bin/open'), { present: true, pgrepRc: 0 }).n('open') !== 1) problems.push('harness negative 1: dropping the guard did not make case 2 call open');
  else negatives++;
  const probe = stubbedRun('touch od161-probe\n' + fence, { present: true, pgrepRc: 1 });
  if (probe.err) problems.push('harness negative 2: sh could not start or timed out (' + probe.err + ')');
  else if (!probe.out.includes('not found')) problems.push('harness negative 2: a bare host command ran in the fence copy');
  else negatives++;
  if (problems.length) return bad(problems);
  return ok('1 fence; rewrite ' + rw.pgrep + '/' + rw.open + '/' + rw.app + '; syntax ' + syntaxOk + ' of 2; ' + cases.length + ' cases; ' + negatives + ' harness negatives caught');
});

// ── V-161.11-ASBUILT ──────────────────────────────────────────────────────────────────────────
check('V-161.11-ASBUILT: the recipe 20 fence equals the saved as-built start script after CRLF normalization (D-09)', () => {
  if (!PHASE_DIR) return bad([PHASE_DIR_MISSING]);
  const saved = readFile(PHASE_DIR + '/' + AS_BUILT);
  if (saved === null) return bad([PHASE_DIR + '/' + AS_BUILT + ' missing']);
  const text = readFile(RECIPE.file);
  if (!text) return bad([RECIPE.file + ' missing']);
  const fences = shFences(text);
  if (fences.length !== 1) return bad(['expected exactly 1 sh fence, found ' + fences.length]);
  const fence = fences[0].replace(/\r\n/g, '\n');
  if (fence !== saved) return bad(['the fence differs from ' + AS_BUILT]);
  const sha = createHash('sha256').update(fence).digest('hex').slice(0, 16);
  return ok(Buffer.byteLength(fence) + ' bytes, equal, sha256 ' + sha);
});

// ── V-161.11-NOSECRETS ────────────────────────────────────────────────────────────────────────
check('V-161.11-NOSECRETS: no GUID or serial value in the three documents or the phase directory, only placeholders for domains, tenant IDs and tokens, and no tenant string derived from the 161.8 source todo in docs/ or the phase directory', () => {
  if (!PHASE_DIR) return bad([PHASE_DIR_MISSING]);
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
  const problems = [];
  if (hits.length) problems.push('hits (counts only): ' + hits.join(', ') + '; files: ' + [...paths].join(', '));
  for (const d of DOCS.filter((x) => x.audience === 'admin')) {
    const kinds = placeholderProblems(readFile(d.file) ?? '');
    if (kinds.length) problems.push(d.file + ': ' + kinds.join(', '));
  }
  // Tenant strings: every backticked span of the 161.8 source todo that occurs in no docs/ file and no saved source.
  let tenantDetail = '';
  const todoRel = TODO_CANDIDATES.find((c) => existsSync(join(ROOT, c)));
  if (!todoRel) problems.push('source todo found at neither ' + TODO_CANDIDATES.join(' nor ') + '; it must stay in pending/ or completed/ for this check to hold');
  else {
    const docsFiles = readable(walk(join(ROOT, 'docs'), []));
    const phaseFiles = readable(walk(phaseAbs, []));
    const sourceFiles = phaseFiles.filter((f) => relative(phaseAbs, f).split(/[\\/]/)[0] === 'sources');
    const scanFiles = phaseFiles.filter((f) => relative(phaseAbs, f).split(/[\\/]/)[0] !== 'sources');
    const needles = deriveNeedles(decode(readFileSync(join(ROOT, todoRel))), docsFiles.map(textOf), sourceFiles.map(textOf));
    if (needles.length !== EXPECT_TENANT_SPANS) {
      problems.push(needles.length + ' qualifying todo span(s), expected ' + EXPECT_TENANT_SPANS + '; a leak into docs/ removes a span from qualifying, deleting the last docs/ occurrence of another todo span adds one, and the todo must stay in pending/ or completed/');
    } else {
      const tenantHits = [];
      let total = 0;
      for (const f of [...docsFiles, ...scanFiles]) {
        const n = countOccurrences(needles, [textOf(f)]);
        if (n > 0) { total += n; tenantHits.push(rel(f)); }
      }
      if (total > 0) problems.push('tenant string occurrences (counts only): ' + total + '; files: ' + tenantHits.join(', '));
      tenantDetail = '; tenant spans ' + needles.length + ', 0 occurrences across ' + (docsFiles.length + scanFiles.length) + ' files; todo read from ' + todoRel.split('/').slice(0, -1).join('/');
    }
  }
  if (problems.length) return bad(problems);
  return ok('GUID 0, SERIAL 0 across ' + files.length + ' files; placeholder rule holds in 2 documents; empty GUID and serial allowlist; phase directory ' + PHASE_DIR + tenantDetail);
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
