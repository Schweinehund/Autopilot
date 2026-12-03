#!/usr/bin/env node
// check-phase-161.2.mjs -- Phase 161.2 structural leaf (macOS SentinelOne agent deployment recipe and admin document)
//
// Standalone validator templated on check-phase-161.1.mjs. NO chain, and this leaf launches no other
// process (D-24): every assertion is a static file read. The v1.23 apex is wired by Phase 167, which adds
// '161.2' to CHAIN_EXTRA; check-phase-159.mjs is not edited here.
//
// STRUCTURAL ONLY. This leaf makes no claim about prose truth. Every check pins a needle, a literal, or
// a registry-derived count; none pins a line number or a file's line count (a pin on a file another
// phase may edit blocked a mandated edit in Phase 155). The secrets check reports counts only, never the
// matched text (D-36).
//
// The documents this leaf covers are listed in RECIPES (recipe 14) and GUIDES (the admin guide).
//
// Changed by quick 261203-bui (999.5 IN-01): current comments; SELF reads this file's source with a planted-entry
// negative control; runner labels show the check position.
//
// Assertion classes:
//   V-161.2-FIXTURES      inline fixtures prove the decision-block parser rejects a missing blank line,
//                          a missing table and a dead branch link, that githubSlug turns a spaced em dash
//                          into a double hyphen, and that the secrets detector fires on a token-, GUID-,
//                          email- and management-host-shaped string while staying silent on the Intune
//                          Provisioning Client AppId and on a reverse-DNS bundle ID that starts like a host
//   V-161.2-REGISTRY      one exact RE-index row per document, status Draft or Approved, equal to the
//                          file's frontmatter status
//   V-161.2-FRONTMATTER   nine keys, fixed owner/type/platform/audience, 1 to 90 day review window,
//                          visible block equal to the frontmatter, one H1 equal to the title
//   V-161.2-SUMMARY-D06   (recipes only) ## Summary is the first H2 and opens "Following this recipe yields "
//   V-161.2-DECISIONBLOCK (recipes only) every Ask-the-admin lead-in is followed by one blank line and a
//                          table; Case 1 Branch cells link to H2 or H3 headings of the same file; minimum
//                          block count
//   V-161.2-ANCHORS       every relative link and fragment in each document resolves
//   V-161.2-CANARY        the filename-map and publish-bundle canary literals match the registry; the
//                          filename map has a row for each document
//   V-161.2-NOTWIRED      none of the three barred hubs names a document filename
//   V-161.2-NOSECRETS     no document carries a token-shaped string, a GUID other than the Intune
//                          Provisioning Client AppId, an email-shaped string or a management host name
//   V-161.2-HUBWIRING     each of the seven D-25 and D-42 surfaces names the document filenames it must carry
//   V-161.2-CROSSLINK     recipe 14 links the admin guide and recipe 11, the admin guide links recipe 14,
//                          and every such link and fragment resolves
//   V-161.2-SELF          this file's source declares an empty CHAIN_PHASES and an empty CHAIN_SKIP, and a
//                          planted 161.2 entry is caught
//
// Usage: node scripts/validation/check-phase-161.2.mjs [--verbose]
// Exit code: 0 if all PASS or SKIPPED; 1 if any FAIL.

// Node built-ins ONLY
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import process from 'node:process';

const argv = process.argv.slice(2);
const VERBOSE = argv.includes('--verbose');

function readFile(relPath) {
  const abs = join(process.cwd(), relPath);
  if (!existsSync(abs)) return null;
  return readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
}

// Lightweight: NO chain (chain lives only in the apex).
const CHAIN_PHASES = [];
const CHAIN_SKIP = new Set([]);

const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP_SCRIPT = 'scripts/pipeline/build-filename-map.mjs';
const PUBLISH_BUNDLE_SCRIPT = 'scripts/pipeline/build-publish-bundle.mjs';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';

// The documents this leaf covers: RECIPES holds recipe 14 and GUIDES holds the admin guide.
const RECIPES = [
  {
    id: 'RE-247',
    file: 'docs/recipes/14-mac-sentinelone-agent.md',
    title: 'Mac with SentinelOne Agent: Silent Intune Deployment',
    minDecisionBlocks: 2,
  },
];
const GUIDES = [
  {
    id: 'RE-248',
    file: 'docs/admin-setup-macos/12-sentinelone-agent-deployment.md',
    title: 'macOS SentinelOne Agent Deployment',
  },
];
const ENTRIES = [...RECIPES, ...GUIDES];

// The only GUID a document may carry: the Intune Provisioning Client AppId the enrollment time grouping page prints (D-47).
const ALLOWED_GUIDS = ['f1346770-5b25-470b-88bd-d5744ab7952c'];

// Ratified invariant: recipes are not referenced from these three hubs (check-phase-132/137/152).
const BARRED_HUBS = [
  'docs/common-issues.md',
  'docs/quick-ref-l1.md',
  'docs/quick-ref-l2.md',
];

const CASE1_HEADER = '| Option | When to choose | Consequence if wrong | Branch |';
const CASE2_HEADER = '| Option | When to choose | Recorded as |';

// ── Helpers copied verbatim from scripts/validation/check-nav-hub-links.mjs ──────────────────

// relNormalize (check-nav-hub-links.mjs, verbatim)
// relNormalize: strip CWD prefix and normalize backslashes to forward-slashes.
// NOTE: case-sensitive / Linux-CI posture (D-01) -- this checker does not lowercase or
// otherwise normalize case; on Windows, existsSync() is incidentally case-insensitive,
// but the resolved-path comparisons below are exact-string, matching Linux CI behavior.
function relNormalize(abs) {
  return abs
    .replace(process.cwd() + '\\', '')
    .replace(process.cwd() + '/', '')
    .replace(/\\/g, '/');
}

// buildFenceMask, githubSlug, stripHeadingText, computeAnchorSetFromContent (check-nav-hub-links.mjs, verbatim)
// buildFenceMask: mask code-fence-interior lines (retrofit-mermaid-structural.mjs:262-280,
// verbatim) -- excludes fenced ```markdown/```text example headings and links from both
// the anchor-set builder and the link scanner.
// LINK-05 (Phase 143, D-16/D-21): ` {0,3}` leading allowance = CommonMark indented-fence rule; this is the reference instance the other 14 fence-mask sites copy verbatim.
function buildFenceMask(lines) {
  const mask = new Array(lines.length).fill(false);
  let fenced = false, fenceChar = '', fenceLen = 0;
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i];
    if (!fenced) {
      const m = t.match(/^ {0,3}(`{3,}|~{3,})/);
      if (m) { fenced = true; fenceChar = m[1][0]; fenceLen = m[1].length; }
    } else {
      const m = t.match(/^ {0,3}(`{3,}|~{3,})/);
      if (m && m[1][0] === fenceChar && m[1].length >= fenceLen) {
        fenced = false;
      } else {
        mask[i] = true;
      }
    }
  }
  return mask;
}

// ── Task 1: GitHub-exact slugify + resolvable-anchor-set builder ────────────────────────────

// githubSlug: lowercase; strip every char NOT in [a-z0-9 _-] IN PLACE (deletion, never a
// space-substitution -- this is what produces the double-hyphen artifact when the stripped
// punctuation was itself surrounded by spaces on both sides); replace each remaining space
// with a single hyphen; never collapse consecutive hyphens.
function githubSlug(text) {
  let s = text.toLowerCase();
  s = s.replace(/[^a-z0-9 _-]/g, '');
  s = s.replace(/ /g, '-');
  return s;
}

// stripHeadingText: strip inline emphasis markers (backticks/**) before slugifying, mirroring
// c17-eee-contract.mjs:191's `.replace(/\*\*/g, '')` precedent -- GitHub slugifies RENDERED
// text, not raw markdown source. A trailing {#id} token is deliberately NOT stripped here:
// GitHub does not implement Pandoc/kramdown heading-attribute syntax, so `{#id}` renders as
// literal heading text and flows into githubSlug() exactly like any other characters (its
// `{`, `#`, `}` punctuation is stripped there by the existing [^a-z0-9 _-] filter).
function stripHeadingText(raw) {
  return raw
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .trim();
}

// computeAnchorSetFromContent: pure function over a content string (fence-masked internally).
// GitHub anchor model: union of (a) every explicit <a id="..."></a> value, added VERBATIM, and
// (b) every heading's GitHub-slug with Map<slugBase,count> encounter-order dedup (2nd
// occurrence -> -1, 3rd -> -2, ...). A trailing `{#id}` token on a heading is deliberately NOT
// special-cased: GitHub does not support Pandoc/kramdown heading-attribute syntax, so the token
// renders as literal heading text and simply flows through the same slug pipeline as any other
// heading text -- exactly as GitHub itself renders it (see
// docs/l1-runbooks/30-linux-enrollment-failed.md:53,63 and 143-RESEARCH.md's worked example).
// Do not re-add a `{#id}`-recognition branch under a different name (143-CONTEXT.md D-01/D-02,
// RESEARCH.md Pitfall 1) -- the GitHub model is the ABSENCE of special-casing, not a rewrite of it.
//
// NOTE ON <a id> PREFIXING: GitHub rewrites every authored `id` to `user-content-<id>` at
// render time, while heading permalink `href`s stay UNPREFIXED -- GitHub's client-side JS
// reconciles the two. This checker deliberately models the un-prefixed authored id (comparing
// the authored link fragment against the authored `id`/heading slug, both unprefixed) and MUST
// NOT be "corrected" to expect the `user-content-` prefix (143-RESEARCH.md Open Question 3,
// verified against GitHub's own rendering API).
function computeAnchorSetFromContent(content) {
  const set = new Set();
  const lines = content.split('\n');
  const fenceMask = buildFenceMask(lines);

  // (a) <a id="..."></a> anchors -- whole content, fence-masked, verbatim. A per-line global
  // loop (not a single-match call) is required: docs/admin-setup-android/05-dedicated-devices.md:242
  // carries two adjacent tags on one line, and a single-match implementation would silently drop
  // the second.
  for (let i = 0; i < lines.length; i++) {
    if (fenceMask[i]) continue;
    for (const m of lines[i].matchAll(/<a\s+id\s*=\s*"([a-zA-Z0-9_-]+)"\s*>\s*<\/a>/g)) {
      set.add(m[1]);
    }
  }

  // (b) headings -> slugify with per-file encounter-order dedup. Every heading ALWAYS produces
  // an auto-slug and ALWAYS consumes a dedup count -- there is no suppression branch (GitHub
  // never suppresses a heading's auto-slug, regardless of a trailing {#id}-shaped token).
  const seen = new Map(); // slugBase -> occurrence count so far
  for (let i = 0; i < lines.length; i++) {
    if (fenceMask[i]) continue;
    const m = lines[i].match(/^#{1,6}\s+(.*)$/);
    if (!m) continue;
    const headingText = stripHeadingText(m[1]);
    const base = githubSlug(headingText);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const slug = count === 0 ? base : `${base}-${count}`;
    set.add(slug);
  }

  return set;
}

// extractLinks, resolveLinkTarget (check-nav-hub-links.mjs, verbatim)
// extractLinks: scan non-fenced lines for [text](target), 1-based line numbers. Inline
// single-backtick code spans are masked (replaced with an equal-length run of spaces) before
// the link regex runs, so a link-shaped construct inside a code span -- e.g. a PowerShell
// `[xml](Get-Content ...)` cast -- is never misread as a markdown link. Masking preserves line
// length so column arithmetic elsewhere stays exact. LINK-02:
// docs/recipes/03-windows-11-multi-app-kiosk.md:173 is the real corpus instance this leg exists
// to fix. A single-backtick-run regex is sufficient -- RESEARCH.md Q2 measured zero
// multi-backtick spans anywhere in docs/, so a CommonMark-conformant tokenizer would be unused
// complexity.
function extractLinks(lines, fenceMask) {
  const links = [];
  const linkRe = /\[([^\]]*)\]\(([^)]+)\)/g;
  const codeSpanRe = /`[^`\n]*`/g;
  for (let i = 0; i < lines.length; i++) {
    if (fenceMask[i]) continue;
    const maskedLine = lines[i].replace(codeSpanRe, (span) => ' '.repeat(span.length));
    linkRe.lastIndex = 0;
    let m;
    while ((m = linkRe.exec(maskedLine)) !== null) {
      links.push({ text: m[1], target: m[2], line: i + 1 });
    }
  }
  return links;
}

// resolveLinkTarget: path resolution is ALWAYS relative to the LINKING file's own directory
// (path.dirname(linkingFileAbs)) -- never process.cwd(). This is the exact bug class the 11
// pre-existing `../`-over-escape links in quick-ref-l2.md exhibit; the checker itself must
// not repeat the mistake it exists to detect. Returns null for http(s)/mailto (out of scope).
// Never throws on a pathological `../../../../etc/passwd`-style target -- path.resolve() is
// pure string math, and the caller's existsSync() simply reports "not found."
function resolveLinkTarget(linkingAbsPath, target) {
  if (/^(https?:|mailto:)/.test(target)) return null;
  const hashIdx = target.indexOf('#');
  const filePart = hashIdx === -1 ? target : target.slice(0, hashIdx);
  const fragPart = hashIdx === -1 ? '' : target.slice(hashIdx + 1);
  const linkingDir = dirname(linkingAbsPath);
  const resolvedAbs = filePart === '' ? linkingAbsPath : resolve(linkingDir, filePart);
  const resolvedRel = relNormalize(resolvedAbs);
  return { resolvedAbs, resolvedRel, fragPart };
}

// ── Local helpers ───────────────────────────────────────────────────────────────────────────

// parseFrontmatter: flat `key: value` pairs between the first two `---` lines; null when absent.
function parseFrontmatter(content) {
  const m = content.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].trim();
  }
  fm.__end = m[0].length;
  return fm;
}

// headingSlugs: GitHub slugs (with the same encounter-order dedup as computeAnchorSetFromContent)
// of the fence-masked headings whose level is in `levels`.
function headingSlugs(content, levels) {
  const out = new Set();
  const lines = content.split('\n');
  const mask = buildFenceMask(lines);
  const seen = new Map();
  for (let i = 0; i < lines.length; i++) {
    if (mask[i]) continue;
    const m = lines[i].match(/^(#{1,6})\s+(.*)$/);
    if (!m) continue;
    const base = githubSlug(stripHeadingText(m[2]));
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    if (levels.includes(m[1].length)) out.add(count === 0 ? base : `${base}-${count}`);
  }
  return out;
}

const norm = (s) => s.replace(/\s+/g, ' ').trim();

// parseDecisionBlocks: structural parser for the STD-05 composite block. Returns { count, errors }.
// A lead-in line is a blockquote opening `> **Ask the admin:**` at any indentation outside a code fence.
function parseDecisionBlocks(content) {
  const lines = content.split('\n');
  const mask = buildFenceMask(lines);
  const h23 = headingSlugs(content, [2, 3]);
  const errors = [];
  let count = 0;
  for (let i = 0; i < lines.length; i++) {
    if (mask[i] || !/^\s*> \*\*Ask the admin:\*\*/.test(lines[i])) continue;
    count++;
    const where = 'lead-in "' + lines[i].trim().slice(0, 40) + '"';
    if (i + 1 >= lines.length || lines[i + 1].trim() !== '') {
      errors.push(where + ' is not followed by a blank line');
      continue;
    }
    const header = i + 2 < lines.length ? norm(lines[i + 2]) : '';
    if (header === '' || header.startsWith('>')) {
      errors.push(where + ' is followed by more than one blank line or by prose, not a table');
      continue;
    }
    const isCase1 = header === CASE1_HEADER;
    if (!isCase1 && header !== CASE2_HEADER) {
      errors.push(where + ' is not followed by a Case 1 or Case 2 header row (got "' + header.slice(0, 50) + '")');
      continue;
    }
    const sep = i + 3 < lines.length ? lines[i + 3].trim() : '';
    if (!/^\|[\s:|-]+\|$/.test(sep) || !sep.includes('-')) {
      errors.push(where + ' has a header row without a separator row');
      continue;
    }
    if (!isCase1) continue;
    for (let j = i + 4; j < lines.length && lines[j].trim().startsWith('|'); j++) {
      const cells = lines[j].trim().replace(/^\|/, '').replace(/\|$/, '').split('|');
      const branch = cells[cells.length - 1] || '';
      for (const m of branch.matchAll(/\]\(#([^)\s]+)\)/g)) {
        if (!h23.has(m[1])) errors.push(where + ' Branch cell links to #' + m[1] + ', which is not an H2 or H3 heading of the file');
      }
    }
  }
  return { count, errors };
}

// ── Secrets detector (D-10, D-36). Reports counts only, never the matched text. ─────────────────
// Token shape: the base64 JSON prefix plus at least 17 more characters, 20 or more in all.
// Host shape: the trailing word boundary is required. Without it the pattern matches inside a
// reverse-DNS bundle ID such as the network monitoring one, which a pilot can legitimately put in a document.
function scanSecrets(text) {
  const tokens = (text.match(/eyJ[A-Za-z0-9_-]{17,}/g) || []).length;
  const guids = (text.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi) || [])
    .filter((g) => !ALLOWED_GUIDS.includes(g.toLowerCase())).length;
  const emails = (text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).length;
  const hosts = (text.match(/[a-z0-9-]+\.sentinelone\.net\b/gi) || []).length;
  return { tokens, guids, emails, hosts };
}

// Fixtures are built by concatenation at run time so no matching literal sits in this file's own source.
const FIX_SECRET_TOKEN = 'a ' + 'eyJ' + 'abcdefghijklmnopqrstuvwxyz0123456789' + ' b';
const FIX_SECRET_GUID = 'a ' + '12345678' + '-1234-1234-1234-' + '123456789012' + ' b';
const FIX_SECRET_EMAIL = 'a ' + 'someone' + '@' + 'example' + '.com' + ' b';
const FIX_SECRET_HOST = 'a ' + 'x' + '.sentinelone' + '.net' + ' b';
const FIX_ALLOWED_APPID = 'AppId ' + ALLOWED_GUIDS[0];
const FIX_BUNDLE_ID = 'bundle com.sentinelone.network-monitoring and com.sentinelone.network-monitoring.extension';

const checks = [];

// === V-161.2-FIXTURES ===
const FIX_GOOD_CASE2 = [
  '> **Ask the admin:** Which method?', '',
  '| Option | When to choose | Recorded as |', '|---|---|---|', '| A | because | `x` |', '',
].join('\n');
const FIX_NO_BLANK = [
  '> **Ask the admin:** Which method?',
  '| Option | When to choose | Recorded as |', '|---|---|---|', '| A | because | `x` |', '',
].join('\n');
const FIX_BLANK_THEN_PROSE = [
  '> **Ask the admin:** Which method?', '', 'Choose carefully.', '',
].join('\n');
const FIX_MISSING_TABLE = '> **Ask the admin:** Which method?\n';
const FIX_DEAD_BRANCH = [
  '## Real branch', '',
  '> **Ask the admin:** Which path?', '',
  '| Option | When to choose | Consequence if wrong | Branch |', '|---|---|---|---|',
  '| A | because | loses x | [Real](#real-branch) |', '| B | because | loses y | [Gone](#no-such-heading) |', '',
].join('\n');
checks.push({
  id: 'FIXTURES',
  name: 'V-161.2-FIXTURES: the parser rejects malformed blocks, a spaced em dash slugs to a double hyphen, and the secrets detector fires and stays silent where it must',
  run() {
    const good = parseDecisionBlocks(FIX_GOOD_CASE2);
    if (good.count !== 1 || good.errors.length !== 0) {
      return { pass: false, detail: 'a well-formed Case 2 block was not accepted: ' + JSON.stringify(good) };
    }
    const bad = [
      ['lead-in followed directly by a table row', FIX_NO_BLANK],
      ['lead-in followed by a blank line and prose', FIX_BLANK_THEN_PROSE],
      ['lead-in with no table', FIX_MISSING_TABLE],
    ];
    for (const [label, text] of bad) {
      const r = parseDecisionBlocks(text);
      if (r.count !== 1 || r.errors.length !== 1) {
        return { pass: false, detail: 'parser did not reject ' + label + ': ' + JSON.stringify(r) };
      }
    }
    const dead = parseDecisionBlocks(FIX_DEAD_BRANCH);
    if (dead.errors.length !== 1 || !dead.errors[0].includes('#no-such-heading')) {
      return { pass: false, detail: 'parser did not reject exactly the dead Case 1 branch link: ' + JSON.stringify(dead) };
    }
    const slug = githubSlug('Step one — pick a method');
    if (slug !== 'step-one--pick-a-method') {
      return { pass: false, detail: 'githubSlug of a spaced em dash is "' + slug + '", expected a double hyphen' };
    }
    const fired = [
      ['token', FIX_SECRET_TOKEN, 'tokens'],
      ['GUID outside the allow-list', FIX_SECRET_GUID, 'guids'],
      ['email', FIX_SECRET_EMAIL, 'emails'],
      ['management host', FIX_SECRET_HOST, 'hosts'],
    ];
    for (const [label, text, key] of fired) {
      const r = scanSecrets(text);
      if (r[key] !== 1 || r.tokens + r.guids + r.emails + r.hosts !== 1) {
        return { pass: false, detail: 'the secrets detector did not fire exactly once on a ' + label + ' fixture: ' + JSON.stringify(r) };
      }
    }
    for (const [label, text] of [['the Intune Provisioning Client AppId', FIX_ALLOWED_APPID], ['a reverse-DNS bundle ID that starts like a host', FIX_BUNDLE_ID]]) {
      const r = scanSecrets(text);
      if (r.tokens + r.guids + r.emails + r.hosts !== 0) {
        return { pass: false, detail: 'the secrets detector fired on ' + label + ': ' + JSON.stringify(r) };
      }
    }
    return { pass: true, detail: 'good block accepted; 3 malformed shapes and 1 dead branch link rejected; spaced em dash slugs to a double hyphen; 4 secret shapes fire, 2 allowed shapes stay silent' };
  }
});

// === V-161.2-REGISTRY ===
checks.push({
  id: 'REGISTRY',
  name: 'V-161.2-REGISTRY: one exact RE-index row per document, Draft or Approved, equal to the frontmatter status',
  run() {
    const idx = readFile(RE_INDEX);
    if (idx === null) return { pass: false, detail: RE_INDEX + ' missing' };
    const lines = idx.split('\n');
    const problems = [];
    for (const r of ENTRIES) {
      const rows = lines.filter((l) => l.startsWith('| ' + r.id + ' |'));
      if (rows.length !== 1) { problems.push(r.id + ': expected 1 row, got ' + rows.length); continue; }
      const prefix = '| ' + r.id + ' | ' + r.file + ' | ' + r.title + ' | Guide | ';
      const m = rows[0].startsWith(prefix) && rows[0].slice(prefix.length).match(/^(Draft|Approved) \|\s*$/);
      if (!m) { problems.push(r.id + ': row is not "| id | file | title | Guide | Draft-or-Approved |"'); continue; }
      const c = readFile(r.file);
      const fm = c === null ? null : parseFrontmatter(c);
      if (!fm) { problems.push(r.id + ': ' + r.file + ' missing or has no frontmatter'); continue; }
      if (fm.status !== m[1]) problems.push(r.id + ': registry status ' + m[1] + ' differs from frontmatter status ' + fm.status);
    }
    if (problems.length) return { pass: false, detail: problems.join('; ') };
    return { pass: true, detail: ENTRIES.length + ' document row(s) exact, status agrees with the frontmatter' };
  }
});

// === V-161.2-FRONTMATTER ===
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];
checks.push({
  id: 'FRONTMATTER',
  name: 'V-161.2-FRONTMATTER: nine keys, fixed owner/type/platform/audience, 1 to 90 day review window, visible block and H1 agree',
  run() {
    const problems = [];
    for (const r of ENTRIES) {
      const c = readFile(r.file);
      if (c === null) { problems.push(r.file + ' missing'); continue; }
      const fm = parseFrontmatter(c);
      if (!fm) { problems.push(r.id + ': no frontmatter'); continue; }
      const absent = FM_KEYS.filter((k) => !fm[k]);
      if (absent.length) { problems.push(r.id + ': keys absent or empty: ' + absent.join(', ')); continue; }
      if (fm.doc_id !== r.id) problems.push(r.id + ': doc_id is ' + fm.doc_id);
      const fixed = { owner: 'Intune Admin Lead', doc_type: 'Guide', platform: 'macOS', audience: 'admin' };
      for (const [k, v] of Object.entries(fixed)) if (fm[k] !== v) problems.push(r.id + ': ' + k + ' is "' + fm[k] + '", expected "' + v + '"');
      const days = (Date.parse(fm.review_by) - Date.parse(fm.last_verified)) / 86400000;
      if (!(days >= 1 && days <= 90)) problems.push(r.id + ': review_by minus last_verified is ' + days + ' days, expected 1 to 90');
      const body = c.slice(fm.__end).replace(/^\n+/, '');
      const block = '**Platform:** ' + fm.platform + ' · **Doc Type:** ' + fm.doc_type + ' · **Doc ID:** ' + fm.doc_id + ' · **Status:** ' + fm.status;
      if (body.split('\n')[0] !== block) problems.push(r.id + ': the visible block is not the line built from the frontmatter');
      const lines = c.split('\n');
      const mask = buildFenceMask(lines);
      const h1 = lines.filter((l, i) => !mask[i] && /^# /.test(l));
      if (h1.length !== 1 || h1[0] !== '# ' + r.title) problems.push(r.id + ': the only H1 must equal "' + r.title + '" (found ' + h1.length + ')');
    }
    if (problems.length) return { pass: false, detail: problems.join('; ') };
    return { pass: true, detail: ENTRIES.length + ' document(s): frontmatter, visible block and H1 agree' };
  }
});

// === V-161.2-SUMMARY-D06 ===
checks.push({
  id: 'SUMMARY-D06',
  name: "V-161.2-SUMMARY-D06: '## Summary' is the first H2 and opens 'Following this recipe yields '",
  run() {
    const problems = [];
    for (const r of RECIPES) {
      const c = readFile(r.file);
      if (c === null) { problems.push(r.file + ' missing'); continue; }
      const lines = c.split('\n');
      const mask = buildFenceMask(lines);
      const h2 = lines.findIndex((l, i) => !mask[i] && /^## /.test(l));
      if (h2 === -1 || lines[h2] !== '## Summary') { problems.push(r.id + ': the first H2 is not "## Summary"'); continue; }
      const first = lines.slice(h2 + 1).find((l) => l.trim() !== '');
      if (!first || !first.startsWith('Following this recipe yields ')) problems.push(r.id + ': the Summary does not open "Following this recipe yields "');
    }
    if (problems.length) return { pass: false, detail: problems.join('; ') };
    return { pass: true, detail: RECIPES.length + ' recipe(s): Summary is the first H2 and opens with the end-state phrase' };
  }
});

// === V-161.2-DECISIONBLOCK ===
checks.push({
  id: 'DECISIONBLOCK',
  name: 'V-161.2-DECISIONBLOCK: every Ask-the-admin lead-in is followed by a blank line and a Case 1 or Case 2 table; branch links resolve; minimum block count met',
  run() {
    const problems = [];
    let total = 0;
    for (const r of RECIPES) {
      const c = readFile(r.file);
      if (c === null) { problems.push(r.file + ' missing'); continue; }
      const res = parseDecisionBlocks(c);
      total += res.count;
      for (const e of res.errors) problems.push(r.id + ': ' + e);
      if (res.count < r.minDecisionBlocks) problems.push(r.id + ': ' + res.count + ' decision block(s), expected at least ' + r.minDecisionBlocks);
    }
    if (problems.length) return { pass: false, detail: problems.join('; ') };
    return { pass: true, detail: total + ' decision block(s) across ' + RECIPES.length + ' recipe(s), all well formed' };
  }
});

// === V-161.2-ANCHORS ===
checks.push({
  id: 'ANCHORS',
  name: 'V-161.2-ANCHORS: every relative link in each document resolves to a file, and every fragment resolves in the target',
  run() {
    const problems = [];
    let links = 0;
    for (const r of ENTRIES) {
      const c = readFile(r.file);
      if (c === null) { problems.push(r.file + ' missing'); continue; }
      const lines = c.split('\n');
      const found = extractLinks(lines, buildFenceMask(lines));
      for (const l of found) {
        const t = resolveLinkTarget(join(process.cwd(), r.file), l.target);
        if (t === null) continue;
        links++;
        if (!existsSync(t.resolvedAbs)) { problems.push(r.id + ':' + l.line + ' -> ' + l.target + ' (file not found)'); continue; }
        if (t.fragPart && t.resolvedRel.endsWith('.md')) {
          const tc = readFile(t.resolvedRel);
          if (tc === null || !computeAnchorSetFromContent(tc).has(t.fragPart)) problems.push(r.id + ':' + l.line + ' -> ' + l.target + ' (anchor not found)');
        }
      }
    }
    if (problems.length) return { pass: false, detail: problems.join('; ') };
    return { pass: true, detail: links + ' relative link(s) resolved across ' + ENTRIES.length + ' document(s)' };
  }
});

// === V-161.2-CANARY ===
function singleCanary(path, re) {
  const c = readFile(path);
  if (c === null) return { error: path + ' missing' };
  const m = [...c.matchAll(re)];
  if (m.length !== 1) return { error: path + ': expected exactly 1 canary literal, found ' + m.length };
  return { value: Number(m[0][1]) };
}
checks.push({
  id: 'CANARY',
  name: 'V-161.2-CANARY: the filename-map and publish-bundle canary literals match the registry, and the filename map has a row per document',
  run() {
    const idx = readFile(RE_INDEX);
    if (idx === null) return { pass: false, detail: RE_INDEX + ' missing' };
    const rows = idx.split('\n').filter((l) => /^\| RE-/.test(l));
    const approved = rows.filter((l) => /\| Approved \|\s*$/.test(l)).length;
    const fmap = singleCanary(FILENAME_MAP_SCRIPT, /rows\.length === (\d{3})\b/g);
    const bundle = singleCanary(PUBLISH_BUNDLE_SCRIPT, /rows\.length === (\d{3})\b/g);
    const problems = [];
    if (fmap.error) problems.push(fmap.error);
    else if (fmap.value !== rows.length) problems.push(FILENAME_MAP_SCRIPT + ' canary ' + fmap.value + ' differs from the ' + rows.length + ' registry rows');
    if (bundle.error) problems.push(bundle.error);
    else if (bundle.value !== approved) problems.push(PUBLISH_BUNDLE_SCRIPT + ' canary ' + bundle.value + ' differs from the ' + approved + ' Approved registry rows');
    const map = readFile(FILENAME_MAP);
    if (map === null) problems.push(FILENAME_MAP + ' missing');
    else {
      const mapLines = map.split('\n');
      for (const r of ENTRIES) {
        if (!mapLines.some((l) => l.startsWith('| ' + r.id + ' | ' + r.file + ' |'))) problems.push(FILENAME_MAP + ' has no row for ' + r.id);
      }
    }
    if (problems.length) return { pass: false, detail: problems.join('; ') };
    return { pass: true, detail: 'filename-map canary ' + fmap.value + ' = ' + rows.length + ' registry rows; publish-bundle canary ' + bundle.value + ' = ' + approved + ' Approved rows' };
  }
});

// === V-161.2-NOTWIRED ===
checks.push({
  id: 'NOTWIRED',
  name: 'V-161.2-NOTWIRED: none of the three barred hubs names a document filename',
  run() {
    const problems = [];
    for (const hub of BARRED_HUBS) {
      const c = readFile(hub);
      if (c === null) { problems.push(hub + ' missing'); continue; }
      for (const r of ENTRIES) {
        const base = r.file.split('/').pop();
        if (c.includes(base)) problems.push(hub + ' names ' + base);
      }
    }
    if (problems.length) return { pass: false, detail: problems.join('; ') };
    return { pass: true, detail: BARRED_HUBS.length + ' barred hubs name none of ' + ENTRIES.length + ' document filename(s)' };
  }
});

// === V-161.2-NOSECRETS ===
checks.push({
  id: 'NOSECRETS',
  name: 'V-161.2-NOSECRETS: no document carries a token-shaped string, a GUID outside the allow-list, an email-shaped string or a management host name',
  run() {
    const problems = [];
    for (const r of ENTRIES) {
      const c = readFile(r.file);
      if (c === null) { problems.push(r.file + ' missing'); continue; }
      const s = scanSecrets(c);
      const n = s.tokens + s.guids + s.emails + s.hosts;
      if (n > 0) problems.push(r.id + ': ' + n + ' secret-shaped string(s) (' + s.tokens + ' token, ' + s.guids + ' GUID, ' + s.emails + ' email, ' + s.hosts + ' host); the matched text is never printed');
    }
    if (problems.length) return { pass: false, detail: problems.join('; ') };
    return { pass: true, detail: ENTRIES.length + ' document(s): 0 token, 0 GUID, 0 email, 0 management host' };
  }
});

// === V-161.2-HUBWIRING ===
// The positive half of the wiring contract (D-25, D-42): each surface below must name the document filenames it
// carries. NOTWIRED is the negative half. The needle is the filename, never a line number.
const WIRING = {
  'docs/index.md': ['RE-247'],
  'docs/admin-setup-macos/00-overview.md': ['RE-247', 'RE-248'],
  'docs/admin-setup-macos/03-configuration-profiles.md': ['RE-248'],
  'docs/admin-setup-macos/04-app-deployment.md': ['RE-247', 'RE-248'],
  'docs/admin-setup-macos/06-config-failures.md': ['RE-248'],
  'docs/l1-runbooks/13-macos-app-not-installed.md': ['RE-248'],
  'docs/decision-trees/06-macos-triage.md': ['RE-247'],
};
checks.push({
  id: 'HUBWIRING',
  name: 'V-161.2-HUBWIRING: each D-25 and D-42 surface names the document filenames it must carry',
  run() {
    const problems = [];
    let pairs = 0;
    for (const [surface, ids] of Object.entries(WIRING)) {
      const c = readFile(surface);
      if (c === null) { problems.push(surface + ' missing'); continue; }
      for (const id of ids) {
        const base = ENTRIES.find((r) => r.id === id).file.split('/').pop();
        pairs++;
        if (!c.includes(base)) problems.push(surface + ' does not name ' + base);
      }
    }
    if (problems.length) return { pass: false, detail: problems.join('; ') };
    return { pass: true, detail: Object.keys(WIRING).length + ' surfaces name all ' + pairs + ' required document filename(s)' };
  }
});

// === V-161.2-CROSSLINK ===
const RECIPE_11 = 'docs/recipes/11-mac-platform-sso-secure-enclave-key.md';
checks.push({
  id: 'CROSSLINK',
  name: 'V-161.2-CROSSLINK: recipe 14 links guide 12 and recipe 11, guide 12 links recipe 14, and every such link and fragment resolves',
  run() {
    const recipe = RECIPES[0].file;
    const guide = GUIDES[0].file;
    const pairs = [[recipe, guide], [recipe, RECIPE_11], [guide, recipe]];
    const problems = [];
    let resolved = 0;
    for (const [from, to] of pairs) {
      const c = readFile(from);
      if (c === null) { problems.push(from + ' missing'); continue; }
      const lines = c.split('\n');
      const hits = extractLinks(lines, buildFenceMask(lines))
        .map((l) => ({ l, t: resolveLinkTarget(join(process.cwd(), from), l.target) }))
        .filter((x) => x.t !== null && x.t.resolvedRel === to);
      if (hits.length === 0) { problems.push(from + ' has no link to ' + to); continue; }
      for (const { l, t } of hits) {
        if (!existsSync(t.resolvedAbs)) { problems.push(from + ':' + l.line + ' -> ' + l.target + ' (file not found)'); continue; }
        if (t.fragPart) {
          const tc = readFile(t.resolvedRel);
          if (tc === null || !computeAnchorSetFromContent(tc).has(t.fragPart)) { problems.push(from + ':' + l.line + ' -> ' + l.target + ' (anchor not found)'); continue; }
        }
        resolved++;
      }
    }
    if (problems.length) return { pass: false, detail: problems.join('; ') };
    return { pass: true, detail: resolved + ' cross-link(s) resolved: recipe 14 -> guide 12, recipe 14 -> recipe 11, guide 12 -> recipe 14' };
  }
});

// === V-161.2-SELF ===
function selfProblems(src) {
  const problems = [];
  if (!/^const CHAIN_PHASES = \[[^\]]*\];$/m.test(src)) problems.push('no column-0 CHAIN_PHASES declaration');
  const skip = src.match(/^const CHAIN_SKIP = new Set\(\[([^\]]*)\]\);$/m);
  if (!skip) problems.push('no column-0 CHAIN_SKIP declaration');
  else if (skip[1].trim() !== '') problems.push('CHAIN_SKIP non-empty -- empty-Set invariant violated');
  if (/^const CHAIN_\w+ = .*161\.2/m.test(src)) problems.push('a CHAIN_ declaration names 161.2 -- self-reference regression');
  return problems;
}
checks.push({
  id: 'SELF',
  name: 'V-161.2-SELF: CHAIN_PHASES does NOT include 161.2; CHAIN_SKIP is empty Set',
  run() {
    // Reads this file's own source: a check on the live constants alone can never fail while they hold their values.
    const src = readFile('scripts/validation/check-phase-161.2.mjs');
    if (src === null) return { pass: false, detail: 'own source not readable' };
    const planted = src.replace('const CHAIN_PHASES = [];', "const CHAIN_PHASES = ['161.2'];");
    if (selfProblems(planted).length === 0) return { pass: false, detail: 'negative control did not fire' };
    const problems = selfProblems(src);
    if (problems.length) return { pass: false, detail: problems.join('; ') };
    return { pass: true, detail: 'source declares an empty CHAIN_PHASES and an empty CHAIN_SKIP (standalone leaf; the apex wiring is Phase 167); a planted 161.2 entry was caught' };
  }
});

// === Runner loop (verbatim pattern from check-phase-155.mjs) ===
const LABEL_WIDTH = 60;
function padLabel(s) {
  if (s.length >= LABEL_WIDTH) return s + ' ';
  return s + ' ' + '.'.repeat(LABEL_WIDTH - s.length) + ' ';
}

let passed = 0, failed = 0, skipped = 0;
console.log('check-phase-161.2 -- Phase 161.2 deliverables (macOS SentinelOne agent recipe and admin document)\n');
for (const [i, check] of checks.entries()) {
  let result;
  try { result = check.run(); } catch (e) { result = { pass: false, detail: 'Unexpected error: ' + e.message }; }
  const prefix = '[' + (i + 1) + '/' + checks.length + '] ' + check.name;
  const showDetail = result.detail && (VERBOSE || !result.pass || result.skipped);
  if (result.skipped) {
    skipped++;
    process.stdout.write(padLabel(prefix) + 'SKIPPED' + (showDetail ? ' -- ' + result.detail : '') + '\n');
  } else if (result.pass) {
    passed++;
    process.stdout.write(padLabel(prefix) + 'PASS' + (showDetail ? ' -- ' + result.detail : '') + '\n');
  } else {
    failed++;
    process.stdout.write(padLabel(prefix) + 'FAIL -- ' + result.detail + '\n');
  }
}

process.stdout.write('\nResult: ' + passed + ' PASS, ' + failed + ' FAIL, ' + skipped + ' SKIPPED\n');
process.exit(failed > 0 ? 1 : 0);
