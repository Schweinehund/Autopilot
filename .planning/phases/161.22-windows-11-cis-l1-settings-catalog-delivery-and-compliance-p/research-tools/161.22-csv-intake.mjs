#!/usr/bin/env node
// Count-only intake of the owner's pilot CSV (161.22-06, D-08, D-26). Prints CIS numbers and counts, never a value.
// Usage: node 161.22-csv-intake.mjs --inplace <1|2|print> <csv under $HOME/.claude/private-161.22/pilot/>
//        node 161.22-csv-intake.mjs --record <round> <csv under $HOME/.claude/private-161.22/pilot/>
//        node 161.22-csv-intake.mjs --self-test
// Exit: 0 read, 1 structural fault, 2 leak shape found (prints only `csv-intake: leak=<n>`).
// The printed lines end with today's UTC date, so each can be appended to the EVIDENCE file as it stands.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const SCRIPT = path.join(ROOT, 'assets/recipes/27-windows-11-cis-l1-compliance/remediations/cis-l1-check.ps1');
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
const LEAK = /\{?[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}\}?|S-1-\d+|[^\s@,"]+@[^\s@,"]+\.[^\s@,"]+|\d{6}(?:-\d{6}){7}/g;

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
  const recs = data.slice(3).map((r) => Object.fromEntries(COLS.map((c, i) => [c, r[i]])));
  if (recs.some((r, i) => r.cis !== table[i].cis)) return fault('row-order');
  for (const k of Object.keys(ENUM)) if (recs.some((r) => !ENUM[k].includes(r[k]))) return fault('enum');
  if (recs.some((r, i) => !(table[i].cls === 'manual' ? ['manual'] : ['pass', 'fail']).includes(r.result))) return fault('result');
  return { rc: 0, recs, build };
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

// --record: the reading of record. 161.22-10 adds the Projected comparison after this line.
export function analyzeRecord(text, table, round, date = today()) {
  const p = parse(text, table);
  if (p.rc) return p;
  const sc = p.recs.filter((r, i) => table[i].prof !== 'OC' && table[i].cls !== 'manual');
  return {
    rc: 0,
    out: [`READING OF RECORD: round=${round} rows=${sc.length} pass=${sc.filter((r) => r.result === 'pass').length} fail=${sc.filter((r) => r.result === 'fail').length} manual=${p.recs.filter((r) => r.result === 'manual').length} build=${p.build} ${date}`],
  };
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

  const rec = analyzeRecord(synth((r) => { by(r, w1row).result = 'fail'; }), table, 3, D);
  t('record line: rounds, counts, manual and build', rec.rc === 0 && rec.out[0] === `READING OF RECORD: round=3 rows=${scored} pass=${scored - 1} fail=1 manual=${table.filter((x) => x.cls === 'manual').length} build=26100.1742 ${D}`);

  const guid = [hex(8), hex(4), hex(4), hex(4), hex(12)].join('-');
  const leaks = {
    guid: guid,
    sid: ['S', '1', '5', '21', '1000'].join('-'),
    mail: 'someone' + '@' + 'example' + '.test',
    key48: Array.from({ length: 8 }, () => '123456').join('-'),
  };
  for (const [k, v] of Object.entries(leaks)) {
    const r = inp(synth((x) => { by(x, '1.1').value = v; }));
    t(`leak ${k}: exit 2, count only`, r.rc === 2 && r.out.length === 1 && r.out[0] === 'csv-intake: leak=1');
  }
  t('leak in a record read: exit 2 too', analyzeRecord(synth((x) => { by(x, '1.1').value = leaks.guid; }), table, 1, D).rc === 2);

  const missing = synth().split('\r\n'); missing.splice(10, 1);
  t('missing row: structural', inp(missing.join('\r\n')).out[0] === 'csv-intake: structural=row-count' && inp(missing.join('\r\n')).rc === 1);
  t('wrong header: structural', inp(synth().replace(HEADER, HEADER.replace('flag', 'flags'))).out[0] === 'csv-intake: structural=header');
  const swapped = synth().split('\r\n'); [swapped[5], swapped[6]] = [swapped[6], swapped[5]];
  t('row order: structural', inp(swapped.join('\r\n')).out[0] === 'csv-intake: structural=row-order');
  t('bad enum: structural', inp(synth((r) => { by(r, w1row).marker = 'maybe'; })).out[0] === 'csv-intake: structural=enum');
  t('manual row reading pass: structural', inp(synth((r) => { r.find((x, i) => table[i].cls === 'manual').result = 'pass'; })).out[0] === 'csv-intake: structural=result');

  console.log(`csv-intake self-test: ${ok} passed, ${bad.length} failed`);
  if (bad.length) console.log(`failed: ${bad.join('; ')}`);
  return bad.length ? 1 : 0;
}

const argv = process.argv.slice(2);
if (argv.includes('--self-test')) process.exit(selfTest());
const mode = argv[0];
const arg = argv[1];
const file = argv[2];
if (!['--inplace', '--record'].includes(mode) || !arg || !file) {
  console.log('csv-intake: usage --inplace <1|2|print> <csv> | --record <round> <csv>');
  process.exit(1);
}
if (mode === '--record' && !/^\d+$/.test(arg)) { console.log('csv-intake: structural=round'); process.exit(1); }
const abs = path.resolve(file);
if (!abs.startsWith(PRIV + path.sep)) { console.log('csv-intake: structural=path-outside-private'); process.exit(1); }
let text;
try { text = fs.readFileSync(abs, 'utf8'); } catch { console.log('csv-intake: structural=unreadable-file'); process.exit(1); }
const r = mode === '--inplace' ? analyzeInplace(text, readTable(), readRowMap(), arg) : analyzeRecord(text, readTable(), arg);
console.log(r.out.join('\n'));
process.exit(r.rc);
