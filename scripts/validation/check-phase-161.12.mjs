#!/usr/bin/env node
// check-phase-161.12.mjs -- Phase 161.12 structural leaf (recipe 23 RE-260, Draft: the macOS CIS Level 1 rule ledger and
// the report-only check through Intune)
//
// Standalone and hand-written, forked from check-phase-161.11.mjs. STRUCTURAL ONLY: it says nothing about whether the
// prose is true. Node built-ins only. It pins no line number and no file length. Every check is a static read, except
// V-161.12-FENCES, which spawns sh with argument arrays, never a shell option, inside a temporary directory removed in a
// finally block, with a 30 s timeout on each spawn. A missing shell is a FAIL naming the cause, never a skip.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.12' to CHAIN_EXTRA, never the number: decimal
// members are strings because 161.10 === 161.1 in JavaScript, and the chain builds the file name from the member.
//
// Secrets and placeholder checks report counts and relative paths, never the matched text.
//
// Checks, in run order:
//   V-161.12-FIXTURES            inline fixtures: ledger, pins, identifier, placeholder and decision-block cases fire or stay silent
//   V-161.12-REGISTRY            the RE-260 row verbatim and Draft, the map row, and both pipeline canaries
//   V-161.12-FRONTMATTER-SUMMARY nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first
//   V-161.12-DECISIONBLOCK       every Ask-the-admin lead-in in recipes 23 and 21: one blank line and a Case 2 table, recipe 21 at least 23
//   V-161.12-LEDGER              every baseline rule ID once at its position, a closed disposition list, totals equal the rows, Pilot cells in the dated pre-build, post-build pilot and follow-up pilot grammar, pinned at 41/55/1, 70/26 with 29 moved, and 1 follow-up for a latest 89/7, and 1 setting-removed note on an exception row, and a final pilot slot on every dated row pinned at 96 rows, 89 pass, 7 fail, read 2026-12-10 UTC
//   V-161.12-PINS               the SHA-256 pins of the sources index match the saved bytes after CRLF to LF
//   V-161.12-NOSECRETS           GUID and serial rules over recipe 23 and the phase directory, the placeholder set, no at sign
//   V-161.12-FENCES              three sh fences, no fix flag, one inserted line, sh -n, the prepare and reader fences run on synthetic input
//   V-161.12-WIRING              every relative link of recipe 23 resolves with its fragment, the nine recipe pairs and guide 03 hold, the hubs, recipe 21 and the sibling notes link to it, guide 05 links to recipe 21, no barred hub names it
//   V-161.12-ROUTES              every documented-route row holds a relative link, every link resolves, and each key in its Route cell occurs as a whole key in a linked file
//   V-161.12-COUNTS              recipe 21 counts five objects, names the three Step 11 profiles beside them (applies_to and the Rollback ladder) and has eleven Steps, each old count string is gone and its new form present, the Step 8 keys are named
//
// Usage: node scripts/validation/check-phase-161.12.mjs [--verbose]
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
const RECIPE = 'docs/recipes/23-mac-cis-level-1-compliance.md';
const DOC_ID = 'RE-260';
const TITLE = 'Mac CIS Level 1 Compliance: Rule Ledger and Report-Only Check through Intune';
const MAP_NAME = 'mac-cis-level-1-compliance-rule-ledger-and-report-only-check-through-intune.docx';
const REG_ROW = '| ' + DOC_ID + ' | ' + RECIPE + ' | ' + TITLE + ' | Guide | Draft |';
const MAP_ROW = '| ' + DOC_ID + ' | ' + RECIPE + ' | ' + MAP_NAME + ' |';
const SUMMARY_OPENING = 'Following this recipe yields ';
const NOT_PILOTED = "> One pilot Mac and one build-group Mac ran the report, and Verification holds their readings. The build-group reading is the first with the routes applied.";
const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';
const MAP_SCRIPT = 'scripts/pipeline/build-filename-map.mjs';
const BUNDLE_SCRIPT = 'scripts/pipeline/build-publish-bundle.mjs';
const CASE2_HEADER = '| Option | When to choose | Recorded as |';
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];
const DISPOSITIONS = ['documented-route', 'check-only', 'default-state', 'decision-pending-CISO', 'exception', 'manual-audit'];
const LEDGER_HEADER = '| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |';
const LEDGER_MIN = 5;
const LEDGER_EXACT = true;
// The one documented-route row that reverses the setting-removed exception: recipe 23 row 76. Any other documented-route row with the note fires.
const SETTING_REMOVED_ROUTE_ID = 'system_settings_loginwindow_prompt_username_password_enforce';
// One of the three build-group fails in the pin below is row 30's: a timing effect that recipe 23 row 30 explains, and the 161.16 leaf treats that slot as non-binding.
const PILOT_PIN = { pass: 41, fail: 55, notRead: 1, date: '2026-12-04', postPass: 70, postFail: 26, moved: 29, follow: 1, latestPass: 89, latestFail: 7, removed: 1, final: 96, finalPass: 89, finalFail: 7, finalDate: '2026-12-10', build: 96, buildPass: 93, buildFail: 3, buildDate: '2026-12-13' };
const BASELINE_FILE = 'sources/cis_lvl1_macos_27.0.yaml';
const INDEX_FILE = 'sources/161.12-SOURCES-INDEX.md';
const MIN_DECISION_BLOCKS = 3;
const RECIPE21_DECISION_FLOOR = 23;
const PLACEHOLDERS = ['BASELINE_PILOT_GROUP', 'BASELINE_GROUP'];

// Phase 167 archives phase directories, so the phase directory is resolved at run time from two places, by the
// FULL name: a '161.1' prefix would also match this phase's sibling directories (161.10 === 161.1 in JavaScript).
const PHASE_NAME = '161.12-macos-secure-baseline-gap-closure-against-mscp-cis-level-1-f';
const PHASE_ROOTS = ['.planning/phases', '.planning/milestones/v1.23-phases'];
const PHASE_DIR_CANDIDATES = PHASE_ROOTS.map((r) => r + '/' + PHASE_NAME);
const PHASE_DIR = PHASE_DIR_CANDIDATES.find((d) => existsSync(join(ROOT, d))) ?? null;
const PHASE_DIR_MISSING = 'phase directory not found at either ' + PHASE_DIR_CANDIDATES.join(' or ');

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
// Returns { problems, count }. A block is an Ask-the-admin lead-in outside a fence. The document uses Case 2 blocks only.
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

// ── Ledger parser ─────────────────────────────────────────────────────────────────────────────
// Reads every row of every table under "## Rule Ledger" whose header equals LEDGER_HEADER and checks it against the baseline
// rule IDs (an array in baseline order). Returns { problems, rows, counts, passCount }. Pure: it reads only its arguments.
function ledgerAnalyze(text, baselineIds, { exact, min }) {
  const problems = [];
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const start = lines.findIndex((l, i) => !mask[i] && l === '## Rule Ledger');
  if (start < 0) return { problems: ['the "## Rule Ledger" heading is missing'], rows: [], counts: {}, passCount: 0, pilot: { pass: 0, fail: 0, notRead: 0, dates: [], postPass: 0, postFail: 0, moved: 0, follow: 0, latestPass: 0, latestFail: 0, removed: 0, final: 0, finalPass: 0, finalFail: 0, finalDates: [], build: 0, buildPass: 0, buildFail: 0, buildDates: [] } };
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) if (!mask[i] && /^## /.test(lines[i])) { end = i; break; }
  const sec = lines.slice(start, end);
  const rows = [];
  for (let i = 0; i < sec.length; i++) {
    if (sec[i] !== LEDGER_HEADER) continue;
    for (let j = i + 2; j < sec.length && sec[j].startsWith('|'); j++) rows.push({ cells: splitRow(sec[j]), line: sec[j] });
  }
  const seen = new Set();
  const counts = Object.fromEntries(DISPOSITIONS.map((d) => [d, 0]));
  let passCount = 0;
  const wordOk = /^(pass|fail|unknown|n\/a)\b/;
  const datedRead = /^read (\d{4}-\d{2}-\d{2}): (pass|fail) \(pre-build\)(?:; (pass|fail) \(post-build pilot\)(, moved)?(?:; (pass|fail) \(follow-up pilot\))?)?(?:; setting removed (\d{4}-\d{2}-\d{2}) \(exception\))?(?:; (pass|fail) \(final pilot (\d{4}-\d{2}-\d{2}) UTC\))?(?:; (pass|fail) \(build-group (\d{4}-\d{2}-\d{2}) UTC\))?$/;
  const pilot = { pass: 0, fail: 0, notRead: 0, dates: new Set(), postPass: 0, postFail: 0, moved: 0, follow: 0, latestPass: 0, latestFail: 0, removed: 0, final: 0, finalPass: 0, finalFail: 0, finalDates: new Set(), build: 0, buildPass: 0, buildFail: 0, buildDates: new Set() };
  for (const { cells } of rows) {
    if (cells.length !== 9) { problems.push('a row has ' + cells.length + ' cells, expected 9'); continue; }
    const rm = cells[2].match(/^`([a-z0-9_-]+)`$/);
    const dm = cells[3].match(/^`([^`]+)`$/);
    if (!rm) { problems.push('row ' + cells[0] + ': the Rule cell is not one backticked token'); continue; }
    const id = rm[1];
    const idx = baselineIds.indexOf(id);
    if (idx < 0) problems.push(id + ': not a rule ID of the baseline file');
    else if (cells[0] !== String(idx + 1)) problems.push(id + ': # reads ' + cells[0] + ', its baseline position is ' + (idx + 1));
    if (seen.has(id)) problems.push(id + ': appears more than once');
    seen.add(id);
    if (!dm || !DISPOSITIONS.includes(dm[1])) problems.push(id + ': the Disposition cell is not one backticked token of the closed list');
    else counts[dm[1]]++;
    // A manual-audit row is never read by the script, so only it may say "(manual audit)" and it never carries a dated reading.
    const dated = dm && dm[1] === 'manual-audit' ? null : cells[6].match(datedRead);
    const undated = dm && dm[1] === 'manual-audit' ? ['not read', 'not read (manual audit)'].includes(cells[6]) : cells[6] === 'not read';
    if (!dated && !undated) problems.push(id + ': the Pilot cell is neither "not read" nor a dated pre-build reading with an optional post-build pilot reading and an optional follow-up pilot reading, and an optional setting-removed note, and an optional final pilot reading, and an optional build-group reading');
    else if (dated) {
      pilot[dated[2]]++; pilot.dates.add(dated[1]);
      if (dated[3] === 'pass') pilot.postPass++; else if (dated[3] === 'fail') pilot.postFail++;
      if (dated[4]) pilot.moved++;
      if (dated[6]) pilot.removed++;
      if (dated[7]) { pilot.final++; pilot.finalDates.add(dated[8]); if (dated[7] === 'pass') pilot.finalPass++; else pilot.finalFail++; }
      // The build-group slot is another Mac's reading, so it stays out of the latest-result tally of the pilot Mac.
      if (dated[9]) { pilot.build++; pilot.buildDates.add(dated[10]); if (dated[9] === 'pass') pilot.buildPass++; else pilot.buildFail++; }
      if (dated[6] && (!dm || !(dm[1] === 'exception' || (dm[1] === 'documented-route' && id === SETTING_REMOVED_ROUTE_ID)))) problems.push(id + ': a setting-removed note fits an exception row or the documented-route row that reverses it only');
      if (dated[5]) pilot.follow++;
      if ((dated[7] || dated[5] || dated[3] || dated[2]) === 'pass') pilot.latestPass++; else pilot.latestFail++;
      if (Boolean(dated[4]) !== (dated[2] === 'fail' && dated[3] === 'pass')) problems.push(id + ': the moved mark must appear exactly when the pre-build reading is fail and the post-build pilot reading is pass');
    }
    else pilot.notRead++;
    if (!wordOk.test(cells[7])) problems.push(id + ': the Projected cell does not start with pass, fail, unknown or n/a');
    else if (cells[7].startsWith('pass')) passCount++;
  }
  if (rows.length < min) problems.push(rows.length + ' ledger row(s), minimum ' + min);
  const totals = sec.filter((l) => l.startsWith('**Totals:** '));
  if (totals.length !== 1) problems.push('expected one "**Totals:** " line, found ' + totals.length);
  else {
    const re = new RegExp('^\\*\\*Totals:\\*\\* ' + DISPOSITIONS.map((d) => '`' + d + '` (\\d+)').join(', ') + ', (\\d+) rules?\\.$');
    const m = totals[0].match(re);
    if (!m) problems.push('the Totals line does not hold the six backticked dispositions in order, then the rule total');
    else {
      DISPOSITIONS.forEach((d, k) => { if (+m[k + 1] !== counts[d]) problems.push('Totals says ' + d + ' ' + m[k + 1] + ', the rows hold ' + counts[d]); });
      if (+m[7] !== rows.length) problems.push('Totals says ' + m[7] + ' rules, the rows hold ' + rows.length);
    }
  }
  const proj = sec.filter((l) => l.startsWith('**Projected pass count:** '));
  if (proj.length !== 1) problems.push('expected one "**Projected pass count:** " line, found ' + proj.length);
  else {
    const m = proj[0].match(/^\*\*Projected pass count:\*\* (\d+) of the (\d+) rules the script checks\./);
    if (!m) problems.push('the Projected pass count line does not read "N of the M rules the script checks."');
    else {
      if (+m[1] !== passCount) problems.push('Projected pass count says ' + m[1] + ', the rows whose Projected starts pass number ' + passCount);
      if (!proj[0].includes('projection')) problems.push('the Projected pass count line does not say it is a projection');
      if (exact && +m[2] !== baselineIds.length - counts['manual-audit']) problems.push('the stated denominator ' + m[2] + ' differs from ' + baselineIds.length + ' minus the manual-audit rows');
    }
  }
  if (exact) {
    const ids = rows.map((r) => (r.cells[2] ?? '').replace(/`/g, ''));
    if (ids.length !== baselineIds.length || baselineIds.some((id) => !ids.includes(id))) problems.push('the row set is not the ' + baselineIds.length + ' baseline rule IDs (' + ids.length + ' rows)');
    for (const r of rows) {
      if ((r.cells[3] ?? '') === '`manual-audit`' && (r.cells[2] ?? '') !== '`supplemental_cis_manual_27`') problems.push('a manual-audit row other than supplemental_cis_manual_27');
    }
    const attr = sec.filter((l) => l.startsWith('Attribution: '));
    const need = ['CC BY 4.0', 'cc1cc8c8', 'NIST', 'modified: extracted and classified'];
    if (attr.length !== 1) problems.push('expected one paragraph that opens "Attribution: ", found ' + attr.length);
    else for (const n of need) if (!attr[0].includes(n)) problems.push('the Attribution paragraph lacks "' + n + '"');
  }
  return { problems, rows, counts, passCount, pilot: { ...pilot, dates: [...pilot.dates].sort(), finalDates: [...pilot.finalDates].sort(), buildDates: [...pilot.buildDates].sort() } };
}

// The baseline rule IDs, in order: an indented "- " then an ID of lower-case letters, digits, underscore or hyphen.
const baselineIdsOf = (text) => text.split('\n').map((l) => l.match(/^\s+- ([a-z0-9_-]+)\s*$/)).filter(Boolean).map((m) => m[1]);

// ── Pins ──────────────────────────────────────────────────────────────────────────────────────
// Hashes bytes after replacing CRLF with LF, so a CRLF working tree on another machine still matches (binary safe).
const sha256Lf = (buf) => createHash('sha256').update(Buffer.from(buf.toString('latin1').replace(/\r\n/g, '\n'), 'latin1')).digest('hex');
// Rows that start with a backticked file name and hold a backticked 64-hex cell.
function parsePinRows(indexText) {
  const out = [];
  for (const line of indexText.split('\n')) {
    if (!line.startsWith('| `')) continue;
    const cells = splitRow(line);
    const name = (cells[0].match(/^`([^`]+)`/) ?? [])[1]; // a note may follow the backticked name in the same cell
    const hash = cells.map((c) => (c.match(/^`([0-9a-f]{64})`$/) ?? [])[1]).find(Boolean);
    if (name && hash) out.push({ name, hash });
  }
  return out;
}
// A name starting 161.N-src- with N other than 12 lives in the one directory whose name starts "161.N-" (prefix plus hyphen,
// so 161.1- never matches 161.10-). Returns the directory name, or null when none or more than one matches.
function reusedPrefix(name) {
  const m = name.match(/^(161\.\d+)-src-/);
  return m && m[1] !== '161.12' ? m[1] : null;
}
function pickDir(prefix, dirNames) {
  const hits = dirNames.filter((d) => d.startsWith(prefix + '-'));
  return hits.length === 1 ? hits[0] : null;
}
// localDir: this phase's sources/ directory (absolute). resolveReused(prefix): the absolute directory holding the reused file, or null.
function pinProblems(indexText, localDir, resolveReused) {
  const problems = [];
  const rows = parsePinRows(indexText);
  let reused = 0;
  let local = 0;
  let matching = 0;
  const pinnedLocal = new Set();
  for (const { name, hash } of rows) {
    const prefix = reusedPrefix(name);
    let abs;
    if (prefix) {
      reused++;
      const dir = resolveReused(prefix);
      if (!dir) { problems.push(name + ': no single directory starts "' + prefix + '-" under either phase root'); continue; }
      abs = join(dir, name);
    } else {
      local++;
      pinnedLocal.add(name);
      abs = join(localDir, name);
    }
    if (!existsSync(abs)) { problems.push(name + ': the pinned file is missing'); continue; }
    if (sha256Lf(readFileSync(abs)) !== hash) problems.push(name + ': the SHA-256 differs from its pin');
    else matching++;
  }
  const files = [];
  const walkRel = (d, base) => {
    for (const n of readdirSync(d)) {
      const abs = join(d, n);
      if (statSync(abs).isDirectory()) walkRel(abs, base + n + '/');
      else files.push(base + n);
    }
  };
  if (existsSync(localDir)) walkRel(localDir, '');
  for (const f of files) if (f !== '161.12-SOURCES-INDEX.md' && !pinnedLocal.has(f)) problems.push(f + ': a file under sources/ with no pin');
  return { problems, total: rows.length, reused, local, matching, files: files.length };
}

// ── NOSECRETS rules (counts and paths only, never the matched text) ───────────────────────────
// Every pattern is assembled from pieces, so this file holds no GUID-shaped literal.
const HEX = '[0-9a-fA-F]';
const AN = '[A-Za-z0-9]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
// A serial field name, S/N or a Mac- device name, up to 40 characters on the same line, then a 10 to 12 character token that
// holds a letter and a digit (the 161.11 rule).
const TOKEN = '(?=' + AN + '*[A-Za-z])(?=' + AN + '*[0-9])' + AN + '{10,12}';
// shortcut: serial values under a table header and images are not scanned; widen if a pilot record ever uses a table
const SERIAL_RE = new RegExp('(?:serial|(?<![A-Za-z0-9/])s\\/n\\b|(?<![A-Za-z0-9/-])Mac-)[^\\n]{0,40}?(?<![A-Za-z0-9])(' + TOKEN + ')(?![A-Za-z0-9])', 'gi');
const SKIP_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.ico', '.zip', '.gz', '.7z', '.tar', '.docx', '.pdf']);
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

// Placeholder rule: returns the problem kinds only. Every angle-bracket token of uppercase letters, digits and underscores is
// in PLACEHOLDERS, and the recipe holds no at sign.
function placeholderProblems(text) {
  const kinds = new Set();
  for (const m of text.matchAll(/<([A-Z][A-Z0-9_]*)>/g)) if (!PLACEHOLDERS.includes(m[1])) kinds.add('an angle-bracket token outside the placeholder set');
  if (text.includes('@')) kinds.add('an at sign');
  return [...kinds];
}

// ── Fence rules (D-12, D-13, D-19) ────────────────────────────────────────────────────────────
// Recipe 23 holds exactly three fenced blocks, each opened by exactly "```sh" and starting "#!/bin/sh": the generate, prepare
// and reader fences. No body holds a flag that changes a Mac, and the one inserted "set -- --check" line sits in one body.
const FORBIDDEN_FLAGS = ['--fix', '--cfc', '--reset'];
const INSERTED_LINE = 'set -- --check';
const PIN_COMMIT = 'cc1cc8c857fab06877e7fc5cb52ae217efdea1fc';
const BASELINE_YAML = 'cis_lvl1_macos_27.0.yaml';
const PLISTBUDDY = '/usr/libexec/PlistBuddy';
const AUDIT_PLIST = '/Library/Preferences/org.cis_lvl1_macos_27.0.audit.plist';
const GENERATED = 'cis_lvl1_macos_27.0_compliance.sh';
const PREPARED = 'cis_lvl1_macos_27.0_compliance.intune.sh';
const READER_OUT = 'checked=2026-12-03T16:00:00Z rules=3 fail=2 audit_auditd_enabled os_sip_enable';

// Every fenced block as { open, body }, found with the same state machine as fenceMask.
function fencesOf(text) {
  const lines = text.split('\n');
  const out = [];
  let cur = null;
  for (const l of lines) {
    const m = l.match(/^ {0,3}(`{3,}|~{3,})/);
    if (!cur) { if (m) cur = { open: l, mark: m[1], body: [] }; }
    else if (m && m[1][0] === cur.mark[0] && m[1].length >= cur.mark.length) { out.push({ open: cur.open, body: cur.body.join('\n') + '\n' }); cur = null; }
    else cur.body.push(l);
  }
  return out;
}

// Pure structure rules; returns the problems and the three roles (indexes into the fence list, or -1).
function fenceProblems(text) {
  const f = fencesOf(text);
  const problems = [];
  if (f.length !== 3) problems.push('expected exactly 3 fenced blocks, found ' + f.length);
  f.forEach((x, i) => {
    if (x.open !== '```sh') problems.push('fence ' + (i + 1) + ' opens "' + x.open + '", expected "```sh"');
    if (x.body.split('\n')[0] !== '#!/bin/sh') problems.push('fence ' + (i + 1) + ' does not start #!/bin/sh');
    for (const flag of FORBIDDEN_FLAGS) if (x.body.includes(flag)) problems.push('fence ' + (i + 1) + ' holds ' + flag);
  });
  const all = f.map((x) => x.body).join('\n');
  const inserted = all.split(INSERTED_LINE).length - 1;
  if (inserted !== 1) problems.push('"' + INSERTED_LINE + '" occurs ' + inserted + ' times in the fences, expected 1');
  const role = (pred, name) => {
    const hits = f.map((x, i) => (pred(x.body) ? i : -1)).filter((i) => i >= 0);
    if (hits.length !== 1) { problems.push('the ' + name + ' fence is found ' + hits.length + ' times, expected 1'); return -1; }
    return hits[0];
  };
  const roles = {
    generate: role((b) => b.includes(PIN_COMMIT) && b.includes(BASELINE_YAML), 'generate'),
    prepare: role((b) => b.includes(INSERTED_LINE), 'prepare'),
    reader: role((b) => b.includes('PlistBuddy'), 'reader'),
  };
  if (new Set(Object.values(roles)).size !== 3 && Object.values(roles).every((i) => i >= 0)) problems.push('two roles share one fence');
  return { problems, fences: f, roles };
}

// Behavior: runs the delivered fences against synthetic input in a temporary directory removed in a finally block. Spawns sh with
// argument arrays only, a 30 s timeout each. Returns { problems, syntax, cases }.
function fenceBehavior(fences, roles) {
  const problems = [];
  let syntax = 0;
  let cases = 0;
  const dir = mkdtempSync(join(tmpdir(), 'cis1612-'));
  const sh = (args, opts = {}) => spawnSync('sh', args, { cwd: dir, encoding: 'utf8', timeout: 30000, ...opts });
  try {
    fences.forEach((x, i) => {
      writeFileSync(join(dir, 'syn' + i + '.sh'), x.body);
      const r = sh(['-n', 'syn' + i + '.sh']);
      if (r.error) problems.push('sh could not start or timed out on fence ' + (i + 1) + ' (' + r.error.code + ')');
      else if (r.status !== 0) problems.push('sh -n failed on fence ' + (i + 1));
      else syntax++;
    });
    if (problems.length) return { problems, syntax, cases };
    // Prepare, missing input (WR-06): with no generated script the fence must exit non-zero, name the script and write no copy.
    const prep = fences[roles.prepare].body;
    writeFileSync(join(dir, 'prepare.sh'), prep);
    const rm0 = sh(['prepare.sh']);
    if (rm0.error) problems.push('the prepare fence could not run (' + rm0.error.code + ')');
    else if (rm0.status === 0 || !String(rm0.stderr).includes(GENERATED) || existsSync(join(dir, PREPARED))) problems.push('the prepare fence with no generated script exited ' + rm0.status + ', did not name ' + GENERATED + ' on stderr, or wrote ' + PREPARED + ' (the missing-input case)');
    else cases++;
    // Prepare, empty input (vbe WR-04): an empty generated script stops the fence the same way and writes no copy.
    writeFileSync(join(dir, GENERATED), '');
    const re0 = sh(['prepare.sh']);
    if (re0.error) problems.push('the prepare fence could not run (' + re0.error.code + ')');
    else if (re0.status === 0 || !String(re0.stderr).includes(GENERATED) || existsSync(join(dir, PREPARED))) problems.push('the prepare fence with an empty generated script exited ' + re0.status + ', did not name ' + GENERATED + ' on stderr, or wrote ' + PREPARED + ' (the empty-input case)');
    else cases++;
    // Prepare: a synthetic generated script with CRLF line ends and a mid-line CR (only tr removes it) goes through the prepare fence.
    writeFileSync(join(dir, GENERATED), '#!/bin/zsh --no-rcs\r\n# a\rcomment\r\necho hi\r\n');
    const rp = sh(['prepare.sh']);
    if (rp.error) problems.push('the prepare fence could not run (' + rp.error.code + ')');
    else if (rp.status !== 0 || !existsSync(join(dir, PREPARED))) problems.push('the prepare fence exited ' + rp.status + ' or wrote no ' + PREPARED);
    else {
      const got = readFileSync(join(dir, PREPARED), 'utf8');
      if (got.includes('\r')) problems.push('the prepared copy still holds a CR');
      if (got !== '#!/bin/zsh --no-rcs\n' + INSERTED_LINE + '\n# acomment\necho hi\n') problems.push('the prepared copy is not the shebang, the inserted line, the comment and the echo line');
      else cases++;
    }
    // Reader: the two absolute paths are rewritten (each counted), then the copy runs against a stub and a fixture.
    const body = fences[roles.reader].body;
    const nPb = body.split(PLISTBUDDY).length - 1;
    const nPl = body.split(AUDIT_PLIST).length - 1;
    if (nPb !== 1 || nPl !== 1) problems.push('the reader fence holds ' + nPb + ' PlistBuddy path(s) and ' + nPl + ' plist path(s), expected 1 and 1');
    else {
      const copy = body.split(PLISTBUDDY).join('./pb').split(AUDIT_PLIST).join('./audit.plist');
      if (copy.includes('/usr/libexec/') || copy.includes('/Library/Preferences/')) problems.push('the reader copy still holds a system path after the rewrite');
      else {
        writeFileSync(join(dir, 'reader.sh'), copy);
        writeFileSync(join(dir, 'pb'), '#!/bin/sh\ncat fixture.txt\n');
        chmodSync(join(dir, 'pb'), 0o755);
        writeFileSync(join(dir, 'fixture.txt'), ['Dict {', '    lastComplianceCheck = 2026-12-03T16:00:00Z', '    audit_auditd_enabled = Dict {', '        finding = true', '    }', '    os_gatekeeper_enable = Dict {', '        finding = false', '    }', '    os_sip_enable = Dict {', '        finding = true', '    }', '}', ''].join('\n'));
        const a = sh(['reader.sh']);
        if (a.error) problems.push('the reader fence could not run (' + a.error.code + ')');
        else if (a.status !== 0 || a.stdout !== 'no-audit-plist\n') problems.push('the reader fence without a plist printed something other than no-audit-plist, or exited non-zero');
        else cases++;
        writeFileSync(join(dir, 'audit.plist'), 'x');
        const b = sh(['reader.sh']);
        if (b.error) problems.push('the reader fence could not run (' + b.error.code + ')');
        else if (b.status !== 0 || b.stdout !== READER_OUT + '\n') problems.push('the reader fence with a plist printed "' + String(b.stdout).trim() + '", expected the fixture line');
        else cases++;
        // Status words (P-03, WR-07): an empty read, a plist with no rule and a PlistBuddy that fails each print one word, never counts.
        const word = (label, expected) => {
          const c = sh(['reader.sh']);
          if (c.error) problems.push('the reader fence could not run (' + c.error.code + ')');
          else if (c.status !== 0 || c.stdout !== expected + '\n') problems.push('the reader fence with ' + label + ' printed "' + String(c.stdout).trim() + '", expected ' + expected);
          else cases++;
        };
        writeFileSync(join(dir, 'fixture.txt'), '');
        word('an empty read', 'no-rules-in-plist');
        writeFileSync(join(dir, 'fixture.txt'), ['Dict {', '    lastComplianceCheck = 2026-12-03T16:00:00Z', '}', ''].join('\n'));
        word('a plist with no rule', 'no-rules-in-plist');
        writeFileSync(join(dir, 'pb'), '#!/bin/sh\nexit 1\n');
        chmodSync(join(dir, 'pb'), 0o755);
        word('a failing PlistBuddy', 'unreadable-audit-plist');
      }
    }
  } finally {
    try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* a cleanup error never replaces the run result */ }
  }
  return { problems, syntax, cases };
}

// ── GitHub anchor model and link resolution (copied from check-phase-161.9.mjs) ──────────────
function githubSlug(text) {
  return text.toLowerCase().replace(/[^a-z0-9 _-]/g, '').replace(/ /g, '-');
}
const stripHeadingText = (raw) => raw.replace(/\*\*/g, '').replace(/`/g, '').trim();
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
const hasScheme = (t) => /^[a-z][a-z0-9+.-]*:/i.test(t);
// Raw link targets, fragment kept. Fenced lines, single-line inline code spans and HTML comments never count.
// shortcut: reference-style links and code spans that cross a line break are not parsed, widen if the recipe ever uses them
function linkRefs(text) {
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const kept = lines.map((l, i) => (mask[i] ? '' : l.replace(/`[^`\n]*`/g, (s) => ' '.repeat(s.length))));
  const clean = kept.join('\n').replace(/<!--[\s\S]*?-->/g, (s) => s.replace(/[^\n]/g, ' '));
  return [...clean.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
}
// True only when every segment of the "/"-joined repo-relative path is listed, with its exact case, by list(parent path). A
// case-insensitive file system finds a wrong-case target, so this is what makes a wrong-case link fail here as on GitHub.
function caseExact(relPath, list) {
  const segs = relPath.split('/');
  return segs.every((s, i) => list(segs.slice(0, i).join('/')).includes(s));
}
// Repo-relative path the target resolves to from the surface's own directory, or null when it has a URL scheme, is not an
// existing regular file with the exact case, or carries a fragment that is not an anchor of the target file.
function resolveRef(surface, target) {
  if (hasScheme(target)) return null;
  const i = target.indexOf('#');
  const file = i < 0 ? target : target.slice(0, i);
  const frag = i < 0 ? '' : target.slice(i + 1);
  const abs = file === '' ? resolve(ROOT, surface) : resolve(ROOT, dirname(surface), file);
  if (!existsSync(abs) || !statSync(abs).isFile()) return null;
  if (!caseExact(rel(abs), (d) => readdirSync(join(ROOT, d)))) return null;
  if (frag !== '' && !computeAnchorSetFromContent(readFile(rel(abs)) ?? '').has(frag)) return null;
  return rel(abs);
}
const linkHolds = (surface, text, target) => linkRefs(text).some((t) => resolveRef(surface, t) === target);

// Recipe 23 links to each of these (the recipes its routes and See Also name).
const WIRING = ['11-mac-platform-sso-secure-enclave-key', '12-mac-platform-sso-password-sync', '13-macos-zero-trust-compliant-device-access', '14-mac-sentinelone-agent', '17-mac-defender-for-endpoint', '18-mac-ddm-software-updates', '19-mac-filevault', '21-mac-secure-baseline', '22-mac-location-services'].map((n) => 'docs/recipes/' + n + '.md');
const BARRED_HUBS = ['docs/common-issues.md', 'docs/quick-ref-l1.md', 'docs/quick-ref-l2.md'];
// Recipe 23 also links the configuration-profiles guide (the password-sync carve-out), and these siblings link back to the
// decision they point to. Each pair is [surface, fragment of recipe 23]; the link must resolve with its fragment.
const GUIDE03 = 'docs/admin-setup-macos/03-configuration-profiles.md';
const SIBLING_LINKS = [
  ['docs/recipes/13-macos-zero-trust-compliant-device-access.md', 'password-policy'],
  [GUIDE03, 'password-policy'],
  ['docs/recipes/18-mac-ddm-software-updates.md', ''],
  ['docs/recipes/22-mac-location-services.md', ''],
];
// Guide 05 points at recipe 21 Step 4 for stealth mode.
const GUIDE05 = 'docs/admin-setup-macos/05-compliance-policy.md';
// An empty fragment means any resolving link to the target file.
const linksToFragment = (surface, text, target, frag) => linkRefs(text).some((t) => (frag === '' || t.endsWith('#' + frag)) && resolveRef(surface, t) === target);


// ── Counts analyzer ───────────────────────────────────────────────────────────────────────────
// Recipe 21 counts five Intune objects and names the three Step 11 profiles beside them, as it does the Screensaver profile, and has eleven Steps (the CIS Preferences Custom profile is Step 8, and Step 11 builds the declarations). Every pair is
// [file, old, new]: the old string occurs 0 times in the file and the new form at least once. A needle is [file, string]
// that must occur at least once, and a gone string must occur 0 times in its file. Pure: it reads only its arguments.
const RECIPE21 = 'docs/recipes/21-mac-secure-baseline.md';
const STEP8_HEADING = '### Step 8: Build macOS Baseline - CIS Preferences';
const STEP_COUNT = 11;
const CUSTOM_ROUTE_FLOOR = 13;
const STEP8_FRAGMENT = '21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences';
const HUB_FILES = ['docs/index.md', 'docs/admin-setup-macos/00-overview.md'];
const COUNT_PAIRS = [
  [RECIPE21, 'from four Intune policy objects', 'from five Intune policy objects'],
  [RECIPE21, 'then four independently assignable Intune objects (', 'then five independently assignable Intune objects ('],
  [RECIPE21, 'as Step 9 says', 'as Step 10 says'],
  [RECIPE21, 'build the four objects', 'build the five objects'],
  [RECIPE21, 'Step 8 assigns them and Step 9 pairs them', 'Step 9 assigns them and Step 10 pairs them'],
  [RECIPE21, 'add the four new ones', 'add the five new ones'],
  [RECIPE21, 'Steps 4 to 7', 'Steps 4 to 8'],
  [RECIPE21, 'Step 4 to 7', 'Step 4 to 8'],
  [RECIPE21, 'after Step 8 has assigned', 'after Step 9 has assigned'],
  [RECIPE21, 'retired after Step 8 assigns', 'retired after Step 9 assigns'],
  [RECIPE21, 'Step 8 assigns each object', 'Step 9 assigns each object'],
  [RECIPE21, 'Step 9 is written for the default', 'Step 10 is written for the default'],
  [RECIPE21, 'Step 8 keeps it on', 'Step 9 keeps it on'],
  [RECIPE21, 'before Step 8 assigns', 'before Step 9 assigns'],
  [RECIPE21, 'compliance policy Step 9 pairs with', 'compliance policy Step 10 pairs with'],
  [RECIPE21, 'Open each of the four objects', 'Open each of the five objects'],
  [RECIPE21, 'each of the four object types', 'each of the five object types'],
  [RECIPE21, 'each of the three profile objects', 'each of the four profile objects'],
  [RECIPE21, 'Each of the four objects comes off', 'Each of the five objects comes off'],
  [RECIPE21, '### Step 8: Assign the objects', '### Step 9: Assign the objects'],
  [RECIPE21, '### Step 9: Pair the objects with compliance', '### Step 10: Pair the objects with compliance'],
  ...HUB_FILES.map((f) => [f, 'with four independently assignable Intune objects', 'with five independently assignable Intune objects']),
];
const STEP6_KEYS = ['allowAssistant', 'forceOnDeviceOnlyDictation', 'allowWritingTools', 'allowMailSummary', 'allowExternalIntelligenceIntegrations', 'allowExternalIntelligenceIntegrationsSignIn', 'allowNotesTranscriptionSummary', 'allowMailSmartReplies', 'allowNotesTranscription', 'allowSafariSummary', 'allowAirPlayIncomingRequests', 'allowApplePersonalizedAdvertising', 'allowDiagnosticSubmission'];
const STEP8_KEYS = ['forceInternetSharingOff', 'AutoSubmit', 'Search Queries Data Sharing Status', 'Siri Data Sharing Opt-In Status', 'AXSAudioDonationSiriImprovementEnabled', 'SecureKeyboardEntry', 'WebKitPreferences.privateClickMeasurementEnabled', 'AutoOpenSafeDownloads', 'WebKitPreferences.storageBlockingPolicy', 'WebKitStorageBlockingPolicy', 'BlockStoragePolicy', 'ShowFullURLInSmartSearchField', 'ShowOverlayStatusBar', 'WarnAboutFraudulentWebsites', 'TMAutomaticTimeOnlyEnabled', 'timeServer'];
const NEEDLES = [
  ...STEP6_KEYS.map((k) => [RECIPE21, '`' + k + '`']),
  ...['RetriesUntilHint', 'DisableGuestAccount', 'EnableGuestAccount'].map((k) => [RECIPE21, '`' + k + '`']),
  [RECIPE21, 'mcx.DisableAutoLoginClient`'],
  [RECIPE21, 'use the declarative management'],
  ...STEP8_KEYS.map((k) => [RECIPE21, '`' + k + '`']),
  [RECIPE21, "Safari's behavior was open."],
  [RECIPE21, 'The Time Server key `timeServer` sits in this file'],
  [RECIPE21, 'ledger scopes the `TMAutomaticTimeOnlyEnabled` row to every baseline Mac'],
  [RECIPE21, 'and, when the admin restricts Apple Intelligence and Siri, three declaration profiles'],
  [RECIPE21, 'and so do the Screensaver profile and the three Step 11 profiles'],
];
const GONE = [
  [RECIPE21, 'No saved source names a macOS key for the guest account'],
  [RECIPE21, 'so this recipe sets no Apple Intelligence key'],
  [RECIPE21, 'Out of scope, as the Prerequisites say'],
  [RECIPE21, 'the Apple Intelligence restriction keys'],
  [RECIPE21, 'Time Server route and carves the script route out'],
  [RECIPE21, 'The Time Server key `timeServer` stays in'],
  [RECIPE21, 'and a Screensaver Custom profile assigned to a baseline pilot group, then a baseline group'],
  [RECIPE21, 'and so does the Screensaver profile, and no rung touches'],
];
const occurrences = (hay, needle) => (needle === '' ? 0 : hay.split(needle).length - 1);
function countsProblems(read, pairs, needles, gone) {
  const problems = [];
  const text = (f) => read(f) ?? null;
  for (const [f, oldS, newS] of pairs) {
    const body = text(f);
    if (body === null) { problems.push(f + ' missing'); continue; }
    const o = occurrences(body, oldS);
    if (o !== 0) problems.push(f + ': the old string "' + oldS + '" occurs ' + o + ' time(s)');
    if (occurrences(body, newS) < 1) problems.push(f + ': the new string "' + newS + '" is absent');
  }
  for (const [f, s] of needles) {
    const body = text(f);
    if (body === null) problems.push(f + ' missing');
    else if (occurrences(body, s) < 1) problems.push(f + ': the needle "' + s + '" is absent');
  }
  for (const [f, s] of gone) {
    const body = text(f);
    if (body !== null && occurrences(body, s) > 0) problems.push(f + ': the removed text "' + s + '" is still present');
  }
  const r = text(RECIPE21);
  if (r !== null) {
    const heads = r.split('\n').filter((l) => /^### Step \d+: /.test(l));
    if (heads.length !== STEP_COUNT) problems.push(RECIPE21 + ': ' + heads.length + ' Step heading(s), expected ' + STEP_COUNT);
    if (!heads.includes(STEP8_HEADING)) problems.push(RECIPE21 + ': the heading "' + STEP8_HEADING + '" is absent');
  }
  return problems;
}

// ── Routes analyzer ───────────────────────────────────────────────────────────────────────────
// Every ledger row whose disposition is `documented-route` holds at least one relative link in its Route cell, every link
// resolves (file and fragment), and every backticked token of the cell that is a key (a letter first, then letters, digits,
// "." or "_", and not a file name) occurs in at least one linked file other than the surface. A row of any other disposition
// is never read. Pure: resolveLink(target) gives a repo-relative path or null, readText(path) gives the text.
const FILE_NAME = /\.(md|sh|yaml|yml|json|mjs|plist|csv|txt|zip|docx)$/i;
// shortcut: Route-cell tokens that hold a space or hyphen are not key-checked, so row 20 (Enable Assessment), row 71 (Search Queries Data Sharing Status) and row 72 (Siri Data Sharing Opt-In Status) are link-only here, as are rows 25, 42, 65, 66 and 90, which name no backticked key (COUNTS needles cover rows 71 and 72); widen KEY_TOKEN if one of those rows must be key-checked.
const KEY_TOKEN = /^[A-Za-z][A-Za-z0-9._]*$/;
// A key occurs as a whole key: no letter, digit, "_" or "." before it, and no letter, digit or "_" after it, nor a "." that one of those follows.
const wholeKey = (k) => new RegExp('(?<![A-Za-z0-9_.])' + k.replace(/\./g, '\\.') + '(?![A-Za-z0-9_]|\\.[A-Za-z0-9_])');
function routesAnalyze(rows, surface, resolveLink, readText) {
  const problems = [];
  let nRows = 0, nLinks = 0, nKeys = 0;
  for (const { cells } of rows) {
    if (cells[3] !== '`documented-route`') continue;
    nRows++;
    const id = cells[2];
    const cell = cells[4] ?? '';
    const links = [...cell.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).filter((l) => !hasScheme(l));
    if (links.length === 0) { problems.push(id + ': the Route cell holds no relative link'); continue; }
    const files = new Set();
    for (const l of links) {
      nLinks++;
      const f = resolveLink(l);
      if (f === null) problems.push(id + ': link ' + l + ' does not resolve');
      else if (f !== surface) files.add(f);
    }
    const bodies = [...files].map((f) => readText(f));
    const keys = [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((k) => KEY_TOKEN.test(k) && !FILE_NAME.test(k));
    for (const k of keys) {
      nKeys++;
      const re = wholeKey(k);
      if (!bodies.some((b) => re.test(b))) problems.push(id + ': the key ' + k + ' occurs in none of the linked files');
    }
  }
  return { problems, nRows, nLinks, nKeys };
}

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (name, fn) => CHECKS.push({ name, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.12-FIXTURES ─────────────────────────────────────────────────────────────────────────
const EXPECT_LEDGER = 26;
const EXPECT_PINS = 6;
const EXPECT_IDENT = 13;
const EXPECT_PLACEHOLDER = 3;
const EXPECT_PARSER = 7;
const EXPECT_FENCE = 7;
const EXPECT_COUNTS = 6;
const EXPECT_ROUTES = 8;
check('V-161.12-FIXTURES: ' + EXPECT_LEDGER + ' ledger, ' + EXPECT_PINS + ' pins, ' + EXPECT_IDENT + ' identifier, ' + EXPECT_PLACEHOLDER + ' placeholder, ' + EXPECT_PARSER + ' parser, ' + EXPECT_FENCE + ' fence, ' + EXPECT_COUNTS + ' counts and ' + EXPECT_ROUTES + ' routes cases fire or stay silent as required', () => {
  const problems = [];
  // A case passes only when its target rule's own message appears, so a rule that goes silent cannot hide behind another.
  const has = (ps, s) => ps.some((p) => p.includes(s));

  // Ledger cases: a synthetic three-rule baseline and documents built from row cells.
  const ids = ['alpha_rule', 'beta_rule', 'gamma_rule'];
  const rowOf = (n, id, disp, proj, pilot = 'not read') => '| ' + n + ' | 1.1 | `' + id + '` | `' + disp + '` | a route | All baseline Macs | ' + pilot + ' | ' + proj + ' | |';
  const ledgerDoc = (rows, totals, projLine) => ['# T', '', '## Rule Ledger', '', 'Intro.', '', totals, '', projLine, '', LEDGER_HEADER, '|---|---|---|---|---|---|---|---|---|', ...rows, '', '## Next', ''].join('\n');
  const goodRows = [rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]'), rowOf(2, 'beta_rule', 'check-only', 'fail'), rowOf(3, 'gamma_rule', 'manual-audit', 'n/a')];
  const goodTotals = '**Totals:** `documented-route` 1, `check-only` 1, `default-state` 0, `decision-pending-CISO` 0, `exception` 0, `manual-audit` 1, 3 rules.';
  const goodProj = '**Projected pass count:** 1 of the 2 rules the script checks. This is a projection until a pilot reads it.';
  const lp = (rows, totals = goodTotals, projLine = goodProj) => ledgerAnalyze(ledgerDoc(rows, totals, projLine), ids, { exact: false, min: 3 }).problems;
  const ledgerCases = [
    ['a clean ledger passes', lp(goodRows).length === 0],
    ['a duplicate rule ID fires', has(lp([goodRows[0], goodRows[0].replace(/^\| 1 /, '| 2 '), goodRows[2]]), 'appears more than once')],
    ['an unknown rule ID fires', has(lp([goodRows[0], rowOf(2, 'zeta_rule', 'check-only', 'fail'), goodRows[2]]), 'not a rule ID of the baseline file')],
    ['a wrong position fires', lp([goodRows[0], goodRows[1].replace(/^\| 2 /, '| 3 '), goodRows[2]]).length > 0],
    ['a disposition outside the list fires', has(lp([goodRows[0], rowOf(2, 'beta_rule', 'enforced', 'fail'), goodRows[2]]), 'not one backticked token of the closed list')],
    ['a Projected word outside the four fires', lp([goodRows[0], rowOf(2, 'beta_rule', 'check-only', 'enforced'), goodRows[2]]).length > 0],
    ['a totals mismatch fires', lp(goodRows, goodTotals.replace('`check-only` 1', '`check-only` 2')).length > 0],
    ['a projected-pass mismatch fires', lp(goodRows, goodTotals, goodProj.replace('1 of', '2 of')).length > 0],
  ];
  // Pilot grammar cases: the dated pre-build reading is tallied, and a cell outside the grammar fires.
  const datedRows = [rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', 'read 2026-12-04: pass (pre-build)'), rowOf(2, 'beta_rule', 'check-only', 'fail', 'read 2026-12-04: fail (pre-build)'), rowOf(3, 'gamma_rule', 'manual-audit', 'n/a', 'not read (manual audit)')];
  const dp = ledgerAnalyze(ledgerDoc(datedRows, goodTotals, goodProj), ids, { exact: false, min: 3 });
  ledgerCases.push(['a dated pre-build Pilot reading passes and is tallied', dp.problems.length === 0 && dp.pilot.pass === 1 && dp.pilot.fail === 1 && dp.pilot.notRead === 1 && dp.pilot.dates.join() === '2026-12-04']);
  ledgerCases.push(['a Pilot cell outside the grammar fires, and so does a dated cell on the manual-audit row',
    has(lp([goodRows[0], rowOf(2, 'beta_rule', 'check-only', 'fail', 'read 2026-12-04: maybe (pre-build)'), goodRows[2]]), 'the Pilot cell is neither') &&
    has(lp([goodRows[0], goodRows[1], rowOf(3, 'gamma_rule', 'manual-audit', 'n/a', 'read 2026-12-04: pass (pre-build)')]), 'the Pilot cell is neither')]);
  // Post-build pilot cases: the second reading and the moved mark are tallied, and a wrong mark fires either way.
  const postRows = [rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', 'read 2026-12-04: fail (pre-build); pass (post-build pilot), moved'), rowOf(2, 'beta_rule', 'check-only', 'fail', 'read 2026-12-04: pass (pre-build); fail (post-build pilot)'), rowOf(3, 'gamma_rule', 'manual-audit', 'n/a', 'not read (manual audit)')];
  const pp = ledgerAnalyze(ledgerDoc(postRows, goodTotals, goodProj), ids, { exact: false, min: 3 });
  ledgerCases.push(['a post-build pilot reading with the moved mark passes and is tallied', pp.problems.length === 0 && pp.pilot.pass === 1 && pp.pilot.fail === 1 && pp.pilot.notRead === 1 && pp.pilot.postPass === 1 && pp.pilot.postFail === 1 && pp.pilot.moved === 1 && pp.pilot.dates.join() === '2026-12-04']);
  ledgerCases.push(['a moved mark on a row that did not move fires, and so does a fail-to-pass row without it',
    has(lp([rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', 'read 2026-12-04: pass (pre-build); pass (post-build pilot), moved'), goodRows[1], goodRows[2]]), 'the moved mark') &&
    has(lp([rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', 'read 2026-12-04: fail (pre-build); pass (post-build pilot)'), goodRows[1], goodRows[2]]), 'the moved mark')]);
  // Follow-up pilot case: an undated third reading parses, and the latest result per row is tallied.
  const fu = ledgerAnalyze(ledgerDoc([rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', 'read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (follow-up pilot)'), postRows[1], postRows[2]], goodTotals, goodProj), ids, { exact: false, min: 3 });
  ledgerCases.push(['a follow-up pilot reading passes and sets the latest result', fu.problems.length === 0 && fu.pilot.postFail === 2 && fu.pilot.moved === 0 && fu.pilot.follow === 1 && fu.pilot.latestPass === 1 && fu.pilot.latestFail === 1]);
  // Setting-removed cases: the note after the readings is tallied on an exception row or on the documented-route row that reverses it, and its date is not a reading date.
  const rmNote = 'read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; setting removed 2026-12-07 (exception)';
  const rm = ledgerAnalyze(ledgerDoc([rowOf(1, 'alpha_rule', 'exception', 'fail', rmNote), postRows[1], postRows[2]], goodTotals.replace('`documented-route` 1', '`documented-route` 0').replace('`exception` 0', '`exception` 1'), goodProj.replace('1 of', '0 of')), ids, { exact: false, min: 3 });
  ledgerCases.push(['a setting-removed note on an exception row passes and is tallied, and its date stays out of the reading dates', rm.problems.length === 0 && rm.pilot.removed === 1 && rm.pilot.moved === 1 && rm.pilot.latestPass === 1 && rm.pilot.dates.join() === '2026-12-04']);
  const rv = ledgerAnalyze(ledgerDoc([rowOf(1, SETTING_REMOVED_ROUTE_ID, 'documented-route', 'pass [PILOT]', rmNote), postRows[1], postRows[2]], goodTotals, goodProj), [SETTING_REMOVED_ROUTE_ID, ...ids.slice(1)], { exact: false, min: 3 });
  ledgerCases.push(['a setting-removed note on the documented-route row that reverses the exception passes and is tallied', rv.problems.length === 0 && rv.pilot.removed === 1]);
  ledgerCases.push(['a setting-removed note on a documented-route row other than row 76 fires', has(lp([rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', rmNote), postRows[1], postRows[2]]), 'a setting-removed note')]);
  ledgerCases.push(['a setting-removed note on a check-only row fires', has(lp([rowOf(1, 'alpha_rule', 'check-only', 'pass [PILOT]', rmNote), rowOf(2, 'beta_rule', 'check-only', 'fail'), goodRows[2]], goodTotals.replace('`documented-route` 1', '`documented-route` 0').replace('`check-only` 1', '`check-only` 2')), 'a setting-removed note')]);
  // Final pilot cases: the slot after the follow-up and setting-removed notes is tallied and sets the latest result, and a malformed slot fires.
  const fnote = 'read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (follow-up pilot); setting removed 2026-12-07 (exception); fail (final pilot 2026-12-10 UTC)';
  const fin = ledgerAnalyze(ledgerDoc([rowOf(1, 'alpha_rule', 'exception', 'fail', fnote), rowOf(2, 'beta_rule', 'check-only', 'fail', 'read 2026-12-04: pass (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC)'), postRows[2]], goodTotals.replace('`documented-route` 1', '`documented-route` 0').replace('`exception` 0', '`exception` 1'), goodProj.replace('1 of', '0 of')), ids, { exact: false, min: 3 });
  ledgerCases.push(['a final pilot slot after a follow-up slot and a setting-removed note passes, is tallied and sets the latest result', fin.problems.length === 0 && fin.pilot.final === 2 && fin.pilot.finalPass === 1 && fin.pilot.finalFail === 1 && fin.pilot.finalDates.join() === '2026-12-10' && fin.pilot.dates.join() === '2026-12-04' && fin.pilot.follow === 1 && fin.pilot.latestPass === 1 && fin.pilot.latestFail === 1]);
  ledgerCases.push(['a final pilot slot with a non-ISO date or without UTC fires the not-in-grammar message',
    has(lp([rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', 'read 2026-12-04: pass (pre-build); pass (final pilot 12-10-2026 UTC)'), goodRows[1], goodRows[2]]), 'the Pilot cell is neither') &&
    has(lp([rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', 'read 2026-12-04: pass (pre-build); pass (final pilot 2026-12-10)'), goodRows[1], goodRows[2]]), 'the Pilot cell is neither')]);
  // Build-group cases: the slot after the final pilot slot is tallied apart from the pilot Mac's latest result, and a malformed slot fires.
  const bnote = 'read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC); fail (build-group 2026-12-13 UTC)';
  const bg = ledgerAnalyze(ledgerDoc([rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', bnote), rowOf(2, 'beta_rule', 'check-only', 'fail', bnote.replace('fail (build-group', 'pass (build-group')), postRows[2]], goodTotals, goodProj), ids, { exact: false, min: 3 });
  ledgerCases.push(['a build-group slot after the final pilot slot passes, is tallied apart from the latest result and keeps its date out of the reading dates', bg.problems.length === 0 && bg.pilot.build === 2 && bg.pilot.buildPass === 1 && bg.pilot.buildFail === 1 && bg.pilot.buildDates.join() === '2026-12-13' && bg.pilot.final === 2 && bg.pilot.latestPass === 2 && bg.pilot.dates.join() === '2026-12-04']);
  ledgerCases.push(['a build-group slot with a non-ISO date, without UTC or before the final pilot slot fires the not-in-grammar message',
    has(lp([rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', 'read 2026-12-04: pass (pre-build); pass (build-group 13-12-2026 UTC)'), goodRows[1], goodRows[2]]), 'the Pilot cell is neither') &&
    has(lp([rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', 'read 2026-12-04: pass (pre-build); pass (build-group 2026-12-13)'), goodRows[1], goodRows[2]]), 'the Pilot cell is neither') &&
    has(lp([rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]', 'read 2026-12-04: pass (pre-build); pass (build-group 2026-12-13 UTC); pass (final pilot 2026-12-10 UTC)'), goodRows[1], goodRows[2]]), 'the Pilot cell is neither')]);
  // Exact-mode cases: a synthetic baseline that ends with the supplemental rule, and the attribution paragraph.
  const xids = ['alpha_rule', 'beta_rule', 'supplemental_cis_manual_27'];
  const attrib = 'Attribution: mSCP, NIST, commit `cc1cc8c8`, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); modified: extracted and classified.';
  const xRows = [rowOf(1, 'alpha_rule', 'documented-route', 'pass [PILOT]'), rowOf(2, 'beta_rule', 'check-only', 'fail'), rowOf(3, 'supplemental_cis_manual_27', 'manual-audit', 'n/a')];
  const xTotals = '**Totals:** `documented-route` 1, `check-only` 1, `default-state` 0, `decision-pending-CISO` 0, `exception` 0, `manual-audit` 1, 3 rules.';
  const xProj = '**Projected pass count:** 1 of the 2 rules the script checks. This is a projection until a pilot reads it.';
  const xp = (rows, totals = xTotals, withAttr = true, proj = xProj) => ledgerAnalyze(ledgerDoc(rows, totals, proj).replace('\n## Next', (withAttr ? '\n' + attrib + '\n' : '') + '\n## Next'), xids, { exact: true, min: 3 }).problems;
  ledgerCases.push(['an exact clean ledger with its attribution passes', xp(xRows).length === 0]);
  ledgerCases.push(['a ledger one row short of the baseline fires in exact mode', has(xp(xRows.slice(1), xTotals.replace('`documented-route` 1', '`documented-route` 0').replace('3 rules', '2 rules')), 'the row set is not the ')]);
  ledgerCases.push(['a second manual-audit row fires in exact mode', has(xp([xRows[0], rowOf(2, 'beta_rule', 'manual-audit', 'n/a'), xRows[2]], xTotals.replace('`check-only` 1', '`check-only` 0').replace('`manual-audit` 1', '`manual-audit` 2')), 'a manual-audit row other than supplemental_cis_manual_27')]);
  ledgerCases.push(['a wrong stated denominator fires in exact mode', has(xp(xRows, xTotals, true, xProj.replace('of the 2 rules', 'of the 3 rules')), 'the stated denominator ')]);
  ledgerCases.push(['a missing attribution paragraph fires in exact mode', xp(xRows, xTotals, false).length > 0]);
  for (const [label, passed] of ledgerCases) if (!passed) problems.push('ledger: ' + label + ' failed');

  // Pin cases: a synthetic index and files in a temporary directory, removed in a finally block.
  const tmp = mkdtempSync(join(tmpdir(), 'pins1612-'));
  const pinCases = [];
  try {
    const local = join(tmp, 'sources');
    mkdirSync(local);
    const reusedDir = join(tmp, 'other');
    mkdirSync(reusedDir);
    writeFileSync(join(local, 'a.txt'), 'alpha\n');
    writeFileSync(join(reusedDir, '161.9-src-b.txt'), 'beta\n');
    const h = (s) => sha256Lf(Buffer.from(s));
    const index = (a, b) => ['| File | Upstream | SHA-256 |', '|---|---|---|', '| `a.txt` | x | `' + a + '` |', '| `161.9-src-b.txt` | y | `' + b + '` |'].join('\n');
    const resolver = (p) => (p === '161.9' ? reusedDir : null);
    const run = (idx) => pinProblems(idx, local, resolver).problems;
    pinCases.push(['a matching hash passes', run(index(h('alpha\n'), h('beta\n'))).length === 0]);
    pinCases.push(['a changed byte fires', run(index(h('alpha!\n'), h('beta\n'))).length > 0]);
    pinCases.push(['a missing file fires', has(run(index(h('alpha\n'), h('beta\n')).replace('`a.txt`', '`gone.txt`')), 'the pinned file is missing')]);
    writeFileSync(join(local, 'extra.txt'), 'extra\n');
    pinCases.push(['an unpinned file fires', run(index(h('alpha\n'), h('beta\n'))).length > 0]);
  } finally {
    try { rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* a cleanup error never replaces the result */ }
  }
  pinCases.push(['CRLF and LF forms of one text hash equal', sha256Lf(Buffer.from('a\r\nb\r\n')) === sha256Lf(Buffer.from('a\nb\n'))]);
  pinCases.push(['161.1- does not resolve a 161.10- directory', pickDir('161.1', ['161.10-x', '161.9-y']) === null && pickDir('161.10', ['161.10-x', '161.9-y']) === '161.10-x']);
  for (const [label, passed] of pinCases) if (!passed) problems.push('pins: ' + label + ' failed');

  // Identifier cases (the 161.11 GUID and serial cases).
  const fresh = ['1a2b3c4d', '1a2b', '1a2b', '1a2b', '1a2b3c4d5e6f'].join('-');
  const mixedToken = 'AB12'.repeat(2) + 'CD';
  const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('Use ' + fresh + ' here.', 'utf16le')]);
  const name = RECIPE.split('/').pop();
  const label12 = 'baseline' + '27';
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
    ['a UTF-16LE buffer with a GUID fires after decode', scanGuid(decode(utf16)) >= 1],
    ['the recipe 23 file name, then a 10 to 12 character letters-and-digits token built at run time, stays silent', scanSerial(name + ' sets the ' + label12 + ' label') === 0],
    ['S/N plus a 10 to 12 character token fires', scanSerial('S/N ' + mixedToken) >= 1],
    ['a pinned commit prefix with no serial word before it stays silent', scanGuid('commit ' + 'cc1cc8c8') === 0 && scanSerial('commit ' + 'cc1cc8c857fa') === 0],
  ];
  for (const [label, passed] of identCases) if (!passed) problems.push('identifier: ' + label + ' failed');

  // Placeholder cases.
  const placeholderCases = [
    ['an allowlisted token stays silent', placeholderProblems('Assign to <' + PLACEHOLDERS[0] + '>.').length === 0],
    ['a new angle-bracket token fires', placeholderProblems('Assign to <' + 'NEW_GROUP' + '>.').length > 0],
    ['an at sign fires', placeholderProblems('mail ' + 'a' + '@' + 'b').length > 0],
  ];
  for (const [label, passed] of placeholderCases) if (!passed) problems.push('placeholder: ' + label + ' failed');

  // Decision-block parser cases (the 161.11 cases).
  const lead = '> **Ask the admin:** Which one?';
  const doc = (...rest) => ['# T', '', '## Branch', '', ...rest].join('\n');
  const c2 = [lead, '', CASE2_HEADER, '|---|---|---|', '| a | b | c |', '| d | e | f |'];
  const case1Header = '| Option | When to choose | Consequence if wrong | Branch |';
  // The third element is the message the case must produce, or null for the clean case (no problem at all).
  const parserCases = [
    ['good Case 2 block', doc(...c2), null],
    ['missing blank line', doc(lead, CASE2_HEADER, '|---|---|---|', '| a | b | c |', '| d | e | f |'), 'the line after the lead-in is not blank'],
    ['lead-in with no table', doc(lead, '', 'Some prose.'), 'no Case 2 table follows'],
    ['one data row', doc(lead, '', CASE2_HEADER, '|---|---|---|', '| a | b | c |'), 'fewer than two data rows'],
    ['table with no separator row', doc(lead, '', CASE2_HEADER, '| a | b | c |', '| d | e | f |', '| g | h | i |'), 'the header row has no separator row'],
    ['Case 1 header', doc(lead, '', case1Header, '|---|---|---|---|', '| a | b | c | d |', '| e | f | g | h |'), 'no Case 2 table follows'],
  ];
  for (const [label, text, want] of parserCases) {
    const ps = checkDecisionBlocks(text).problems;
    if (want === null ? ps.length > 0 : !has(ps, want)) problems.push('parser: ' + label + (want === null ? ' failed but should pass' : ' did not produce its message'));
  }
  const fenced = checkDecisionBlocks(doc('```', ...c2, '```')).count === 0;
  if (!fenced) problems.push('parser: a lead-in inside a fence was counted');
  const parserN = parserCases.length + 1;

  // Fence cases: synthetic documents built from three minimal bodies (a clean control first).
  const gen = '#!/bin/sh\n# ' + PIN_COMMIT + ' ' + BASELINE_YAML + '\n';
  const prep = '#!/bin/sh\n' + INSERTED_LINE + '\n';
  const rdr = '#!/bin/sh\necho PlistBuddy\n';
  const fdoc = (bodies, open = '```sh', prose = '') => ['# T', '', prose, ...bodies.flatMap((b) => [open, b.replace(/\n$/, ''), '```', ''])].join('\n');
  const fp = (...a) => fenceProblems(fdoc(...a)).problems;
  if (fp([gen, prep, rdr]).length !== 0) problems.push('fence: the clean control fired');
  const fenceCases = [
    ['a fence holding ' + FORBIDDEN_FLAGS[0] + ' fires', fp([gen + FORBIDDEN_FLAGS[0] + '\n', prep, rdr]).length > 0],
    ['a fence holding ' + FORBIDDEN_FLAGS[1] + ' fires', fp([gen, prep + FORBIDDEN_FLAGS[1] + '\n', rdr]).length > 0],
    ['prose naming ' + FORBIDDEN_FLAGS[0] + ' outside any fence stays silent', fp([gen, prep, rdr], '```sh', 'Never pass ' + FORBIDDEN_FLAGS[0] + '.').length === 0],
    ['a fence without the #!/bin/sh first line fires', fp([gen.replace('#!/bin/sh', '#!/bin/bash'), prep, rdr]).length > 0],
    ['a second ' + INSERTED_LINE + ' fires', has(fp([gen, prep + '# ' + INSERTED_LINE + '\n', rdr]), ' times in the fences, expected 1')],
    ['a fourth fence fires', fp([gen, prep, rdr, '#!/bin/sh\necho x\n']).length > 0],
    ['a non-sh fence fires', fp([gen, prep, rdr], '```bash').length > 0],
  ];
  for (const [label, passed] of fenceCases) if (!passed) problems.push('fence: ' + label + ' failed');

  // Counts cases: a two-pair fixture over a recipe with STEP_COUNT Steps, and three ways to break it.
  const cStep = (n, title) => '### Step ' + n + ': ' + title;
  const cHeads = (count) => Array.from({ length: count }, (_, i) => (i + 1 === 8 ? STEP8_HEADING : cStep(i + 1, 'Other'))).join('\n');
  const cPairs = [[RECIPE21, 'four objects', 'five objects']];
  const cRead = (body) => (f) => (f === RECIPE21 ? body : null);
  const cp = (body) => countsProblems(cRead(body), cPairs, [], []);
  const countsCases = [
    ['a clean ' + STEP_COUNT + '-Step recipe stays silent', cp('five objects\n' + cHeads(STEP_COUNT)).length === 0],
    ['an old count string left fires', cp('four objects and five objects\n' + cHeads(STEP_COUNT)).length > 0],
    ['a missing new string fires', cp('no count here\n' + cHeads(STEP_COUNT)).length > 0],
    ['a recipe one Step short fires', cp('five objects\n' + cHeads(STEP_COUNT - 1)).length > 0],
    ['a needle that is absent fires', countsProblems(cRead('five objects\n' + cHeads(STEP_COUNT)), cPairs, [[RECIPE21, 'needle-text']], []).length > 0],
    ['removed text that is still present fires', countsProblems(cRead('five objects\nold sentence\n' + cHeads(STEP_COUNT)), cPairs, [], [[RECIPE21, 'old sentence']]).length > 0],
  ];
  for (const [label, passed] of countsCases) if (!passed) problems.push('counts: ' + label + ' failed');

  // Routes cases: synthetic ledger rows, a resolver that knows one file, and a reader that returns one text.
  const rrow = (disp, route) => ({ cells: ['1', '1.1', '`some_rule`', '`' + disp + '`', route, 'All baseline Macs', 'not read', 'pass', ''] });
  const rres = (l) => (l === 'a.md#x' || l === 'a.md' ? 'docs/a.md' : null);
  const rtxt = () => 'the text holds KeyOne.';
  const rp = (rows, read = rtxt) => routesAnalyze(rows, 'docs/me.md', rres, read).problems;
  const listing = (d) => ({ '': ['docs'], docs: ['a.md'] })[d] ?? [];
  const routesCases = [
    ['a documented-route row whose link resolves and whose key is present stays silent', rp([rrow('documented-route', '[a](a.md#x): `KeyOne`.')]).length === 0],
    ['a key absent from the linked file fires', rp([rrow('documented-route', '[a](a.md#x): `KeyTwo`.')]).length > 0],
    ['a documented-route row with no link fires', rp([rrow('documented-route', 'a plain sentence with `KeyOne`.')]).length > 0],
    ['a check-only row with no link stays silent', rp([rrow('check-only', 'a plain sentence with `KeyTwo`.')]).length === 0],
    ['a link that does not resolve fires', has(rp([rrow('documented-route', '[a](nope.md): `KeyOne`.')]), 'does not resolve')],
    ['a key found only inside longer keys fires', has(rp([rrow('documented-route', '[a](a.md#x): `KeyOne`.')], () => 'the text holds KeyOneDelay and KeyOne.Sub only'), 'occurs in none of the linked files')],
    ['a key found only after a longer prefix fires', has(rp([rrow('documented-route', '[a](a.md#x): `KeyOne`.')], () => 'the text holds MyKeyOne and com.KeyOne only'), 'occurs in none of the linked files')],
    ['a link target with the wrong case is not case-exact, the right case is', !caseExact('docs/A.md', listing) && caseExact('docs/a.md', listing)],
  ];
  for (const [label, passed] of routesCases) if (!passed) problems.push('routes: ' + label + ' failed');

  if (ledgerCases.length !== EXPECT_LEDGER || pinCases.length !== EXPECT_PINS || identCases.length !== EXPECT_IDENT || placeholderCases.length !== EXPECT_PLACEHOLDER || parserN !== EXPECT_PARSER || fenceCases.length !== EXPECT_FENCE || countsCases.length !== EXPECT_COUNTS || routesCases.length !== EXPECT_ROUTES) {
    problems.push('the label counts differ from the cases run (' + ledgerCases.length + ' ledger, ' + pinCases.length + ' pins, ' + identCases.length + ' identifier, ' + placeholderCases.length + ' placeholder, ' + parserN + ' parser, ' + fenceCases.length + ' fence, ' + countsCases.length + ' counts, ' + routesCases.length + ' routes)');
  }
  return problems.length ? bad(problems) : ok(ledgerCases.length + ' ledger, ' + pinCases.length + ' pins, ' + identCases.length + ' identifier, ' + placeholderCases.length + ' placeholder, ' + parserN + ' parser, ' + fenceCases.length + ' fence, ' + countsCases.length + ' counts and ' + routesCases.length + ' routes cases');
});

// ── V-161.12-REGISTRY ─────────────────────────────────────────────────────────────────────────
check('V-161.12-REGISTRY: the RE-260 row verbatim and Draft, the map row, matching row counts, and both canaries equal the registry', () => {
  const reg = readFile(RE_INDEX);
  const map = readFile(FILENAME_MAP);
  const mapSrc = readFile(MAP_SCRIPT);
  const bundleSrc = readFile(BUNDLE_SCRIPT);
  if (!reg || !map || !mapSrc || !bundleSrc) return bad(['registry, filename map or pipeline script missing']);
  const problems = [];
  const regLines = reg.split('\n');
  const mapLines = map.split('\n');
  const n = regLines.filter((l) => l.trim() === REG_ROW).length;
  if (n !== 1) problems.push(DOC_ID + ': the pinned registry row occurs ' + n + ' times, expected 1');
  const mn = mapLines.filter((l) => l.trim() === MAP_ROW).length;
  if (mn !== 1) problems.push(DOC_ID + ': the pinned filename-map row occurs ' + mn + ' times, expected 1');
  const regCount = regLines.filter((l) => l.startsWith('| RE-')).length;
  const mapCount = mapLines.filter((l) => l.startsWith('| RE-')).length;
  const approved = regLines.filter((l) => /\| Approved \|\s*$/.test(l)).length;
  if (mapCount !== regCount) problems.push('filename-map rows ' + mapCount + ' differ from registry rows ' + regCount);
  const mapLits = [...mapSrc.matchAll(/rows\.length === (\d{3})\b/g)].map((m) => +m[1]);
  const bundleLits = [...bundleSrc.matchAll(/rows\.length === (\d{3}),\s*'rows\.length='/g)].map((m) => +m[1]);
  if (mapLits.length !== 1 || mapLits[0] !== regCount) problems.push('filename-map canary ' + JSON.stringify(mapLits) + ' differs from the registry row count ' + regCount);
  if (bundleLits.length !== 1 || bundleLits[0] !== approved) problems.push('publish-bundle canary ' + JSON.stringify(bundleLits) + ' differs from the registry Approved count ' + approved);
  return problems.length ? bad(problems) : ok(DOC_ID + ' verbatim and Draft; ' + regCount + ' registry rows = ' + mapCount + ' map rows; filename-map canary ' + mapLits[0] + '; publish-bundle canary ' + bundleLits[0] + ' = ' + approved + ' Approved');
});

// ── V-161.12-FRONTMATTER-SUMMARY ──────────────────────────────────────────────────────────────
check('V-161.12-FRONTMATTER-SUMMARY: nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first', () => {
  const problems = [];
  const text = readFile(RECIPE);
  const fm = text && frontmatter(text);
  if (!fm) return bad([RECIPE + ': missing or has no frontmatter']);
  if (Object.keys(fm).length !== FM_KEYS.length || FM_KEYS.some((k) => !(k in fm))) problems.push('frontmatter keys are not exactly the nine required keys');
  if (fm.doc_id !== DOC_ID) problems.push('doc_id differs');
  if (fm.status !== 'Draft') problems.push('status is not Draft');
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
  if (h1.length !== 1 || h1[0] !== '# ' + TITLE) problems.push('expected exactly one H1 equal to the title, found ' + h1.length);
  const h2 = lines.findIndex((l, i) => !mask[i] && /^## /.test(l));
  if (h2 < 0 || lines[h2] !== '## Summary') problems.push('the first H2 outside fences is not "## Summary"');
  else {
    const first = lines.slice(h2 + 1).find((l) => l.trim() !== '');
    if (!first || !first.startsWith(SUMMARY_OPENING)) problems.push('the first Summary line does not open "' + SUMMARY_OPENING + '"');
  }
  if (!lines.includes(NOT_PILOTED)) problems.push('the not-pilot-tested blockquote is missing');
  return problems.length ? bad(problems) : ok(DOC_ID + ' window ' + days + ' days; visible block, H1, Summary and blockquote hold');
});

// ── V-161.12-DECISIONBLOCK ────────────────────────────────────────────────────────────────────
check('V-161.12-DECISIONBLOCK: every Ask-the-admin lead-in has one blank line and a Case 2 table, in recipe 23 and in recipe 21 (floor 23)', () => {
  const problems = [];
  const parts = [];
  for (const [file, id, floor] of [[RECIPE, DOC_ID, MIN_DECISION_BLOCKS], [RECIPE21, 'RE-257', RECIPE21_DECISION_FLOOR]]) {
    const text = readFile(file);
    if (!text) { problems.push(file + ' missing'); continue; }
    const r = checkDecisionBlocks(text);
    for (const p of r.problems) problems.push(id + ': ' + p);
    if (r.count < floor) problems.push(id + ': ' + r.count + ' block(s), minimum ' + floor);
    parts.push(id + ' ' + r.count + ' block(s), minimum ' + floor);
  }
  return problems.length ? bad(problems) : ok(parts.join('; '));
});

// ── V-161.12-LEDGER ───────────────────────────────────────────────────────────────────────────
check('V-161.12-LEDGER: every ledger row names a baseline rule once at its position with a closed disposition; totals and the projected pass count equal the rows', () => {
  if (!PHASE_DIR) return bad([PHASE_DIR_MISSING]);
  const base = readFile(PHASE_DIR + '/' + BASELINE_FILE);
  if (base === null) return bad([PHASE_DIR + '/' + BASELINE_FILE + ' missing']);
  const baselineIds = baselineIdsOf(base);
  if (baselineIds.length !== 97) return bad(['the baseline file holds ' + baselineIds.length + ' rule IDs, expected 97']);
  const text = readFile(RECIPE);
  if (!text) return bad([RECIPE + ' missing']);
  const r = ledgerAnalyze(text, baselineIds, { exact: LEDGER_EXACT, min: LEDGER_MIN });
  if (r.problems.length) return bad(r.problems);
  const p = r.pilot;
  if (p.pass !== PILOT_PIN.pass || p.fail !== PILOT_PIN.fail || p.notRead !== PILOT_PIN.notRead || p.dates.length !== 1 || p.dates[0] !== PILOT_PIN.date || p.postPass !== PILOT_PIN.postPass || p.postFail !== PILOT_PIN.postFail || p.moved !== PILOT_PIN.moved || p.follow !== PILOT_PIN.follow || p.latestPass !== PILOT_PIN.latestPass || p.latestFail !== PILOT_PIN.latestFail || p.removed !== PILOT_PIN.removed || p.final !== PILOT_PIN.final || p.finalPass !== PILOT_PIN.finalPass || p.finalFail !== PILOT_PIN.finalFail || p.finalDates.length !== 1 || p.finalDates[0] !== PILOT_PIN.finalDate || p.build !== PILOT_PIN.build || p.buildPass !== PILOT_PIN.buildPass || p.buildFail !== PILOT_PIN.buildFail || p.buildDates.length !== 1 || p.buildDates[0] !== PILOT_PIN.buildDate) {
    return bad(['Pilot tally reads ' + p.pass + ' pass, ' + p.fail + ' fail, ' + p.notRead + ' not read, dates ' + (p.dates.join(',') || 'none') + ', post-build pilot ' + p.postPass + ' pass, ' + p.postFail + ' fail, ' + p.moved + ' moved, follow-up pilot ' + p.follow + ', latest ' + p.latestPass + ' pass, ' + p.latestFail + ' fail' + ', removed ' + p.removed + ', final ' + p.final + ' (' + p.finalPass + ' pass, ' + p.finalFail + ' fail, dates ' + (p.finalDates.join(',') || 'none') + '); pinned ' + PILOT_PIN.pass + ', ' + PILOT_PIN.fail + ', ' + PILOT_PIN.notRead + ', date ' + PILOT_PIN.date + ', post-build pilot ' + PILOT_PIN.postPass + ', ' + PILOT_PIN.postFail + ', ' + PILOT_PIN.moved + ' moved, follow-up pilot ' + PILOT_PIN.follow + ', latest ' + PILOT_PIN.latestPass + ', ' + PILOT_PIN.latestFail + ', removed ' + PILOT_PIN.removed + ', final ' + PILOT_PIN.final + ' (' + PILOT_PIN.finalPass + ' pass, ' + PILOT_PIN.finalFail + ' fail, date ' + PILOT_PIN.finalDate + '); build-group reading ' + p.build + ' (' + p.buildPass + ' pass, ' + p.buildFail + ' fail, dates ' + (p.buildDates.join(',') || 'none') + '), pinned ' + PILOT_PIN.build + ' (' + PILOT_PIN.buildPass + ' pass, ' + PILOT_PIN.buildFail + ' fail, date ' + PILOT_PIN.buildDate + ')']);
  }
  const t = DISPOSITIONS.map((d) => d + ' ' + r.counts[d]).join(', ');
  return ok(r.rows.length + ' rows' + (LEDGER_EXACT ? ' in exact mode' : '') + ' of ' + baselineIds.length + ' baseline IDs; ' + t + '; ' + r.passCount + ' project to pass; Pilot ' + p.pass + ' pass, ' + p.fail + ' fail, ' + p.notRead + ' not read (read ' + p.dates[0] + ', pre-build); post-build pilot ' + p.postPass + ' pass, ' + p.postFail + ' fail, ' + p.moved + ' moved; follow-up pilot ' + p.follow + ' row, latest ' + p.latestPass + ' pass, ' + p.latestFail + ' fail' + '; ' + p.removed + ' setting removed (exception); final pilot ' + p.final + ' rows, ' + p.finalPass + ' pass, ' + p.finalFail + ' fail (read ' + p.finalDates[0] + ' UTC); build-group reading ' + p.build + ' rows, ' + p.buildPass + ' pass, ' + p.buildFail + ' fail (read ' + p.buildDates[0] + ' UTC)');
});

// ── V-161.12-PINS ─────────────────────────────────────────────────────────────────────────────
check('V-161.12-PINS: every SHA-256 pin of the sources index matches the saved bytes after CRLF to LF, and every saved file is pinned', () => {
  if (!PHASE_DIR) return bad([PHASE_DIR_MISSING]);
  const indexText = readFile(PHASE_DIR + '/' + INDEX_FILE);
  if (indexText === null) return bad([PHASE_DIR + '/' + INDEX_FILE + ' missing']);
  const resolveReused = (prefix) => {
    const hits = [];
    for (const root of PHASE_ROOTS) {
      const abs = join(ROOT, root);
      if (!existsSync(abs)) continue;
      const d = pickDir(prefix, readdirSync(abs));
      if (d) hits.push(join(abs, d, 'sources'));
    }
    return hits.length === 1 ? hits[0] : null;
  };
  const r = pinProblems(indexText, join(ROOT, PHASE_DIR, 'sources'), resolveReused);
  if (r.problems.length) return bad(r.problems);
  return ok(r.total + ' rows, ' + r.reused + ' reused, ' + r.local + ' local files pinned, ' + r.matching + ' matching');
});

// ── V-161.12-NOSECRETS ────────────────────────────────────────────────────────────────────────
check('V-161.12-NOSECRETS: no GUID or serial value in recipe 23 or the phase directory, only the placeholder set, and no at sign', () => {
  if (!PHASE_DIR) return bad([PHASE_DIR_MISSING]);
  const phaseAbs = join(ROOT, PHASE_DIR);
  const files = walk(phaseAbs, []).filter((f) => !SKIP_DIRS.has(relative(phaseAbs, f).split(/[\\/]/)[0]));
  if (existsSync(join(ROOT, RECIPE))) files.push(join(ROOT, RECIPE));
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
  const kinds = placeholderProblems(readFile(RECIPE) ?? '');
  if (kinds.length) problems.push(RECIPE + ': ' + kinds.join(', '));
  if (problems.length) return bad(problems);
  return ok('GUID 0, SERIAL 0 across ' + files.length + ' files; placeholder set and no at sign hold in recipe 23; phase directory ' + PHASE_DIR);
});

// ── V-161.12-FENCES ───────────────────────────────────────────────────────────────────────────
check('V-161.12-FENCES: exactly three sh fences open #!/bin/sh and hold no fix flag, the inserted line sits in one, each passes sh -n, and the prepare and reader fences behave on synthetic input', () => {
  const text = readFile(RECIPE);
  if (!text) return bad([RECIPE + ' missing']);
  const r = fenceProblems(text);
  if (r.problems.length) return bad(r.problems);
  const b = fenceBehavior(r.fences, r.roles);
  if (b.problems.length) return bad(b.problems);
  if (b.cases !== 8) return bad(['FENCES ran ' + b.cases + ' of 8 cases']);
  return ok('3 fences; sh -n ' + b.syntax + ' of 3; the three prepare cases and the five reader cases hold (' + b.cases + ' of 8); no fence holds ' + FORBIDDEN_FLAGS.join(', ') + '; "' + INSERTED_LINE + '" once');
});

// ── V-161.12-WIRING ───────────────────────────────────────────────────────────────────────────
check('V-161.12-WIRING: every relative link in recipe 23 resolves with its fragment, it links to each of the nine recipes and to guide 03, the hubs, recipe 21 and the sibling notes link to it, guide 05 links to recipe 21, and no barred hub names it', () => {
  const problems = [];
  const text = readFile(RECIPE);
  let nRel = 0, nAnchored = 0;
  if (text === null) return bad([RECIPE + ' missing']);
  for (const t of linkRefs(text)) {
    if (hasScheme(t)) continue;
    nRel++;
    if (t.includes('#')) nAnchored++;
    if (resolveRef(RECIPE, t) === null) problems.push(RECIPE + ': link ' + t + ' does not resolve');
  }
  for (const target of [...WIRING, GUIDE03]) if (!linkHolds(RECIPE, text, target)) problems.push(RECIPE + ' holds no resolving link to ' + target);
  for (const [surface, frag] of SIBLING_LINKS) {
    const body = readFile(surface);
    if (body === null) problems.push(surface + ' missing');
    else if (!linksToFragment(surface, body, RECIPE, frag)) problems.push(surface + ' holds no resolving link to ' + RECIPE + (frag ? '#' + frag : ''));
  }
  const g5 = readFile(GUIDE05);
  if (g5 === null) problems.push(GUIDE05 + ' missing');
  else if (!linkHolds(GUIDE05, g5, RECIPE21)) problems.push(GUIDE05 + ' holds no resolving link to ' + RECIPE21);
  // Bites only on a case-insensitive file system such as a Windows checkout; the routes fixture covers every OS.
  if (resolveRef(RECIPE, '21-Mac-Secure-Baseline.md') !== null) problems.push(RECIPE + ': a wrong-case link target resolved');
  const customRoutes = linkRefs(text).filter((l) => l === STEP8_FRAGMENT && resolveRef(RECIPE, l) !== null).length;
  if (customRoutes < CUSTOM_ROUTE_FLOOR) problems.push(RECIPE + ': ' + customRoutes + ' Custom-profile route link(s) resolve to recipe 21 Step 8, floor ' + CUSTOM_ROUTE_FLOOR);
  for (const surface of [...HUB_FILES, RECIPE21]) {
    const body = readFile(surface);
    if (body === null) problems.push(surface + ' missing');
    else if (!linkHolds(surface, body, RECIPE)) problems.push(surface + ' holds no resolving link to ' + RECIPE);
  }
  const name = RECIPE.split('/').pop();
  for (const hub of BARRED_HUBS) {
    const h = readFile(hub);
    if (h === null) problems.push(hub + ' missing');
    else if (h.includes(name)) problems.push(hub + ' names ' + name);
  }
  return problems.length ? bad(problems) : ok(nRel + ' relative links resolve, ' + nAnchored + ' of them anchored (' + customRoutes + ' to recipe 21 Step 8); ' + WIRING.length + ' recipe pairs and guide 03 hold; ' + (HUB_FILES.length + 1) + ' surfaces and ' + SIBLING_LINKS.length + ' sibling notes link to it, and guide 05 links to recipe 21; ' + BARRED_HUBS.length + ' barred hubs name nothing');
});

// ── V-161.12-COUNTS ───────────────────────────────────────────────────────────────────────────
check('V-161.12-COUNTS: recipe 21 counts five objects and has eleven Steps, every old count string is gone, its new form is present, and the named keys are there', () => {
  const problems = countsProblems(readFile, COUNT_PAIRS, NEEDLES, GONE);
  return problems.length ? bad(problems) : ok(COUNT_PAIRS.length + ' pairs, ' + NEEDLES.length + ' needles, ' + GONE.length + ' removed strings; ' + STEP_COUNT + ' Step headings with Step 8 the CIS Preferences heading');
});

// ── V-161.12-ROUTES ───────────────────────────────────────────────────────────────────────────
check('V-161.12-ROUTES: every documented-route ledger row holds a relative link, every link resolves, and each key in its Route cell occurs in a linked file', () => {
  if (!PHASE_DIR) return bad([PHASE_DIR_MISSING]);
  const base = readFile(PHASE_DIR + '/' + BASELINE_FILE);
  if (base === null) return bad([PHASE_DIR + '/' + BASELINE_FILE + ' missing']);
  const text = readFile(RECIPE);
  if (!text) return bad([RECIPE + ' missing']);
  const l = ledgerAnalyze(text, baselineIdsOf(base), { exact: LEDGER_EXACT, min: LEDGER_MIN });
  const r = routesAnalyze(l.rows, RECIPE, (t) => resolveRef(RECIPE, t), (f) => readFile(f) ?? '');
  return r.problems.length ? bad(r.problems) : ok(r.nRows + ' documented-route rows checked, ' + r.nLinks + ' links resolve, ' + r.nKeys + ' keys found in a linked file');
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
