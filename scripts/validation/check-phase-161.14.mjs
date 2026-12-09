#!/usr/bin/env node
// check-phase-161.14.mjs -- Phase 161.14 structural leaf (recipe 23's password-policy decision aligned with the domain
// password GPO, the CISO deviation questions, and the 161.13 hand-off to recipes 23 and 24)
//
// Standalone and hand-written, in the shape of check-phase-161.12.mjs and check-phase-161.13.mjs. STRUCTURAL ONLY: it says
// nothing about whether the prose is true. Node built-ins only. It pins no line number and no file length.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.14' to CHAIN_EXTRA, never the number: decimal members
// are strings because 161.10 === 161.1 in JavaScript, and the chain builds the file name from the member.
//
// The repository is public. No committed file may print a value or a setting state of the organization's domain GPO
// (D-01, G1 to G3), so the document rules below test structure and the absence of numbers, never a value.
//
// Checks, in run order:
//   V-161.14-FIXTURES       synthetic cases: every rule below fires or stays silent as designed (EXPECT_* counts)
//   V-161.14-MAPPING        block 1 opens with the GPO option; one mapping table keyed by Windows setting name, each Domain
//                           GPO cell its RA-3 phrase, no digit or number word in any cell, the conditional complexity clauses,
//                           the duration, reset-counter, minimum-age and reversible-encryption rows; guide 03's link line
//   V-161.14-NODIGIT        over recipes 23 and 24 and guide 03: no sentence that names the GPO, and no relation sentence,
//                           holds a digit or a number word after the allowlist; the barred lifetime phrase appears nowhere
//   V-161.14-DELAY          one recipe 23 unit opens with the GPO-matched lockout lead and holds both delay branches, the
//                           out-of-range branch and [PILOT], with no relation phrase
//   V-161.14-DECISIONBLOCK  the six pinned blocks inside ### Password policy, in order, each Case 2 with its row count, one
//                           default row each, every lead-in under LEAD_MAX characters
//   V-161.14-REGISTER       the sudo timeout row between the history row and the unlock row under Needs a decision, its CIS
//                           item, kind and resolving link; the Exceptions paragraph names it; the stale pilot phrase is gone
//                           from the callout row and See Also; recipe 24's banner once and its stale row 45 clause gone
//   V-161.14-NOSECRETS      GUID-shaped and serial-shaped counts over the phase directory except sources/
//   V-161.14-PRIVATE        the private-needle check over the three documents, the three planning files (ROADMAP, STATE,
//                           REQUIREMENTS), the phase directory except sources/ and this leaf; a missing one FAILs by name; a
//                           named SKIP when the environment variable AUTOPILOT_GPO_NEEDLES is unset or empty (CI)
//
// Text model (RA-4): units outside fences are table cells, list items, paragraphs, blockquotes and headings; whitespace is
// collapsed and links are reduced to their text; units split into sentences on terminal punctuation, never after e.g., i.e.,
// vs. or etc. Allowlisted spans (ALLOW_PHRASES, every claim-ledger quote, then the ALLOW forms) are masked with same-length
// filler, longest first, before the split. A sentence is selected by GPO_RE or RELATION_RE on its original text; digits and
// number words are tested on its masked text, so a value written after a clause is still seen.
//
// Limit (RA-4): a sentence that says only "your threshold" or "your maximum age" names the GPO without matching GPO_RE, so
// the public rule doesn't scan it; the diff guard and the private check are the backstop.
//
// Private needle file (RA-8; owner-private, outside the repository, its path in AUTOPILOT_GPO_NEEDLES): UTF-8 text (a UTF-16
// byte order mark or a NUL byte makes the file malformed), "#" starts a comment, blank lines are ignored. A record line is a case-insensitive regex source naming one setting's words, a
// TAB, then comma-separated needle tokens. A line "allow<TAB><hex>" exempts the one unit whose hash --locate printed, and is
// added only on the owner's word. Units: in markdown, each table row whole, each fenced line, and each sentence of every
// other unit; in other files, each physical line. After the masks above plus the planning forms (PLANNING), a unit is a hit
// when a record's regex matches its original text and one of that record's needles equals a token sequence of its masked
// text. "If your ..." sentences are never skipped whole. The leaf never prints a needle, a record, the file's path or any
// unit text: counts, relative repository paths, line numbers and unit hashes only.
//
// Usage:
//   node scripts/validation/check-phase-161.14.mjs [--locate]   the checks; --locate adds path:line hash=<hex> per PRIVATE hit
//   node scripts/validation/check-phase-161.14.mjs --staged [--locate]
//       the matcher over the added lines of the staged diff, then the D-23 diff-guard review list (path:line only)
//   node scripts/validation/check-phase-161.14.mjs --range <a..b | revisions with ^x or --not> [--locate]
//       the matcher over every added line of git log -p over those revisions, each merge diffed against its first parent
//       (RA-13), over every commit message in them, line by line and whole (T-161.14-18), and over the message of each
//       annotated tag named by its full object name; files git treats as binary are not scanned; revisions are non-dash
//       arguments, --not and --remotes=<remote>, and one must exclude history
// Exit code: checks, 0 if no check FAILs (a SKIP is not a failure), else 1. Modes: 0 clean (guard candidates are a review
// list), 1 on a hit or an unusable needle file, 2 with AUTOPILOT_GPO_NEEDLES unset or empty.

import { readFileSync, existsSync, readdirSync, statSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// A file is UTF-16LE when it starts with the FF FE byte order mark, else UTF-8.
function decode(buf) {
  return buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8');
}
function readFile(rel) {
  const abs = join(ROOT, rel);
  return existsSync(abs) ? decode(readFileSync(abs)).replace(/\r\n/g, '\n') : null;
}

// ── Config ────────────────────────────────────────────────────────────────────────────────────
const RECIPE23 = 'docs/recipes/23-mac-cis-level-1-compliance.md';
const RECIPE24 = 'docs/recipes/24-mac-cis-level-1-remediation.md';
const GUIDE03 = 'docs/admin-setup-macos/03-configuration-profiles.md';
const DOCS = [RECIPE23, RECIPE24, GUIDE03];
const LEAF = 'scripts/validation/check-phase-161.14.mjs';
const NEEDLES_ENV = 'AUTOPILOT_GPO_NEEDLES';
const LEDGER_FILE = '161.14-CLAIM-LEDGER.md';
const ARGV = process.argv.slice(2);
const LOCATE = ARGV.includes('--locate');

// Phase 167 archives phase directories, so the directory is resolved at run time from two places, by the FULL name.
const PHASE_NAME = '161.14-macos-local-password-policy-aligned-with-the-windows-domain';
const PHASE_ROOTS = ['.planning/phases', '.planning/milestones/v1.23-phases'];
function phaseDir() {
  const candidates = PHASE_ROOTS.map((r) => r + '/' + PHASE_NAME);
  return { dir: candidates.find((d) => existsSync(join(ROOT, d))) ?? null, missing: 'phase directory not found at either ' + candidates.join(' or ') };
}

// ── Contract constants (D-21; 161.14-02 writes the documents to these exact strings) ──────────
const SECTION = '### Password policy';
const MAP_HEADER = '| Windows setting | Domain GPO | Apple key | Note |';
// The closed Domain GPO cell set (RA-3).
const FALLS = "your GPO's value; falls short of the CIS value";
const MEETS = "your GPO's value; meets the CIS value";
const NO_KEY = 'no Apple key';
const NO_CIS = 'no CIS value';
const PHRASES = [FALLS, MEETS, NO_KEY, NO_CIS];
// The nine Windows setting names (NAME_RES sources, matched case-insensitively with flexible whitespace) and the Domain GPO
// phrase RA-3 assigns to each row. The complexity source accepts the Microsoft page's two spellings.
const SETTINGS = [
  { tag: 'threshold', src: 'account\\s+lockout\\s+threshold', cell: FALLS },
  { tag: 'minLength', src: 'minimum\\s+password\\s+length', cell: FALLS },
  { tag: 'history', src: 'enforce\\s+password\\s+history', cell: FALLS },
  { tag: 'complexity', src: 'passwords?\\s+must\\s+meet\\s+complexity\\s+requirements', cell: FALLS },
  { tag: 'maxAge', src: 'maximum\\s+password\\s+age', cell: MEETS },
  { tag: 'minAge', src: 'minimum\\s+password\\s+age', cell: NO_KEY },
  { tag: 'reversible', src: 'store\\s+passwords\\s+using\\s+reversible\\s+encryption', cell: NO_KEY },
  { tag: 'resetCounter', src: 'reset\\s+account\\s+lockout\\s+counter\\s+after', cell: NO_KEY },
  { tag: 'duration', src: 'account\\s+lockout\\s+duration', cell: NO_CIS },
];
for (const s of SETTINGS) s.anchored = new RegExp('^(?:' + s.src + ')$', 'i');
// Display names for the fixtures, built from the sources (never written beside a number in this file).
for (const s of SETTINGS) s.name = s.src.replace(/\\s\+/g, ' ').replace('passwords? ', 'Password ').replace(/^./, (c) => c.toUpperCase());
// D-09's clauses, each written whole on its own line so every scan strips them here too.
const CLAUSE_ON = "if your GPO turns Windows complexity on, `RequireAlphanumericPasscode` on plus `MinimumComplexCharacters` set to one";
const CLAUSE_OFF = 'if your GPO turns Windows complexity off, neither key';
// Required generic text, stripped case-insensitively before every rule (RA-N2); the claim-ledger quotes join it at run time.
const ALLOW_FIXED = [
  CLAUSE_ON,
  CLAUSE_OFF,
  'six or lower',
  'seven or higher',
  'if it sets one',
  'one past it',
  'the Windows never-lock setting',
];
// Text each mapping row must hold, by tag.
const ROW_NEEDS = {
  complexity: [CLAUSE_ON, CLAUSE_OFF],
  duration: ['FailedAttemptsResetInMinutes', 'if it sets one', '[PILOT]'],
  resetCounter: ['no separate Apple key', '[PILOT]'],
  minAge: ['no equivalent'],
  reversible: ['no equivalent'],
};
const GPO_OPTION = 'Match the domain password GPO';
const CIS_TABLE_LINE = 'The table holds the values for the CIS option';
const GUIDE_LINK = '23-mac-cis-level-1-compliance.md#password-policy';
const DEFAULT_LABEL = "(this recipe's recommended default, pending the CISO)";
const BLOCK_ROWS = 3; // every pinned block has exactly this many data rows
const LEAD_MAX = 200; // a lead-in or banner, after its "> ", must be shorter than this (RA-N5)
const CASE2_HEADER = '| Option | When to choose | Recorded as |';
const LEAD_RE = /^> \*\*Ask the admin:\*\*/;
// The six pinned lead-in substrings, in recipe order.
const BLOCKS = [
  'Which local password policy do the Secure Enclave Macs take?',
  'Which password expiry do the Secure Enclave Macs take?',
  'account lockout falls short of CIS 5.2.1',
  'minimum password length falls short of CIS 5.2.2',
  'password history falls short of CIS 5.2.8',
  'password complexity falls short of CIS at least on 5.2.6',
];
const DELAY_LEAD = '**What the GPO-matched lockout does.**';
const DELAY_NEEDS = ['MaximumFailedAttempts', 'FailedAttemptsResetInMinutes', 'six or lower', 'seven or higher'];
const OOR = "above Apple's maximum for the key, below Apple's minimum, or the Windows never-lock setting";
const PILOT = '[PILOT]';
const BANNER24 = "> One pilot Mac ran both fix scripts on 2026-12-07. The profile routes and the restore haven't been piloted, and no fleet reading is recorded.";
const STALE24 = "Recipe 23's ledger doesn't list it yet.";
const STALE_PILOT = 'no pilot has run';
// D-04's barred lifetime phrase, assembled from pieces so this file never holds it whole.
const BARRED = ['the report', "'s lifetime", ' rule passes'].join('');
// The register rows V-161.14-REGISTER reads (D-17, RA-N3).
const ID_SUDO = 'os_sudo_timeout_configure';
const ID_PREV = 'pwpolicy_history_enforce';
const ID_NEXT = 'os_unlock_active_user_session_disable';
const SUDO_CIS = '5.4';
const SUDO_KIND = '`pending CISO`';
const SUDO_LINK = '24-mac-cis-level-1-remediation.md#step-2-record-the-owners-answers';
const NEEDS_DECISION = '**Needs a decision**';
const EXCEPTIONS = '## Exceptions and Deviations';
const SUDO_ROW_NAME = 'row 45';
const CALLOUT_ROW = "| **The generated script's fix modes";

// ── Patterns (no g flag on anything used with .test) ──────────────────────────────────────────
const NAME_SRC = SETTINGS.map((s) => s.src).join('|');
const GPO_RE = new RegExp('\\b(?:GPOs?|Group Policy|Default Domain Policy|domain (?:password )?polic(?:y|ies)|' + NAME_SRC + ')\\b', 'i');
const RELATION_RE = /falls? short of|meets? the CIS value/i;
const NUMWORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'hundred', 'thousand', 'dozen'];
const NUMWORD_RE = new RegExp('\\b(?:' + NUMWORDS.join('|') + ')\\b', 'i');
// The ALLOW forms (RA-4), masked after the phrases. Used with replace only.
const ALLOW = [
  /\bCIS Level 1\b/g,
  /(?<![\d.])\d\.\d{1,2}(?:\.\d{1,2})?(?!\d|\.\d)/g,
  /\bmacOS \d+(?:\.\d+)?\b/g,
  /\b\d{4}-\d{2}-\d{2}(?: UTC)?\b/g,
  // a reference word and its number, or "N to M"; a number after "and" is consumed only when the word repeats
  /\b(?:rows?|recipes?|guides?|steps?|lines?)\s+\d+(?:\s+to\s+\d+)?\b/gi,
  /\b(?:RE-|D-|R-Q|R-N|RA-N|RA-|PWD-)\d+\b|\bG\d\b/g,
];

// ── Markdown helpers (copied from check-phase-161.12.mjs and check-phase-161.13.mjs) ──────────
function fenceMask(lines) {
  const mask = new Array(lines.length).fill(false);
  let fence = null;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^ {0,3}(`{3,}|~{3,})/);
    if (!fence) { if (m) { fence = m[1]; mask[i] = true; } }
    else { mask[i] = true; if (m && m[1][0] === fence[0] && m[1].length >= fence.length) fence = null; }
  }
  return mask;
}
const splitRow = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
const isSeparator = (line) => /^\|[\s:|-]+\|$/.test(line.trim());
const collapse = (s) => s.replace(/\s+/g, ' ').trim();
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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
// shortcut: reference-style links and code spans that cross a line break are not parsed, widen if a document ever uses them
function linkRefs(text) {
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const kept = lines.map((l, i) => (mask[i] ? '' : l.replace(/`[^`\n]*`/g, (s) => ' '.repeat(s.length))));
  const clean = kept.join('\n').replace(/<!--[\s\S]*?-->/g, (s) => s.replace(/[^\n]/g, ' '));
  return [...clean.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
}
const rel = (abs) => relative(ROOT, abs).split('\\').join('/');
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

// The lines of a section: from its heading to the next heading of level 1 to 3.
function sectionRange(lines, heading) {
  const a = lines.indexOf(heading);
  if (a < 0) return null;
  let b = lines.findIndex((l, i) => i > a && /^#{1,3} /.test(l));
  if (b < 0) b = lines.length;
  return [a, b];
}

// ── Text model ────────────────────────────────────────────────────────────────────────────────
// Units outside fences and front matter: each table cell (or each table row whole, with rows: true), each list item, each
// paragraph, each blockquote and each heading, with its first line number.
function units(text, { rows = false } = {}) {
  const src = text.replace(/<!--[\s\S]*?-->/g, (s) => s.replace(/[^\n]/g, ' '));
  const lines = src.split('\n');
  const mask = fenceMask(lines);
  let start = 0;
  if (lines[0] === '---') { const e = lines.indexOf('---', 1); if (e > 0) start = e + 1; }
  const out = [];
  let cur = null;
  const flush = () => { if (cur) { out.push(cur); cur = null; } };
  for (let i = start; i < lines.length; i++) {
    const l = lines[i];
    if (mask[i] || !l.trim()) { flush(); continue; }
    if (/^\s*\|/.test(l)) {
      flush();
      if (isSeparator(l)) continue;
      if (rows) out.push({ text: l, line: i + 1, kind: 'row' });
      else for (const c of splitRow(l)) if (c) out.push({ text: c, line: i + 1, kind: 'cell' });
      continue;
    }
    if (/^#{1,6}\s/.test(l)) { flush(); out.push({ text: l.replace(/^#+\s*/, ''), line: i + 1, kind: 'heading' }); continue; }
    const item = l.match(/^\s*(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (item) { flush(); cur = { text: item[1], line: i + 1, kind: 'item' }; continue; }
    if (/^\s*>/.test(l)) {
      const t = l.replace(/^\s*>\s?/, '');
      if (cur && cur.kind === 'quote') cur.text += ' ' + t;
      else { flush(); cur = { text: t, line: i + 1, kind: 'quote' }; }
      continue;
    }
    if (cur && cur.kind === 'quote') flush();
    if (cur) cur.text += ' ' + l;
    else cur = { text: l, line: i + 1, kind: 'para' };
  }
  flush();
  for (const u of out) u.text = collapse(u.text.replace(/\[([^\]]*)\]\([^)\s]*\)/g, '$1').replace(/<https?:\/\/[^>\s]+>/g, ''));
  return out;
}

// Masks every match of re with same-length filler, keeping a final terminal punctuation mark so the sentence split still
// sees where a masked quote ended.
const FILL = String.fromCharCode(1);
function maskWith(s, re) {
  return s.replace(re, (m) => {
    const keep = /[.!?]$/.test(m) ? 1 : 0;
    return FILL.repeat(m.length - keep) + m.slice(m.length - keep);
  });
}
// One case-insensitive alternation of the phrases, longest first, whitespace-tolerant.
function phraseRe(phrases) {
  const list = [...new Set(phrases.map(collapse).filter(Boolean))].sort((a, b) => b.length - a.length);
  // Alphanumeric lookarounds, so a short quote can't mask the front or back of a longer number or word.
  const before = '(?<![A-Za-z0-9])';
  const after = '(?![A-Za-z0-9])';
  return list.length ? new RegExp(before + '(?:' + list.map((p) => escapeRe(p).replace(/ /g, '\\s+')).join('|') + ')' + after, 'gi') : null;
}
function maskAll(s, pre, forms = ALLOW) {
  let m = pre ? maskWith(s, pre) : s;
  for (const re of forms) m = maskWith(m, re);
  return m;
}

// Sentence spans over a masked unit: split after terminal punctuation (plus closing marks) and whitespace before a capital,
// quote, backtick, bracket or asterisk, never after e.g., i.e., vs. or etc.
const ABBR_RE = /(?:\be\.g|\bi\.e|\bvs|\betc)\.$/i;
function sentenceSpans(m) {
  const spans = [];
  const re = /[.!?][)"'\]*`]*\s+(?=[A-Z"'`(*[])/g;
  let a = 0;
  let x;
  while ((x = re.exec(m))) {
    if (ABBR_RE.test(m.slice(a, x.index + 1))) continue;
    spans.push([a, x.index + x[0].trimEnd().length]);
    a = x.index + x[0].length;
  }
  if (a < m.length) spans.push([a, m.length]);
  return spans;
}
// Every sentence of a text: its line, its original text and its masked text.
function sentencesOf(text, pre, forms = ALLOW) {
  const out = [];
  for (const u of units(text)) {
    const m = maskAll(u.text, pre, forms);
    for (const [a, b] of sentenceSpans(m)) out.push({ line: u.line, orig: u.text.slice(a, b), masked: m.slice(a, b) });
  }
  return out;
}

// ── Claim ledger quotes (the 161.5 quote checker's row grammar) ───────────────────────────────
const LEDGER_ROW = /^- \*\*([LMA]\d{2,})\*\*\s.*?Source: `([^`]+)`\.\s*Quote:\s?(.*)$/;
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function ledgerQuotes(text) {
  const out = [];
  for (const line of text.split('\n')) {
    const m = line.match(LEDGER_ROW);
    if (!m) continue;
    const f = m[3].replace(/\s+$/, '');
    const q = f.startsWith('`` ') && f.endsWith(' ``') ? f.slice(3, -3) : f.replace(/^`/, '').replace(/`$/, '');
    out.push(q.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (s, e) => (e[0] === '#'
      ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
      : ENTITIES[e.toLowerCase()])));
  }
  return out;
}
function allowPhraseRe() {
  const { dir } = phaseDir();
  const ledger = dir ? readFile(dir + '/' + LEDGER_FILE) : null;
  return phraseRe([...ALLOW_FIXED, ...(ledger ? ledgerQuotes(ledger) : [])]);
}

// ── V-161.14-NODIGIT rule ─────────────────────────────────────────────────────────────────────
function nodigitAnalyze(text, pre) {
  const problems = [];
  let named = 0;
  let related = 0;
  for (const s of sentencesOf(text, pre)) {
    if (GPO_RE.test(s.orig)) {
      named++;
      if (/\d/.test(s.masked)) problems.push('line ' + s.line + ': a sentence that names the GPO holds a digit');
      if (NUMWORD_RE.test(s.masked)) problems.push('line ' + s.line + ': a sentence that names the GPO holds a number word');
    }
    if (RELATION_RE.test(s.orig)) {
      related++;
      if (/\d/.test(s.masked)) problems.push('line ' + s.line + ': a relation sentence holds a digit');
      if (NUMWORD_RE.test(s.masked)) problems.push('line ' + s.line + ': a relation sentence holds a number word');
    }
  }
  if (collapse(text).toLowerCase().includes(BARRED.toLowerCase())) problems.push('the barred lifetime phrase occurs');
  return { problems, named, related };
}

// ── V-161.14-MAPPING rule ─────────────────────────────────────────────────────────────────────
function mappingAnalyze(r23, g03, pre) {
  const problems = [];
  const lines = r23.split('\n');
  const mask = fenceMask(lines);
  const sec = sectionRange(lines, SECTION);
  if (!sec) return { problems: ['recipe 23 has no "' + SECTION + '" section'], rows: 0 };
  const inSec = (i) => i > sec[0] && i < sec[1];
  const b1 = lines.findIndex((l, i) => inSec(i) && !mask[i] && LEAD_RE.test(l) && l.includes(BLOCKS[0]));
  if (b1 < 0) problems.push('block 1 is missing from ' + SECTION);
  else if (!splitRow(lines[b1 + 4] ?? '')[0].startsWith(GPO_OPTION)) problems.push('block 1\'s first data row does not start "' + GPO_OPTION + '"');
  const heads = lines.map((l, i) => (!mask[i] && l.trim() === MAP_HEADER ? i : -1)).filter((i) => i >= 0);
  let nRows = 0;
  if (heads.length !== 1) problems.push(heads.length + ' tables carry the mapping header, expected exactly one');
  else if (!inSec(heads[0])) problems.push('the mapping table is outside ' + SECTION);
  else {
    const h = heads[0];
    if (!isSeparator(lines[h + 1] ?? '')) problems.push('the mapping header has no separator row');
    const seen = new Map();
    for (let j = h + 2; j < lines.length && lines[j].startsWith('|'); j++) {
      nRows++;
      const cells = splitRow(lines[j]);
      if (cells.length !== 4) { problems.push('mapping row at line ' + (j + 1) + ' has ' + cells.length + ' cells'); continue; }
      const s = SETTINGS.find((x) => x.anchored.test(cells[0]));
      if (!s) { problems.push('mapping row at line ' + (j + 1) + ' names no Windows setting of the set'); continue; }
      if (seen.has(s.tag)) { problems.push('the setting "' + s.name + '" has more than one mapping row'); continue; }
      seen.set(s.tag, lines[j]);
      if (!PHRASES.includes(cells[1])) problems.push('the Domain GPO cell of "' + s.name + '" is outside the closed phrase set');
      else if (cells[1] !== s.cell) problems.push('the Domain GPO cell of "' + s.name + '" is not its assigned phrase');
      for (const c of cells) {
        if (/\d/.test(c)) problems.push('a cell of the "' + s.name + '" mapping row holds a digit');
        if (NUMWORD_RE.test(maskAll(c, pre, []))) problems.push('a cell of the "' + s.name + '" mapping row holds a number word');
      }
      const low = collapse(lines[j]).toLowerCase();
      for (const need of ROW_NEEDS[s.tag] ?? []) if (!low.includes(need.toLowerCase())) problems.push('the "' + s.name + '" mapping row lacks "' + need + '"');
    }
    for (const s of SETTINGS) if (!seen.has(s.tag)) problems.push('the setting "' + s.name + '" has no mapping row');
  }
  for (const s of sentencesOf(r23, pre)) {
    if (/approximation/i.test(s.orig) && !s.orig.toLowerCase().includes(CLAUSE_ON.toLowerCase())) problems.push('line ' + s.line + ': a sentence holds "approximation" without the complexity-on clause');
  }
  if (!collapse(r23).includes(CIS_TABLE_LINE)) problems.push('recipe 23 lacks "' + CIS_TABLE_LINE + '"');
  const glines = g03.split('\n');
  const gmask = fenceMask(glines);
  const links = glines.filter((l, i) => !gmask[i] && l.includes(GUIDE_LINK));
  if (links.length !== 1) problems.push('guide 03 has ' + links.length + ' lines linking ' + GUIDE_LINK + ', expected 1');
  else if (!sentencesOf(links[0], pre).some((s) => GPO_RE.test(s.orig))) problems.push('no sentence on guide 03\'s ' + GUIDE_LINK + ' line names the domain GPO');
  return { problems, rows: nRows };
}

// ── V-161.14-DELAY rule ───────────────────────────────────────────────────────────────────────
function delayAnalyze(r23) {
  const hits = units(r23).filter((u) => u.text.startsWith(DELAY_LEAD));
  if (hits.length !== 1) return [hits.length + ' units open with "' + DELAY_LEAD + '", expected 1'];
  const t = hits[0].text;
  const problems = [];
  for (const need of [...DELAY_NEEDS, OOR, PILOT]) if (!t.includes(need)) problems.push('the GPO-matched lockout unit lacks "' + need + '"');
  if (RELATION_RE.test(t)) problems.push('the GPO-matched lockout unit holds a relation phrase');
  return problems;
}

// ── V-161.14-DECISIONBLOCK rule ───────────────────────────────────────────────────────────────
function decisionAnalyze(r23, blocks = BLOCKS) {
  const lines = r23.split('\n');
  const mask = fenceMask(lines);
  const sec = sectionRange(lines, SECTION);
  if (!sec) return { problems: ['recipe 23 has no "' + SECTION + '" section'], count: 0 };
  const problems = [];
  const leads = [];
  for (let i = sec[0] + 1; i < sec[1]; i++) if (!mask[i] && LEAD_RE.test(lines[i])) leads.push(i);
  const order = leads.map((i) => blocks.findIndex((b) => lines[i].includes(b)));
  order.forEach((k, n) => { if (k < 0) problems.push('the lead-in at line ' + (leads[n] + 1) + ' matches no pinned block'); });
  blocks.forEach((b, k) => { const n = order.filter((x) => x === k).length; if (n !== 1) problems.push('the pinned block "' + b + '" occurs ' + n + ' times, expected 1'); });
  const known = order.filter((k) => k >= 0);
  if (known.some((k, n) => n > 0 && k < known[n - 1])) problems.push('the pinned blocks are out of order');
  for (const i of leads) {
    const tag = 'the block at line ' + (i + 1);
    if (lines[i].replace(/^> /, '').length >= LEAD_MAX) problems.push(tag + ': the lead-in is not under ' + LEAD_MAX + ' characters');
    if (lines[i + 1] !== '') { problems.push(tag + ': the line after the lead-in is not blank'); continue; }
    if ((lines[i + 2] ?? '').trim() !== CASE2_HEADER) { problems.push(tag + ': no Case 2 header follows the blank line'); continue; }
    if (!isSeparator(lines[i + 3] ?? '')) { problems.push(tag + ': the header row has no separator row'); continue; }
    const data = [];
    for (let j = i + 4; j < lines.length && lines[j].startsWith('|'); j++) data.push(lines[j]);
    if (data.length !== BLOCK_ROWS) problems.push(tag + ': ' + data.length + ' data rows, expected ' + BLOCK_ROWS);
    const defaults = data.filter((r) => r.includes(DEFAULT_LABEL)).length;
    if (defaults !== 1) problems.push(tag + ': ' + defaults + ' rows carry the default label, expected 1');
  }
  return { problems, count: leads.length };
}

// ── V-161.14-REGISTER rule ────────────────────────────────────────────────────────────────────
// The region of recipe 23 the stale pilot phrase is checked in (scoped like recipe23Regions in the 161.13 leaf).
function recipe23Regions(text) {
  const lines = text.split('\n');
  const callout = lines.filter((l) => l.startsWith(CALLOUT_ROW)).join('\n');
  const i = lines.indexOf('## See Also');
  return { callout, seeAlso: i < 0 ? '' : lines.slice(i).join('\n') };
}
function registerAnalyze(r23, r24, banner = BANNER24) {
  const problems = [];
  const lines = r23.split('\n');
  const nd = lines.indexOf(NEEDS_DECISION);
  let link = null;
  if (nd < 0) problems.push('recipe 23 has no "' + NEEDS_DECISION + '" table');
  else {
    const rows = [];
    for (let i = nd + 1; i < lines.length && !/^(?:\*\*|#)/.test(lines[i]); i++) if (lines[i].startsWith('|') && !isSeparator(lines[i])) rows.push(splitRow(lines[i]));
    const at = (id) => rows.findIndex((c) => (c[1] ?? '').includes(id));
    const [s, p, n] = [at(ID_SUDO), at(ID_PREV), at(ID_NEXT)];
    if (s < 0) problems.push('the Needs a decision table has no row for ' + ID_SUDO);
    else {
      if (p < 0 || n < 0) problems.push('the Needs a decision table lacks the row for ' + (p < 0 ? ID_PREV : ID_NEXT));
      else if (!(p < s && s < n)) problems.push('the ' + ID_SUDO + ' row is not after the ' + ID_PREV + ' row and before the ' + ID_NEXT + ' row');
      const c = rows[s];
      if (c[2] !== SUDO_CIS) problems.push('the ' + ID_SUDO + ' row\'s CIS cell is not ' + SUDO_CIS);
      if (c[3] !== SUDO_KIND) problems.push('the ' + ID_SUDO + ' row\'s Kind cell is not ' + SUDO_KIND);
      link = linkRefs(c.join(' | ')).find((t) => t.endsWith(SUDO_LINK)) ?? null;
      if (!link) problems.push('the ' + ID_SUDO + ' row has no link ending ' + SUDO_LINK);
      else if (!computeAnchorSetFromContent(r24).has(SUDO_LINK.split('#')[1])) problems.push('the ' + ID_SUDO + ' row\'s link fragment is not a recipe 24 heading anchor');
    }
  }
  const ex = lines.indexOf(EXCEPTIONS);
  let para = '';
  if (ex >= 0) { let i = ex + 1; while (i < lines.length && !lines[i].trim()) i++; while (i < lines.length && lines[i].trim()) para += ' ' + lines[i++]; }
  if (!para.includes(SUDO_ROW_NAME)) problems.push('the paragraph under "' + EXCEPTIONS + '" does not name ' + SUDO_ROW_NAME);
  const reg = recipe23Regions(r23);
  if (reg.callout.includes(STALE_PILOT)) problems.push('the callout row still says "' + STALE_PILOT + '"');
  if (reg.seeAlso.includes(STALE_PILOT)) problems.push('See Also still says "' + STALE_PILOT + '"');
  const l24 = r24.split('\n');
  const nb = l24.filter((l) => l === banner).length;
  if (nb !== 1) problems.push('recipe 24 holds the pilot banner on ' + nb + ' lines, expected 1');
  if (banner.replace(/^> /, '').length >= LEAD_MAX) problems.push('recipe 24\'s banner is not under ' + LEAD_MAX + ' characters');
  if (l24.some((l) => l.includes(STALE24))) problems.push('recipe 24 still holds the stale row 45 clause');
  return { problems, link };
}

// ── Identifier rule (GUID and serial rules assembled from pieces, as the 161.12 leaf builds them) ─
const HEX = '[0-9a-fA-F]';
const AN = '[A-Za-z0-9]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const TOKEN = '(?=' + AN + '*[A-Za-z])(?=' + AN + '*[0-9])' + AN + '{10,12}';
const SERIAL_RE = new RegExp('(?:serial|(?<![A-Za-z0-9/])s\\/n\\b|(?<![A-Za-z0-9/-])Mac-)[^\\n]{0,40}?(?<![A-Za-z0-9])(' + TOKEN + ')(?![A-Za-z0-9])', 'gi');
const identCounts = (text) => ({ guid: [...text.matchAll(GUID_RE)].length, serial: [...text.matchAll(SERIAL_RE)].length });
function walk(absDir, out = [], skip = new Set(['sources'])) {
  for (const name of readdirSync(absDir)) {
    const abs = join(absDir, name);
    const st = statSync(abs);
    if (st.isDirectory()) { if (!skip.has(name)) walk(abs, out, skip); } else if (st.isFile()) out.push(abs);
  }
  return out;
}

// ── Private matcher (RA-8, RA-N2, RA-13, D-23) ────────────────────────────────────────────────
// Planning forms whose digits are never a value, masked after ALLOW for the private matcher and the diff guard only.
const PLANNING = [
  /\bLine [A-Za-z]{1,2}:\d+(?:-\d+)?/g,
  /\b\d{3}\.\d{1,2}(?:-\d{2})?\b/g,
  /\bPhase \d+(?:\.\d+)?\b/gi,
  /\b999\.\d+\b/g,
  /\bT-\d{3}\.\d{1,2}-(?:\d+|SC)\b/g,
  /\b(?:RF|RI-|HARN-|REM-|CIS-|RTS-)\d+\b/g,
  /\bV-\d+-\d+\b/g,
  /\bV-\d{3}\.\d{1,2}-[A-Z0-9-]+/g,
  /\b[A-Z]\d{2}\b/g,
  /\b(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/g,
  /\bcheck-phase-\d+(?:\.\d+)?\b/g,
  /\b(?:[Tt]asks?|plans?|waves?|[Ll]ines?|Case)\s+\d+(?:\s+to\s+\d+)?\b/g,
  /[\w./-]*\.(?:md|mjs|json|yaml|py|sh)(?:#[\w-]+)?\b/g,
  /\bResult: \d+ PASS, \d+ FAIL, \d+ SKIPPED\b/g,
  /\bSummary: \d+ passed, \d+ failed, \d+ skipped\b/g,
  /\b\d+ passed, \d+ failed\b/g,
  /\bfound \d+, missing \d+\b/g,
  /\b\d+ rows, \d+ bad\b/g,
  /\b(?:killed|survived|broken|needles|records|units|files|hits|hitFiles|commits|candidates|excluded|corpusFiles|keys|gates|rules|fail)=\d+\b/g,
];
const PRIVATE_FORMS = [...ALLOW, ...PLANNING];
const tokensOf = (s) => ' ' + (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).join(' ') + ' ';
const unitHash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);

function parseNeedles(text) {
  const records = [];
  const allow = new Set();
  let needles = 0;
  let malformed = 0;
  for (const raw of text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').split('\n')) {
    if (!raw.trim() || /^\s*#/.test(raw)) continue;
    const tab = raw.indexOf('\t');
    if (tab < 0) { malformed++; continue; }
    const head = raw.slice(0, tab).trim();
    const tail = raw.slice(tab + 1).trim();
    if (head === 'allow') { if (/^[0-9a-f]{16}$/i.test(tail)) allow.add(tail.toLowerCase()); else malformed++; continue; }
    let re;
    try { re = new RegExp(head, 'i'); } catch { malformed++; continue; }
    const list = tail.split(',').map((t) => tokensOf(t)).filter((t) => t.trim());
    if (!list.length) { malformed++; continue; }
    needles += list.length;
    records.push({ re, needles: list });
  }
  return { records, allow, needles, malformed };
}
// The needle file named by the variable's value: unset (empty or absent), unreadable, empty (no needle), malformed, or ok.
function loadNeedles(path) {
  if (!path) return { state: 'unset' };
  let buf;
  try { buf = readFileSync(path); } catch { return { state: 'unreadable' }; }
  // UTF-16 (either byte order mark) or any NUL byte would decode to text that matches nothing, so it is malformed, not decoded.
  if ((buf[0] === 0xff && buf[1] === 0xfe) || (buf[0] === 0xfe && buf[1] === 0xff) || buf.includes(0)) return { state: 'malformed' };
  const n = parseNeedles(buf.toString('utf8'));
  if (n.malformed) return { state: 'malformed', n };
  if (!n.needles) return { state: 'empty', n };
  return { state: 'ok', n };
}
const NEEDLE_PROBLEM = {
  unreadable: 'the needle file named by ' + NEEDLES_ENV + ' is unreadable',
  empty: 'the needle file named by ' + NEEDLES_ENV + ' holds no needle',
  malformed: 'the needle file named by ' + NEEDLES_ENV + ' holds malformed lines or is not UTF-8 text',
};

// The private units of one file: { line, orig, masked }.
function privateUnits(text, md, pre) {
  const out = [];
  const push = (line, orig) => { const o = collapse(orig); if (o) out.push({ line, orig: o, masked: maskAll(o, pre, PRIVATE_FORMS) }); };
  if (!md) { text.split('\n').forEach((l, i) => push(i + 1, l)); return out; }
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  lines.forEach((l, i) => { if (mask[i] && !/^ {0,3}(`{3,}|~{3,})/.test(l)) push(i + 1, l); });
  if (lines[0] === '---') { const e = lines.indexOf('---', 1); for (let i = 1; i < e; i++) push(i + 1, lines[i]); }
  // HTML comment text, which units() blanks, line by line.
  for (const c of text.matchAll(/<!--[\s\S]*?-->/g)) {
    const first = text.slice(undefined, c.index).split('\n').length;
    c[0].split('\n').forEach((l, k) => push(first + k, l));
  }
  for (const u of units(text, { rows: true })) {
    if (u.kind === 'row') { push(u.line, u.text); continue; }
    const m = maskAll(u.text, pre, PRIVATE_FORMS);
    for (const [a, b] of sentenceSpans(m)) { const o = u.text.slice(a, b).trim(); if (o) out.push({ line: u.line, orig: o, masked: m.slice(a, b) }); }
  }
  return out;
}
function unitHits(u, n) {
  return n.records.some((r) => r.re.test(u.orig) && r.needles.some((t) => tokensOf(u.masked).includes(t))) && !n.allow.has(unitHash(u.orig));
}
// files: [{ rel, text, base }] where base offsets line numbers (a diff run's first line minus one).
function privateScan(n, files, pre) {
  let units = 0;
  const hitFiles = new Set();
  const locate = [];
  for (const f of files) {
    for (const u of privateUnits(f.text, /\.md$/i.test(f.rel), pre)) {
      units++;
      if (!unitHits(u, n)) continue;
      hitFiles.add(f.rel);
      locate.push((f.sha ? f.sha.slice(0, 7) + ' ' + f.rel : f.rel + ':' + ((f.base ?? 0) + u.line)) + ' hash=' + unitHash(u.orig));
    }
  }
  return { units, files: files.length, hits: locate.length, hitFiles: [...hitFiles], locate };
}

// Added-line runs of a unified diff or of git log -p output: [{ rel, base, text, sha }], plus the commit count.
function addedRuns(diff) {
  const runs = [];
  let file = null;
  let ln = 0;
  let cur = null;
  let sha = null;
  let header = true;
  let commits = 0;
  for (const l of diff.replace(/\r\n/g, '\n').split('\n')) {
    if (/^commit [0-9a-f]{40}\b/.test(l)) { sha = l.slice(7, 47); commits++; file = null; cur = null; header = true; continue; }
    if (l.startsWith('diff --git ')) { file = null; cur = null; header = true; continue; }
    const h = l.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (h) { ln = +h[1]; cur = null; header = false; continue; }
    if (header) { if (l.startsWith('+++ ')) file = l === '+++ /dev/null' ? null : l.slice(4).replace(/^b\//, ''); continue; }
    if (l.startsWith('+')) {
      if (file === null) continue;
      if (!cur) { cur = { rel: file, base: ln - 1, lines: [], sha }; runs.push(cur); }
      cur.lines.push(l.slice(1));
      ln++;
      continue;
    }
    cur = null;
    if (l.startsWith(' ')) ln++;
  }
  return { runs: runs.map((r) => ({ rel: r.rel, base: r.base, sha: r.sha, text: r.lines.join('\n') })), commits };
}

// Commit messages and tag texts (NUL-separated in messages) are published, and git log -p's "+" lines never hold them. The
// whole-message entry catches a needle anywhere in one message; the line entry keeps today's per-line verdicts.
function rangeFiles(logP, messages) {
  const { runs, commits } = addedRuns(logP);
  const whole = messages.split('\0').map((m) => m.replace(/\s+/g, ' ')).join('\n');
  return { files: [...runs, { rel: 'commit messages', text: messages.replaceAll('\0', '\n') }, { rel: 'commit messages (whole)', text: whole }], commits };
}
// shortcut: files git treats as binary, UTF-16 included, print no "+" lines and are not scanned; decode such blobs if one ever has to be scanned
// shortcut: a tag that points at another tag is scanned for its own message only; follow the chain if nested tags are ever pushed
function rangeSources(revs, cwd = ROOT, env = process.env) {
  const git = (args) => gitText(args, cwd, env);
  // Only full object names are probed, so ^x, --not and --remotes= never reach cat-file.
  const tags = revs.filter((a) => /^[0-9a-f]{40}$/.test(a) && git(['cat-file', '-t', a]).trim() === 'tag').map((a) => git(['cat-file', 'tag', a]));
  const messages = [git(['log', '-z', '--format=%H%n%B', ...revs, '--']), ...tags].join('\0');
  return rangeFiles(git(['log', '-p', '--diff-merges=first-parent', '--no-color', '--no-ext-diff', ...revs, '--']), messages);
}

// D-23's diff guard: an added line that, after the same masks, holds a Windows setting name, a mapped Apple key or a setting
// word together with a digit, a number word or a state word. The word lists are assembled from pieces.
const GUARD_WORDS = ['lock' + 'out', 'thresh' + 'old', 'dura' + 'tion', 'hist' + 'ory', 'len' + 'gth', 'a' + 'ge', 'complex' + 'ity', 'expi' + 'ry', 'revers' + 'ible'];
const GUARD_KEYS = ['MaximumFailed' + 'Attempts', 'FailedAttempts' + 'ResetInMinutes', 'Minimum' + 'Length', 'Passcode' + 'ReuseLimit', 'MaximumPasscode' + 'AgeInDays', 'RequireAlpha' + 'numericPasscode', 'MinimumComplex' + 'Characters'];
const GUARD_STATES = ['o' + 'n', 'o' + 'ff', 'en' + 'abled', 'dis' + 'abled', 'nev' + 'er', 'not ' + 'defined'];
const GUARD_NAME_RE = new RegExp('\\b(?:' + [NAME_SRC, ...GUARD_WORDS, ...GUARD_KEYS].join('|') + ')\\b', 'i');
const GUARD_STATE_RE = new RegExp('\\b(?:' + GUARD_STATES.join('|') + ')\\b', 'i');
function guardCandidates(runs, pre) {
  const out = [];
  for (const r of runs) {
    r.text.split('\n').forEach((l, i) => {
      const m = maskAll(collapse(l), pre, PRIVATE_FORMS);
      if (GUARD_NAME_RE.test(m) && (/\d/.test(m) || NUMWORD_RE.test(m) || GUARD_STATE_RE.test(m))) out.push(r.rel + ':' + (r.base + i + 1));
    });
  }
  return out;
}

// The private scope: the three documents, the three live planning files, every file under the phase directory except sources/,
// and this leaf. `missing` names a scoped path or the phase directory that is absent, so the scope cannot shrink silently.
const PLANNING_FILES = ['.planning/ROADMAP.md', '.planning/STATE.md', '.planning/REQUIREMENTS.md'];
function privateScope() {
  const { dir, missing: noDir } = phaseDir();
  const rels = [...DOCS, ...PLANNING_FILES, ...(dir ? walk(join(ROOT, dir)).map(rel) : []), LEAF];
  const missing = dir ? [] : [noDir];
  const files = rels.map((r) => {
    const text = readFile(r);
    if (text === null) missing.push('scope file missing: ' + r);
    return { rel: r, text: text ?? '' };
  });
  return { files, missing };
}
function gitText(args, cwd = ROOT, env = process.env) {
  return execFileSync('git', args, { cwd, env, encoding: 'utf8', maxBuffer: 1 << 29 });
}
function modeNeedles(label) {
  const v = loadNeedles(process.env[NEEDLES_ENV]);
  if (v.state === 'unset') { console.log(label + ' ' + NEEDLES_ENV + ' is unset; nothing scanned'); return { code: 2 }; }
  if (v.state !== 'ok') { console.log(label + ' ' + NEEDLE_PROBLEM[v.state]); return { code: 1 }; }
  return { n: v.n };
}
function stagedMode(locate) {
  const { code, n } = modeNeedles('STAGED');
  if (!n) return code;
  const pre = allowPhraseRe();
  const { runs } = addedRuns(gitText(['diff', '--cached', '-U0', '--no-color', '--no-ext-diff']));
  const r = privateScan(n, runs, pre);
  console.log('STAGED needles=' + n.needles + ' units=' + r.units + ' hits=' + r.hits + ' hitFiles=' + r.hitFiles.length);
  for (const f of r.hitFiles) console.log('hit: ' + f);
  if (locate) for (const x of r.locate) console.log(x);
  const c = guardCandidates(runs, pre);
  console.log('DIFF-GUARD candidates=' + c.length);
  for (const x of c) console.log(x);
  return r.hits ? 1 : 0;
}
function rangeMode(revs, locate) {
  const okArg = (a) => !a.startsWith('-') || a === '--not' || a.startsWith('--remotes=');
  const bounded = revs.some((a) => a.includes('..') || a.startsWith('^') || a === '--not');
  if (!revs.length || !revs.every(okArg) || !bounded) { console.log('RANGE needs an a..b range or revisions with a ^ or --not exclusion'); return 1; }
  const { code, n } = modeNeedles('RANGE');
  if (!n) return code;
  const { files, commits } = rangeSources(revs);
  const r = privateScan(n, files, allowPhraseRe());
  console.log('RANGE ' + revs.join(' ') + ' commits=' + commits + ' needles=' + n.needles + ' units=' + r.units + ' hits=' + r.hits + ' hitFiles=' + r.hitFiles.length);
  for (const f of r.hitFiles) console.log('hit: ' + f);
  if (locate) for (const x of r.locate) console.log(x);
  return r.hits ? 1 : 0;
}

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (id, fn) => CHECKS.push({ id, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.14-FIXTURES ─────────────────────────────────────────────────────────────────────────
const EXPECT_SPLIT = 15;
const EXPECT_MAPPING = 12;
const EXPECT_DELAY = 5;
const EXPECT_BLOCKS = 8;
const EXPECT_REGISTER = 10;
const EXPECT_SECRETS = 2;
const EXPECT_PRIVATE = 23;
check('V-161.14-FIXTURES', () => {
  const failed = [];
  const has = (ps, s) => ps.some((p) => p.includes(s));
  const run = (group, cases) => { for (const [name, pass] of cases) if (!pass) failed.push(group + ': ' + name); return cases.length; };
  // Synthetic numbers: seven digits or longer, built from pieces, never a real value.
  const n1 = String(10 ** 6 + 3);
  const n2 = String(10 ** 6 + 7);
  const word = NUMWORDS[NUMWORDS.length - 1];
  const cis = [5, 2, 1].join('.');
  const pre = phraseRe([...ALLOW_FIXED, 'a quoted ledger sentence that spans. Two sentences here.']);
  const nd = (t) => nodigitAnalyze(t, pre).problems;

  // Allowlist, splitter and pattern cases (RA-4, RA-N2).
  const nSplit = run('split', [
    ['"and" plus a bare number with no repeated reference word fires', has(nd('Under the GPO option, rows ' + n1 + ' and ' + n2 + ' change.'), 'holds a digit')],
    ['a repeated reference word stays silent', nd('Under the GPO option, row ' + n1 + ' and row ' + n2 + ' change.').length === 0],
    ['an "N to M" chain stays silent', nd('Under the GPO option, rows ' + n1 + ' to ' + n2 + ' change.').length === 0],
    ['a non-CIS dotted number fires', has(nd('The GPO note cites ' + n1 + '.' + n2 + ' here.'), 'holds a digit')],
    ['a CIS item, a macOS version, a date and the IDs stay silent', nd('The GPO option falls short of CIS ' + cis + ' on macOS ' + n1 + ' since ' + ['2026', '12', '07'].join('-') + ' UTC under D-' + n1 + ', PWD-' + n1 + ', RA-N' + n1 + ' and G' + 3 + '.').length === 0],
    ['a sentence after e.g. is not split off', sentenceSpans('Use the GPO, e.g. The option here.').length === 1 && has(nd('Use the GPO option, e.g. Not configured holds ' + n1 + '.'), 'holds a digit')],
    ['a second .test call returns the same verdict', ['The GPO option.', 'It meets the CIS value.', 'It keeps ' + word + '.'].every((s, k) => { const re = [GPO_RE, RELATION_RE, NUMWORD_RE][k]; return re.test(s) && re.test(s); })],
    ['each required phrase stays silent', ALLOW_FIXED.every((p) => nd('The GPO-matched option says ' + p + '.').length === 0)],
    ['a number after the complexity-off clause fires', has(nd(CLAUSE_OFF + ', and the value is ' + n1 + '.'), 'names the GPO holds a digit')],
    ['a number word in a GPO sentence fires', has(nd('The GPO option keeps a ' + word + ' rules.'), 'holds a number word')],
    ['a number word in a relation sentence fires', has(nd('This option falls short of the CIS value by a ' + word + '.'), 'relation sentence holds a number word')],
    ['a Windows setting name beside a number fires', has(nd('Here ' + SETTINGS[0].name + ' is ' + n1 + '.'), 'holds a digit')],
    ['a multi-sentence ledger quote is masked whole', nd('The GPO note quotes "A quoted ledger sentence that spans. Two sentences here." and stops.').length === 0 && sentencesOf('The GPO note quotes "A quoted ledger sentence that spans. Two sentences here." and stops.', pre).length === 1],
    ['a ledger quote with a character reference decodes', ledgerQuotes('- **A01** x. Line A:1. Source: `s`. Quote: `a&#x2014;b`')[0] === 'a' + String.fromCodePoint(0x2014) + 'b'],
    ['the barred lifetime phrase fires', has(nd('With it, ' + BARRED + '.'), 'barred lifetime phrase')],
  ]);

  // Mapping cases (RA-3): a synthetic recipe 23 section and guide 03 line, then one edit each.
  const rowOf = (s, cell) => '| ' + s.name + ' | ' + (cell ?? s.cell) + ' | ' + (ROW_NEEDS[s.tag] ?? ['x']).join('; ') + ' | n |';
  const lead = (k) => '> **Ask the admin:** ' + BLOCKS[k];
  const blockOf = (k, first) => [lead(k), '', CASE2_HEADER, '|---|---|---|', '| ' + first + ' ' + DEFAULT_LABEL + ' | a | b |', '| Other | a | b |', '| Not configured | a | b |', ''];
  const mapDoc = ({ cells = {}, extraRow = null, drop = null, first = GPO_OPTION, tail = '' } = {}) => ['# T', '', SECTION, '', ...blockOf(0, first), CIS_TABLE_LINE + '.', '', MAP_HEADER, '|---|---|---|---|',
    ...SETTINGS.filter((s) => s.tag !== drop).map((s) => cells[s.tag] ?? rowOf(s)), ...(extraRow ? [extraRow] : []), '', tail, '', '## Next', ''].join('\n');
  const gOk = 'The recipe offers the domain GPO choice in [the decision](../recipes/' + GUIDE_LINK + ').';
  const mp = (o = {}, g = gOk) => mappingAnalyze(mapDoc(o), g, pre).problems;
  const sx = (tag) => SETTINGS.find((s) => s.tag === tag);
  const nMapping = run('mapping', [
    ['a clean synthetic section passes', mp().length === 0],
    ['a fifth cell phrase fires', has(mp({ cells: { maxAge: rowOf(sx('maxAge'), "your GPO's value; exceeds the CIS value") } }), 'outside the closed phrase set')],
    ['a duration cell holding "your GPO\'s value" fires', has(mp({ cells: { duration: rowOf(sx('duration'), FALLS) } }), 'not its assigned phrase')],
    ['a missing mapping row fires', has(mp({ drop: 'minAge' }), 'has no mapping row')],
    ['a duplicate mapping row fires', has(mp({ extraRow: rowOf(sx('history')) }), 'more than one mapping row')],
    ['a digit in a mapping cell fires', has(mp({ cells: { history: rowOf(sx('history')).replace('| n |', '| ' + n1 + ' |') } }), 'holds a digit')],
    ['a number word in a mapping cell fires', has(mp({ cells: { history: rowOf(sx('history')).replace('| n |', '| a ' + word + ' |') } }), 'holds a number word')],
    ['a complexity row without the off clause fires', has(mp({ cells: { complexity: rowOf(sx('complexity')).replace(CLAUSE_OFF, 'x') } }), 'lacks "' + CLAUSE_OFF + '"')],
    ['"approximation" outside the on clause fires', has(mp({ tail: 'This is an approximation.' }), 'without the complexity-on clause')],
    ['block 1 not opening with the GPO option fires', has(mp({ first: 'The CIS values' }), 'first data row does not start')],
    ['a guide line that names no GPO fires', has(mp({}, 'The recipe offers [choices](../recipes/' + GUIDE_LINK + ').'), 'names the domain GPO')],
    ['two guide link lines fire', has(mp({}, gOk + '\n' + gOk), 'expected 1')],
  ]);

  // Delay cases (D-10, RA-1).
  const delayOk = DELAY_LEAD + ' With ' + DELAY_NEEDS.join(', ') + ', ' + OOR + ' ' + PILOT + '.';
  const dl = (t) => delayAnalyze('# T\n\n' + t + '\n');
  const nDelay = run('delay', [
    ['a clean unit passes', dl(delayOk).length === 0],
    ['a unit missing "seven or higher" fires', has(dl(delayOk.replace('seven or higher', 'x')), 'lacks "seven or higher"')],
    ['a unit holding a relation phrase fires', has(dl(delayOk + ' It falls short of CIS.'), 'holds a relation phrase')],
    ['a unit missing the out-of-range branch fires', has(dl(delayOk.replace(OOR, 'x')), 'lacks "' + OOR + '"')],
    ['two units fire', has(dl(delayOk + '\n\n' + delayOk), 'expected 1')],
  ]);

  // Decision-block cases (RA-N4, RA-N5).
  const sixBlocks = (edit = (b) => b) => ['# T', '', SECTION, '', ...BLOCKS.flatMap((_, k) => edit(blockOf(k, 'Opt'), k)), '## Next', ''].join('\n');
  const db = (d) => decisionAnalyze(d).problems;
  const longLead = '**Ask the admin:** ' + BLOCKS[2];
  const nBlocks = run('blocks', [
    ['six clean blocks pass', db(sixBlocks()).length === 0],
    ['a block with two default rows fires', has(db(sixBlocks((b, k) => (k === 3 ? b.map((l) => (l === '| Other | a | b |' ? '| Other ' + DEFAULT_LABEL + ' | a | b |' : l)) : b))), '2 rows carry the default label')],
    ['a block with no default row fires', has(db(sixBlocks((b, k) => (k === 4 ? b.map((l) => l.replace(DEFAULT_LABEL, '')) : b))), '0 rows carry the default label')],
    ['a lead-in of LEAD_MAX characters fires', has(db(sixBlocks((b, k) => (k === 2 ? ['> ' + longLead + ' ' + 'x'.repeat(LEAD_MAX - longLead.length - 1), ...b.slice(1)] : b))), 'not under')],
    ['out-of-order blocks fire', has(db(sixBlocks((b, k) => (k === 1 ? blockOf(2, 'Opt') : k === 2 ? blockOf(1, 'Opt') : b))), 'out of order')],
    ['a missing block fires', has(db(sixBlocks((b, k) => (k === 5 ? [] : b))), 'occurs 0 times')],
    ['an unpinned block fires', has(db(sixBlocks((b, k) => (k === 0 ? [...b, '> **Ask the admin:** Something else?', '', CASE2_HEADER, '|---|---|---|', '| a ' + DEFAULT_LABEL + ' | b | c |', '| a | b | c |', '| a | b | c |', ''] : b))), 'matches no pinned block')],
    ['a block with the wrong row count fires', has(db(sixBlocks((b, k) => (k === 1 ? b.filter((l) => l !== '| Other | a | b |') : b))), 'data rows, expected')],
  ]);

  // Register cases (D-17, D-18, D-19, RA-N3, RA-N6).
  const tableRow = (id, cis, kind, extra = '') => '| x | `' + id + '` | ' + cis + ' | ' + kind + ' | a | b | c' + extra + ' |';
  const sudoRow = tableRow(ID_SUDO, SUDO_CIS, SUDO_KIND, ' [question](' + SUDO_LINK + ')');
  const regDoc = ({ order = 'psn', sudo = sudoRow, para = 'Rows are listed, plus ' + SUDO_ROW_NAME + ' pending the CISO.', callout = 'piloted on one Mac', other = '' } = {}) => {
    const rowsBy = { p: tableRow(ID_PREV, 'c', 'k'), s: sudo, n: tableRow(ID_NEXT, 'c', 'k') };
    return ['# T', '', CALLOUT_ROW + '** | ' + callout + ' |', '', other, '', EXCEPTIONS, '', para, '', NEEDS_DECISION, '', '| # | Rule | CIS | Kind | What | Impact | Decision |', '|---|---|---|---|---|---|---|',
      ...order.split('').map((c) => rowsBy[c]), '', '**No decision needed**', '', '## See Also', '', '- [Recipe 24](24-mac-cis-level-1-remediation.md)', ''].join('\n');
  };
  const r24Ok = ['# R', '', BANNER24, '', "### Step 2: Record the Owner's Answers", ''].join('\n');
  const rg = (o = {}, r24 = r24Ok, banner) => registerAnalyze(regDoc(o), r24, banner).problems;
  const longBanner = '> ' + 'y'.repeat(LEAD_MAX);
  const nRegister = run('register', [
    ['a clean register passes', rg().length === 0],
    ['the sudo row after the unlock row fires', has(rg({ order: 'pns' }), 'is not after')],
    ['a wrong anchor fires', has(rg({ sudo: sudoRow.replace('owners-answers', 'owner-answers') }), 'no link ending')],
    ['a missing CIS item fires', has(rg({ sudo: sudoRow.replace(' ' + SUDO_CIS + ' ', ' x ') }), 'CIS cell')],
    ['the stale pilot phrase in the callout row fires', has(rg({ callout: STALE_PILOT }), 'callout row still says')],
    ['the stale pilot phrase outside both regions stays silent', rg({ other: 'A paragraph says ' + STALE_PILOT + ' here.' }).length === 0],
    ['an Exceptions paragraph without the sudo row fires', has(rg({ para: 'Rows are listed.' }), 'does not name')],
    ['a banner of LEAD_MAX characters fires', has(rg({}, r24Ok.replace(BANNER24, longBanner), longBanner), 'not under')],
    ['a missing banner fires', has(rg({}, r24Ok.replace(BANNER24, '> Old banner.')), 'on 0 lines')],
    ['the stale row 45 clause fires', has(rg({}, r24Ok + 'Text. ' + STALE24 + '\n'), 'stale row 45 clause')],
  ]);

  // Identifier cases: a pieces-built GUID fires; plain text stays silent.
  const fakeGuid = ['a'.repeat(8), 'b'.repeat(4), 'c'.repeat(4), 'd'.repeat(4), 'e'.repeat(12)].join('-');
  const nSecrets = run('secrets', [
    ['a pieces-built GUID fires', identCounts('id ' + fakeGuid + ' here').guid === 1],
    ['plain text stays silent', identCounts('plain text').guid === 0],
  ]);

  // Private matcher cases (RA-8, RA-N2, RA-13, D-23): a temporary needle file with pieces-built tokens and a synthetic record
  // name, deleted in the finally block. The git cases run in a temporary repository under the same directory, with GIT_
  // variables removed and identity, signing and line endings given on the command line.
  const tmp = mkdtempSync(join(tmpdir(), 'cp16114-'));
  let nPrivate = 0;
  try {
    const rec = 'frob\\s+limit';
    const nf = join(tmp, 'needles.txt');
    writeFileSync(nf, ['# synthetic', '', rec + '\t' + n1 + ', ' + ['not', 'defined'].join(' '), 'gpo\tone, six, seven, ' + n2, ''].join('\n'));
    const v = loadNeedles(nf);
    const n = v.n;
    const scan = (files) => privateScan(n, files, pre);
    const md = (text) => [{ rel: 'x.md', text }];
    const ifYour = 'If your frob limit is ' + n1 + ', the Mac follows.';
    const other = 'The frob limit reads ' + n1 + ' elsewhere.';
    const first = scan(md(ifYour)).locate[0] ?? '';
    writeFileSync(nf, readFileSync(nf, 'utf8') + 'allow\t' + first.split('hash=')[1] + '\n');
    const withAllow = loadNeedles(nf).n;
    const allowed = privateScan(withAllow, md(ifYour + '\n\n' + other), pre);
    const empty = join(tmp, 'empty.txt');
    writeFileSync(empty, '# only a comment\n');
    const utf16 = join(tmp, 'utf16.txt');
    writeFileSync(utf16, Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(rec + '\t' + n1, 'utf16le')]));
    const withNul = join(tmp, 'nul.txt');
    writeFileSync(withNul, rec + '\t' + n1 + '\n\0');
    const withBom = join(tmp, 'bom.txt');
    writeFileSync(withBom, Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(rec + '\t' + n1 + '\n')]));
    const sha = 'a'.repeat(40);
    const log = (plus) => ['commit ' + sha, 'Author: x', '', '    msg', '', 'diff --git a/x.md b/x.md', '--- a/x.md', '+++ b/frob limit ' + n1 + '.md', '@@ -1 +1 @@', '-The frob limit is ' + n1 + '.', '+' + plus, ''].join('\n');
    const logScan = (plus) => scan(addedRuns(log(plus)).runs).hits;
    const repo = join(tmp, 'repo');
    // An inherited GIT_DIR or GIT_INDEX_FILE would point these calls at the real repository.
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
    gitText(['-c', 'init.defaultBranch=main', 'init', '-q', repo], tmp, env);
    const g = (...args) => gitText(['-c', 'user.name=fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', '-c', 'core.autocrlf=false', ...args], repo, env).trim();
    const put = (from, file, text, msg, ...parents) => {
      if (from) g('read-tree', from);
      writeFileSync(join(repo, file), text);
      g('add', file);
      return g('commit-tree', g('write-tree'), ...parents.flatMap((p) => ['-p', p]), '-m', msg);
    };
    const A = put(null, 'a.txt', 'base\n', 'Base');
    const W = put(A, 'c.txt', 'clean\n', 'Set the frob\n\nlimit reads\n' + n1 + '. After the wrap.', A);
    const S = put(A, 's.txt', 'side\n', 'Side', A);
    const M = put(S, 'a.txt', 'base\nThe frob limit is ' + n1 + '.\n', 'Merge side', A, S);
    g('tag', '-a', '-m', 'The frob limit is ' + n1 + '.', 't1', A);
    const T = g('rev-parse', 't1');
    const viaGit = (revs) => { const r = scan(rangeSources(revs, repo, env).files); return r.hits + ' ' + r.hitFiles.join(','); };
    const guard = (line) => guardCandidates([{ rel: 'x.md', base: 0, text: line }], pre)[0] !== undefined;
    nPrivate = run('private', [
      ['a readable needle file loads', v.state === 'ok' && n.needles > 0],
      ['each required phrase stays silent', ALLOW_FIXED.every((p) => scan(md('The GPO says ' + p + '.')).hits === 0)],
      ['a needle inside an "If your" sentence fires', scan(md(ifYour)).hits === 1],
      ['an allow hash silences exactly its unit', allowed.hits === 1 && !allowed.locate[0].endsWith(first.split('hash=')[1])],
      ['a needle in a table row fires', scan(md('| frob limit | ' + n1 + ' |')).hits === 1],
      ['a needle in a fenced line fires', scan(md('```\nfrob limit ' + n1 + '\n```')).hits === 1],
      ['a needle on a line of a non-markdown file fires', scan([{ rel: 'x.mjs', text: 'const a = 1;\n// frob limit ' + n1 }]).hits === 1],
      ['a record named only inside CLAUSE_OFF, with a needle after it, fires', scan(md(CLAUSE_OFF + ', and the value is ' + n2 + '.')).hits === 1],
      ['a needle inside an HTML comment fires', scan(md('Text.\n\n<!-- frob limit ' + n1 + ' -->\n')).hits === 1],
      ['a multi-word needle fires', scan(md('The frob limit is not defined.')).hits === 1],
      ['an unreadable path fails', loadNeedles(join(tmp, 'missing.txt')).state === 'unreadable'],
      ['a file with no needle fails', loadNeedles(empty).state === 'empty'],
      ['a UTF-16 needle file or one holding a NUL fails as malformed', loadNeedles(utf16).state === 'malformed' && loadNeedles(withNul).state === 'malformed'],
      ['a UTF-8 needle file with a byte order mark still loads', loadNeedles(withBom).state === 'ok'],
      ['an unset or empty variable skips', loadNeedles('').state === 'unset' && loadNeedles(undefined).state === 'unset'],
      ['a git log -p "+" line fires', logScan('The frob limit is ' + n1 + '.') === 1],
      ['a "-" line and a "+++" header stay silent', logScan('Nothing here.') === 0],
      ['a needle in a commit message body fires', scan(rangeFiles(log('Nothing here.'), sha + '\n\nThe frob limit reads ' + n1 + ' in a body.\n').files).hitFiles.join(',') === 'commit messages,commit messages (whole)'],
      ['a needle anywhere in one real commit message, across a paragraph break and a wrap, fires', viaGit([W, '^' + A]) === '1 commit messages (whole)'],
      ['a needle in a real merge resolution fires', viaGit([M, '^' + A, '^' + S]) === '1 a.txt'],
      ['a needle in a real annotated tag message, the tag alone, fires', viaGit([T, '^' + A]) === '2 commit messages,commit messages (whole)'],
      ['a staged line pairing a setting name with a number is a guard candidate', guard(SETTINGS[1].name + ' ' + n1)],
      ['a staged line holding only CLAUSE_ON is not a candidate', !guard(CLAUSE_ON)],
    ]);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }

  const counts = [['split', nSplit, EXPECT_SPLIT], ['mapping', nMapping, EXPECT_MAPPING], ['delay', nDelay, EXPECT_DELAY], ['blocks', nBlocks, EXPECT_BLOCKS], ['register', nRegister, EXPECT_REGISTER], ['secrets', nSecrets, EXPECT_SECRETS], ['private', nPrivate, EXPECT_PRIVATE]];
  for (const [g, n, want] of counts) if (n !== want) failed.push(g + ': ' + n + ' cases, EXPECT ' + want);
  if (failed.length) return bad(failed);
  return ok(counts.map(([g, n]) => g + '=' + n).join(', ') + ' (EXPECT_* met); every case fires or stays silent as designed');
});

// ── V-161.14-MAPPING ──────────────────────────────────────────────────────────────────────────
check('V-161.14-MAPPING', () => {
  const r23 = readFile(RECIPE23);
  const g03 = readFile(GUIDE03);
  if (r23 === null || g03 === null) return bad(['recipe 23 or guide 03 missing']);
  const r = mappingAnalyze(r23, g03, allowPhraseRe());
  return r.problems.length ? bad(r.problems) : ok('block 1 opens with the GPO option; one mapping table, ' + r.rows + ' rows, each setting once with its assigned phrase; no digit or number word in a cell; the row texts present; guide 03\'s link line names the domain GPO');
});

// ── V-161.14-NODIGIT ──────────────────────────────────────────────────────────────────────────
check('V-161.14-NODIGIT', () => {
  const pre = allowPhraseRe();
  const problems = [];
  let named = 0;
  let related = 0;
  for (const f of DOCS) {
    const t = readFile(f);
    if (t === null) { problems.push(f + ' missing'); continue; }
    const r = nodigitAnalyze(t, pre);
    named += r.named;
    related += r.related;
    for (const p of r.problems) problems.push(f + ': ' + p);
  }
  return problems.length ? bad(problems) : ok(named + ' GPO-naming and ' + related + ' relation sentences across ' + DOCS.length + ' documents hold no digit or number word after the allowlist; the barred lifetime phrase is absent');
});

// ── V-161.14-DELAY ────────────────────────────────────────────────────────────────────────────
check('V-161.14-DELAY', () => {
  const r23 = readFile(RECIPE23);
  if (r23 === null) return bad([RECIPE23 + ' missing']);
  const p = delayAnalyze(r23);
  return p.length ? bad(p) : ok('one unit opens with the GPO-matched lockout lead and holds both delay branches, the out-of-range branch and ' + PILOT + ', with no relation phrase');
});

// ── V-161.14-DECISIONBLOCK ────────────────────────────────────────────────────────────────────
check('V-161.14-DECISIONBLOCK', () => {
  const r23 = readFile(RECIPE23);
  if (r23 === null) return bad([RECIPE23 + ' missing']);
  const r = decisionAnalyze(r23);
  return r.problems.length ? bad(r.problems) : ok(r.count + ' pinned blocks in order, each Case 2 with ' + BLOCK_ROWS + ' data rows and one default row, every lead-in under ' + LEAD_MAX + ' characters');
});

// ── V-161.14-REGISTER ─────────────────────────────────────────────────────────────────────────
check('V-161.14-REGISTER', () => {
  const r23 = readFile(RECIPE23);
  const r24 = readFile(RECIPE24);
  if (r23 === null || r24 === null) return bad(['recipe 23 or recipe 24 missing']);
  const r = registerAnalyze(r23, r24);
  if (r.link && resolveRef(RECIPE23, r.link) === null) r.problems.push('the ' + ID_SUDO + ' row\'s link does not resolve from recipe 23');
  return r.problems.length ? bad(r.problems) : ok('the ' + ID_SUDO + ' row sits between the ' + ID_PREV + ' and ' + ID_NEXT + ' rows with its CIS item, kind and resolving link; the Exceptions paragraph names it; no stale pilot phrase in the callout row or See Also; recipe 24\'s banner once and no stale clause');
});

// ── V-161.14-NOSECRETS ────────────────────────────────────────────────────────────────────────
check('V-161.14-NOSECRETS', () => {
  const { dir, missing } = phaseDir();
  if (!dir) return bad([missing]);
  const files = walk(join(ROOT, dir));
  let guid = 0;
  let serial = 0;
  const hit = [];
  for (const abs of files) {
    const c = identCounts(decode(readFileSync(abs)));
    guid += c.guid;
    serial += c.serial;
    if (c.guid + c.serial) hit.push(rel(abs));
  }
  return guid + serial ? bad(['GUID=' + guid + ' SERIAL=' + serial + ' in ' + hit.join(', ')]) : ok('GUID 0, SERIAL 0 across ' + files.length + ' phase files (sources/ excluded)');
});

// ── V-161.14-PRIVATE ──────────────────────────────────────────────────────────────────────────
check('V-161.14-PRIVATE', () => {
  const v = loadNeedles(process.env[NEEDLES_ENV]);
  if (v.state === 'unset') return { skip: true, detail: NEEDLES_ENV + ' is unset; the private-needle check did not run' };
  if (v.state !== 'ok') return bad([NEEDLE_PROBLEM[v.state]]);
  const scope = privateScope();
  if (scope.missing.length) return bad(scope.missing);
  const r = privateScan(v.n, scope.files, allowPhraseRe());
  const detail = 'needles=' + v.n.needles + ' records=' + v.n.records.length + ' units=' + r.units + ' files=' + r.files + ' hits=' + r.hits + ' hitFiles=' + r.hitFiles.length;
  const extra = [...r.hitFiles, ...(LOCATE ? r.locate : [])];
  return r.hits ? bad([detail, ...extra]) : ok(detail);
});

// ── Run ───────────────────────────────────────────────────────────────────────────────────────
if (ARGV.includes('--staged')) process.exit(stagedMode(LOCATE));
if (ARGV.includes('--range')) process.exit(rangeMode(ARGV.slice(ARGV.indexOf('--range') + 1).filter((a) => a !== '--locate'), LOCATE));
let pass = 0;
let fail = 0;
let skip = 0;
for (const { id, fn } of CHECKS) {
  let r;
  try { r = fn(); } catch (e) { r = { pass: false, detail: 'threw: ' + e.message }; }
  if (r.skip) skip++; else if (r.pass) pass++; else fail++;
  console.log((r.skip ? 'SKIP' : r.pass ? 'PASS' : 'FAIL') + '  ' + id + ': ' + r.detail);
}
console.log('Result: ' + pass + ' PASS, ' + fail + ' FAIL, ' + skip + ' SKIPPED');
process.exit(fail > 0 ? 1 : 0);
