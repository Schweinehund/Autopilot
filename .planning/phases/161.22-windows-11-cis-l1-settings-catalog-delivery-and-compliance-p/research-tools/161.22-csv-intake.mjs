#!/usr/bin/env node
// Count-only intake of the owner's pilot CSV (161.22-06, D-08, D-26). Prints CIS numbers and counts, never a value.
// Usage: node 161.22-csv-intake.mjs --inplace <1|2|print> <csv under $HOME/.claude/private-161.22/pilot/>
//        node 161.22-csv-intake.mjs --record <round> <csv under $HOME/.claude/private-161.22/pilot/>
//        node 161.22-csv-intake.mjs --rows <comma-separated CIS numbers> <csv under $HOME/.claude/private-161.22/pilot/>
//        node 161.22-csv-intake.mjs --post-build <round> <csv under $HOME/.claude/private-161.22/pilot/> [--write]
//        node 161.22-csv-intake.mjs --self-test
// Exit: 0 read, 1 structural fault, 2 leak shape found (prints only `csv-intake: leak=<n>`).
// The printed lines end with today's UTC date, so each can be appended to the EVIDENCE file as it stands.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const SCRIPT = path.join(ROOT, 'assets/recipes/27-windows-11-cis-l1-compliance/remediations/cis-l1-check.ps1');
const R27 = path.join(ROOT, 'docs/recipes/27-windows-11-cis-l1-compliance.md');
const ROWMAP = path.join(ROOT, 'assets/recipes/28-windows-11-cis-l1-delivery/policies/row-policy-map.tsv');
const PRIV = path.join(os.homedir(), '.claude', 'private-161.22', 'pilot');
const COLS = ['cis', 'result', 'value', 'source', 'pair_known', 'marker', 'value_state', 'flag'];
const HEADER = COLS.join(',');
const TABLE_HEADER = 'cis|prof|cls|scope|pair|mk|store|read|cmp|exp';
const ENUM = {
  result: ['pass', 'fail', 'manual', 'info'],
  pair_known: ['yes', 'no', 'n/a'],
  marker: ['mdm', 'other-provider', 'none', 'n/a'],
  value_state: ['match', 'mismatch', 'absent', 'not-installed', 'n/a'],
  flag: ['-', 'set-by-non-MDM', 'possible-default'],
};
// Policy keys by wave (161.22-01 "Shared conventions"). `2` and `print` read the cumulative set: wave 1 plus wave 2.
const WAVE1 = ['audit', 'system-csp', 'system-admx', 'store-apps', 'firewall', 'bitlocker', 'laps'];
const WAVE2 = ['account-policy', 'user-rights', 'security-options', 'services', 'printing'];
const WAVE_KEYS = { 1: WAVE1, 2: WAVE1.concat(WAVE2), print: WAVE1.concat(WAVE2) };
// GUID, SID, e-mail and the 48-digit recovery-key shape (D-26).
const LEAK = /\{?[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}\}?|S-1-\d+|[^\s@,"]+@[^\s@,"]+\.[^\s@,"]+|\d{6}(?:-\d{6}){7}|\d{48}/g;

export function readTable(file = SCRIPT) {
  const t = fs.readFileSync(file, 'utf8').replace(/\r/g, '');
  const m = t.match(/\$RowData = @'\n([\s\S]*?)\n'@/);
  if (!m) throw new Error('no row table');
  const L = m[1].split('\n');
  if (L[0] !== TABLE_HEADER) throw new Error('row table header');
  return L.slice(1).map((l) => {
    const f = l.split('|');
    if (f.length !== 10) throw new Error('row table fields');
    return { cis: f[0], prof: f[1], cls: f[2] };
  });
}

// The delivered-row map: { cis -> policy key }.
export function readRowMap(file = ROWMAP) {
  const L = fs.readFileSync(file, 'utf8').replace(/\r/g, '').split('\n').filter(Boolean);
  if (L[0].split('\t')[0] !== 'cis' || L[0].split('\t')[1] !== 'policy') throw new Error('row map header');
  return Object.fromEntries(L.slice(1).map((l) => { const f = l.split('\t'); return [f[0], f[1]]; }));
}

// Recipe 27's main ledger tables, columns by header name: { cis -> Projected cell }.
export function readProjected(md = fs.readFileSync(R27, 'utf8')) {
  const out = new Map();
  let head = null;
  for (const line of md.replace(/\r/g, '').split('\n')) {
    if (!line.startsWith('|')) { head = null; continue; }
    const c = line.split(/(?<!\\)\|/).slice(1, -1).map((x) => x.trim());
    if (!head) { head = c; continue; }
    if (/^-+$/.test(c[0]) || !['CIS', 'Pilot', 'Projected'].every((h) => head.includes(h))) continue;
    out.set(c[head.indexOf('CIS')], c[head.indexOf('Projected')]);
  }
  return out;
}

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

// Pure: CSV text + the script's table -> { rc, recs, build } or a fault/leak result. Counts and CIS numbers only.
function parse(text, table) {
  const leak = (text.match(LEAK) || []).length;
  if (leak) return { rc: 2, out: [`csv-intake: leak=${leak}`] };
  const fault = (w) => ({ rc: 1, out: [`csv-intake: structural=${w}`] });
  const rows = parseCsv(text);
  if (!rows.length || rows[0].join(',') !== HEADER) return fault('header');
  if (rows.some((r) => r.length !== COLS.length)) return fault('columns');
  const data = rows.slice(1);
  if (data.length !== table.length + 3) return fault('row-count');
  const info = data.slice(0, 3);
  if (info.map((r) => r[0]).join() !== '_version,_checked,_build' || info.some((r) => r[1] !== 'info')) return fault('info-rows');
  const build = info[2][2];
  if (!/^\d+\.\d+$/.test(build)) return fault('build');
  const checked = (info[1][2].match(/^(\d{4}-\d{2}-\d{2})T/) || [])[1];
  const recs = data.slice(3).map((r) => Object.fromEntries(COLS.map((c, i) => [c, r[i]])));
  if (recs.some((r, i) => r.cis !== table[i].cis)) return fault('row-order');
  for (const k of Object.keys(ENUM)) if (recs.some((r) => !ENUM[k].includes(r[k]))) return fault('enum');
  if (recs.some((r, i) => !(table[i].cls === 'manual' ? ['manual'] : ['pass', 'fail']).includes(r.result))) return fault('result');
  return { rc: 0, recs, build, checked };
}

const today = () => new Date().toISOString().slice(0, 10);

// --inplace: how the wave's delivered rows read on the pilot. `rows`, `pass` and `fail` count the scored rows of the whole check.
export function analyzeInplace(text, table, rowmap, wave, date = today()) {
  if (!WAVE_KEYS[wave]) return { rc: 1, out: ['csv-intake: structural=wave'] };
  const p = parse(text, table);
  if (p.rc) return p;
  const keys = WAVE_KEYS[wave];
  const sc = p.recs.filter((r, i) => table[i].prof !== 'OC' && table[i].cls !== 'manual');
  const delivered = p.recs.filter((r) => keys.includes(rowmap[r.cis]));
  const failing = delivered.filter((r) => r.result !== 'pass');
  return {
    rc: 0,
    out: [
      `INPLACE READ: wave=${wave} rows=${sc.length} pass=${sc.filter((r) => r.result === 'pass').length} fail=${sc.filter((r) => r.result === 'fail').length} delivered=${delivered.length} deliveredPass=${delivered.length - failing.length} ${date}`,
      `inplaceFail: ${failing.length ? failing.map((r) => r.cis).join(',') : 'none'}`,
    ],
  };
}

// The CSV result each Projected cell expects; n/a expects none.
const EXPECT = { pass: 'pass', 'fail (exception)': 'fail', 'fail (pending)': 'fail', 'n/a': null };

// --record: the reading of record, its row-by-row comparison with Projected (D-12) and the hash of the check that made it.
export function analyzeRecord(text, table, round, projected = readProjected(), date = today()) {
  const p = parse(text, table);
  if (p.rc) return p;
  const sc = p.recs.filter((r, i) => table[i].prof !== 'OC' && table[i].cls !== 'manual');
  // A scored row with no Projected cell, or an unknown cell, is a fault: a broken recipe parse must never read as mismatch=0.
  if (sc.some((r) => !projected.has(r.cis)) || [...projected.values()].some((v) => !Object.hasOwn(EXPECT, v))) return { rc: 1, out: ['csv-intake: structural=projected'] };
  const result = new Map(p.recs.map((r) => [r.cis, r.result]));
  const rows = [...projected].filter(([cis, v]) => v !== 'n/a' || ['pass', 'fail'].includes(result.get(cis)));
  const mismatch = rows.filter(([cis, v]) => result.get(cis) !== EXPECT[v]).map(([cis]) => cis);
  return {
    rc: 0,
    out: [`READING OF RECORD: round=${round} rows=${sc.length} pass=${sc.filter((r) => r.result === 'pass').length} fail=${sc.filter((r) => r.result === 'fail').length} manual=${p.recs.filter((r) => r.result === 'manual').length} build=${p.build} ${date}`,
      `COMPARE PROJECTED: round=${round} match=${rows.length - mismatch.length} mismatch=${mismatch.length} mismatchRows=${mismatch.join(',') || '-'} ${date}`,
      `SCRIPT HASH: ${createHash('sha256').update(fs.readFileSync(SCRIPT)).digest('hex')} ${date}`],
  };
}

// --rows: how the named rows read. `absent` lists numbers with no pass or fail in the CSV (unknown or manual rows).
// The second line groups the failing rows by pair_known/marker/value_state: marker=mdm with an absent value points at the
// check's read location, marker=none at delivery or at the pair name. These are checked enum words, never the value column.
export function analyzeRows(text, table, list) {
  const p = parse(text, table);
  if (p.rc) return p;
  const by = new Map(p.recs.map((r) => [r.cis, r]));
  const pick = (res) => list.filter((c) => by.get(c)?.result === res);
  const states = {};
  for (const c of pick('fail')) { const r = by.get(c); (states[`${r.pair_known}/${r.marker}/${r.value_state}`] ??= []).push(c); }
  const absent = list.filter((c) => !['pass', 'fail'].includes(by.get(c)?.result));
  const show = (l) => l.join(',') || '-';
  return {
    rc: 0,
    out: [`rows: pass=${show(pick('pass'))} fail=${show(pick('fail'))} absent=${show(absent)}`,
      `failStates: ${Object.entries(states).map(([k, l]) => `${k}=${l.join(',')}`).join(' ') || '-'}`],
  };
}

// The 161.21 reason of one reading, from checked columns only: a class flag for a pass, a closed word for a fail.
function reason(r) {
  if (r.result === 'pass') return r.flag === '-' ? '' : r.flag;
  if (r.value === 'not set') return 'not set';
  if (r.value_state === 'not-installed') return 'not installed';
  return ['no user policy store', 'unreadable'].find((w) => r.value.startsWith(w)) || '';
}

// --post-build: appends `; post-build <reading date>: <pass|fail>[ (reason)]` to every scored main row's Pilot cell and to
// OC-4 to OC-6, replacing an older segment. No value of the CSV reaches the recipe.
export function postBuild(text, table, md, date = today()) {
  const p = parse(text, table);
  if (p.rc) return p;
  if (!p.checked) return { rc: 1, out: ['csv-intake: structural=checked-date'] };
  const by = new Map(p.recs.map((r) => [r.cis, r]));
  let head = null, scored = 0, filled = 0;
  const n = { pass: 0, fail: 0 };
  const out = md.split('\n').map((line) => {
    if (!line.startsWith('|')) { head = null; return line; }
    const parts = line.split(/(?<!\\)\|/);
    const c = parts.slice(1, -1).map((x) => x.trim());
    if (!head) { head = c; return line; }
    const i = head.indexOf('Pilot');
    if (i < 0) return line;
    const main = head.includes('CIS');
    const id = c[head.indexOf(main ? 'CIS' : 'ID')];
    if (main ? !c[i].startsWith('pre-build ') : !['OC-4', 'OC-5', 'OC-6'].includes(id)) return line;
    if (main) scored++;
    const r = by.get(id);
    if (!r || !['pass', 'fail'].includes(r.result)) return line;
    if (main) { filled++; n[r.result]++; }
    const why = reason(r);
    const base = c[i].replace(/; post-build \d{4}-\d{2}-\d{2}: (?:pass|fail)(?: \([^)]*\))?/, '');
    parts[i + 1] = ` ${base}; post-build ${p.checked}: ${r.result}${why ? ` (${why})` : ''} `;
    return parts.join('|');
  }).join('\n');
  if (!scored || filled !== scored) return { rc: 1, out: ['csv-intake: structural=pilot-row'] };
  return { rc: 0, text: out, out: [`POST-BUILD CELLS: scored=${scored} filled=${filled} ${date}`, `postBuild: pass=${n.pass} fail=${n.fail} reading=${p.checked}`] };
}

function selfTest() {
  const table = readTable();
  const rowmap = readRowMap();
  const csvField = (v) => (/[",]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const synth = (mut = () => {}) => {
    const recs = table.map((t) => {
      const r = { cis: t.cis, result: 'pass', value: '1', source: t.cls, pair_known: 'n/a', marker: 'n/a', value_state: 'match', flag: '-' };
      if (t.cls === 'pm' || t.cls === 'pm-user') { r.pair_known = 'yes'; r.marker = 'mdm'; }
      if (t.cls === 'manual') { r.result = 'manual'; r.value = 'not read (manual audit)'; r.value_state = 'n/a'; }
      return r;
    });
    mut(recs);
    const info = [['_version', 'info', 'v5.0.0'], ['_checked', 'info', '2026-12-19T10:00:00Z'], ['_build', 'info', '26100.1742']]
      .map(([c, r, v]) => ({ cis: c, result: r, value: v, source: '-', pair_known: 'n/a', marker: 'n/a', value_state: 'n/a', flag: '-' }));
    return [HEADER, ...[...info, ...recs].map((r) => COLS.map((c) => csvField(r[c])).join(','))].join('\r\n');
  };
  const by = (recs, cis) => recs.find((r) => r.cis === cis);
  const D = '2026-01-02';
  const inp = (t, w = 1) => analyzeInplace(t, table, rowmap, w, D);
  const hex = (n) => 'ab12cd34ef56'.repeat(4).slice(0, n); // GUID, SID and mail fixtures are built from pieces: no such shape sits in this file
  let ok = 0; const bad = [];
  const t = (name, cond) => (cond ? ok++ : bad.push(name));

  const scored = table.filter((x) => x.prof !== 'OC' && x.cls !== 'manual').length;
  const w1 = table.filter((x) => WAVE1.includes(rowmap[x.cis])).length;
  const w12 = table.filter((x) => WAVE_KEYS[2].includes(rowmap[x.cis])).length;
  const clean = inp(synth());
  t('clean in-place read: exit 0 and the full count line', clean.rc === 0 && clean.out[0] === `INPLACE READ: wave=1 rows=${scored} pass=${scored} fail=0 delivered=${w1} deliveredPass=${w1} ${D}` && clean.out[1] === 'inplaceFail: none');
  t('clean read: wave 1 delivers rows and wave 2 is cumulative', w1 > 0 && w12 > w1 && /delivered=\d+ deliveredPass=\d+ /.test(inp(synth(), 2).out[0]) && inp(synth(), 2).out[0].includes(`delivered=${w12} `));
  const w1row = table.find((x) => WAVE1.includes(rowmap[x.cis])).cis;
  const w2only = table.find((x) => WAVE2.includes(rowmap[x.cis]) && !WAVE1.includes(rowmap[x.cis])).cis;
  const fail1 = inp(synth((r) => { by(r, w1row).result = 'fail'; by(r, w2only).result = 'fail'; }));
  t('failing delivered row listed by CIS number; a wave 2 row does not count in wave 1', fail1.out[0].includes(`delivered=${w1} deliveredPass=${w1 - 1} `) && fail1.out[1] === `inplaceFail: ${w1row}` && fail1.out[0].includes(`fail=2 `));
  t('wave 2 read lists both failing rows', inp(synth((r) => { by(r, w1row).result = 'fail'; by(r, w2only).result = 'fail'; }), 2).out[1].split(': ')[1].split(',').sort().join() === [w1row, w2only].sort().join());
  t('unknown wave: structural', inp(synth(), 'x').out[0] === 'csv-intake: structural=wave');

  // A synthetic recipe table, so later edits of recipe 27's cells do not touch these cases; the column order differs on purpose.
  const proj = (over = {}, drop) => readProjected(['| # | CIS | Projected | Notes | Pilot |', '|---|---|---|---|---|',
    ...table.filter((x) => x.prof !== 'OC' && x.cis !== drop).map((x, i) => `| ${i + 1} | ${x.cis} | ${over[x.cis] || (x.cls === 'manual' ? 'n/a' : 'pass')} | a \\| b | - |`)].join('\n'));
  const cmp = (over, mut) => analyzeRecord(synth(mut), table, 1, proj(over), D).out[1];
  const failRow = (r) => { by(r, w1row).result = 'fail'; };
  t('compare: all match', cmp({}) === `COMPARE PROJECTED: round=1 match=${scored} mismatch=0 mismatchRows=- ${D}`);
  t('compare: a pass projected fail (pending) is a mismatch', cmp({ [w1row]: 'fail (pending)' }) === `COMPARE PROJECTED: round=1 match=${scored - 1} mismatch=1 mismatchRows=${w1row} ${D}`);
  t('compare: a fail projected pass is a mismatch', cmp({}, failRow) === `COMPARE PROJECTED: round=1 match=${scored - 1} mismatch=1 mismatchRows=${w1row} ${D}`);
  t('compare: an exception row reading fail is a match', cmp({ [w1row]: 'fail (exception)' }, failRow) === `COMPARE PROJECTED: round=1 match=${scored} mismatch=0 mismatchRows=- ${D}`);
  const man = table.find((x) => x.cls === 'manual').cis;
  t('compare: a manual row is a mismatch only when Projected is not n/a', cmp({ [man]: 'pass' }).includes(` mismatch=1 mismatchRows=${man} `));
  t('compare: a scored row projected n/a is a mismatch', cmp({ [w1row]: 'n/a' }).includes(` mismatch=1 mismatchRows=${w1row} `));
  const noProj = [proj({}, w1row), new Map(), proj({ [w1row]: 'maybe' })].map((m) => analyzeRecord(synth(), table, 1, m, D));
  t('compare: a missing row, an empty parse and an unknown cell are structural', noProj.every((r) => r.rc === 1 && r.out.join() === 'csv-intake: structural=projected'));
  t('compare: recipe 27 itself parses with a cell for every scored row', analyzeRecord(synth(), table, 1, undefined, D).rc === 0);

  const rec = analyzeRecord(synth(failRow), table, 3, proj(), D);
  t('record line: rounds, counts, manual and build', rec.rc === 0 && rec.out[0] === `READING OF RECORD: round=3 rows=${scored} pass=${scored - 1} fail=1 manual=${table.filter((x) => x.cls === 'manual').length} build=26100.1742 ${D}`);

  const named = analyzeRows(synth((r) => { failRow(r); by(r, w1row).value_state = 'absent'; by(r, w1row).marker = 'mdm'; by(r, w1row).pair_known = 'yes'; }), table, [w2only, w1row, man, '999.9']);
  t('rows: named rows by result, unknown and manual rows absent, fail states grouped', named.rc === 0 && named.out.join('\n') === `rows: pass=${w2only} fail=${w1row} absent=${man},999.9\nfailStates: yes/mdm/absent=${w1row}`);

  const guid = [hex(8), hex(4), hex(4), hex(4), hex(12)].join('-');
  const leaks = {
    guid: guid,
    sid: ['S', '1', '5', '21', '1000'].join('-'),
    mail: 'someone' + '@' + 'example' + '.test',
    key48: Array.from({ length: 8 }, () => '123456').join('-'),
    key48plain: Array.from({ length: 8 }, () => '123456').join(''),
  };
  for (const [k, v] of Object.entries(leaks)) {
    const r = inp(synth((x) => { by(x, '1.1').value = v; }));
    t(`leak ${k}: exit 2, count only`, r.rc === 2 && r.out.length === 1 && r.out[0] === 'csv-intake: leak=1');
  }
  t('leak key48plain: a 47-digit run is not a leak', !inp(synth((x) => { by(x, '1.1').value = '1'.repeat(47); })).out.join().includes('leak='));
  t('leak in a record read: exit 2 too', analyzeRecord(synth((x) => { by(x, '1.1').value = leaks.guid; }), table, 1, proj(), D).rc === 2);

  const missing = synth().split('\r\n'); missing.splice(10, 1);
  t('missing row: structural', inp(missing.join('\r\n')).out[0] === 'csv-intake: structural=row-count' && inp(missing.join('\r\n')).rc === 1);
  t('wrong header: structural', inp(synth().replace(HEADER, HEADER.replace('flag', 'flags'))).out[0] === 'csv-intake: structural=header');
  const swapped = synth().split('\r\n'); [swapped[5], swapped[6]] = [swapped[6], swapped[5]];
  t('row order: structural', inp(swapped.join('\r\n')).out[0] === 'csv-intake: structural=row-order');
  t('bad enum: structural', inp(synth((r) => { by(r, w1row).marker = 'maybe'; })).out[0] === 'csv-intake: structural=enum');
  t('manual row reading pass: structural', inp(synth((r) => { r.find((x, i) => table[i].cls === 'manual').result = 'pass'; })).out[0] === 'csv-intake: structural=result');

  const [c1, c2, c3] = table.filter((x) => x.prof !== 'OC' && x.cls !== 'manual').map((x) => x.cis);
  const pmd = ['| # | CIS | Pilot | Projected |', '|---|---|---|---|', ...[c1, c2, c3].map((c, i) => `| ${i} | ${c} | pre-build 2026-01-01: fail | pass |`), '',
    '| ID | Pilot |', '|---|---|', '| OC-4 | pre-build 2026-01-01: pass; escrow yes |', '| OC-1 | not read |'].join('\n');
  const pcsv = synth((r) => { by(r, c2).result = 'fail'; by(r, c2).value = 'not set'; by(r, c2).value_state = 'absent'; by(r, c3).flag = 'possible-default'; });
  const w = postBuild(pcsv, table, pmd, D);
  const cell = (x, i) => x.split('\n')[i].split('|').at(-3).trim();
  t('post-build: a clean write with reasons, the reading date from _checked', w.rc === 0 && w.out[0] === `POST-BUILD CELLS: scored=3 filled=3 ${D}`
    && w.text.includes(`pre-build 2026-01-01: fail; post-build 2026-12-19: pass |`) && cell(w.text, 3) === 'pre-build 2026-01-01: fail; post-build 2026-12-19: fail (not set)'
    && cell(w.text, 4) === 'pre-build 2026-01-01: fail; post-build 2026-12-19: pass (possible-default)' && w.text.includes('pass; escrow yes; post-build 2026-12-19: pass |') && w.text.includes('| OC-1 | not read |'));
  t('post-build: a second write changes nothing', postBuild(pcsv, table, w.text, D).text === w.text);
  const pl = postBuild(synth((x) => { by(x, c1).value = ['S', '1', '5', '21', '7'].join('-'); }), table, pmd, D);
  t('post-build: a leak shape refuses and writes nothing', pl.rc === 2 && pl.text === undefined && pl.out.join() === 'csv-intake: leak=1');

  console.log(`csv-intake self-test: ${ok} passed, ${bad.length} failed`);
  if (bad.length) console.log(`failed: ${bad.join('; ')}`);
  return bad.length ? 1 : 0;
}

const argv = process.argv.slice(2);
if (argv.includes('--self-test')) process.exit(selfTest());
const mode = argv[0];
const arg = argv[1];
const file = argv[2];
if (!['--inplace', '--record', '--rows', '--post-build'].includes(mode) || !arg || !file) {
  console.log('csv-intake: usage --inplace <1|2|print> <csv> | --record <round> <csv> | --rows <list> <csv> | --post-build <round> <csv> [--write]');
  process.exit(1);
}
if ((mode === '--record' || mode === '--post-build') && !/^\d+$/.test(arg)) { console.log('csv-intake: structural=round'); process.exit(1); }
const abs = path.resolve(file);
if (!abs.startsWith(PRIV + path.sep)) { console.log('csv-intake: structural=path-outside-private'); process.exit(1); }
let text;
try { text = fs.readFileSync(abs, 'utf8'); } catch { console.log('csv-intake: structural=unreadable-file'); process.exit(1); }
const r = mode === '--post-build' ? postBuild(text, readTable(), fs.readFileSync(R27, 'utf8'))
  : mode === '--inplace' ? analyzeInplace(text, readTable(), readRowMap(), arg)
  : mode === '--rows' ? analyzeRows(text, readTable(), arg.split(',')) : analyzeRecord(text, readTable(), arg);
if (r.rc === 0 && mode === '--post-build' && argv.includes('--write')) fs.writeFileSync(R27, r.text);
console.log(r.out.join('\n'));
process.exit(r.rc);
