#!/usr/bin/env node
// 161.23 research tool: the D-27 close gate, count-only. It compares one private pilot CSV with recipe 27's post-build
// segments (the 161.22 reading) and the owner's rulings in 161.23-EVIDENCE.md, and prints counts. No CSV value, no row list.
//
// Usage:
//   node 161.23-d27.mjs <round> <csv under $HOME/.claude/private-161.22/pilot/>
//     prints "CLOSE GATE D27: changed=<n> changedPass=<n> unexpected=<n> open=<n> <date>"; exit 1 when unexpected or open is
//     above 0, or with "d27: structural=<why>" (no gate line) on a broken input; exit 2 with "d27: leak=<n>" on an identifier shape
//   node 161.23-d27.mjs --self-test   prints "d27 self-test: <k> passed, <n> failed"
//
// changed     scored main rows and OC-4 to OC-6 whose CSV result differs from their post-build result
// changedPass of those, the rows that now pass
// unexpected  post-build pass, now fail, not ruled
// open        the 16 target rows not passing, not ruled
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const R27 = path.join(ROOT, 'docs/recipes/27-windows-11-cis-l1-compliance.md');
const EV = path.resolve(HERE, '../161.23-EVIDENCE.md');
const PRIV = path.join(os.homedir(), '.claude', 'private-161.22', 'pilot');
// The 16 rows this phase delivers: 4.4.2, 104.4 and the 14 service rows other than 82.13.
export const TARGETS = ['4.4.2', '104.4', '82.3', '82.7', '82.8', '82.11', '82.20', '82.22', '82.24', '82.26', '82.27', '82.28', '82.29', '82.32', '82.33', '82.36'];
// A delivery or check-read fix asks for a new change and a new round, so it does not close a row; these kinds do.
const CLOSING = new Set(['projection-fix', 'owner-ruled', 'carried']);
// The intake tool's identifier shapes (161.22-csv-intake.mjs LEAK): GUID, SID, e-mail, hash-shaped keys.
const LEAK = /\{?[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}\}?|S-1-\d+|[^\s@,"]+@[^\s@,"]+\.[^\s@,"]+|\d{6}(?:-\d{6}){7}|\d{48}/g;

export const locked = (file) => path.resolve(file).startsWith(PRIV + path.sep);

// Copied from 161.22-csv-intake.mjs: importing that file runs its CLI.
function parseCsv(t) {
  const rows = [];
  let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      row.push(f); rows.push(row); row = []; f = '';
    } else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  while (rows.length && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === '') rows.pop();
  return rows;
}

// { id -> post-build result or null }, rows chosen as postBuild in 161.22-csv-intake.mjs chooses them.
function postBuildResults(md) {
  const out = new Map();
  let head = null;
  for (const line of md.replace(/\r/g, '').split('\n')) {
    if (!line.startsWith('|')) { head = null; continue; }
    const c = line.split(/(?<!\\)\|/).slice(1, -1).map((x) => x.trim());
    if (!head) { head = c; continue; }
    const i = head.indexOf('Pilot');
    if (i < 0) continue;
    const main = head.includes('CIS');
    const id = c[head.indexOf(main ? 'CIS' : 'ID')];
    if (main ? !c[i].startsWith('pre-build ') : !['OC-4', 'OC-5', 'OC-6'].includes(id)) continue;
    out.set(id, (c[i].match(/post-build \d{4}-\d{2}-\d{2}: (pass|fail)/) || [])[1] || null);
  }
  return out;
}

function rulings(ev) {
  const ruled = new Set();
  for (const l of ev.replace(/\r/g, '').split('\n')) {
    if (/ SUPERSEDED \d{4}-\d{2}-\d{2}$/.test(l)) continue;
    const m = l.match(/^RULING TRIAGE: cis=(\S+) kind=(\S+) /);
    if (m && m[1] !== '-' && CLOSING.has(m[2])) for (const x of m[1].split(',')) ruled.add(x);
  }
  return ruled;
}

export function gate(md, csv, ev, date = new Date().toISOString().slice(0, 10)) {
  const fault = (w) => ({ rc: 1, out: [`d27: structural=${w}`] });
  const leak = (csv.match(LEAK) || []).length;
  if (leak) return { rc: 2, out: [`d27: leak=${leak}`] };
  const rows = parseCsv(csv);
  const h = rows[0] || [];
  const ci = h.indexOf('cis'), ri = h.indexOf('result');
  if (ci < 0 || ri < 0) return fault('header');
  const now = new Map(rows.slice(1).map((r) => [r[ci], r[ri]]));
  const before = postBuildResults(md);
  if (!before.size) return fault('ledger');
  if ([...before.values()].some((v) => !v) || TARGETS.some((t) => !before.has(t))) return fault('post-build');
  // A ledger row the CSV does not score is a fault: a truncated CSV must never read unexpected=0.
  if ([...before.keys()].some((k) => !['pass', 'fail'].includes(now.get(k)))) return fault('csv-row');
  const ruled = rulings(ev);
  const changed = [...before].filter(([k, v]) => now.get(k) !== v);
  const changedPass = changed.filter(([k]) => now.get(k) === 'pass').length;
  const unexpected = [...before].filter(([k, v]) => v === 'pass' && now.get(k) === 'fail' && !ruled.has(k)).length;
  const open = TARGETS.filter((t) => now.get(t) !== 'pass' && !ruled.has(t)).length;
  return {
    rc: unexpected || open ? 1 : 0,
    out: [`CLOSE GATE D27: changed=${changed.length} changedPass=${changedPass} unexpected=${unexpected} open=${open} ${date}`],
  };
}

function selfTest() {
  const D = '2026-12-25';
  const OTHER = ['1.1.1', '2.2.2'];
  const cell = (r) => `pre-build 2026-01-01: fail; post-build 2026-01-02: ${r}`;
  // Targets read fail at post-build (not yet delivered); the other rows and OC-4 read pass.
  const md = (over = {}) => ['| # | CIS | Pilot | Projected |', '|---|---|---|---|',
    ...TARGETS.map((c, i) => `| ${i} | ${c} | ${over[c] ?? cell('fail')} | fail (pending) |`),
    ...OTHER.map((c, i) => `| ${50 + i} | ${c} | ${over[c] ?? cell('pass')} | pass |`),
    '| 60 | 3.3.3 | manual | n/a |', '', '| ID | Setting | Pilot |', '|---|---|---|', `| OC-4 | join | ${cell('pass')} |`, ''].join('\n');
  const csv = (res = {}, drop = null) => ['cis,result,value,source',
    ...[...TARGETS, ...OTHER, '3.3.3', 'OC-4'].filter((c) => c !== drop).map((c) => `${c},${res[c] ?? (c === '3.3.3' ? 'manual' : 'pass')},1,x`)].join('\n');
  const ev = (...l) => ['# Phase 161.23 Evidence', ...l, ''].join('\n');
  const line = (ch, cp, u, o) => `CLOSE GATE D27: changed=${ch} changedPass=${cp} unexpected=${u} open=${o} ${D}`;
  const res = [];
  const t = (name, ok) => res.push([name, !!ok]);
  const is = (r, rc, out) => r.rc === rc && r.out.length === 1 && r.out[0] === out;

  t('all pass: every target changed to pass, gate clean', is(gate(md(), csv(), ev(), D), 0, line(16, 16, 0, 0)));
  t('CRLF inputs read the same', is(gate(md().replace(/\n/g, '\r\n'), csv().replace(/\n/g, '\r\n'), ev().replace(/\n/g, '\r\n'), D), 0, line(16, 16, 0, 0)));
  t('newly failing row reads unexpected=1', is(gate(md(), csv({ '1.1.1': 'fail' }), ev(), D), 1, line(17, 16, 1, 0)));
  t('the same row ruled reads unexpected=0',
    is(gate(md(), csv({ '1.1.1': 'fail' }), ev(`RULING TRIAGE: cis=1.1.1 kind=owner-ruled ${D}`), D), 0, line(17, 16, 0, 0)));
  t('newly failing OC row reads unexpected=1', is(gate(md(), csv({ 'OC-4': 'fail' }), ev(), D), 1, line(17, 16, 1, 0)));
  t('failing target reads open=1', is(gate(md(), csv({ '82.27': 'fail' }), ev(), D), 1, line(15, 15, 0, 1)));
  t('the same target ruled reads open=0',
    is(gate(md(), csv({ '82.27': 'fail' }), ev(`RULING TRIAGE: cis=82.27,82.28 kind=owner-ruled ${D}`), D), 0, line(15, 15, 0, 0)));
  t('cis=-, a superseded ruling and a delivery-fix rule nothing',
    is(gate(md(), csv({ '82.27': 'fail' }), ev(`RULING TRIAGE: cis=- kind=owner-ruled ${D}`,
      `RULING TRIAGE: cis=82.27 kind=carried ${D} SUPERSEDED ${D}`, `RULING TRIAGE: cis=82.27 kind=delivery-fix ${D}`), D), 1, line(15, 15, 0, 1)));
  t('a target already passing at post-build is not changed', is(gate(md({ '4.4.2': cell('pass') }), csv(), ev(), D), 0, line(15, 15, 0, 0)));
  t('a ledger row missing from the CSV is a fault', is(gate(md(), csv({}, '2.2.2'), ev(), D), 1, 'd27: structural=csv-row'));
  t('a manual result on a scored row is a fault', is(gate(md(), csv({ '1.1.1': 'manual' }), ev(), D), 1, 'd27: structural=csv-row'));
  t('a scored row without a post-build segment is a fault',
    is(gate(md({ '1.1.1': 'pre-build 2026-01-01: fail' }), csv(), ev(), D), 1, 'd27: structural=post-build'));
  t('a ledger without the target rows is a fault', is(gate(md().replace(/^\| 0 \| 4\.4\.2 .*$/m, ''), csv(), ev(), D), 1, 'd27: structural=post-build'));
  t('a CSV without the cis column is a fault', is(gate(md(), csv().replace('cis,', 'id,'), ev(), D), 1, 'd27: structural=header'));
  // Built at run time so this file holds no identifier shape.
  const sid = ['S', '1', '5', '21'].join('-');
  t('an identifier shape refuses with a count only', is(gate(md(), csv().replace('1.1.1,pass,1', `1.1.1,pass,${sid}`), ev(), D), 2, 'd27: leak=1'));
  t('a CSV outside the private pilot folder is refused', !locked(path.join(os.homedir(), 'p23-round-1.csv')) && !locked(PRIV)
    && !locked(path.join(PRIV, '..', 'work', 'x.csv')) && locked(path.join(PRIV, 'p23-round-1.csv')));

  const bad = res.filter(([, ok]) => !ok);
  for (const [name] of bad) console.log(`FAIL ${name}`);
  console.log(`d27 self-test: ${res.length - bad.length} passed, ${bad.length} failed`);
  return bad.length ? 1 : 0;
}

const argv = process.argv.slice(2);
if (argv[0] === '--self-test') process.exit(selfTest());
if (argv.length !== 2 || !/^\d+$/.test(argv[0])) { console.log('d27: usage <round> <csv> | --self-test'); process.exit(1); }
if (!locked(argv[1])) { console.log('d27: structural=path-outside-private'); process.exit(1); }
let text;
try { text = fs.readFileSync(path.resolve(argv[1]), 'utf8'); } catch { console.log('d27: structural=unreadable-file'); process.exit(1); }
const r = gate(fs.readFileSync(R27, 'utf8'), text, fs.readFileSync(EV, 'utf8'));
console.log(r.out.join('\n'));
process.exit(r.rc);
