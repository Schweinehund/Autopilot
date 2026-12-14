#!/usr/bin/env node
// check-phase-161.13.mjs -- Phase 161.13 structural leaf (recipe 24 RE-261, Draft: the macOS CIS Level 1 remediation route,
// a fix script for the check-only rules through Intune)
//
// Standalone and hand-written, forked from check-phase-161.12.mjs. STRUCTURAL ONLY: it says nothing about whether the
// prose is true. Node built-ins only. Only FENCES and ZSH spawn a process: sh (and zsh where it is on PATH) on synthetic
// input in a temporary folder removed in a finally block, with argument arrays and a 30 s timeout each. It pins no line
// number and no file length.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.13' to CHAIN_EXTRA, never the number: decimal
// members are strings because 161.10 === 161.1 in JavaScript, and the chain builds the file name from the member.
//
// V-161.13-ZSH prints a named SKIP, never PASS, where zsh is absent or the process runs as root (D-37).
//
// Every rule lives in a pure function over text, so V-161.13-FIXTURES can feed it synthetic input and the phase's mutant
// script can prove that each problem it reports is reachable. Secrets and placeholder checks report counts and relative
// paths, never the matched text.
//
// Checks, in run order:
//   V-161.13-FIXTURES            inline fixtures: registry, frontmatter, scope, identifier, recipe-text and wiring cases fire or stay silent
//   V-161.13-REGISTRY            the RE-261 row verbatim and Draft, the map row, registry rows = map rows = the filename-map canary, Approved = the publish-bundle canary
//   V-161.13-FRONTMATTER-SUMMARY nine keys, fixed fields, 1 to 90 day window, visible block, one H1 equal to the title, Summary first, the blockquote
//   V-161.13-SCOPE               the in-scope table: 22 rows at their baseline positions in ascending order, closed routes equal to the wave membership, Pilot cells in the widened grammar, no CISO rule, no never-fixed rule on a wave, and the Pilot Choices table with the pilot's two lists inside the documented waves and equal to the waves its choices imply (or the declined sentence), and the Wave 1 and Wave 2 Pilot Readings whose counts agree with the Pilot cells (or wave 1's hasn't-run sentence with every cell unread, or wave 2's hasn't-run or wasn't-chosen sentence with none of its rows read), and the Rollout record after Step 8 (its hasn't-happened sentence, or wave script lines that list only passed pilot rows, the no-fleet-reading sentence and no in-force claim)
//   V-161.13-NOSECRETS           GUID and serial rules over recipe 24 and the phase directory, the placeholder set (each present), no at sign, no past participle of enforce
//   V-161.13-WIRING              every relative link of recipe 24 resolves with its fragment; recipe 23's callout row and See Also and both hubs each link it once
//   V-161.13-FENCES              every fence has one role in its language, the sh fences open #!/bin/sh and pass sh -n, the inserted line and the tail pair once, the capture's root test first and its version test before its rm -rf, its lock before its capture test, and the Prepare fence's behavior cases
//   V-161.13-DECISIONBLOCK       nine Ask-the-admin blocks in the Case 2 grammar, each matching one BLOCKS lead-in with its option count, and no other block
//   V-161.13-ZSH                 zsh -n on every zsh fence and a non-root synthetic run of a prepared script that stops at the capture's root test; a named SKIP where zsh is absent or the process runs as root (D-37)
//
// Usage: node scripts/validation/check-phase-161.13.mjs [--verbose]
// Exit code: 0 if no check FAILs (a SKIP is not a failure); 1 if any FAIL.

import { readFileSync, existsSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname, resolve, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// A file is UTF-16LE when it starts with the FF FE byte order mark, else UTF-8 (PT-7).
function decode(buf) {
  return buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8');
}

function readFile(rel) {
  const abs = join(ROOT, rel);
  return existsSync(abs) ? decode(readFileSync(abs)).replace(/\r\n/g, '\n') : null;
}

// ── Config ────────────────────────────────────────────────────────────────────────────────────
const RECIPE = 'docs/recipes/24-mac-cis-level-1-remediation.md';
const DOC_ID = 'RE-261';
const TITLE = 'Mac CIS Level 1 Remediation: Fix Script for the Check-Only Rules through Intune';
const MAP_NAME = 'mac-cis-level-1-remediation-fix-script-for-the-check-only-rules-through-intune.docx';
const REG_ROW = '| ' + DOC_ID + ' | ' + RECIPE + ' | ' + TITLE + ' | Guide | Draft |';
const MAP_ROW = '| ' + DOC_ID + ' | ' + RECIPE + ' | ' + MAP_NAME + ' |';
const SUMMARY_OPENING = 'Following this recipe yields ';
const NOT_PILOTED = "> One pilot Mac ran both fix scripts on 2026-12-07. A build-group Mac ran them from 2026-12-12 and gave the first fleet reading on 2026-12-13. The profile routes and the restore haven't been piloted.";
const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';
const MAP_SCRIPT = 'scripts/pipeline/build-filename-map.mjs';
const BUNDLE_SCRIPT = 'scripts/pipeline/build-publish-bundle.mjs';
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];
const SCOPE_HEADING = '## In-Scope Rules';
const SCOPE_HEADER = '| # | Rule | Route | Read before | Pilot |';
const SCOPE_ROWS = 22;
const BASELINE_COUNT = 97;
const PILOT_CELL = '[PILOT] not read';
const NOT_PILOTED_CELL = '[PILOT] not piloted';
// A Pilot cell reads passed or failing with a date, or one of the two [PILOT] forms (161.13-08).
const PILOT_CELL_RE = /^(?:passed|failing) \d{4}-\d{2}-\d{2}$|^\[PILOT\] not (?:piloted|read)$/;
const ROUTES = ['Wave 1', 'Wave 1 on the desktop answer', 'Wave 2', 'Profile route', 'Stays failing', 'Manual'];
// The documented wave membership (D-01, D-29). The recipe documents every option, so these stay as written; the pilot's own
// lists, from the checkpoint 1 answers, are WAVE.pilot (161.13-07).
const WAVE = {
  wave1: ['audit_auditd_enabled', 'audit_control_owner_configure', 'audit_control_group_configure', 'audit_files_mode_configure', 'audit_retention_configure', 'system_settings_smbd_disable', 'os_nfsd_disable', 'system_settings_rae_disable', 'system_settings_bluetooth_sharing_disable', 'os_password_hint_remove', 'os_install_log_retention_configure', 'audit_control_mode_configure'],
  wave1Desktop: ['system_settings_wake_network_access_disable'],
  wave2: ['system_settings_system_wide_preferences_configure', 'os_sudo_timeout_configure', 'os_sudo_log_enforce', 'os_home_folders_secure', 'os_unlock_active_user_session_disable'],
  // The pilot's two lists as rule IDs, filled by V-161.13-SCOPE from recipe 24's Pilot Choices lines (161.13-07); null when
  // checkpoint 1 was declined.
  pilot: null,
};
// Rules 17 to 20 of the grill tree: never in a fix baseline (D-01, D-09, D-12, D-13), each with its one fixed route.
const FIXED_ROUTE = {
  system_settings_loginwindow_loginwindowtext_enable: 'Profile route',
  system_settings_time_server_configure: 'Profile route',
  system_settings_software_update_app_update_enforce: 'Stays failing',
  os_external_apfs_hfs_volumes_encrypted: 'Manual',
};
const NEVER_FIX = Object.keys(FIXED_ROUTE);
const SCOPE_IDS = [...WAVE.wave1, ...WAVE.wave1Desktop, ...WAVE.wave2, ...NEVER_FIX];
const CISO_IDS = ['pwpolicy_account_lockout_enforce', 'pwpolicy_history_enforce', 'pwpolicy_max_lifetime_enforce', 'pwpolicy_minimum_length_enforce'];
const PLACEHOLDERS = ['BASELINE_PILOT_GROUP', 'BASELINE_GROUP', 'TIME_SERVER', 'LOGIN_BANNER_TEXT'];
const BASELINE_FILE = 'sources/cis_lvl1_macos_27.0.yaml';

function expectedRoute(id) {
  if (WAVE.wave1.includes(id)) return 'Wave 1';
  if (WAVE.wave1Desktop.includes(id)) return 'Wave 1 on the desktop answer';
  if (WAVE.wave2.includes(id)) return 'Wave 2';
  return FIXED_ROUTE[id];
}

// Phase 167 archives phase directories, so each directory is resolved at run time from two places, by the FULL name:
// a '161.1' prefix would also match sibling directories (161.10 === 161.1 in JavaScript). The two move together.
const PHASE_NAME = '161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f';
const BASELINE_PHASE = '161.12-macos-secure-baseline-gap-closure-against-mscp-cis-level-1-f';
const PHASE_ROOTS = ['.planning/phases', '.planning/milestones/v1.23-phases'];
function phaseDir(name) {
  const candidates = PHASE_ROOTS.map((r) => r + '/' + name);
  const dir = candidates.find((d) => existsSync(join(ROOT, d))) ?? null;
  return { dir, missing: 'phase directory not found at either ' + candidates.join(' or ') };
}

// The one seam through which every check reads recipe 24 (the mutant script rewrites its text here).
function recipeText() {
  return readFile(RECIPE);
}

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

// The baseline rule IDs, in order: an indented "- " then an ID of lower-case letters, digits, underscore or hyphen.
const baselineIdsOf = (text) => text.split('\n').map((l) => l.match(/^\s+- ([a-z0-9_-]+)\s*$/)).filter(Boolean).map((m) => m[1]);

// ── Registry rule ─────────────────────────────────────────────────────────────────────────────
function registryAnalyze({ reg, map, mapSrc, bundleSrc }) {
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
  return { problems, detail: DOC_ID + ' verbatim and Draft; ' + regCount + ' registry rows = ' + mapCount + ' map rows; filename-map canary ' + mapLits[0] + '; publish-bundle canary ' + bundleLits[0] + ' = ' + approved + ' Approved' };
}

// ── Frontmatter and Summary rule ──────────────────────────────────────────────────────────────
function frontmatterAnalyze(text) {
  const problems = [];
  const fm = frontmatter(text);
  if (!fm) {
    problems.push('the recipe has no frontmatter');
    return { problems, days: null };
  }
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
  if (h1.length !== 1 || h1[0] !== '# ' + TITLE) problems.push('expected exactly one H1 equal to the title, found ' + h1.length + ' H1 line(s)');
  const h2 = lines.findIndex((l, i) => !mask[i] && /^## /.test(l));
  if (h2 < 0 || lines[h2] !== '## Summary') problems.push('the first H2 outside fences is not "## Summary"');
  const first = h2 < 0 ? undefined : lines.slice(h2 + 1).find((l) => l.trim() !== '');
  if (h2 >= 0 && !(first ?? '').startsWith(SUMMARY_OPENING)) problems.push('the first line after the first H2 does not open "' + SUMMARY_OPENING + '"');
  if (!lines.includes(NOT_PILOTED)) problems.push('the pilot-status blockquote is missing');
  return { problems, days };
}

// ── Scope rule (D-01, D-09, D-12, D-13, D-25, D-29) ────────────────────────────────────────────
// Reads the one table under SCOPE_HEADING whose header equals SCOPE_HEADER and checks it against the baseline rule IDs (an
// array in baseline order). Pure: it reads only its arguments.
function scopeAnalyze(text, baselineIds) {
  const problems = [];
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const start = lines.findIndex((l, i) => !mask[i] && l === SCOPE_HEADING);
  if (start < 0) {
    problems.push('the "' + SCOPE_HEADING + '" heading is missing');
    return { problems, rows: 0, routes: {}, byRoute: {}, cells: {} };
  }
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) if (!mask[i] && /^## /.test(lines[i])) { end = i; break; }
  const sec = lines.slice(start, end);
  const heads = sec.map((l, i) => (l === SCOPE_HEADER ? i : -1)).filter((i) => i >= 0);
  if (heads.length !== 1) problems.push('expected one table whose header is the scope header, found ' + heads.length);
  const rows = [];
  if (heads.length) for (let j = heads[0] + 2; j < sec.length && sec[j].startsWith('|'); j++) rows.push(splitRow(sec[j]));
  const seen = new Set();
  const routes = Object.fromEntries(ROUTES.map((r) => [r, 0]));
  const byRoute = {};
  const pilotCells = {};
  let last = 0;
  for (const cells of rows) {
    if (cells.length !== 5) { problems.push('a row has ' + cells.length + ' cells, expected 5'); continue; }
    const [num, rule, route, readBefore, pilot] = cells;
    const rm = rule.match(/^`([a-z0-9_-]+)`$/);
    if (!rm) { problems.push('row ' + num + ': the Rule cell is not one backticked rule ID'); continue; }
    const id = rm[1];
    const idx = baselineIds.indexOf(id);
    if (idx < 0) problems.push(id + ': not a rule ID of the baseline file');
    else if (num !== String(idx + 1)) problems.push(id + ': # reads ' + num + ', its baseline position is ' + (idx + 1));
    if (+num <= last) problems.push(id + ': the rows are not in ascending # order');
    last = +num;
    if (seen.has(id)) problems.push(id + ': appears more than once');
    seen.add(id);
    if (CISO_IDS.includes(id)) problems.push(id + ': a rule pending the CISO is in the table');
    else if (!SCOPE_IDS.includes(id)) problems.push(id + ': not a rule ID of the in-scope list');
    if (!ROUTES.includes(route)) problems.push(id + ': the Route cell is not one of the closed route list');
    else { routes[route]++; (byRoute[route] ??= []).push(id); }
    if (NEVER_FIX.includes(id) && route.startsWith('Wave')) problems.push(id + ': a rule that is never fixed is routed to a wave');
    const want = expectedRoute(id);
    if (want && ROUTES.includes(route) && route !== want) problems.push(id + ': the Route cell reads ' + route + ', the wave membership implies ' + want);
    if (readBefore === '') problems.push(id + ': the Read before cell is empty');
    if (!PILOT_CELL_RE.test(pilot)) problems.push(id + ': the Pilot cell is not passed or failing with a date, "' + NOT_PILOTED_CELL + '" or "' + PILOT_CELL + '"');
    pilotCells[id] = pilot;
  }
  if (rows.length !== SCOPE_ROWS) problems.push(rows.length + ' in-scope row(s), expected ' + SCOPE_ROWS);
  return { problems, rows: rows.length, routes, byRoute, cells: pilotCells };
}

// ── NOSECRETS rules (counts and paths only, never the matched text) ───────────────────────────
// Every pattern is assembled from pieces, so this file holds no GUID-shaped literal and no banned word.
const HEX = '[0-9a-fA-F]';
const AN = '[A-Za-z0-9]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
// A serial field name, S/N or a Mac- device name, up to 40 characters on the same line, then a 10 to 12 character token that
// holds a letter and a digit (the 161.11 rule).
const TOKEN = '(?=' + AN + '*[A-Za-z])(?=' + AN + '*[0-9])' + AN + '{10,12}';
// shortcut: serial values under a table header and images are not scanned; widen if a pilot record ever uses a table
const SERIAL_RE = new RegExp('(?:serial|(?<![A-Za-z0-9/])s\\/n\\b|(?<![A-Za-z0-9/-])Mac-)[^\\n]{0,40}?(?<![A-Za-z0-9])(' + TOKEN + ')(?![A-Za-z0-9])', 'gi');
// The past participle of "enforce", word-bounded and case-insensitive (D-25): a route that hasn't run is never in force.
const PARTICIPLE_RE = new RegExp('\\b' + 'enforc' + 'ed\\b', 'gi');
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

// Identifier rule over one file's text: GUID-shaped and serial-shaped values, reported as counts.
function identAnalyze(text) {
  const problems = [];
  const g = [...text.matchAll(GUID_RE)].length;
  const s = [...text.matchAll(SERIAL_RE)].length;
  if (g > 0) problems.push('GUID=' + g);
  if (s > 0) problems.push('SERIAL=' + s);
  return problems;
}

// Recipe-text rule: every angle-bracket token of uppercase letters, digits and underscores is a placeholder of the set, each
// placeholder occurs, no at sign, and no past participle of "enforce". Returns the problem kinds with counts, never the text.
function recipeTextAnalyze(text) {
  const problems = [];
  const foreign = [...text.matchAll(/<([A-Z][A-Z0-9_]*)>/g)].filter((m) => !PLACEHOLDERS.includes(m[1])).length;
  if (foreign > 0) problems.push(foreign + ' angle-bracket token(s) outside the placeholder set');
  const absent = PLACEHOLDERS.filter((p) => !text.includes('<' + p + '>')).length;
  if (absent > 0) problems.push(absent + ' placeholder(s) of the set never occur');
  if (text.includes('@')) problems.push('an at sign');
  const part = [...text.matchAll(PARTICIPLE_RE)].length;
  if (part > 0) problems.push(part + ' occurrence(s) of the past participle of enforce');
  return problems;
}

// ── Fence rules (D-02 to D-05, D-22, D-25, D-30, D-32, D-33, D-38) ─────────────────────────────
// Every fence names its role on its first comment line ("# <Role>: ..."), and the role fixes its language.
const ROLES = {
  'Audit file read': 'sh', 'Banner read': 'sh', 'Wave 1 fix baseline': 'yaml', 'Wave 2 fix baseline': 'yaml', Override: 'yaml',
  Generate: 'sh', Prepare: 'sh', Capture: 'zsh', 'Wave 1 tail': 'zsh', 'Wave 2 guard': 'zsh', Restore: 'zsh',
};
const ZSH_ROLES = Object.keys(ROLES).filter((r) => ROLES[r] === 'zsh');
const ROOT_FIRST = ['Capture', 'Restore'];
const EXIT_LAST = ['Wave 1 tail', 'Wave 2 guard', 'Restore'];
const READ_ROLES = ['Audit file read', 'Banner read'];
// A write in a read fence: a file command, defaults write, a launchctl verb other than print, or a redirection into a file.
const WRITE_RE = /\b(rm|cp|mv|chmod|chown)\b|\bdefaults\s+write\b|\blaunchctl\s+(?!print)\S|>{1,2}\s*(?!&|\/dev\/null)/;
const GUARD_CHMOD = 'chmod 440 /etc/sudoers.d/mscp';
const RESTORE_SHEBANG = '#!/bin/zsh --no-rcs';
// The 161.12 leaf's FORBIDDEN_FLAGS list without its cfc entry (D-25): recipe 24's one Prepare fence holds that flag.
const FORBIDDEN_FLAGS = ['--fix', '--reset'];
const INSERTED_LINE = 'set -- --cfc';
const TAIL_PAIR = 'run_fix; run_scan';
const FIX_STEM = 'cis_lvl1_fix_macos_27.0';
const FIX_SCRIPT = FIX_STEM + '_compliance.sh';
const PREPARED = FIX_STEM + '_compliance.intune.sh';
const REPORT_STEM = 'cis_lvl1_macos_27.0';
const REPORT_SCRIPT = REPORT_STEM + '_compliance.sh';
const REPORT_PREPARED = REPORT_STEM + '_compliance.intune.sh';
const ROOT_MESSAGE = 'must run as root';
const VERSION_TEST_RE = /^\[\[ -n "?\$cap_ver"? \]\] \|\| \{.*\bexit [1-9]/;
const LOCK_TAKE_RE = /^: >> "\$capture_dir\/lock" && zmodload zsh\/system && zsystem flock -t [0-9]+ -f cap_lock_fd "\$capture_dir\/lock" \|\| \{.*\bexit [1-9]/;
const LOCK_FREE = 'zsystem flock -u $cap_lock_fd';
const MARKER = 'MARKER-161-13-RUN-FIX';

// Every fenced block as { open, body }, found with the same state machine as fenceMask (copied from check-phase-161.12.mjs).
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
const codeLines = (body) => body.split('\n').filter((l) => l.trim() !== '' && !/^\s*#/.test(l));
const countOf = (hay, s) => hay.split(s).length - 1;
function roleOf(body) {
  const l = body.split('\n').find((x) => /^#(?!!)/.test(x));
  const m = l ? l.match(/^# ([^:]+):/) : null;
  return m ? m[1] : null;
}

// Pure structure rules over recipe text; returns the problems, the fences with their roles, and each role's body.
function fenceRules(text) {
  const f = fencesOf(text).map((x) => ({ lang: x.open.trim().replace(/^(`{3,}|~{3,})/, ''), role: roleOf(x.body), body: x.body }));
  const problems = [];
  const at = {};
  f.forEach((x, i) => {
    if (!Object.hasOwn(ROLES, x.role ?? '')) problems.push('fence ' + (i + 1) + ' names no role from ROLES on its first comment line');
    else if (x.lang !== ROLES[x.role]) problems.push('the ' + x.role + ' fence opens ```' + x.lang + ', expected ```' + ROLES[x.role]);
    if (x.lang === 'sh' && x.body.split('\n')[0] !== '#!/bin/sh') problems.push('fence ' + (i + 1) + ' is an sh fence that does not start #!/bin/sh');
    for (const flag of FORBIDDEN_FLAGS) if (x.body.includes(flag)) problems.push('fence ' + (i + 1) + ' holds ' + flag);
    if (x.role) (at[x.role] ??= []).push(x);
  });
  for (const r of Object.keys(ROLES)) if ((at[r] ?? []).length !== 1) problems.push('the ' + r + ' fence is found ' + (at[r] ?? []).length + ' times, expected 1');
  const byRole = Object.fromEntries(Object.keys(ROLES).map((r) => [r, at[r]?.length === 1 ? at[r][0].body : '']));
  const all = f.map((x) => x.body).join('\n');
  const ins = [countOf(all, INSERTED_LINE), countOf(byRole.Prepare, INSERTED_LINE)];
  if (ins[0] !== 1 || ins[1] !== 1) problems.push('"' + INSERTED_LINE + '" occurs ' + ins[0] + ' times across the fences and ' + ins[1] + ' in Prepare, expected 1 and 1');
  const pair = [countOf(all, TAIL_PAIR), countOf(byRole['Wave 1 tail'], TAIL_PAIR)];
  if (pair[0] !== 1 || pair[1] !== 1) problems.push('"' + TAIL_PAIR + '" occurs ' + pair[0] + ' times across the fences and ' + pair[1] + ' in the Wave 1 tail, expected 1 and 1');
  for (const r of EXIT_LAST) if (!/^exit\b/.test((codeLines(byRole[r]).at(-1) ?? '').trim())) problems.push('the ' + r + ' fence does not end with an explicit exit');
  for (const r of ROOT_FIRST) {
    const first = codeLines(byRole[r])[0] ?? '';
    if (!/\bEUID\b/.test(first) || !/\bexit [1-9]/.test(first)) problems.push('the first statement of the ' + r + ' fence does not test EUID and exit non-zero');
  }
  const cap = codeLines(byRole.Capture).join('\n');
  if (!cap.includes('(N)') || !cap.includes('cp -p')) problems.push('the Capture fence lacks the (N) glob form or cp -p');
  // An empty sw_vers version makes cap_snap the capture folder itself, so the rm -rf must follow a test that stops the run.
  const capL = codeLines(byRole.Capture);
  const verAt = capL.findIndex((l) => VERSION_TEST_RE.test(l.trim()));
  const rmAt = capL.findIndex((l) => /\brm -rf\b/.test(l));
  if (verAt < 0 || (rmAt >= 0 && rmAt < verAt)) problems.push('the Capture fence does not stop on an empty macOS version before its rm -rf');
  // The capture creates its lock file, takes a kernel lock that fails closed before it tests or removes the capture, and frees it last.
  const lockAt = capL.findIndex((l) => LOCK_TAKE_RE.test(l.trim()));
  const gateAt = capL.findIndex((l) => l.includes('/complete'));
  if (lockAt < 0 || [rmAt, gateAt].some((i) => i >= 0 && i < lockAt) || (capL.at(-1) ?? '').trim() !== LOCK_FREE) problems.push('the Capture fence does not create and take its lock before its capture test and rm -rf, or does not free it on its last line');
  if (/\b(setopt|unsetopt|emulate)\b/.test(cap)) problems.push('the Capture fence sets a shell option');
  const guard = codeLines(byRole['Wave 2 guard']);
  const gText = guard.join('\n');
  if (/\brun_fix\b/.test(gText)) problems.push('the Wave 2 guard holds run_fix (the extra pass is wave 1 only, D-33)');
  if (countOf(gText, 'visudo -c') < 2) problems.push('the Wave 2 guard holds visudo -c ' + countOf(gText, 'visudo -c') + ' time(s), expected at least 2');
  if ((gText.match(/\brun_scan\b/g) ?? []).length !== 1) problems.push('the Wave 2 guard holds run_scan ' + (gText.match(/\brun_scan\b/g) ?? []).length + ' time(s), expected 1');
  const chm = guard.filter((l) => l.includes(GUARD_CHMOD));
  if (chm.length === 0 || chm.some((l) => !/\[\[ -e \/etc\/sudoers\.d\/mscp \]\].*chmod 440/.test(l))) problems.push('the Wave 2 guard runs ' + GUARD_CHMOD + ' outside an existence test, or not at all');
  if (byRole.Restore.split('\n')[0] !== RESTORE_SHEBANG) problems.push('the Restore fence does not open ' + RESTORE_SHEBANG);
  const dirLine = (b) => b.split('\n').filter((l) => /^capture_dir=/.test(l));
  const cd = [dirLine(byRole.Capture), dirLine(byRole.Restore)];
  if (cd[0].length !== 1 || cd[1].length !== 1 || cd[0][0] !== cd[1][0]) problems.push('the Capture and Restore fences do not share one identical capture_dir= line');
  for (const r of READ_ROLES) if (codeLines(byRole[r]).some((l) => WRITE_RE.test(l))) problems.push('the ' + r + ' fence holds a write command');
  return { problems, fences: f, byRole };
}

// ── Baseline fence rules (D-01, D-04, D-10, D-11, D-35, D-40) ─────────────────────────────────
const OVERRIDE_IDS = ['system_settings_time_server_configure', 'system_settings_loginwindow_loginwindowtext_enable', 'os_sudo_timeout_configure'];
const BASELINE_ROLES = [['Wave 1 fix baseline', 'Wave 1'], ['Wave 2 fix baseline', 'Wave 2']];
const PLATFORM_BLOCK = 'platform:\n  os: macOS\n  version: 27.0\n';
// Rule ID to section name, from a baseline file's "- section:" headers.
function sectionsOf(text) {
  const out = {};
  let sec = null;
  for (const l of text.split('\n')) {
    const s = l.match(/^\s*- section: (.+)$/);
    if (s) { sec = s[1].trim(); continue; }
    const id = l.match(/^\s+- ([a-z0-9_-]+)\s*$/);
    if (id) out[id[1]] = sec;
  }
  return out;
}
// Pure: the baseline fences against the table's routed rows (byRoute, in table order = baseline order) and the saved
// baseline's sections; the override fence's ID and value.
function baselineFenceAnalyze(fences, byRoute, sectionOf) {
  const problems = [];
  for (const [role, route] of BASELINE_ROLES) {
    const x = fences.find((f) => f.role === role);
    if (!x) continue; // FENCES reports a missing role
    const ids = baselineIdsOf(x.body);
    if (ids.join(',') !== (byRoute[route] ?? []).join(',')) problems.push(role + ': its rules differ from the table rows routed ' + route + ' in baseline order');
    if (!x.body.split('\n').includes('parent_values: cis_lvl1') || !x.body.includes(PLATFORM_BLOCK)) problems.push(role + ': parent_values: cis_lvl1 or the platform block is missing');
    let sec = null;
    const sizes = [];
    for (const l of x.body.split('\n')) {
      const s = l.match(/^\s*- section: (.+)$/);
      if (s) { sec = s[1].trim(); sizes.push(0); continue; }
      const id = l.match(/^\s+- ([a-z0-9_-]+)\s*$/);
      if (!id) continue;
      if (sizes.length) sizes[sizes.length - 1]++;
      if (sectionOf[id[1]] !== sec) problems.push(role + ': ' + id[1] + ' sits under section ' + sec + ', and the saved baseline puts it under ' + sectionOf[id[1]]);
    }
    if (sizes.includes(0)) problems.push(role + ': a section is left with no rules (the generator stops with a TypeError)');
  }
  for (const x of fences.filter((f) => f.lang === 'yaml')) {
    const n = baselineIdsOf(x.body).filter((id) => NEVER_FIX.includes(id) || CISO_IDS.includes(id)).length;
    if (n) problems.push('the ' + x.role + ' fence lists ' + n + ' rule(s) that are never fixed or pending the CISO');
  }
  const ov = fences.find((f) => f.role === 'Override');
  if (ov) {
    const id = [...ov.body.matchAll(/^id: (\S+)$/gm)].map((m) => m[1]);
    if (id.length !== 1 || !OVERRIDE_IDS.includes(id[0])) problems.push('the Override fence ID is not the time server, banner or sudo timeout rule');
    const c = [...ov.body.matchAll(/^\s+custom: (.*)$/gm)].map((m) => m[1].trim());
    if (c.length !== 1 || !/^<(TIME_SERVER|LOGIN_BANNER_TEXT)>$/.test(c[0])) problems.push('the Override fence value is not one placeholder');
  }
  return problems;
}

// A synthetic generated script: CRLF line ends and no final newline, as the generator writes on Windows (Pitfall 1).
function synScript({ stem = FIX_STEM, expire = '60d OR 5G', ttl = '365', timeout = null, body = ['echo BODY-END'] } = {}) {
  const lines = ['#!/bin/zsh --no-rcs', '#    BASELINE: ' + stem, 'baseline_name="' + stem + '"'];
  if (expire !== null) lines.push("  fix_code=\"/usr/bin/sed -i.bak 's/^expire-after.*/expire-after:" + expire + "/' /etc/security/audit_control\"");
  if (ttl !== null) lines.push('  fix_code="/usr/bin/sed -i x size_only ttl=' + ttl + '/g /etc/asl/com.apple.install"');
  if (timeout !== null) lines.push('/bin/echo \\"Defaults timestamp_timeout=' + timeout + '\\" >> /etc/sudoers.d/mscp"');
  lines.push(...body);
  return lines.join('\r\n');
}
const lfText = (s) => { const t = s.replace(/\r/g, ''); return t.endsWith('\n') ? t : t + '\n'; };
// The prepared copy the Prepare fence must write: first line, inserted line, capture, lines 2 onward, the wave's tail.
function expectPrepared(gen, capture, tail) {
  const g = gen.replace(/\r/g, '').split('\n');
  return g[0] + '\n' + INSERTED_LINE + '\n' + lfText(capture) + lfText(g.slice(1).join('\n')) + lfText(tail);
}

function spawnIn(cmd, dir, args) {
  const r = spawnSync(cmd, args, { cwd: dir, encoding: 'utf8', timeout: 30000 });
  if (r.error) throw new Error(cmd + ' could not start or timed out (' + (r.error.code ?? String(r.error)) + ')');
  return r;
}
function withTempDir(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'cis1613-'));
  try { return fn(dir); } finally {
    try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* a cleanup error never replaces the run result */ }
  }
}

// Observation only (the judge below decides): sh -n on every sh fence, then the Prepare fence's behavior cases.
function fenceObserve(fences, byRole) {
  return withTempDir((dir) => {
    const syntax = fences.filter((x) => x.lang === 'sh').map((x) => {
      writeFileSync(join(dir, 'syn.sh'), x.body);
      return { role: x.role, status: spawnIn('sh', dir, ['-n', 'syn.sh']).status };
    });
    writeFileSync(join(dir, 'prepare.sh'), byRole.Prepare);
    mkdirSync(join(dir, 'report'));
    const report = 'report/' + REPORT_SCRIPT;
    writeFileSync(join(dir, report), synScript({ stem: REPORT_STEM, timeout: '0' }));
    const zsh = { capture: byRole.Capture, tail1: byRole['Wave 1 tail'], guard: byRole['Wave 2 guard'] ?? '# wave 2 guard stub\n' };
    const crlf = (s) => s.replace(/\n/g, '\r\n');
    const cases = [];
    const W2 = { expire: null, ttl: null };
    const one = (name, wantOk, args, { fix = synScript(), drop = null, outName = PREPARED, want = null } = {}) => {
      writeFileSync(join(dir, FIX_SCRIPT), fix);
      writeFileSync(join(dir, 'capture.zsh'), crlf(zsh.capture));
      writeFileSync(join(dir, 'wave1-tail.zsh'), crlf(zsh.tail1));
      writeFileSync(join(dir, 'wave2-guard.zsh'), crlf(zsh.guard));
      for (const n of [PREPARED, report.replace(REPORT_SCRIPT, REPORT_PREPARED)]) rmSync(join(dir, n), { force: true });
      if (drop) rmSync(join(dir, drop), { force: true });
      const r = spawnIn('sh', dir, ['prepare.sh', ...args]);
      const p = join(dir, outName);
      cases.push({ name, wantOk, want, status: r.status, got: existsSync(p) ? readFileSync(p, 'utf8') : null });
    };
    const w1 = ['1', FIX_SCRIPT, report];
    const w2 = ['2', FIX_SCRIPT, report];
    one('a clean wave 1 script with CRLF and no final newline', true, w1, { want: expectPrepared(synScript(), zsh.capture, zsh.tail1) });
    one('a clean wave 2 script gets the guard appended', true, w2, { fix: synScript({ ...W2, timeout: '0' }), want: expectPrepared(synScript({ ...W2, timeout: '0' }), zsh.capture, zsh.guard) });
    one('a wave 2 script without a sudo fix ends with exit 0 and no guard', true, w2, { fix: synScript(W2), drop: 'wave2-guard.zsh', want: expectPrepared(synScript(W2), zsh.capture, 'exit 0\n') });
    one('a wave 2 script that holds a wave 1 value is refused', false, w2, { fix: synScript({ timeout: '0' }) });
    one('a wave 1 script without the expire-after value passes', true, w1, { fix: synScript({ expire: null }) });
    one('a stem mismatch is refused', false, w1, { fix: synScript({ stem: 'cis_lvl1_fix_other_macos_27.0' }) });
    one('a wave 1 script that holds a sudo fix is refused', false, w1, { fix: synScript({ timeout: '0' }) });
    one('a wave 1 script that edits /etc/sudoers without sudoers.d/mscp is refused', false, w1, { fix: synScript({ body: ['  fix_code="/usr/bin/find /etc/sudoers* -type f -exec sed -i x {} +"', 'echo BODY-END'] }) });
    one('a changed ttl value is refused', false, w1, { fix: synScript({ ttl: '30' }) });
    one('a script that holds the unspaced in-place sed flag is refused', false, w2, { fix: synScript({ ...W2, timeout: '0', body: ["  fix_code=\"/usr/bin/sed -i'' 's/a/b/' /etc/security/audit_control\"", 'echo BODY-END'] }) });
    one('a script that holds the spaced in-place sed flag passes', true, w2, { fix: synScript({ ...W2, timeout: '0', body: ["  fix_code=\"/usr/bin/sed -i '' 's/a/b/' /etc/security/audit_control\"", 'echo BODY-END'] }) });
    one('a changed timestamp_timeout value is refused', false, w2, { fix: synScript({ ...W2, timeout: '5' }) });
    one('a negative timestamp_timeout value is compared and refused', false, w2, { fix: synScript({ ...W2, timeout: '-1' }) });
    one('a missing capture file is refused', false, w1, { drop: 'capture.zsh' });
    one('a wrong argument count is refused', false, ['1', FIX_SCRIPT]);
    one('a wave other than 1 or 2 is refused', false, ['3', FIX_SCRIPT, report]);
    one('the report script given as the fix script is refused', false, ['1', report, report], { outName: report.replace(REPORT_SCRIPT, REPORT_PREPARED) });
    one('a fix script given as the report is refused', false, ['1', FIX_SCRIPT, FIX_SCRIPT]);
    return { syntax, cases };
  });
}

// Pure judge over fenceObserve's result: a wanted run exits 0 and writes the copy (the exact copy when one is given); a refused
// run exits non-zero and writes nothing.
function behaviorJudge({ syntax, cases }) {
  const problems = [];
  for (const s of syntax) if (s.status !== 0) problems.push('sh -n failed on the ' + s.role + ' fence');
  for (const c of cases) {
    const held = c.wantOk ? c.status === 0 && c.got !== null && (c.want === null || c.got === c.want) : c.status !== 0 && c.got === null;
    if (!held) problems.push('Prepare case "' + c.name + '" did not hold (exit ' + c.status + ', ' + (c.got === null ? 'no copy' : 'a copy written') + ')');
  }
  return problems;
}

// Observation only: probes zsh, then (non-root only) runs zsh -n on every zsh fence and a prepared script built by the Prepare
// fence from a stub whose run_fix prints MARKER. The synthetic run must stop at the capture's root test (D-25, D-37).
function zshObserve(byRole) {
  const probe = spawnSync('zsh', ['-c', 'print -r -- $EUID'], { encoding: 'utf8', timeout: 30000 });
  if (probe.error && probe.error.code === 'ENOENT') return { hasZsh: false };
  if (probe.error) throw new Error('zsh could not start or timed out (' + probe.error.code + ')');
  const euid = String(probe.stdout).trim();
  if (euid === '0') return { hasZsh: true, euid };
  return withTempDir((dir) => {
    const syntax = ZSH_ROLES.map((role) => {
      writeFileSync(join(dir, 'syn.zsh'), byRole[role]);
      return { role, status: spawnIn('zsh', dir, ['-n', 'syn.zsh']).status };
    });
    writeFileSync(join(dir, 'prepare.sh'), byRole.Prepare);
    writeFileSync(join(dir, FIX_SCRIPT), synScript({ body: ['run_fix() { print ' + MARKER + '; }', 'run_scan() { print ' + MARKER + '; }'] }));
    writeFileSync(join(dir, REPORT_SCRIPT), synScript({ stem: REPORT_STEM }));
    writeFileSync(join(dir, 'capture.zsh'), byRole.Capture);
    writeFileSync(join(dir, 'wave1-tail.zsh'), byRole['Wave 1 tail']);
    const prepared = spawnIn('sh', dir, ['prepare.sh', '1', FIX_SCRIPT, REPORT_SCRIPT]).status;
    const r = prepared === 0 ? spawnIn('zsh', dir, [PREPARED]) : { status: null, stdout: '', stderr: '' };
    return { hasZsh: true, euid, syntax, prepared, run: { status: r.status, stdout: String(r.stdout), stderr: String(r.stderr) } };
  });
}

// Pure verdict over zshObserve's result: 'skip' (never 'pass') without zsh or as root, else 'pass' or 'fail'.
function zshVerdict(o) {
  if (!o.hasZsh) return { state: 'skip', detail: 'zsh not on PATH (D-37); would run zsh -n on the ' + ZSH_ROLES.join(', ') + ' fences and a non-root synthetic run of a prepared script that must stop at the capture\'s root test' };
  if (o.euid === '0') return { state: 'skip', detail: 'the process runs as root (D-37); the synthetic run never runs the capture against a real system' };
  const problems = [];
  for (const s of o.syntax) if (s.status !== 0) problems.push('zsh -n failed on the ' + s.role + ' fence');
  const r = o.run;
  if (o.prepared !== 0 || r.status === 0 || !r.stderr.includes(ROOT_MESSAGE) || (r.stdout + r.stderr).includes(MARKER)) problems.push('the synthetic non-root run did not stop at the capture\'s root test (prepare exit ' + o.prepared + ', run exit ' + r.status + ')');
  if (problems.length) return { state: 'fail', problems };
  return { state: 'pass', detail: 'zsh -n passes on the ' + ZSH_ROLES.join(', ') + ' fences; the non-root synthetic run exits ' + r.status + ' at the capture\'s root test and never reaches run_fix' };
}

// ── GitHub anchor model and link resolution (copied from check-phase-161.12.mjs) ─────────────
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
// True only when every segment of the "/"-joined repo-relative path is listed, with its exact case, by list(parent path).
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

// Wiring rule over one surface's text: every relative link resolves with its fragment.
function wiringAnalyze(surface, text) {
  const problems = [];
  let nRel = 0, nAnchored = 0;
  for (const t of linkRefs(text)) {
    if (hasScheme(t)) continue;
    nRel++;
    if (t.includes('#')) nAnchored++;
    if (resolveRef(surface, t) === null) problems.push(surface + ': link ' + t + ' does not resolve');
  }
  return { problems, nRel, nAnchored };
}

// Inbound links to recipe 24 (D-24). Each entry is [label, surface, text of the region]; each must hold exactly one
// resolving link to RECIPE.
const RECIPE23 = 'docs/recipes/23-mac-cis-level-1-compliance.md';
const CALLOUT_ROW = "| **The generated script's fix modes";
const HUB_FILES = ['docs/index.md', 'docs/admin-setup-macos/00-overview.md'];
// The region of recipe 23 that each inbound pair reads: the fix-mode callout row, or the See Also section.
function recipe23Regions(text) {
  const lines = text.split('\n');
  const callout = lines.filter((l) => l.startsWith(CALLOUT_ROW)).join('\n');
  const i = lines.indexOf('## See Also');
  const seeAlso = i < 0 ? '' : lines.slice(i).join('\n');
  return { callout, seeAlso };
}
function inboundAnalyze(entries) {
  const problems = [];
  for (const [label, surface, text] of entries) {
    const n = linkRefs(text).filter((t) => resolveRef(surface, t) === RECIPE).length;
    if (n !== 1) problems.push(label + ' holds ' + n + ' resolving link(s) to ' + RECIPE + ', expected 1');
  }
  return problems;
}

// Ask-the-admin blocks (161.12 grammar, Case 2 only): the lead-in, one blank line, the Case 2 header, a separator row and the
// option rows. BLOCKS pins the nine questions of Step 2, each a lead-in substring and its option count, in recipe order.
const CASE2_HEADER = '| Option | When to choose | Recorded as |';
const LEAD_RE = /^> \*\*Ask the admin:\*\*/;
const BLOCKS = [
  ['which audit rules join wave 1', 3],
  ['rely on Wake on LAN', 3],
  ['fix and scan a second time', 2],
  ['Which wave 2 rows do you take', 5],
  ['lock the System Settings panes', 2],
  ['which sudo timeout does wave 2 set', 3],
  ['more than one user shares', 3],
  ['Which time server', 3],
  ['the login banner, take', 3],
];
function decisionAnalyze(text, blocks = BLOCKS) {
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const problems = [];
  const found = [];
  for (let i = 0; i < lines.length; i++) {
    if (mask[i] || !LEAD_RE.test(lines[i])) continue;
    const tag = 'block "' + lines[i].replace(LEAD_RE, '').trim() + '"';
    const b = { lead: lines[i], tag, rows: null };
    found.push(b);
    if (lines[i + 1] !== '') { problems.push(tag + ': the line after the lead-in is not blank'); continue; }
    if ((lines[i + 2] ?? '').trim() !== CASE2_HEADER) { problems.push(tag + ': no Case 2 table follows the single blank line'); continue; }
    if (!/^\|[\s:|-]+\|$/.test((lines[i + 3] ?? '').trim())) { problems.push(tag + ': the header row has no separator row'); continue; }
    b.options = [];
    for (let j = i + 4; j < lines.length && lines[j].startsWith('|'); j++) b.options.push(splitRow(lines[j])[0]);
    b.rows = b.options.length;
  }
  for (const [sub, want] of blocks) {
    const hits = found.filter((b) => b.lead.includes(sub));
    if (hits.length !== 1) { problems.push('the lead-in "' + sub + '" matches ' + hits.length + ' block(s), expected 1'); continue; }
    if (hits[0].rows !== null && hits[0].rows !== want) problems.push(hits[0].tag + ': ' + hits[0].rows + ' option rows, expected ' + want);
  }
  for (const b of found) if (!blocks.some(([sub]) => b.lead.includes(sub))) problems.push(b.tag + ': matches no entry of BLOCKS');
  // Each block's option names, in blocks order, for the Pilot Choices check.
  const options = blocks.map(([sub]) => found.find((b) => b.lead.includes(sub))?.options ?? []);
  return { problems, count: found.length, options };
}

// The Pilot Choices section at the end of Step 2 (161.13-07): a nine-row table of checkpoint 1's answers in BLOCKS order plus
// the pilot's two rule lists as in-scope # numbers, or the one declined sentence. Each list must stay inside its documented
// wave (row 96 allowed in wave 1), hold no never-fixed or CISO rule, and equal the wave that the choices imply (D-25). Pure: it
// reads only its arguments (options is each block's option names, in BLOCKS order).
const PILOT_HEADING = '### Pilot Choices';
const PILOT_HEADER = '| Question | Choice | Date |';
const DECLINED_RE = /^Checkpoint 1 was declined on \d{4}-\d{2}-\d{2}, so the route hasn't run and every row stays `\[PILOT\]`\.$/;
const PILOT_LIST_RE = /^\*\*Pilot wave ([12]) rules:\*\* (none|\d+(?:, \d+)*)$/;
function pilotAnalyze(text, baselineIds, options) {
  const problems = [];
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const at = lines.flatMap((l, i) => (!mask[i] && l === PILOT_HEADING ? [i] : []));
  if (at.length !== 1) { problems.push('the "' + PILOT_HEADING + '" heading occurs ' + at.length + ' time(s), expected 1'); return { problems, pilot: null }; }
  let end = lines.length;
  for (let i = at[0] + 1; i < lines.length; i++) if (!mask[i] && /^#/.test(lines[i])) { end = i; break; }
  const sec = lines.slice(at[0] + 1, end);
  const head = sec.indexOf(PILOT_HEADER);
  if (head < 0) {
    if (!sec.some((l) => DECLINED_RE.test(l))) problems.push('the Pilot Choices section holds neither the choices table nor the declined sentence');
    return { problems, pilot: null };
  }
  const rows = [];
  for (let j = head + 2; j < sec.length && sec[j].startsWith('|'); j++) rows.push(splitRow(sec[j]));
  if (rows.length !== BLOCKS.length) problems.push('the Pilot Choices table has ' + rows.length + ' row(s), expected ' + BLOCKS.length);
  const chosen = BLOCKS.map(() => []);
  rows.slice(0, BLOCKS.length).forEach(([q = '', c = '', d = ''], k) => {
    const tag = 'Pilot Choices row ' + (k + 1);
    if (!q.includes(BLOCKS[k][0])) problems.push(tag + ': the Question cell does not hold "' + BLOCKS[k][0] + '"');
    chosen[k] = c.split('; ');
    // Only the wave 2 rows question takes several options, joined by "; ".
    if ((k !== 3 && chosen[k].length > 1) || chosen[k].some((p) => !(options[k] ?? []).includes(p) && p !== 'not answered' && p !== 'not asked')) problems.push(tag + ': the Choice cell is not an option name of its block, "not answered" or "not asked"');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) problems.push(tag + ': the Date cell is not a YYYY-MM-DD date');
  });
  const takenRows = (parts) => parts.flatMap((p) => { const m = p.match(/^Take row (\d+)\b/); return m ? [baselineIds[+m[1] - 1]] : []; });
  const sudoTaken = takenRows(chosen[3]).includes('os_sudo_timeout_configure');
  if (chosen.some((p, k) => p.includes('not asked') && (k !== 5 || sudoTaken)) || (chosen[5].length && !sudoTaken && !chosen[5].includes('not asked'))) problems.push('"not asked" fits the sudo timeout row only, and only when row 45 is not taken');
  const lists = {};
  for (const w of ['1', '2']) {
    const hits = sec.map((l) => l.match(PILOT_LIST_RE)).filter((m) => m && m[1] === w);
    if (hits.length !== 1) { problems.push('a well-formed **Pilot wave ' + w + ' rules:** line occurs ' + hits.length + ' time(s), expected 1'); continue; }
    lists[w] = hits[0][2] === 'none' ? [] : hits[0][2].split(', ').map((n) => baselineIds[+n - 1] ?? 'row ' + n);
  }
  const documented = { 1: [...WAVE.wave1, ...WAVE.wave1Desktop], 2: WAVE.wave2 };
  const dropAudit = chosen[0].some((p) => p.includes('without the six audit rules'));
  const exception45 = chosen[5].some((p) => p.includes('`exception` row'));
  const implied = {
    1: [...WAVE.wave1.filter((id) => !(dropAudit && id.startsWith('audit_'))), ...(chosen[1].some((p) => /^Row \d+ joins/.test(p)) ? WAVE.wave1Desktop : [])],
    2: [...takenRows(chosen[3]).filter((id) => !(exception45 && id === 'os_sudo_timeout_configure')), ...takenRows(chosen[4])],
  };
  for (const w of Object.keys(lists)) {
    for (const id of lists[w]) {
      if (NEVER_FIX.includes(id) || CISO_IDS.includes(id)) problems.push('pilot wave ' + w + ': ' + id + ' is never fixed or pending the CISO');
      else if (!documented[w].includes(id)) problems.push('pilot wave ' + w + ': ' + id + ' is not a rule of the documented wave ' + w);
    }
    const norm = (ids) => [...new Set(ids)].sort().join(', ');
    if (norm(lists[w]) !== norm(implied[w])) problems.push('pilot wave ' + w + ': the list differs from the wave the checkpoint 1 choices imply (' + norm(implied[w]) + ')');
  }
  return { problems, pilot: lists['1'] && lists['2'] ? { wave1: lists['1'], wave2: lists['2'] } : null };
}

// The Wave N Pilot Reading under Step 7 (wave 1 in 161.13-08, wave 2 in 161.13-10): the one hasn't-run (or wasn't-chosen)
// sentence, or the owner's reading whose counts agree with the cells. cells maps each in-scope rule ID to its Pilot cell, wave
// is the pilot wave N list as rule IDs, and other is the other wave's list, whose rows that wave's own reading checks. Pure: it
// reads only its arguments.
const READING_HEADING = '### Wave 1 Pilot Reading';
const READING_HEADING_2 = '### Wave 2 Pilot Reading';
const hasntRe = (n) => new RegExp('^The wave ' + n + " pilot (?:hasn't run|wasn't chosen), because .+ on \\d{4}-\\d{2}-\\d{2}\\.$");
const READING_LINES = [
  ['before', /^- \*\*Before the fix:\*\* `rules=\d+ fail=(\d+)`/],
  ['after', /^- \*\*After one restart:\*\* `rules=\d+ fail=(\d+)`/],
  ['moved', /^- \*\*Moved to passing \((\d+)\):\*\* (.*)$/],
  ['newly', /^- \*\*Newly failing \((\d+)\):\*\* (.*)$/],
  ['still', /^- \*\*Still failing \((\d+)\):\*\* (.*)$/],
];
const idsIn = (s) => [...s.matchAll(/`([a-z0-9_]+)`/g)].map((m) => m[1]);
function readingAnalyze(text, cells, wave, { n = 1, other = [] } = {}) {
  const problems = [];
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const heading = n === 1 ? READING_HEADING : READING_HEADING_2;
  const at = lines.flatMap((l, i) => (!mask[i] && l === heading ? [i] : []));
  if (at.length !== 1) { problems.push('the "' + heading + '" heading occurs ' + at.length + ' time(s), expected 1'); return problems; }
  let end = lines.length;
  for (let i = at[0] + 1; i < lines.length; i++) if (!mask[i] && /^#/.test(lines[i])) { end = i; break; }
  const sec = lines.slice(at[0] + 1, end);
  const ids = Object.keys(cells);
  if (sec.some((l) => hasntRe(n).test(l))) {
    // Wave 1 unread keeps every cell unread (161.13-08); wave 2 unread keeps only its own rows off passed and failing.
    const read = n === 1 ? ids.filter((id) => cells[id] !== PILOT_CELL).length : wave.filter((id) => /^(?:passed|failing) /.test(cells[id] ?? '')).length;
    if (read > 0) problems.push('the reading says the wave ' + n + ' pilot has not run, but ' + read + ' Pilot cell(s) ' + (n === 1 ? 'are not "' + PILOT_CELL + '"' : 'read passed or failing'));
    return problems;
  }
  const got = {};
  for (const [name, re] of READING_LINES) {
    const hits = sec.map((l) => l.match(re)).filter(Boolean);
    if (hits.length !== 1) { problems.push('a well-formed ' + name + ' line occurs ' + hits.length + ' time(s) in the reading, expected 1'); continue; }
    got[name] = { n: +hits[0][1], ids: hits[0][2] === undefined ? [] : idsIn(hits[0][2]) };
  }
  if (Object.keys(got).length !== READING_LINES.length) return problems;
  for (const name of ['moved', 'newly', 'still']) if (got[name].ids.length !== got[name].n) problems.push('the ' + name + ' line states ' + got[name].n + ' but lists ' + got[name].ids.length + ' rule ID(s)');
  if (got.after.n !== got.before.n - got.moved.n + got.newly.n) problems.push('after fail=' + got.after.n + ' differs from before fail=' + got.before.n + ' minus ' + got.moved.n + ' moved plus ' + got.newly.n + ' newly failing');
  if (got.still.ids.length !== got.after.n) problems.push('the still line lists ' + got.still.ids.length + ' rule ID(s), and after fail= reads ' + got.after.n);
  for (const id of got.moved.ids) if (!wave.includes(id) || !/^passed /.test(cells[id] ?? '')) problems.push('moved rule ' + id + ' is not a pilot wave ' + n + ' row whose Pilot cell reads passed');
  for (const id of ids) {
    if (other.includes(id)) continue;
    const want = wave.includes(id) ? (got.still.ids.includes(id) ? 'failing' : 'passed') : null;
    if (want && !cells[id].startsWith(want + ' ')) problems.push(id + ': the Pilot cell of a pilot wave ' + n + ' row does not read ' + want + ', as the still line implies');
    if (!want && cells[id] !== NOT_PILOTED_CELL) problems.push(id + ': outside the pilot wave lists, the Pilot cell is not "' + NOT_PILOTED_CELL + '"');
  }
  return problems;
}

// The Rollout record after Step 8 (161.13-10, D-06, D-36): the one hasn't-happened sentence, or the GO record, whose wave
// script lines list only pilot wave rows whose Pilot cell reads passed (DEV-8), which says that no fleet reading is recorded
// yet, and which never calls the route in force. Pure: it reads only its arguments (pilot is WAVE.pilot or null).
const ROLLOUT_HEADING = '### Rollout';
const ROLLOUT_NOT_RE = /^The rollout hasn't happened, because .+ on \d{4}-\d{2}-\d{2}\.$/;
const ROLLOUT_SCRIPT_RE = /^- \*\*Wave ([12]) script:\*\* (\d+) rules? \(rows (\d+(?:, \d+)*)\)/;
const ROLLOUT_FLEET = 'The first fleet reading was taken on 2026-12-13 UTC';
// The build-group record under the Wave 2 Pilot Reading names the wave 2 rows that one build-group Mac read. It is the pilot of a row
// that the 2026-12-07 pilot didn't hold (row 50), so those rows count as piloted for the Rollout and the cell checks.
const BUILD_ROWS_RE = /^\*\*Build-group wave 2 rows:\*\* (\d+(?:, \d+)*)$/;
function buildGroupRows(text, baselineIds) {
  const hits = text.split('\n').map((l) => l.match(BUILD_ROWS_RE)).filter(Boolean);
  return hits.length === 1 ? hits[0][1].split(', ').map((n) => baselineIds[+n - 1] ?? 'row ' + n) : [];
}
// The recipe's build-group record lists exactly these wave 2 rows; a row added or dropped there is a reading the leaf must see.
const BUILD_ROWS = [22, 44, 45, 50, 92];
function buildRowsProblems(text) {
  const problems = [];
  const hits = text.split('\n').map((l) => l.match(BUILD_ROWS_RE)).filter(Boolean);
  const got = hits.length === 1 ? hits[0][1].split(', ').map(Number) : [];
  if (got.join() !== BUILD_ROWS.join()) problems.push('the Build-group wave 2 rows line lists ' + (got.join(', ') || 'no rows') + ', not ' + BUILD_ROWS.join(', '));
  return problems;
}
function rolloutAnalyze(text, cells, baselineIds, pilot) {
  const problems = [];
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const at = lines.flatMap((l, i) => (!mask[i] && l === ROLLOUT_HEADING ? [i] : []));
  if (at.length !== 1) { problems.push('the "' + ROLLOUT_HEADING + '" heading occurs ' + at.length + ' time(s), expected 1'); return problems; }
  const prev = lines.slice(0, at[0]).filter((l, i) => !mask[i] && /^##/.test(l)).pop() ?? '';
  if (!prev.startsWith('### Step 8:')) problems.push('the "' + ROLLOUT_HEADING + '" heading does not follow Step 8');
  let end = lines.length;
  for (let i = at[0] + 1; i < lines.length; i++) if (!mask[i] && /^#/.test(lines[i])) { end = i; break; }
  const sec = lines.slice(at[0] + 1, end);
  if (sec.some((l) => ROLLOUT_NOT_RE.test(l))) return problems;
  const scripts = sec.map((l) => l.match(ROLLOUT_SCRIPT_RE)).filter(Boolean);
  if (!scripts.length) problems.push('the Rollout record holds neither the hasn\'t-happened sentence nor a wave script line');
  for (const [, w, n, nums] of scripts) {
    const ids = nums.split(', ').map((x) => baselineIds[+x - 1] ?? 'row ' + x);
    if (ids.length !== +n) problems.push('the wave ' + w + ' script line states ' + n + ' rules but lists ' + ids.length + ' row(s)');
    for (const id of ids) if (!(pilot?.['wave' + w] ?? []).includes(id) || !/^passed /.test(cells[id] ?? '')) problems.push('wave ' + w + ' rollout: ' + id + ' is not a pilot wave ' + w + ' row whose Pilot cell reads passed');
  }
  if (!sec.some((l) => l.includes(ROLLOUT_FLEET))) problems.push('the Rollout record lacks "' + ROLLOUT_FLEET + '"');
  if (sec.some((l) => /\bin force\b/i.test(l))) problems.push('the Rollout record calls the route in force');
  return problems;
}

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (id, fn) => CHECKS.push({ id, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.13-FIXTURES ─────────────────────────────────────────────────────────────────────────
const EXPECT_REGISTRY = 6;
const EXPECT_FRONTMATTER = 15;
const EXPECT_SCOPE = 17;
const EXPECT_IDENT = 4;
const EXPECT_TEXT = 6;
const EXPECT_WIRING = 6;
const EXPECT_FENCE = 27;
const EXPECT_BASE = 9;
const EXPECT_BEHAVIOR = 3;
const EXPECT_ZSH = 5;
const EXPECT_DECISION = 8;
const EXPECT_PILOT = 16;
const EXPECT_READING = 16;
const EXPECT_ROLLOUT = 12;
check('V-161.13-FIXTURES', () => {
  const failed = [];
  // A case passes only when its target rule's own message appears, so a rule that goes silent cannot hide behind another.
  const has = (ps, s) => ps.some((p) => p.includes(s));
  const run = (group, cases) => { for (const [name, pass] of cases) if (!pass) failed.push(group + ': ' + name); return cases.length; };

  // Registry cases: a synthetic registry with the pinned row and one Approved row.
  const goodReg = { reg: ['| Doc | Path |', REG_ROW, '| RE-001 | docs/a.md | A | Guide | Approved |'].join('\n'), map: [MAP_ROW, '| RE-001 | docs/a.md | a.docx |'].join('\n'), mapSrc: 'rows.length === 002,', bundleSrc: "rows.length === 001, 'rows.length='" };
  const rp = (patch) => registryAnalyze({ ...goodReg, ...patch }).problems;
  const nReg = run('registry', [
    ['a clean registry passes', rp({}).length === 0],
    ['a missing registry row fires', has(rp({ reg: goodReg.reg.replace(' | Draft |', ' | Approved |') }), 'the pinned registry row occurs')],
    ['a missing map row fires', has(rp({ map: goodReg.map.replace(MAP_NAME, 'other.docx') }), 'the pinned filename-map row occurs')],
    ['a map row count mismatch fires', has(rp({ map: goodReg.map + '\n| RE-002 | docs/b.md | b.docx |' }), 'differ from registry rows')],
    ['a stale filename-map canary fires', has(rp({ mapSrc: 'rows.length === 003,' }), 'filename-map canary')],
    ['a stale publish-bundle canary fires', has(rp({ bundleSrc: "rows.length === 002, 'rows.length='" }), 'publish-bundle canary')],
  ]);

  // Frontmatter cases: a clean synthetic head, then one edit each.
  const fmHead = ['---', 'doc_id: ' + DOC_ID, 'status: Draft', 'owner: Intune Admin Lead', 'doc_type: Guide', 'platform: macOS', 'last_verified: 2026-12-05', 'review_by: 2027-03-05', 'applies_to: Macs', 'audience: admin', '---', ''];
  const fmBody = ['**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** ' + DOC_ID + ' · **Status:** Draft', '', '# ' + TITLE, '', '## Summary', '', SUMMARY_OPENING + 'a route.', '', NOT_PILOTED, ''];
  const fmDoc = [...fmHead, ...fmBody].join('\n');
  const fp = (a, b) => frontmatterAnalyze(fmDoc.replace(a, b)).problems;
  const nFm = run('frontmatter', [
    ['a clean head passes', frontmatterAnalyze(fmDoc).problems.length === 0],
    ['no frontmatter fires', has(frontmatterAnalyze(fmBody.join('\n')).problems, 'the recipe has no frontmatter')],
    ['a tenth key fires', has(fp('audience: admin', 'audience: admin\nextra: x'), 'not exactly the nine required keys')],
    ['a wrong doc_id fires', has(fp('doc_id: ' + DOC_ID, 'doc_id: RE-000'), 'doc_id differs')],
    ['a wrong status fires', has(fp('status: Draft', 'status: Approved'), 'status is not Draft')],
    ['a wrong owner fires', has(fp('owner: Intune Admin Lead', 'owner: Someone'), 'owner differs')],
    ['a wrong doc_type fires', has(fp('doc_type: Guide', 'doc_type: Runbook'), 'doc_type is not Guide')],
    ['a wrong platform fires', has(fp('platform: macOS', 'platform: iOS'), 'platform is not macOS')],
    ['a wrong audience fires', has(fp('audience: admin', 'audience: user'), 'audience is not admin')],
    ['a 91 day window fires', has(fp('review_by: 2027-03-05', 'review_by: 2027-03-06'), 'review_by minus last_verified')],
    ['a wrong visible block fires', has(fp('**Status:** Draft', '**Status:** Final'), 'the visible block')],
    ['a wrong H1 fires', has(fp('# ' + TITLE, '# Another Title'), 'expected exactly one H1')],
    ['a first H2 other than Summary fires', has(fp('## Summary', '## Overview'), 'the first H2 outside fences')],
    ['a wrong Summary opening fires', has(fp(SUMMARY_OPENING, 'This recipe yields '), 'the first line after the first H2')],
    ['a missing pilot-status blockquote fires', has(fp(NOT_PILOTED, 'Plain text.'), 'the pilot-status blockquote')],
  ]);

  // Scope cases: a synthetic baseline holds the in-scope IDs at positions 1 to 21, the CISO IDs next, then fillers.
  const fakeBase = [...SCOPE_IDS, ...CISO_IDS, 'filler_rule'];
  const rowOf = (id, route = expectedRoute(id), pilot = PILOT_CELL, n = fakeBase.indexOf(id) + 1, readBefore = 'A read') => '| ' + n + ' | `' + id + '` | ' + route + ' | ' + readBefore + ' | ' + pilot + ' |';
  const goodRows = SCOPE_IDS.map((id) => rowOf(id));
  const scopeDoc = (rows, header = SCOPE_HEADER, heading = SCOPE_HEADING) => ['# T', '', heading, '', 'Intro.', '', header, '|---|---|---|---|---|', ...rows, '', 'After.', '', '## See Also', ''].join('\n');
  const sp = (rows, header, heading) => scopeAnalyze(scopeDoc(rows, header, heading), fakeBase).problems;
  const swap = (i, row) => goodRows.map((r, k) => (k === i ? row : r));
  const wave1Id = WAVE.wave1[0];
  const nScope = run('scope', [
    ['a clean 21-row table passes', sp(goodRows).length === 0],
    ['a missing heading fires', has(sp(goodRows, SCOPE_HEADER, '## Rules'), 'heading is missing')],
    ['a wrong table header fires', has(sp(goodRows, '| # | Rule | Route | Pilot |'), 'expected one table whose header is the scope header')],
    ['a missing row fires', has(sp(goodRows.slice(1)), 'in-scope row(s), expected ' + SCOPE_ROWS)],
    ['a row with four cells fires', has(sp(swap(0, '| 1 | `' + wave1Id + '` | Wave 1 | ' + PILOT_CELL + ' |')), 'cells, expected 5')],
    ['a Rule cell without backticks fires', has(sp(swap(0, '| 1 | ' + wave1Id + ' | Wave 1 | A read | ' + PILOT_CELL + ' |')), 'the Rule cell is not one backticked rule ID')],
    ['an unknown rule ID fires', has(sp(swap(0, rowOf('zeta_rule', 'Wave 1', PILOT_CELL, 1))), 'not a rule ID of the baseline file')],
    ['a wrong # fires', has(sp(swap(1, rowOf(SCOPE_IDS[1], undefined, PILOT_CELL, 3))), 'its baseline position is')],
    ['rows out of order fire', has(sp([goodRows[1], goodRows[0], ...goodRows.slice(2)]), 'not in ascending # order')],
    ['a repeated ID fires', has(sp([...goodRows, goodRows[20]]), 'appears more than once')],
    ['a CISO row fires', has(sp([...goodRows, rowOf(CISO_IDS[0], 'Wave 2')]), 'a rule pending the CISO is in the table')],
    ['a baseline rule outside the scope list fires', has(sp(swap(20, rowOf('filler_rule', 'Manual'))), 'not a rule ID of the in-scope list')],
    ['a route outside the list fires', has(sp(swap(0, rowOf(wave1Id, 'Wave 3'))), 'not one of the closed route list')],
    ['a wave route on a never-fixed row fires', has(sp(goodRows.map((r) => (r.includes('`' + NEVER_FIX[3] + '`') ? rowOf(NEVER_FIX[3], 'Wave 1') : r))), 'a rule that is never fixed is routed to a wave')],
    ['a route the wave membership does not imply fires', has(sp(swap(0, rowOf(wave1Id, 'Wave 2'))), 'the wave membership implies')],
    ['an empty Read before cell or a read Pilot cell fires', has(sp(swap(0, rowOf(wave1Id, 'Wave 1', PILOT_CELL, 1, ''))), 'the Read before cell is empty') && has(sp(swap(0, rowOf(wave1Id, 'Wave 1', '[PILOT] read pass'))), 'the Pilot cell is not')],
    ['each widened Pilot form passes', sp(goodRows.map((r, k) => (k < 3 ? rowOf(SCOPE_IDS[k], undefined, ['passed 2026-12-07', 'failing 2026-12-07', NOT_PILOTED_CELL][k]) : r))).length === 0],
  ]);

  // Identifier cases: values built from pieces, so this file holds no GUID-shaped or serial-shaped literal.
  const guid = ['a1b2c3d4', 'e5f6', 'a7b8', 'c9d0', 'e1f2a3b4c5d6'].join('-');
  const serialLine = 'Serial number: ' + 'C02X' + 'K1ABCD';
  const nIdent = run('identifier', [
    ['clean text passes', identAnalyze('A plain line with 12345678 and abcdefghij.').length === 0],
    ['a GUID-shaped value fires', has(identAnalyze('id ' + guid), 'GUID=1')],
    ['a serial-shaped value fires', has(identAnalyze(serialLine), 'SERIAL=1')],
    ['a GUID inside a longer token stays silent', identAnalyze('x' + guid + 'x').length === 0],
  ]);

  // Recipe-text cases.
  const allPh = PLACEHOLDERS.map((p) => '`<' + p + '>`').join(' ');
  const word = 'enforc' + 'ed';
  const nText = run('recipe text', [
    ['clean text with every placeholder passes', recipeTextAnalyze('Use ' + allPh + '. The rule is documented, not in force.').length === 0],
    ['a foreign placeholder fires', has(recipeTextAnalyze(allPh + ' <TENANT_NAME>'), 'outside the placeholder set')],
    ['a missing placeholder fires', has(recipeTextAnalyze(PLACEHOLDERS.slice(1).map((p) => '<' + p + '>').join(' ')), 'never occur')],
    ['an at sign fires', has(recipeTextAnalyze(allPh + ' user' + '@' + 'example'), 'an at sign')],
    ['the past participle fires in any case', has(recipeTextAnalyze(allPh + ' The rule is ' + word.toUpperCase() + '.'), 'past participle of enforce')],
    ['a rule ID ending _enforce stays silent', recipeTextAnalyze(allPh + ' `os_sudo_log_' + 'enforce`').length === 0],
  ]);

  // Wiring cases resolve against the real recipe 23 headings.
  const nWiring = run('wiring', [
    ['a resolving fragment passes', wiringAnalyze(RECIPE, '[r](23-mac-cis-level-1-compliance.md#summary)').problems.length === 0],
    ['a dead fragment fires', has(wiringAnalyze(RECIPE, '[r](23-mac-cis-level-1-compliance.md#no-such-heading)').problems, 'does not resolve')],
    ['a missing file fires', has(wiringAnalyze(RECIPE, '[r](99-no-such-recipe.md)').problems, 'does not resolve')],
    ['one inbound link from recipe 23 passes', inboundAnalyze([['callout', RECIPE23, '[r](24-mac-cis-level-1-remediation.md)']]).length === 0],
    ['a missing inbound link fires', has(inboundAnalyze([['callout', RECIPE23, 'No link here.']]), 'holds 0 resolving link(s)')],
    ['a doubled inbound link fires', has(inboundAnalyze([['hub', HUB_FILES[0], '[a](recipes/24-mac-cis-level-1-remediation.md) [b](recipes/24-mac-cis-level-1-remediation.md)']]), 'holds 2 resolving link(s)')],
  ]);

  // Fence cases: one synthetic fence per role, then one edit each.
  const DIR_LINE = 'capture_dir="/x"\n';
  const VER_TEST = '[[ -n $cap_ver ]] || { exit 1; }\n';
  const LOCK_LINE = ': >> "$capture_dir/lock" && zmodload zsh/system && zsystem flock -t 300 -f cap_lock_fd "$capture_dir/lock" || { exit 1; }\n';
  const GUARD_IF = 'if [[ -e /etc/sudoers.d/mscp ]]; then /bin/' + GUARD_CHMOD + '; fi\n';
  const SYN = {
    'Audit file read': '#!/bin/sh\n# Audit file read: a\n/bin/ls -lOe /etc/x\n',
    'Banner read': '#!/bin/sh\n# Banner read: b\necho b\n',
    'Wave 1 fix baseline': '# Wave 1 fix baseline: w\n',
    'Wave 2 fix baseline': '# Wave 2 fix baseline: w\n',
    Override: '# Override: o\n',
    Generate: '#!/bin/sh\n# Generate: g\necho g\n',
    Prepare: '#!/bin/sh\n# Prepare: p\nprintf "%s\\n" "' + INSERTED_LINE + '"\n',
    Capture: '# Capture: c\nif [[ $EUID -ne 0 ]]; then exit 1; fi\n' + DIR_LINE + LOCK_LINE + VER_TEST + '/bin/rm -rf /x/v\nf=(/etc/x/*(N))\n/bin/cp -p $f /tmp/\n' + LOCK_FREE + '\n',
    'Wave 1 tail': '# Wave 1 tail: t\n' + TAIL_PAIR + '\nexit 0\n',
    'Wave 2 guard': '# Wave 2 guard: g\n' + GUARD_IF + 'if ! /usr/sbin/visudo -c; then /usr/sbin/visudo -c; fi\nrun_scan\nexit 0\n',
    Restore: RESTORE_SHEBANG + '\n# Restore: r\nif [[ $EUID -ne 0 ]]; then exit 1; fi\n' + DIR_LINE + 'exit 0\n',
  };
  const guardOf = (body) => ({ 'Wave 2 guard': '# Wave 2 guard: g\n' + body });
  const synDoc = (fences, lang = {}) => Object.entries(fences).map(([r, b]) => '```' + (lang[r] ?? ROLES[r]) + '\n' + b + '```').join('\n\n') + '\n';
  const fr = (patch, lang) => fenceRules(synDoc({ ...SYN, ...patch }, lang)).problems;
  const without = (role) => Object.fromEntries(Object.entries(SYN).filter(([k]) => k !== role));
  const tail = (body) => ({ 'Wave 1 tail': '# Wave 1 tail: t\n' + body });
  const nFence = run('fences', [
    ['clean synthetic fences pass', fr({}).length === 0],
    ['a fence without a role fires', has(fr({ Generate: '#!/bin/sh\necho g\n' }), 'names no role from ROLES')],
    ['a role in the wrong language fires', has(fr({}, { Capture: 'sh' }), 'opens ```sh, expected ```zsh')],
    ['a missing role fires', has(fenceRules(synDoc(without('Generate'))).problems, 'the Generate fence is found 0 times')],
    ['an sh fence without the shebang fires', has(fr({ Generate: '# Generate: g\necho g\n' }), 'does not start #!/bin/sh')],
    ['a forbidden flag fires', has(fr({ Generate: SYN.Generate + 'x ' + FORBIDDEN_FLAGS[1] + '\n' }), 'holds ' + FORBIDDEN_FLAGS[1])],
    ['a second inserted line fires', has(fr({ Capture: SYN.Capture + INSERTED_LINE + '\n' }), 'times across the fences and 1 in Prepare')],
    ['the inserted line outside Prepare fires', has(fr({ Prepare: '#!/bin/sh\n# Prepare: p\n', Generate: SYN.Generate + INSERTED_LINE + '\n' }), 'and 0 in Prepare')],
    ['a tail without the pair, with it twice or the pair in Capture fires', has(fr(tail('exit 0\n')), 'in the Wave 1 tail') && has(fr(tail(TAIL_PAIR + '\n' + TAIL_PAIR + '\nexit 0\n')), 'in the Wave 1 tail') && has(fr({ Capture: SYN.Capture + TAIL_PAIR + '\n' }), 'in the Wave 1 tail')],
    ['a tail without a final exit fires', has(fr(tail(TAIL_PAIR + '\n')), 'does not end with an explicit exit')],
    ['a capture that tests root second fires', has(fr({ Capture: '# Capture: c\nf=(/etc/x/*(N))\nif [[ $EUID -ne 0 ]]; then exit 1; fi\n' + DIR_LINE + '/bin/cp -p $f /tmp/\n' }), 'does not test EUID')],
    ['a capture without the (N) form fires', has(fr({ Capture: SYN.Capture.replace('(N)', '') }), 'lacks the (N) glob form')],
    ['a capture that sets a shell option fires', has(fr({ Capture: SYN.Capture + 'setopt NULL_GLOB\n' }), 'sets a shell option')],
    ['a capture without the version test fires', has(fr({ Capture: SYN.Capture.replace(VER_TEST, '') }), 'does not stop on an empty macOS version')],
    ['a capture that removes before the version test fires', has(fr({ Capture: SYN.Capture.replace(VER_TEST + '/bin/rm -rf /x/v\n', '/bin/rm -rf /x/v\n' + VER_TEST) }), 'does not stop on an empty macOS version')],
    ['a capture without its lock fires', has(fr({ Capture: SYN.Capture.replace(LOCK_LINE, '') }), 'does not create and take its lock')],
    ['a capture that locks a file it never creates fires', has(fr({ Capture: SYN.Capture.replace(LOCK_LINE, LOCK_LINE.replace(': >> "$capture_dir/lock" && ', '')) }), 'does not create and take its lock')],
    ['a capture that locks after its rm -rf fires', has(fr({ Capture: SYN.Capture.replace(LOCK_LINE, '').replace('/bin/rm -rf /x/v\n', '/bin/rm -rf /x/v\n' + LOCK_LINE) }), 'does not create and take its lock')],
    ['a capture that never frees its lock fires', has(fr({ Capture: SYN.Capture.replace(LOCK_FREE + '\n', '') }), 'does not create and take its lock')],
    ['a guard that holds run_fix fires', has(fr(guardOf(GUARD_IF + 'run_fix\n/usr/sbin/visudo -c\n/usr/sbin/visudo -c\nrun_scan\nexit 0\n')), 'holds run_fix')],
    ['a guard with one visudo -c fires', has(fr(guardOf(GUARD_IF + '/usr/sbin/visudo -c\nrun_scan\nexit 0\n')), 'expected at least 2')],
    ['a guard that scans twice fires', has(fr(guardOf(GUARD_IF + '/usr/sbin/visudo -c\n/usr/sbin/visudo -c\nrun_scan\nrun_scan\nexit 0\n')), 'run_scan 2 time(s)')],
    ['a guard chmod outside its existence test fires', has(fr(guardOf('/bin/' + GUARD_CHMOD + '\n/usr/sbin/visudo -c\n/usr/sbin/visudo -c\nrun_scan\nexit 0\n')), 'outside an existence test')],
    ['a guard without a final exit fires', has(fr(guardOf(GUARD_IF + '/usr/sbin/visudo -c\n/usr/sbin/visudo -c\nrun_scan\n')), 'the Wave 2 guard fence does not end with an explicit exit')],
    ['a restore without its shebang fires', has(fr({ Restore: SYN.Restore.replace(RESTORE_SHEBANG + '\n', '') }), 'does not open ' + RESTORE_SHEBANG)],
    ['a restore with another capture_dir line fires', has(fr({ Restore: SYN.Restore.replace(DIR_LINE, 'capture_dir="/y"\n') }), 'identical capture_dir= line')],
    ['a write command in a read fence fires', has(fr({ 'Audit file read': SYN['Audit file read'] + 'echo x > /tmp/y\n' }), 'the Audit file read fence holds a write command') && has(fr({ 'Banner read': SYN['Banner read'] + '/bin/launchctl disable system/x\n' }), 'the Banner read fence holds a write command')],
  ]);

  // Baseline fence cases: a synthetic saved baseline (rule to section) and routed rows.
  const bSec = { a_one: 'Auditing', a_two: 'Auditing', o_one: 'Operating System', s_one: 'System Settings', [NEVER_FIX[0]]: 'System Settings' };
  const bRouted = { 'Wave 1': ['a_one', 'a_two', 'o_one'], 'Wave 2': ['s_one'] };
  const bHead = '# R: r\nparent_values: cis_lvl1\n' + PLATFORM_BLOCK + 'profile:\n';
  const bSecText = (name, ids) => '  - section: ' + name + '\n    rules:\n' + ids.map((i) => '      - ' + i + '\n').join('');
  const goodB = [
    { lang: 'yaml', role: 'Wave 1 fix baseline', body: bHead + bSecText('Auditing', ['a_one', 'a_two']) + bSecText('Operating System', ['o_one']) },
    { lang: 'yaml', role: 'Wave 2 fix baseline', body: bHead + bSecText('System Settings', ['s_one']) },
    { lang: 'yaml', role: 'Override', body: '# Override: o\nid: system_settings_time_server_configure\nodv:\n  custom: <TIME_SERVER>\n' },
  ];
  const bp = (i, body) => baselineFenceAnalyze(goodB.map((x, k) => (k === i ? { ...x, body } : x)), bRouted, bSec);
  const nBase = run('baseline fences', [
    ['clean baseline fences pass', baselineFenceAnalyze(goodB, bRouted, bSec).length === 0],
    ['a missing rule fires', has(bp(0, bHead + bSecText('Auditing', ['a_one']) + bSecText('Operating System', ['o_one'])), 'differ from the table rows routed Wave 1')],
    ['rules out of baseline order fire', has(bp(0, bHead + bSecText('Auditing', ['a_two', 'a_one']) + bSecText('Operating System', ['o_one'])), 'differ from the table rows routed Wave 1')],
    ['a rule under another section fires', has(bp(0, bHead + bSecText('Operating System', ['a_one', 'a_two', 'o_one'])), 'sits under section')],
    ['an empty section fires', has(bp(1, bHead + bSecText('Supplemental', []) + bSecText('System Settings', ['s_one'])), 'left with no rules')],
    ['a missing parent_values fires', has(bp(1, bHead.replace('parent_values: cis_lvl1\n', '') + bSecText('System Settings', ['s_one'])), 'parent_values: cis_lvl1 or the platform block')],
    ['a never-fixed rule in a baseline fires', has(bp(1, bHead + bSecText('System Settings', ['s_one', NEVER_FIX[0]])), 'never fixed or pending the CISO')],
    ['an override with another ID fires', has(bp(2, goodB[2].body.replace('system_settings_time_server_configure', 'os_sip_enable')), 'ID is not the time server')],
    ['an override value that is not a placeholder fires', has(bp(2, goodB[2].body.replace('<TIME_SERVER>', 'time.example')), 'not one placeholder')],
  ]);

  // Behavior judge cases: synthetic observations, so FIXTURES spawns nothing.
  const goodObs = { syntax: [{ role: 'Generate', status: 0 }], cases: [{ name: 'w', wantOk: true, want: 'x', status: 0, got: 'x' }, { name: 'r', wantOk: false, want: null, status: 1, got: null }] };
  const nBehavior = run('behavior', [
    ['good observations stay silent', behaviorJudge(goodObs).length === 0],
    ['a failing sh -n fires', has(behaviorJudge({ ...goodObs, syntax: [{ role: 'Generate', status: 2 }] }), 'sh -n failed')],
    ['a refused case that wrote a copy fires', has(behaviorJudge({ ...goodObs, cases: [goodObs.cases[0], { ...goodObs.cases[1], got: 'x' }] }), 'did not hold')],
  ]);

  // ZSH verdict cases (D-37): absent zsh and root are named skips, never a pass.
  const zGood = { hasZsh: true, euid: '501', syntax: ZSH_ROLES.map((role) => ({ role, status: 0 })), prepared: 0, run: { status: 1, stdout: '', stderr: 'capture: this script ' + ROOT_MESSAGE } };
  const zv = (o) => zshVerdict(o);
  const nZsh = run('zsh', [
    ['absent zsh is a SKIP naming D-37', zv({ hasZsh: false }).state === 'skip' && zv({ hasZsh: false }).detail.includes('D-37')],
    ['a root process is a SKIP naming D-37', zv({ hasZsh: true, euid: '0' }).state === 'skip' && zv({ hasZsh: true, euid: '0' }).detail.includes('D-37')],
    ['a zsh -n failure fires', zv({ ...zGood, syntax: [{ role: 'Capture', status: 1 }] }).state === 'fail' && has(zv({ ...zGood, syntax: [{ role: 'Capture', status: 1 }] }).problems, 'zsh -n failed')],
    ['a synthetic run that reaches run_fix fires', has(zv({ ...zGood, run: { ...zGood.run, stdout: MARKER } }).problems ?? [], 'did not stop at the capture')],
    ['good observations pass', zv(zGood).state === 'pass'],
  ]);

  // Decision block cases: nine synthetic Case 2 blocks built from BLOCKS, then one edit each.
  const dBlock = ([sub, n], header = CASE2_HEADER, blank = true, sep = true) => ['> **Ask the admin:** Q ' + sub + '?', ...(blank ? [''] : []), header, ...(sep ? ['|---|---|---|'] : []), ...Array.from({ length: n }, (_, k) => '| o' + k + ' | w | r |'), ''];
  const dDoc = (list) => ['# T', '', ...list.flat()].join('\n');
  const goodD = BLOCKS.map((b) => dBlock(b));
  const dp = (list) => decisionAnalyze(dDoc(list)).problems;
  const dSwap = (i, blk) => goodD.map((b, k) => (k === i ? blk : b));
  const nDecision = run('decision blocks', [
    ['nine clean blocks pass', dp(goodD).length === 0],
    ['a lead-in without the blank line fires', has(dp(dSwap(0, dBlock(BLOCKS[0], CASE2_HEADER, false))), 'the line after the lead-in is not blank')],
    ['a Case 1 block fires', has(dp(dSwap(1, dBlock(BLOCKS[1], '| Option | When to choose | Consequence if wrong | Branch |'))), 'no Case 2 table follows')],
    ['a table without its separator row fires', has(dp(dSwap(2, dBlock(BLOCKS[2], CASE2_HEADER, true, false))), 'the header row has no separator row')],
    ['a missing block fires', has(dp(goodD.slice(1)), 'matches 0 block(s), expected 1')],
    ['a tenth block fires', has(dp([...goodD, dBlock(['an extra question', 2])]), 'matches no entry of BLOCKS')],
    ['a wrong option count fires', has(dp(dSwap(7, dBlock([BLOCKS[7][0], BLOCKS[7][1] - 1]))), 'option rows, expected ' + BLOCKS[7][1])],
    ['a lead-in inside a fence is not counted', decisionAnalyze(['```', ...goodD.flat(), '```'].join('\n')).count === 0],
  ]);

  // Pilot Choices cases: synthetic blocks whose option names carry fakeBase row numbers, then one edit each.
  const nOf = (id) => fakeBase.indexOf(id) + 1;
  const pOpts = [
    ['All 12 wave 1 rules', 'Wave 1 without the six audit rules, a', 'All 12 rules, kept'],
    ['Row ' + nOf(WAVE.wave1Desktop[0]) + ' joins wave 1 for every Mac', 'Row ' + nOf(WAVE.wave1Desktop[0]) + ' joins, and some opt out', 'It stays out'],
    ['Every run', 'Only when absent'],
    ['Take row ' + nOf('os_sudo_timeout_configure') + ', the sudo timeout', 'Take row ' + nOf('os_sudo_log_enforce') + ', sudo logging', 'Take row ' + nOf('os_home_folders_secure') + ', secure home folders', 'Take row ' + nOf('os_unlock_active_user_session_disable') + ', screen unlock', 'Take none'],
    ['Take row ' + nOf('system_settings_system_wide_preferences_configure'), 'Leave it out'],
    ["CIS's `0`", 'Another value through an override', 'Another value plus an `exception` row'],
    ['Single-user Macs only', 'Shared Macs opt out', 'Shared Macs take an exemption'],
    ['(a)', '(b)', '(c)'],
    ['Assign', 'Tailor', 'Record an `exception` row'],
  ];
  const pChoice = [pOpts[0][0], pOpts[1][0], pOpts[2][0], pOpts[3].slice(0, 3).join('; '), pOpts[4][0], pOpts[5][0], pOpts[6][0], pOpts[7][0], pOpts[8][1]];
  const nums = (ids) => ids.map(nOf).join(', ');
  const pW1 = nums([...WAVE.wave1, ...WAVE.wave1Desktop]);
  // The pilot's wave 2 list (22, 44, 45, 92) predates row 50, so the fixtures leave row 50 out of the taken rows.
  const W2_PILOT = WAVE.wave2.filter((id) => id !== 'os_unlock_active_user_session_disable');
  const pW2 = nums(W2_PILOT);
  const pRow = (k, choice = pChoice[k], date = '2026-12-06') => '| Q ' + BLOCKS[k][0] + '? | ' + choice + ' | ' + date + ' |';
  const pRows = BLOCKS.map((_, k) => pRow(k));
  const pDoc = (rows = pRows, w1 = pW1, w2 = pW2, heading = PILOT_HEADING, header = PILOT_HEADER) => ['# T', '', heading, '', 'Intro.', '', header, '|---|---|---|', ...rows, '', '**Pilot wave 1 rules:** ' + w1, '', '**Pilot wave 2 rules:** ' + w2, '', '### Step 3: Next', ''].join('\n');
  const pp = (doc) => pilotAnalyze(doc, fakeBase, pOpts).problems;
  const pSwap = (k, row) => pRows.map((r, i) => (i === k ? row : r));
  const declined = ['# T', '', PILOT_HEADING, '', "Checkpoint 1 was declined on 2026-12-06, so the route hasn't run and every row stays `[PILOT]`.", '', '### Step 3: Next', ''].join('\n');
  const nPilot = run('pilot choices', [
    ['a clean answered section passes', pp(pDoc()).length === 0 && pilotAnalyze(pDoc(), fakeBase, pOpts).pilot.wave1.length === 13],
    ['the declined sentence passes with no lists', pp(declined).length === 0 && pilotAnalyze(declined, fakeBase, pOpts).pilot === null],
    ['a missing heading fires', has(pp(pDoc(pRows, pW1, pW2, '### Choices')), 'heading occurs 0 time(s)')],
    ['neither form fires', has(pp(pDoc(pRows, pW1, pW2, PILOT_HEADING, '| Question | Choice |')), 'neither the choices table nor the declined sentence')],
    ['a missing table row fires', has(pp(pDoc(pRows.slice(0, 8))), 'table has 8 row(s), expected 9')],
    ['a wrong Question cell fires', has(pp(pDoc(pSwap(2, '| Q other? | ' + pChoice[2] + ' | 2026-12-06 |'))), 'the Question cell does not hold')],
    ['a Choice that is no option name fires', has(pp(pDoc(pSwap(6, pRow(6, 'Every Mac')))), 'the Choice cell is not an option name')],
    ['a bad Date cell fires', has(pp(pDoc(pSwap(0, pRow(0, pChoice[0], 'today')))), 'the Date cell is not a YYYY-MM-DD date')],
    ['"not asked" while row 45 is taken fires', has(pp(pDoc(pSwap(5, pRow(5, 'not asked')))), '"not asked" fits the sudo timeout row only')],
    ['a missing wave 2 line fires', has(pp(pDoc(pRows, pW1, '22 and 44')), 'Pilot wave 2 rules:** line occurs 0 time(s)')],
    ['a pilot list holding row 17 of the grill tree (the banner rule) fires', has(pp(pDoc(pRows, pW1 + ', ' + nOf(NEVER_FIX[0]))), NEVER_FIX[0] + ' is never fixed or pending the CISO')],
    ['a pilot list holding a CISO row fires', has(pp(pDoc(pRows, pW1, pW2 + ', ' + nOf(CISO_IDS[0]))), CISO_IDS[0] + ' is never fixed or pending the CISO')],
    ['a wave 2 row in the wave 1 list fires', has(pp(pDoc(pRows, pW1 + ', ' + nOf(WAVE.wave2[0]))), WAVE.wave2[0] + ' is not a rule of the documented wave 1')],
    ['a wave 1 list that disagrees with item 2 fires', has(pp(pDoc(pSwap(1, pRow(1, pOpts[1][2])))), 'pilot wave 1: the list differs')],
    ['a wave 2 list that disagrees with the sudo exception fires', has(pp(pDoc(pSwap(5, pRow(5, pOpts[5][2])))), 'pilot wave 2: the list differs')],
    ['dropped audit rules and a declined row 92 pass with the shorter lists', pp(pDoc(pSwap(0, pRow(0, pOpts[0][1])).map((r, i) => (i === 4 ? pRow(4, pOpts[4][1]) : r)), nums([...WAVE.wave1.filter((id) => !id.startsWith('audit_')), ...WAVE.wave1Desktop]), nums(W2_PILOT.filter((id) => id !== 'system_settings_system_wide_preferences_configure')))).length === 0],
  ]);

  // Wave 1 Pilot Reading cases: a synthetic reading over three pilot wave 1 rows and one other row, then one edit each.
  const rW1 = ['w_a', 'w_b', 'w_c'];
  const rCells = { w_a: 'passed 2026-12-07', w_b: 'passed 2026-12-07', w_c: 'failing 2026-12-07', o_x: NOT_PILOTED_CELL };
  const rLines = { before: '- **Before the fix:** `rules=9 fail=5`, read first.', after: '- **After one restart:** `rules=9 fail=5`, read last.', moved: '- **Moved to passing (1):** `w_a`', newly: '- **Newly failing (1):** `n_z`, for another reason.', still: '- **Still failing (5):** `w_c`, `o_x`, `n_z`, `c_1` and `c_2`.' };
  const rDoc = (patch = {}, heading = READING_HEADING) => ['# T', '', heading, '', 'Intro.', '', ...Object.values({ ...rLines, ...patch }).filter((l) => l !== null), '', '### Step 8: Next', ''].join('\n');
  const rdp = (patch, cells = rCells, heading) => readingAnalyze(rDoc(patch, heading), cells, rW1);
  const unread = Object.fromEntries(Object.keys(rCells).map((id) => [id, PILOT_CELL]));
  const hasnt = ['# T', '', READING_HEADING, '', "The wave 1 pilot hasn't run, because checkpoint 3 (wave 1) was declined on 2026-12-07.", '', '### Step 8: Next', ''].join('\n');
  const r2Cells = { ...rCells, v_a: 'passed 2026-12-07' };
  const r2Lines = { before: '- **Before the fix:** `rules=9 fail=5`, read first.', after: '- **After one restart:** `rules=9 fail=4`, read last.', moved: '- **Moved to passing (1):** `v_a`', newly: '- **Newly failing (0):** none.', still: '- **Still failing (4):** `w_c`, `o_x`, `c_1` and `c_2`.' };
  const hasnt2 = ['# T', '', READING_HEADING_2, '', "The wave 2 pilot wasn't chosen, because checkpoint 1 took no wave 2 row on 2026-12-06.", '', '### Step 8: Next', ''].join('\n');
  const nReading = run('pilot reading', [
    ['a clean reading passes', rdp({}).length === 0],
    ["the hasn't-run sentence with every cell unread passes", readingAnalyze(hasnt, unread, rW1).length === 0],
    ['a missing heading fires', has(rdp({}, rCells, '### Reading'), 'heading occurs 0 time(s)')],
    ["the hasn't-run sentence with a read cell fires", has(readingAnalyze(hasnt, rCells, rW1), 'has not run, but 4 Pilot cell(s)')],
    ['a missing after line fires', has(rdp({ after: null }), 'a well-formed after line occurs 0 time(s)')],
    ['a stated count that differs from the listed IDs fires', has(rdp({ moved: '- **Moved to passing (2):** `w_a`' }), 'the moved line states 2 but lists 1')],
    ['an after count that disagrees fires', has(rdp({ after: '- **After one restart:** `rules=9 fail=6`' }), 'differs from before fail=5')],
    ['a still list shorter than the after count fires', has(rdp({ still: '- **Still failing (4):** `w_c`, `o_x`, `n_z` and `c_1`.' }), 'the still line lists 4 rule ID(s), and after fail= reads 5')],
    ['a moved rule whose cell reads failing fires', has(rdp({ moved: '- **Moved to passing (1):** `w_c`' }), 'moved rule w_c is not')],
    ['a pilot wave 1 cell that disagrees with the still line fires', has(rdp({}, { ...rCells, w_b: 'failing 2026-12-07' }), 'w_b: the Pilot cell of a pilot wave 1 row does not read passed')],
    ['a passed cell on an unpiloted row fires', has(rdp({}, { ...rCells, o_x: 'passed 2026-12-07' }), 'o_x: outside the pilot wave lists')],
    // 161.13-10: a Wave 2 Pilot Reading over one pilot wave 2 row, beside the wave 1 rows that its own reading leaves alone.
    ['a clean wave 2 reading passes', readingAnalyze(rDoc(r2Lines, READING_HEADING_2), r2Cells, ['v_a'], { n: 2, other: rW1 }).length === 0],
    ['a passed wave 2 row passes the wave 1 reading only when the wave 2 list holds it', readingAnalyze(rDoc(), r2Cells, rW1, { other: ['v_a'] }).length === 0 && has(rdp({}, r2Cells), 'v_a: outside the pilot wave lists')],
    ['a missing wave 2 heading fires', has(readingAnalyze(rDoc(r2Lines), r2Cells, ['v_a'], { n: 2, other: rW1 }), 'the "' + READING_HEADING_2 + '" heading occurs 0 time(s)')],
    ["wave 2's wasn't-chosen sentence with its rows not piloted passes", readingAnalyze(hasnt2, rCells, ['o_x'], { n: 2, other: rW1 }).length === 0],
    ["wave 2's hasn't-run sentence with a passed wave 2 row fires", has(readingAnalyze(hasnt2.replace("wasn't chosen", "hasn't run"), r2Cells, ['v_a'], { n: 2, other: rW1 }), 'wave 2 pilot has not run, but 1 Pilot cell(s) read passed or failing')],
  ]);

  // Rollout cases (161.13-10): three synthetic baseline rows; row 2 failed its pilot, so no rollout line may list it.
  const oBase = ['o_1', 'o_2', 'o_3'];
  const oPilot = { wave1: ['o_1', 'o_2'], wave2: ['o_3'] };
  const oCells = { o_1: 'passed 2026-12-07', o_2: 'failing 2026-12-07', o_3: 'passed 2026-12-07' };
  const oLines = { w1: '- **Wave 1 script:** 1 rule (rows 1), assigned.', w2: '- **Wave 2 script:** 1 rule (rows 3), assigned.', fleet: ROLLOUT_FLEET };
  const oDoc = (patch = {}, before = '### Step 8: Widen') => ['# T', '', before, '', 'Text.', '', ROLLOUT_HEADING, '', ...Object.values({ ...oLines, ...patch }).filter((l) => l !== null), '', '## Next', ''].join('\n');
  const op = (patch, before) => rolloutAnalyze(oDoc(patch, before), oCells, oBase, oPilot);
  const nRollout = run('rollout', [
    ['a clean rollout record passes', op({}).length === 0],
    ["the hasn't-happened sentence passes", op({ w1: null, w2: null, fleet: "The rollout hasn't happened, because checkpoint 4 was declined on 2026-12-07." }).length === 0],
    ['a missing heading fires', has(rolloutAnalyze(oDoc().replace(ROLLOUT_HEADING, '### Other'), oCells, oBase, oPilot), 'heading occurs 0 time(s)')],
    ['a heading after Step 7 fires', has(op({}, '### Step 7: Read'), 'does not follow Step 8')],
    ['a record with no wave script line fires', has(op({ w1: null, w2: null }), 'neither the hasn\'t-happened sentence nor a wave script line')],
    ['a stated rule count that differs from the rows fires', has(op({ w1: '- **Wave 1 script:** 2 rules (rows 1), assigned.' }), 'states 2 rules but lists 1')],
    ['a failing pilot row in a rollout line fires', has(op({ w1: '- **Wave 1 script:** 2 rules (rows 1, 2), assigned.' }), 'o_2 is not a pilot wave 1 row')],
    ['a missing fleet sentence fires', has(op({ fleet: null }), 'lacks "' + ROLLOUT_FLEET + '"')],
    ['a route called in force fires', has(op({ extra: 'The route is in force.' }), 'calls the route in force')],
    // The build-group record makes a row that the pilot didn't hold count as piloted, and a row outside both stays refused.
    ['a build-group row outside the pilot list fires without the record', has(rolloutAnalyze(oDoc({ w2: '- **Wave 2 script:** 2 rules (rows 2, 3), assigned.' }), { ...oCells, o_2: 'passed 2026-12-13' }, oBase, oPilot), 'o_2 is not a pilot wave 2 row')],
    ['a build-group row listed in the record passes, and a row outside the record still fires', (() => {
      const rec = '**Build-group wave 2 rows:** 2, 3';
      const ids = buildGroupRows(rec, oBase);
      const pl = { ...oPilot, wave2: [...oPilot.wave2, ...ids] };
      const cells = { ...oCells, o_2: 'passed 2026-12-13' };
      const doc = (w2) => oDoc({ w2 });
      return ids.join() === 'o_2,o_3' && rolloutAnalyze(doc('- **Wave 2 script:** 2 rules (rows 2, 3), assigned.'), cells, oBase, pl).length === 0 && has(rolloutAnalyze(doc('- **Wave 2 script:** 2 rules (rows 1, 3), assigned.'), cells, oBase, pl), 'o_1 is not a pilot wave 2 row') && buildGroupRows(rec + '\n' + rec, oBase).length === 0;
    })()],
    ['the build-group rows line equal to BUILD_ROWS passes, and a dropped row fires', buildRowsProblems('**Build-group wave 2 rows:** ' + BUILD_ROWS.join(', ')).length === 0 && has(buildRowsProblems('**Build-group wave 2 rows:** 22, 44, 45, 92'), 'lists 22, 44, 45, 92, not')],
  ]);

  const counts = nReg + ' registry, ' + nFm + ' frontmatter, ' + nScope + ' scope, ' + nIdent + ' identifier, ' + nText + ' recipe-text, ' + nWiring + ' wiring, ' + nFence + ' fence, ' + nBase + ' baseline-fence, ' + nBehavior + ' behavior, ' + nZsh + ' zsh, ' + nDecision + ' decision-block, ' + nPilot + ' pilot-choices, ' + nReading + ' pilot-reading and ' + nRollout + ' rollout cases';
  if (nReg !== EXPECT_REGISTRY || nFm !== EXPECT_FRONTMATTER || nScope !== EXPECT_SCOPE || nIdent !== EXPECT_IDENT || nText !== EXPECT_TEXT || nWiring !== EXPECT_WIRING || nFence !== EXPECT_FENCE || nBase !== EXPECT_BASE || nBehavior !== EXPECT_BEHAVIOR || nZsh !== EXPECT_ZSH || nDecision !== EXPECT_DECISION || nPilot !== EXPECT_PILOT || nReading !== EXPECT_READING || nRollout !== EXPECT_ROLLOUT) failed.push('the case counts differ from the expected counts (' + counts + ')');
  return failed.length ? bad(failed) : ok(counts + ' fire or stay silent as required');
});

// ── V-161.13-REGISTRY ─────────────────────────────────────────────────────────────────────────
check('V-161.13-REGISTRY', () => {
  const src = { reg: readFile(RE_INDEX), map: readFile(FILENAME_MAP), mapSrc: readFile(MAP_SCRIPT), bundleSrc: readFile(BUNDLE_SCRIPT) };
  if (Object.values(src).some((v) => v === null)) return bad(['registry, filename map or pipeline script missing']);
  const r = registryAnalyze(src);
  return r.problems.length ? bad(r.problems) : ok(r.detail);
});

// ── V-161.13-FRONTMATTER-SUMMARY ──────────────────────────────────────────────────────────────
check('V-161.13-FRONTMATTER-SUMMARY', () => {
  const text = recipeText();
  if (text === null) return bad([RECIPE + ' missing']);
  const r = frontmatterAnalyze(text);
  return r.problems.length ? bad(r.problems) : ok(DOC_ID + ' nine keys, window ' + r.days + ' days; visible block, H1, Summary and blockquote hold');
});

// ── V-161.13-SCOPE ────────────────────────────────────────────────────────────────────────────
check('V-161.13-SCOPE', () => {
  const p12 = phaseDir(BASELINE_PHASE);
  if (!p12.dir) return bad([p12.missing]);
  const base = readFile(p12.dir + '/' + BASELINE_FILE);
  if (base === null) return bad([p12.dir + '/' + BASELINE_FILE + ' missing']);
  const baselineIds = baselineIdsOf(base);
  if (baselineIds.length !== BASELINE_COUNT) return bad(['the baseline file holds ' + baselineIds.length + ' rule IDs, expected ' + BASELINE_COUNT]);
  const text = recipeText();
  if (text === null) return bad([RECIPE + ' missing']);
  const r = scopeAnalyze(text, baselineIds);
  const b = baselineFenceAnalyze(fenceRules(text).fences, r.byRoute, sectionsOf(base));
  const pc = pilotAnalyze(text, baselineIds, decisionAnalyze(text).options);
  WAVE.pilot = pc.pilot;
  const [w1, w2] = WAVE.pilot ? [WAVE.pilot.wave1, WAVE.pilot.wave2] : [[], []];
  const bg = buildGroupRows(text, baselineIds);
  const bgOnly = bg.filter((id) => !w1.includes(id) && !w2.includes(id));
  const rd = [...readingAnalyze(text, r.cells, w1, { other: [...w2, ...bgOnly] }), ...readingAnalyze(text, r.cells, w2, { n: 2, other: [...w1, ...bgOnly] }), ...rolloutAnalyze(text, r.cells, baselineIds, { ...WAVE.pilot, wave2: [...WAVE.pilot.wave2, ...bgOnly] })];
  rd.push(...buildRowsProblems(text));
  if (r.problems.length || b.length || pc.problems.length || rd.length) return bad([...r.problems, ...b, ...pc.problems, ...rd]);
  const pilotNote = WAVE.pilot ? 'the Pilot Choices table holds nine rows, and the pilot lists (wave 1 ' + WAVE.pilot.wave1.length + ', wave 2 ' + WAVE.pilot.wave2.length + ' rules) equal the waves the choices imply' : 'Pilot Choices reads checkpoint 1 as declined';
  return ok(r.rows + ' rows of ' + baselineIds.length + ' baseline IDs at their positions; routes ' + ROUTES.map((k) => k + ' ' + r.routes[k]).join(', ') + '; Pilot cells passed ' + Object.values(r.cells).filter((c) => c.startsWith('passed ')).length + ', failing ' + Object.values(r.cells).filter((c) => c.startsWith('failing ')).length + ', not piloted ' + Object.values(r.cells).filter((c) => c === NOT_PILOTED_CELL).length + ', not read ' + Object.values(r.cells).filter((c) => c === PILOT_CELL).length + ', and the Wave 1 and Wave 2 Pilot Readings agree with them; the Rollout record after Step 8 lists only passed pilot rows; no CISO rule; no never-fixed rule on a wave; the two baseline fences equal the Wave 1 and Wave 2 rows under the saved sections with parent_values and platform kept and no empty section; the override ID and placeholder hold; ' + pilotNote);
});

// ── V-161.13-NOSECRETS ────────────────────────────────────────────────────────────────────────
check('V-161.13-NOSECRETS', () => {
  const p = phaseDir(PHASE_NAME);
  if (!p.dir) return bad([p.missing]);
  const phaseAbs = join(ROOT, p.dir);
  const files = walk(phaseAbs, []).filter((f) => !SKIP_DIRS.has(relative(phaseAbs, f).split(/[\\/]/)[0]) && !SKIP_EXT.has(extname(f).toLowerCase()));
  const text = recipeText();
  if (text === null) return bad([RECIPE + ' missing']);
  const failures = [];
  const hit = identAnalyze(text);
  if (hit.length) failures.push(RECIPE + ' ' + hit.join(', '));
  for (const f of files) {
    const h = identAnalyze(decode(readFileSync(f)));
    if (h.length) failures.push(rel(f) + ' ' + h.join(', '));
  }
  for (const k of recipeTextAnalyze(text)) failures.push(RECIPE + ': ' + k);
  if (failures.length) return bad(failures);
  return ok('GUID 0, SERIAL 0 across recipe 24 and ' + files.length + ' phase files; the four placeholders only, each present; no at sign; no past participle of enforce');
});

// ── V-161.13-WIRING ───────────────────────────────────────────────────────────────────────────
check('V-161.13-WIRING', () => {
  const text = recipeText();
  if (text === null) return bad([RECIPE + ' missing']);
  const r = wiringAnalyze(RECIPE, text);
  if (r.problems.length) return bad(r.problems);
  if (r.nRel === 0) return bad([RECIPE + ' holds no relative link']);
  const r23 = readFile(RECIPE23);
  const hubs = HUB_FILES.map((h) => [h, readFile(h)]);
  if (r23 === null || hubs.some(([, b]) => b === null)) return bad(['recipe 23 or a hub file missing']);
  const reg = recipe23Regions(r23);
  const inbound = inboundAnalyze([[RECIPE23 + ' callout row', RECIPE23, reg.callout], [RECIPE23 + ' See Also', RECIPE23, reg.seeAlso], ...hubs.map(([h, b]) => [h, h, b])]);
  if (inbound.length) return bad(inbound);
  return ok(r.nRel + ' relative links resolve, ' + r.nAnchored + ' of them anchored; 4 inbound links (recipe 23 callout row and See Also, ' + HUB_FILES.length + ' hubs) each hold once');
});

// ── V-161.13-FENCES ───────────────────────────────────────────────────────────────────────────
check('V-161.13-FENCES', () => {
  const text = recipeText();
  if (text === null) return bad([RECIPE + ' missing']);
  const r = fenceRules(text);
  if (r.problems.length) return bad(r.problems);
  const obs = fenceObserve(r.fences, r.byRole);
  const p = behaviorJudge(obs);
  if (p.length) return bad(p);
  return ok(r.fences.length + ' fences, each with one role in its language; sh -n ' + obs.syntax.length + ' of ' + obs.syntax.length + '; no fence holds ' + FORBIDDEN_FLAGS.join(' or ') + '; "' + INSERTED_LINE + '" once, in Prepare; "' + TAIL_PAIR + '" once, in the Wave 1 tail; the capture and restore test root first and share one capture_dir line; the capture stops on an empty version before its rm -rf; the guard holds no run_fix, two visudo -c, one run_scan and a guarded chmod; the read fences write nothing; ' + obs.cases.length + ' Prepare behavior cases hold');
});

// ── V-161.13-ZSH ──────────────────────────────────────────────────────────────────────────────
check('V-161.13-ZSH', () => {
  const text = recipeText();
  if (text === null) return bad([RECIPE + ' missing']);
  const r = fenceRules(text);
  if (r.problems.length) return bad(['the fence rules fail, see V-161.13-FENCES']);
  const v = zshVerdict(zshObserve(r.byRole));
  if (v.state === 'skip') return { skip: true, detail: v.detail };
  return v.state === 'pass' ? ok(v.detail) : bad(v.problems);
});

// ── V-161.13-DECISIONBLOCK ────────────────────────────────────────────────────────────────────
check('V-161.13-DECISIONBLOCK', () => {
  const text = recipeText();
  if (text === null) return bad([RECIPE + ' missing']);
  const r = decisionAnalyze(text);
  return r.problems.length ? bad(r.problems) : ok(r.count + ' Case 2 blocks, each matching one BLOCKS entry with its option count (' + BLOCKS.map(([, n]) => n).join(', ') + ')');
});

// ── Run ───────────────────────────────────────────────────────────────────────────────────────
let pass = 0, fail = 0, skip = 0;
for (const { id, fn } of CHECKS) {
  let r;
  try { r = fn(); } catch (e) { r = { pass: false, detail: 'threw: ' + e.message }; }
  if (r.skip) skip++; else if (r.pass) pass++; else fail++;
  console.log((r.skip ? 'SKIP' : r.pass ? 'PASS' : 'FAIL') + '  ' + id + ': ' + r.detail);
}
console.log('Result: ' + pass + ' PASS, ' + fail + ' FAIL, ' + skip + ' SKIPPED');
process.exit(fail > 0 ? 1 : 0);
