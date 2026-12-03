#!/usr/bin/env node
// 161.11 research tool (NOT a validator, never copied into scripts/). Count-only tenant needle scan (D-22, R-Q16).
//
// It holds no needle. The needles are derived in memory from the private tenant ledger, a file outside the repository
// that the caller names, and are never printed, logged or written. Output is one count line, plus the relative paths of
// any hit files. The repository is public, so the ledger path is always passed with $HOME and never written out here.
//
// Usage:
//   node 161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md"
//   node 161.11-needle-scan.mjs <ledger> --push <rev-list args>
//   node 161.11-needle-scan.mjs --self-test
//
// Derivation: candidates are the ledger's single-backtick spans, its table data cells, every GUID-shaped string and
// every domain-shaped token, each trimmed and at least 4 characters. A candidate that occurs (case-insensitively) in
// the public corpus, meaning every docs/ file and every .planning/phases/*/sources/ file at CORPUS_SHA, is a public
// string and is dropped. The rest are needles. This phase's own authored files (CONTEXT, discuss/) are NOT in the
// corpus: they are unpushed and unconfirmed as public, so they stay scanned.
//
// Scan, default mode: every path of `git ls-files` (the index, so stage a new file before scanning), case-insensitive.
// Binary files (a NUL byte in the first 8000 bytes) are skipped; a file starting FF FE is decoded as UTF-16LE first.
// Scan, --push mode (scripts/hooks/pre-push.sh calls this): the objects `git rev-list --objects <rev-list args>` names,
// meaning every blob a push would publish, even one deleted later in the range, plus each commit and tag object with its
// tree/parent/object sha lines dropped, so identity lines and messages are scanned and raw hex never matches a needle.
// Exit 0 clean, 1 on any hit or on 0 needles (a vacuous scan is a failure), 2 when the ledger cannot be read.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Asked of git, not counted in `..` steps: milestone close moves this folder one level deeper.
const ROOT = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: dirname(fileURLToPath(import.meta.url)) }).toString().trim();
const CORPUS_SHA = '5b6659fb47db0319e6eba00114c701960c5c0b50';

const HEX = '[0-9a-fA-F]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const DOMAIN_RE = /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|io|us|edu|gov|co|local)\b/gi;

export function deriveCandidates(ledger) {
  const c = new Set();
  for (const m of ledger.matchAll(/`([^`\n]+)`/g)) c.add(m[1].trim());
  for (const row of ledger.split(/\r?\n/)) {
    if (!row.startsWith('|') || /^\|[\s:|-]+\|?\s*$/.test(row)) continue; // data rows only, never the separator
    for (const cell of row.split('|').slice(1, -1)) c.add(cell.trim());
  }
  for (const m of ledger.matchAll(GUID_RE)) c.add(m[0]);
  for (const m of ledger.matchAll(DOMAIN_RE)) c.add(m[0]);
  return [...c].filter((x) => x.length >= 4);
}

// corpusLower: array of lower-cased public texts. Returns { needles, excluded }; needle text never leaves memory.
export function deriveNeedles(ledger, corpusLower) {
  const cand = deriveCandidates(ledger);
  const needles = cand.filter((x) => !corpusLower.some((t) => t.includes(x.toLowerCase())));
  return { needles, excluded: cand.length - needles.length };
}

// files: [{ path, text }]. Counts case-insensitive occurrences; returns counts and hit paths only.
export function scan(ledger, corpusLower, files) {
  const { needles, excluded } = deriveNeedles(ledger, corpusLower);
  const low = needles.map((n) => n.toLowerCase());
  let hits = 0;
  const hitFiles = [];
  for (const f of files) {
    const t = f.text.toLowerCase();
    let h = 0;
    for (const n of low) h += t.split(n).length - 1;
    if (h > 0) hitFiles.push(f.path);
    hits += h;
  }
  return { needles: needles.length, excluded, hits, hitFiles, code: hits > 0 || needles.length === 0 ? 1 : 0 };
}

// ── Self-test: synthetic inputs built from pieces at run time, never the real ledger ──
function selfTest() {
  let pass = 0, fail = 0;
  const check = (name, ok) => { if (ok) pass++; else { fail++; console.log('FAIL: ' + name); } };
  const pub = 'zq' + 'pub' + 'lic' + 'span';
  const priv = 'zq' + 'pri' + 'vate' + 'span';
  const ledger1 = ['| Name | Value |', '|---|---|', '| a | `' + priv + '` |', '| b | `' + pub + '` |'].join('\n');
  const corpus = [('some public text with ' + pub).toLowerCase()];
  const r1 = scan(ledger1, corpus, [{ path: 'x.md', text: 'leak: ' + priv.toUpperCase() }, { path: 'y.md', text: 'clean ' + pub }]);
  check('case 1: a span absent from the corpus is a needle and is counted (case-insensitively)', r1.needles >= 1 && r1.hits === 1 && r1.hitFiles.join() === 'x.md' && r1.code === 1);
  const r2 = scan(ledger1, corpus, [{ path: 'y.md', text: 'clean ' + pub + ' ' + pub }]);
  check('case 2: a span present in the corpus is excluded and never counted', r2.hits === 0 && r2.excluded >= 1 && r2.code === 0);
  const g = ['0a1b2c3d', '4e5f', '6a7b', '8c9d', '0e1f2a3b4c5d'].join('-');
  const r3 = scan('tenant id ' + g + ' here', [], [{ path: 'z.md', text: 'GUID ' + g }]);
  check('case 3: a GUID built from pieces in the ledger becomes a needle', r3.needles >= 1 && r3.hits === 1);
  const r4 = scan('| h |\n|---|\n| ab |\n', [], [{ path: 'z.md', text: 'nothing' }]);
  check('case 4: a ledger that yields no needle exits 1 (a vacuous scan fails)', r4.needles === 0 && r4.code === 1);
  console.log('self-test: ' + pass + ' passed, ' + fail + ' failed');
  return fail === 0 ? 0 : 1;
}

// ── Real run ──
const gitBuf = (args, input) => execFileSync('git', args, { cwd: ROOT, maxBuffer: 1 << 30, input });
const decode = (b) => (b.length >= 2 && b[0] === 0xff && b[1] === 0xfe ? b.toString('utf16le') : b.toString('utf8'));

// Feeds object names to `cat-file --batch`; returns [{ name, type, buf }]. "<name> missing" lines carry no body.
function batchObjects(names) {
  const out = gitBuf(['cat-file', '--batch'], names.join('\n') + '\n');
  const objs = [];
  let pos = 0;
  while (pos < out.length) {
    const nl = out.indexOf(0x0a, pos);
    const head = out.toString('utf8', pos, nl).split(' ');
    if (head[1] === 'missing') { pos = nl + 1; continue; }
    const size = Number(head[2]);
    objs.push({ name: head[0], type: head[1], buf: out.subarray(nl + 1, nl + 1 + size) });
    pos = nl + 1 + size + 1;
  }
  return objs;
}

function corpusTexts() {
  const names = gitBuf(['ls-tree', '-r', '--name-only', CORPUS_SHA]).toString('utf8').split('\n')
    .filter((f) => f.startsWith('docs/') || /^\.planning\/phases\/[^/]+\/sources\//.test(f));
  const texts = batchObjects(names.map((f) => CORPUS_SHA + ':' + f)).filter((o) => o.type === 'blob').map((o) => decode(o.buf).toLowerCase());
  return { texts, files: names.length };
}

// Decoded text, or null for a binary file.
function textOrNull(b) {
  const utf16 = b.length >= 2 && b[0] === 0xff && b[1] === 0xfe;
  return !utf16 && b.subarray(0, 8000).includes(0) ? null : decode(b);
}

function trackedFiles() {
  const names = gitBuf(['ls-files', '-z']).toString('utf8').split('\0').filter(Boolean);
  const files = [];
  for (const p of names) {
    let b;
    try { b = readFileSync(resolve(ROOT, p)); } catch { continue; } // deleted in the working tree
    const text = textOrNull(b);
    if (text !== null) files.push({ path: p, text });
  }
  return files;
}

function pushedFiles(revArgs) {
  const paths = new Map();
  for (const l of gitBuf(['rev-list', '--objects', ...revArgs]).toString('utf8').split('\n')) {
    const i = l.indexOf(' ');
    paths.set(i < 0 ? l : l.slice(0, i), i < 0 ? '' : l.slice(i + 1));
  }
  paths.delete('');
  const files = [];
  for (const o of batchObjects([...paths.keys()])) {
    if (o.type === 'blob') {
      const text = textOrNull(o.buf);
      if (text !== null) files.push({ path: paths.get(o.name), text });
    } else if (o.type === 'commit' || o.type === 'tag') {
      const text = o.buf.toString('utf8').split('\n').filter((l) => !/^(tree|parent|object) /.test(l)).join('\n');
      files.push({ path: o.type + ' ' + o.name.slice(0, 12), text });
    }
  }
  return files;
}

const arg = process.argv[2];
if (arg === '--self-test') process.exit(selfTest());
if (!arg) { console.log('usage: 161.11-needle-scan.mjs <ledger path> | --self-test'); process.exit(2); }
let ledger;
try { ledger = readFileSync(arg, 'utf8'); } catch { console.log('needle-scan: ledger unreadable'); process.exit(2); }
const { texts, files: corpusFiles } = corpusTexts();
const files = process.argv[3] === '--push' ? pushedFiles(process.argv.slice(4)) : trackedFiles();
const r = scan(ledger, texts, files);
console.log('needle-scan: needles=' + r.needles + ' excluded=' + r.excluded + ' corpusFiles=' + corpusFiles + ' files=' + files.length + ' hits=' + r.hits + ' hitFiles=' + r.hitFiles.length);
for (const p of r.hitFiles) console.log(p);
process.exit(r.code);
