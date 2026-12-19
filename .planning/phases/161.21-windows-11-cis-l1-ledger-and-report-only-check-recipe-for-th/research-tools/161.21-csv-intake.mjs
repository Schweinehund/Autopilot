#!/usr/bin/env node
// Count-only intake of the owner's pilot CSV (161.21-09, D-26, D-43). Prints CIS numbers and counts, never a value.
// Usage: node 161.21-csv-intake.mjs --round <n> <csv under $HOME/.claude/private-161.21/pilot/>
//        node 161.21-csv-intake.mjs --self-test
// Exit: 0 read, 1 structural fault, 2 leak shape found (prints only `csv-intake: leak=<n>`).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const SCRIPT = path.join(ROOT, 'assets/recipes/27-windows-11-cis-l1-compliance/remediations/cis-l1-check.ps1');
const PRIV = path.join(os.homedir(), '.claude', 'private-161.21', 'pilot');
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

// Pure: CSV text + the script's table -> { rc, out } where out holds counts and CIS numbers only.
export function analyze(text, table, round) {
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

  const scoredAt = (i) => table[i].prof !== 'OC' && table[i].cls !== 'manual';
  const sc = recs.filter((_, i) => scoredAt(i));
  const nums = (pred) => { const l = recs.filter(pred).map((r) => r.cis); return l.length ? l.join(',') : 'none'; };
  // users = the largest `users=<n>` any pm-user row reports (how many user policy stores the device holds).
  const users = Math.max(0, ...recs.map((r) => +((r.value.match(/^users=(\d+)$/) || [])[1] || 0)));
  const upd = recs.filter((r) => ['104.1', '104.2', '104.3'].includes(r.cis) && r.marker === 'mdm').length;
  const hello = recs.filter((r) => ['98.1', '98.2', '98.3', '98.4'].includes(r.cis) && r.value_state !== 'absent').length;
  const gate = upd >= 1 && hello === 4 ? 'pass' : 'fail'; // D-43
  return {
    rc: 0,
    out: [
      `CSV INTAKE: round=${round} rows=${recs.length} scored=${sc.length} pass=${sc.filter((r) => r.result === 'pass').length} fail=${sc.filter((r) => r.result === 'fail').length} manual=${recs.filter((r) => r.result === 'manual').length} oc=${table.filter((t) => t.prof === 'OC').length} pairUnknown=${recs.filter((r) => r.pair_known === 'no').length} markerMdm=${recs.filter((r) => r.marker === 'mdm').length} users=${users} build=${build}`,
      `POSITIVE CONTROL: round=${round} updateMarkerMdm=${upd} helloPresent=${hello} gate=${gate}`,
      `pairUnknown: ${nums((r) => r.pair_known === 'no')}`,
      `notInstalled: ${nums((r) => r.value_state === 'not-installed')}`,
      `unreadable: ${nums((r) => /^unreadable/.test(r.value))}`,
    ],
  };
}

function selfTest() {
  const table = readTable();
  const csvField = (v) => (/[",]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  // A clean device: every pm row paired with an MDM marker, every scored row passing.
  const synth = (mut = () => {}) => {
    const recs = table.map((t) => {
      const r = { cis: t.cis, result: 'pass', value: '1', source: t.cls, pair_known: 'n/a', marker: 'n/a', value_state: 'match', flag: '-' };
      if (t.cls === 'pm' || t.cls === 'pm-user') { r.pair_known = 'yes'; r.marker = 'mdm'; }
      if (t.cls === 'pm-user') r.value = 'users=2';
      if (t.cls === 'manual') { r.result = 'manual'; r.value = 'not read (manual audit)'; r.value_state = 'n/a'; }
      return r;
    });
    mut(recs);
    const info = [['_version', 'info', 'v5.0.0'], ['_checked', 'info', '2026-12-19T10:00:00Z'], ['_build', 'info', '26100.1742']]
      .map(([c, r, v]) => ({ cis: c, result: r, value: v, source: '-', pair_known: 'n/a', marker: 'n/a', value_state: 'n/a', flag: '-' }));
    return [HEADER, ...[...info, ...recs].map((r) => COLS.map((c) => csvField(r[c])).join(','))].join('\r\n');
  };
  const by = (recs, cis) => recs.find((r) => r.cis === cis);
  const run = (t) => analyze(t, table, 1);
  const hex = (n) => 'ab12cd34ef56'.repeat(4).slice(0, n); // GUID, SID and mail fixtures are built from pieces: no such shape sits in this file
  let ok = 0; const bad = [];
  const t = (name, cond) => (cond ? ok++ : bad.push(name));

  const scored = table.filter((x) => x.prof !== 'OC' && x.cls !== 'manual').length;
  const clean = run(synth());
  t('clean: exit 0', clean.rc === 0);
  t('clean: counts', clean.out[0] === `CSV INTAKE: round=1 rows=${table.length} scored=${scored} pass=${scored} fail=0 manual=${table.filter((x) => x.cls === 'manual').length} oc=${table.filter((x) => x.prof === 'OC').length} pairUnknown=0 markerMdm=${table.filter((x) => x.cls === 'pm' || x.cls === 'pm-user').length} users=2 build=26100.1742`);
  t('clean: gate pass', clean.out[1] === 'POSITIVE CONTROL: round=1 updateMarkerMdm=3 helloPresent=4 gate=pass');
  t('clean: empty triage lists', clean.out.slice(2).join('|') === 'pairUnknown: none|notInstalled: none|unreadable: none');

  const noUpd = run(synth((r) => ['104.1', '104.2', '104.3'].forEach((c) => { by(r, c).marker = 'none'; })));
  t('gate fail: no update marker', noUpd.rc === 0 && /updateMarkerMdm=0 helloPresent=4 gate=fail$/.test(noUpd.out[1]));
  const noHello = run(synth((r) => { by(r, '98.2').value_state = 'absent'; }));
  t('gate fail: a 98.x row absent', noHello.rc === 0 && /updateMarkerMdm=3 helloPresent=3 gate=fail$/.test(noHello.out[1]));
  const oneUpd = run(synth((r) => { by(r, '104.2').marker = 'other-provider'; by(r, '104.3').marker = 'none'; }));
  t('gate pass: one update marker is enough', /updateMarkerMdm=1 helloPresent=4 gate=pass$/.test(oneUpd.out[1]));

  const guid = [hex(8), hex(4), hex(4), hex(4), hex(12)].join('-');
  const leaks = {
    guid: guid,
    sid: ['S', '1', '5', '21', '1000'].join('-'),
    mail: 'someone' + '@' + 'example' + '.test',
    key48: Array.from({ length: 8 }, () => '123456').join('-'),
  };
  for (const [k, v] of Object.entries(leaks)) {
    const r = run(synth((x) => { by(x, '1.1').value = v; }));
    t(`leak ${k}: exit 2, count only`, r.rc === 2 && r.out.length === 1 && r.out[0] === 'csv-intake: leak=1');
  }

  const missing = synth().split('\r\n'); missing.splice(10, 1);
  t('missing row: structural', run(missing.join('\r\n')).out[0] === 'csv-intake: structural=row-count' && run(missing.join('\r\n')).rc === 1);
  t('wrong header: structural', run(synth().replace(HEADER, HEADER.replace('flag', 'flags'))).out[0] === 'csv-intake: structural=header');
  const swapped = synth().split('\r\n'); [swapped[5], swapped[6]] = [swapped[6], swapped[5]];
  t('row order: structural', run(swapped.join('\r\n')).out[0] === 'csv-intake: structural=row-order');
  t('bad enum: structural', run(synth((r) => { by(r, '104.1').marker = 'maybe'; })).out[0] === 'csv-intake: structural=enum');
  t('manual row reading pass: structural', run(synth((r) => { r.find((x, i) => table[i].cls === 'manual').result = 'pass'; })).out[0] === 'csv-intake: structural=result');

  const pu = run(synth((r) => { by(r, '104.4').pair_known = 'no'; by(r, '104.4').result = 'fail'; }));
  t('pair unknown: counted and listed', /pairUnknown=1 /.test(pu.out[0]) && /fail=1 /.test(pu.out[0]) && pu.out[2] === 'pairUnknown: 104.4');
  const ni = run(synth((r) => { by(r, '98.1').value_state = 'absent'; by(r, '98.1').value = 'unreadable (store)'; }));
  t('unreadable listed', ni.out[4] === 'unreadable: 98.1');
  const svc = table.find((x) => x.cls === 'svc');
  if (svc) t('not installed listed', run(synth((r) => { by(r, svc.cis).value_state = 'not-installed'; })).out[3] === `notInstalled: ${svc.cis}`);

  console.log(`csv-intake self-test: ${ok} passed, ${bad.length} failed`);
  if (bad.length) console.log(`failed: ${bad.join('; ')}`);
  return bad.length ? 1 : 0;
}

const argv = process.argv.slice(2);
if (argv.includes('--self-test')) process.exit(selfTest());
const ri = argv.indexOf('--round');
const round = ri >= 0 ? argv[ri + 1] : undefined;
const file = argv.find((a, i) => !a.startsWith('--') && i !== ri + 1);
if (!/^\d+$/.test(round || '') || !file) { console.log('csv-intake: usage --round <n> <csv>'); process.exit(1); }
const abs = path.resolve(file);
if (!abs.startsWith(PRIV + path.sep)) { console.log('csv-intake: structural=path-outside-private'); process.exit(1); }
let text;
try { text = fs.readFileSync(abs, 'utf8'); } catch { console.log('csv-intake: structural=unreadable-file'); process.exit(1); }
const r = analyze(text, readTable(), round);
console.log(r.out.join('\n'));
process.exit(r.rc);
