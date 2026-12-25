#!/usr/bin/env node
// 161.22-05 PROJ: writes and checks the Projected cell of recipe 27 from ROWMAP, ring.json and each row's disposition (D-12).
//   --write       insert or update the Projected cell on every main and L2 row (header and separator rows too)
//   --flip        161.22-13: every planned-route main row that recipe 28 delivers becomes documented-route with its step link;
//                 161.23-12: an unmapped planned-route row that one script step (a remediations/<name>.ps1 link) lists flips to it
//   --check       write nothing; print the PROJECTED line; exit 1 if any cell differs from the rule or is missing
//   --self-test   synthetic rows for each branch of the rule, a header insert and an idempotent second write
// Rule (161.22-05-PLAN.md "Projected rule"): documented-route -> pass; planned-route with a ROWMAP row on device scope -> pass;
// on user scope -> fail (pending) when the Read cell names a device store, else pass (the per-user store under HKLM, a {SID} path, is a user store); row 104.4 -> pass only when ring.json
// carries installationSchedule; planned-route with no ROWMAP row and check-only -> pass when the Pilot cell reads pass;
// exception -> fail (exception); decision-pending-CISO -> fail (pending); manual-audit and deferred-L2 -> n/a.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '../../../..');
const R27 = path.join(ROOT, 'docs/recipes/27-windows-11-cis-l1-compliance.md');
const POL = path.join(ROOT, 'assets/recipes/28-windows-11-cis-l1-delivery/policies');
const R28 = path.join(ROOT, 'docs/recipes/28-windows-11-cis-l1-delivery.md');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9 _-]/g, '').replace(/ /g, '-'); // same rule as LEAF22's WIRING
const DEVICE_STORE = /HKLM|HKEY_LOCAL_MACHINE/i;
const PILOT_PASS = /^pre-build \d{4}-\d{2}-\d{2}: pass\b/;
const unwrap = (s) => (s || '').replace(/^`|`$/g, '');

// Pipes that are not escaped, and the trimmed cells between them.
const pipes = (line) => { const p = []; for (let i = 0; i < line.length; i++) if (line[i] === '|' && line[i - 1] !== '\\') p.push(i); return p; };
const cellsOf = (line, p) => p.slice(0, -1).map((x, i) => line.slice(x + 1, p[i + 1]).trim());

export function rule({ disp, cis, pilot, read, map, hasSchedule }) {
  if (disp === 'manual-audit' || disp === 'deferred-L2') return 'n/a';
  if (disp === 'exception') return 'fail (exception)';
  if (disp === 'decision-pending-CISO') return 'fail (pending)';
  if (cis === '104.4') return hasSchedule ? 'pass' : 'fail (pending)';
  if (disp === 'documented-route') return 'pass';
  if (disp === 'planned-route' && map) {
    if (map.scope === 'user') return DEVICE_STORE.test(read) && !read.includes('{SID}') ? 'fail (pending)' : 'pass';
    return 'pass';
  }
  return PILOT_PASS.test(pilot) ? 'pass' : 'fail (pending)';
}

// Rewrites every ledger row; returns the new text and the cells it computed, in order.
export function project(md, rowmap, hasSchedule) {
  if (md.includes('\r')) throw new Error('recipe 27 holds a carriage return');
  const lines = md.split('\n');
  const out = [];
  const cells = [];
  let fence = false;
  let ctx = null;
  for (const line of lines) {
    if (/^```/.test(line)) { fence = !fence; ctx = null; out.push(line); continue; }
    if (fence || !line.startsWith('|')) { ctx = null; out.push(line); continue; }
    const p = pipes(line);
    const c = cellsOf(line, p);
    if (!ctx && c[0] === '#' && c[1] === 'CIS' && c.includes('Disposition')) {
      const main = c.includes('Pilot');
      const anchor = c.indexOf(main ? 'Pilot' : 'Disposition');
      const has = c.includes('Projected');
      ctx = { state: 'sep', main, anchor, has, head: c };
      if (has) { if (c.indexOf('Projected') !== anchor + 1) throw new Error('Projected is not next to ' + c[anchor]); out.push(line); } else out.push(line.slice(0, p[anchor + 1] + 1) + ' Projected |' + line.slice(p[anchor + 1] + 1));
      continue;
    }
    if (!ctx) { out.push(line); continue; }
    if (ctx.state === 'sep') {
      ctx.state = 'rows';
      out.push(ctx.has ? line : line.slice(0, p[ctx.anchor + 1] + 1) + '---|' + line.slice(p[ctx.anchor + 1] + 1));
      continue;
    }
    const col = (n) => c[ctx.head.indexOf(n)];
    const cis = c[1];
    const val = rule({ disp: unwrap(col('Disposition')), cis, pilot: ctx.main ? col('Pilot') : '', read: ctx.main ? col('Read') : '', map: rowmap.get(cis), hasSchedule });
    cells.push({ cis, main: ctx.main, val });
    if (ctx.has) out.push(line.slice(0, p[ctx.anchor + 1] + 1) + ' ' + val + ' ' + line.slice(p[ctx.anchor + 2]));
    else out.push(line.slice(0, p[ctx.anchor + 1] + 1) + ' ' + val + ' |' + line.slice(p[ctx.anchor + 1] + 1));
  }
  return { text: out.join('\n'), cells };
}

// policy key -> the one recipe 28 step whose body links policies/<key>.json, with the CIS numbers in that step's table.
export function stepMap(r28) {
  const out = new Map();
  let step = null;
  for (const line of r28.replace(/\r/g, '').split('\n')) {
    const h = line.match(/^### (Step (\d+): .*)$/);
    if (h) { step = { n: h[2], anchor: slug(h[1]), cis: new Set() }; continue; }
    if (/^#{1,2} /.test(line)) step = null;
    if (!step) continue;
    for (const m of line.matchAll(/\/policies\/([a-z0-9-]+)\.json\)/g)) {
      if (out.has(m[1]) && out.get(m[1]) !== step) throw new Error('two steps link policy ' + m[1]);
      out.set(m[1], step);
    }
    const row = line.match(/^\| (\d[\d.]*) \|/);
    if (row) step.cis.add(row[1]);
  }
  return out;
}

// 161.23-12: the recipe 28 steps whose body links a remediations/<name>.ps1 file, with the CIS numbers in their tables.
export function scriptSteps(r28) {
  const out = [];
  let step = null;
  for (const line of r28.replace(/\r/g, '').split('\n')) {
    const h = line.match(/^### (Step (\d+): .*)$/);
    if (h) { step = { n: h[2], anchor: slug(h[1]), cis: new Set(), script: false }; out.push(step); continue; }
    if (/^#{1,2} /.test(line)) step = null;
    if (!step) continue;
    if (/\/remediations\/[A-Za-z0-9._-]+\.ps1\)/.test(line)) step.script = true;
    const row = line.match(/^\| (\d[\d.]*) \|/);
    if (row) step.cis.add(row[1]);
  }
  return out.filter((s) => s.script).map(({ n, anchor, cis }) => ({ n, anchor, cis }));
}

// Disposition and Route of every delivered main row. laps is committed but not deployed (999.107), and 104.4 needs a schedule.
// A planned-route row with no ROWMAP entry flips to the one script step that lists it (161.23-12); two such steps throw.
export function flip(md, rowmap, steps, hasSchedule, scripts = []) {
  let head = null, n = 0;
  const text = md.split('\n').map((line) => {
    if (!line.startsWith('|')) { head = null; return line; }
    const p = pipes(line);
    const c = cellsOf(line, p);
    if (!head) { head = c; return line; }
    const d = head.indexOf('Disposition'), r = head.indexOf('Route'), cis = c[head.indexOf('CIS')];
    const map = rowmap.get(cis);
    if (head[1] !== 'CIS' || r !== d + 1 || c[d] !== '`planned-route`') return line;
    let step;
    if (!map) {
      const hits = scripts.filter((s) => s.cis.has(cis));
      if (hits.length > 1) throw new Error(cis + ': ' + hits.length + ' recipe 28 script steps list it');
      if (!hits.length) return line;
      step = hits[0];
    } else {
      if (map.policy === 'laps' || (cis === '104.4' && !hasSchedule)) return line;
      step = steps.get(map.policy);
      if (!step || !step.cis.has(cis)) throw new Error(cis + ': no recipe 28 step table for policy ' + map.policy + ' holds it');
    }
    n++;
    return line.slice(0, p[d] + 1) + ' `documented-route` | [recipe 28 Step ' + step.n + '](28-windows-11-cis-l1-delivery.md#' + step.anchor + ') ' + line.slice(p[r + 1]);
  }).join('\n');
  return { text, n };
}

export function tally(cells) {
  const t = { pass: 0, exception: 0, pending: 0, na: 0, passMain: 0, mainRows: 0 };
  for (const { val, main } of cells) {
    if (val === 'pass') t.pass++; else if (val === 'fail (exception)') t.exception++; else if (val === 'fail (pending)') t.pending++; else t.na++;
    if (main) { t.mainRows++; if (val === 'pass') t.passMain++; }
  }
  return t;
}

export function loadRowmap() {
  const rows = fs.readFileSync(path.join(POL, 'row-policy-map.tsv'), 'utf8').replace(/\r/g, '').split('\n').filter(Boolean);
  const head = rows[0].split('\t');
  return new Map(rows.slice(1).map((l) => { const f = l.split('\t'); const o = Object.fromEntries(head.map((h, i) => [h, f[i]])); return [o.cis, o]; }));
}
const loadSchedule = () => fs.readFileSync(path.join(POL, 'ring.json'), 'utf8').includes('"installationSchedule"');

function selfTest() {
  let pass = 0, fail = 0;
  const t = (name, got, want) => { if (got === want) pass++; else { fail++; console.error('FAIL ' + name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); } };
  const base = { cis: '1.1', pilot: 'pre-build 2026-12-19: fail (not set)', read: 'HKLM\\X', map: null, hasSchedule: false };
  t('documented-route', rule({ ...base, disp: 'documented-route' }), 'pass');
  t('planned device map', rule({ ...base, disp: 'planned-route', map: { scope: 'device' } }), 'pass');
  t('planned user map, device store', rule({ ...base, disp: 'planned-route', map: { scope: 'user' } }), 'fail (pending)');
  t('planned user map, user store', rule({ ...base, disp: 'planned-route', map: { scope: 'user' }, read: 'HKCU\\X' }), 'pass');
  t('planned user map, per-user store under HKLM', rule({ ...base, disp: 'planned-route', map: { scope: 'user' }, read: 'HKLM\\P\\{SID}\\A:B' }), 'pass');
  t('104.4 without schedule', rule({ ...base, cis: '104.4', disp: 'planned-route', map: { scope: 'device' } }), 'fail (pending)');
  t('104.4 with schedule', rule({ ...base, cis: '104.4', disp: 'planned-route', map: { scope: 'device' }, hasSchedule: true }), 'pass');
  t('planned no map, pilot pass', rule({ ...base, disp: 'planned-route', pilot: 'pre-build 2026-12-19: pass (possible-default)' }), 'pass');
  t('planned no map, pilot fail', rule({ ...base, disp: 'planned-route' }), 'fail (pending)');
  t('check-only, pilot pass', rule({ ...base, disp: 'check-only', pilot: 'pre-build 2026-12-19: pass' }), 'pass');
  t('check-only, pilot fail', rule({ ...base, disp: 'check-only' }), 'fail (pending)');
  t('exception', rule({ ...base, disp: 'exception', map: { scope: 'device' } }), 'fail (exception)');
  t('decision-pending-CISO', rule({ ...base, disp: 'decision-pending-CISO' }), 'fail (pending)');
  t('manual-audit', rule({ ...base, disp: 'manual-audit' }), 'n/a');
  t('deferred-L2', rule({ ...base, disp: 'deferred-L2' }), 'n/a');

  const md = [
    '| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Notes |', '|---|---|---|---|---|---|---|---|---|---|---|',
    '| 1 | 1.1 | L1 | S (`p`) | `eq 1` | `HKLM\\X` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | - |',
    '| 2 | 4.1.1 | L1 | S (`p`) | `eq 1` | `-` | `manual-audit` | manual audit | Both | not read (manual audit) | a \\| b |', '',
    '| # | CIS | Setting | Disposition | Notes |', '|---|---|---|---|---|', '| 3 | 5.1 | S (`p`) | `deferred-L2` | - |', '',
  ].join('\n');
  const rm = new Map([['1.1', { scope: 'device' }]]);
  const a = project(md, rm, false);
  t('header insert (main)', a.text.split('\n')[0], '| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |');
  t('separator insert (main)', a.text.split('\n')[1], '|---|---|---|---|---|---|---|---|---|---|---|---|');
  t('row insert (main)', a.text.split('\n')[2].includes('| Both | pre-build 2026-12-19: fail (not set) | pass | - |'), true);
  t('escaped pipe kept', a.text.split('\n')[3].endsWith('| not read (manual audit) | n/a | a \\| b |'), true);
  t('header insert (L2)', a.text.split('\n')[5], '| # | CIS | Setting | Disposition | Projected | Notes |');
  t('row insert (L2)', a.text.split('\n')[7], '| 3 | 5.1 | S (`p`) | `deferred-L2` | n/a | - |');
  const b = project(a.text, rm, false);
  t('second write is idempotent', b.text, a.text);
  const c = project(a.text.replace('| pass | - |', '| fail (pending) | - |'), rm, false);
  t('a wrong cell is rewritten', c.text, a.text);
  t('tally', JSON.stringify(tally(a.cells)), JSON.stringify({ pass: 1, exception: 0, pending: 0, na: 2, passMain: 1, mainRows: 2 }));
  const steps = stepMap(['## Steps', '### Step 1: Create the audit policy', '- [a](../../x/policies/audit.json)', '| 1.1 | s | v |', '| 9.9 | s | v |',
    '### Step 2: Ring', '[r](../../x/policies/ring.json)', '| 104.4 | s | v |', '## Verification', '[r](../../x/policies/audit.json)'].join('\n'));
  t('step anchor and rows', steps.get('audit').anchor + ' ' + [...steps.get('audit').cis].join(), 'step-1-create-the-audit-policy 1.1,9.9');
  const fmd = ['| # | CIS | Disposition | Route | Notes |', '|---|---|---|---|---|', '| 1 | 1.1 | `planned-route` | design item 5 | - |',
    '| 2 | 9.9 | `exception` | [r](#x) | - |', '| 3 | 104.4 | `planned-route` | design item 5 | - |', '| 4 | 7.7 | `planned-route` | design item 5 | - |'].join('\n');
  const frm = new Map([['1.1', { policy: 'audit' }], ['9.9', { policy: 'audit' }], ['104.4', { policy: 'ring' }]]);
  const f = flip(fmd, frm, steps, false);
  t('flip one row', f.n + ' ' + f.text.split('\n')[2], '1 | 1 | 1.1 | `documented-route` | [recipe 28 Step 1](28-windows-11-cis-l1-delivery.md#step-1-create-the-audit-policy) | - |');
  t('exception, undelivered ring row and unmapped row kept', f.text.split('\n').slice(3).join(), fmd.split('\n').slice(3).join());
  t('flip is idempotent', JSON.stringify(flip(f.text, frm, steps, false)), JSON.stringify({ text: f.text, n: 0 }));
  let threw = '';
  try { flip(fmd, new Map([['1.1', { policy: 'ring' }]]), steps, false); } catch (e) { threw = e.message.slice(0, 3); }
  t('a row outside its step table throws', threw, '1.1');
  const sr = scriptSteps(['## Steps', '### Step 3: Policy', '[p](../../x/policies/audit.json)', '| 7.7 | s | v |',
    '### Step 18: Turn off the services', '- Files: [d](../../x/remediations/d.ps1) and [r](../../x/remediations/r.ps1)', '| 7.7 | s | v |', '| 8.8 | s | v |',
    '### Step 19: Other script', '[o](../../x/remediations/o.ps1)', '| 8.8 | s | v |', '## Verification', '| 6.6 | s | v |'].join('\n'));
  t('script steps found', sr.map((s) => s.n + ':' + s.anchor + ':' + [...s.cis].join()).join(' '), '18:step-18-turn-off-the-services:7.7,8.8 19:step-19-other-script:8.8');
  const smd = ['| # | CIS | Disposition | Route | Notes |', '|---|---|---|---|---|', '| 1 | 7.7 | `planned-route` | design item 5 | - |', '| 2 | 6.6 | `planned-route` | design item 5 | - |'].join('\n');
  const sf = flip(smd, new Map(), steps, false, sr.slice(0, 1));
  t('unmapped row listed by one script step flips', sf.n + ' ' + sf.text.split('\n')[2], '1 | 1 | 7.7 | `documented-route` | [recipe 28 Step 18](28-windows-11-cis-l1-delivery.md#step-18-turn-off-the-services) | - |');
  t('unmapped row no script step lists is kept', sf.text.split('\n')[3], smd.split('\n')[3]);
  threw = '';
  try { flip(smd.replace('| 7.7 |', '| 8.8 |'), new Map(), steps, false, sr); } catch (e) { threw = e.message.split(':')[0]; }
  t('a row two script steps list throws', threw, '8.8');
  t('no fifth argument keeps the old results', JSON.stringify(flip(fmd, frm, steps, false)), JSON.stringify(f));
  console.log('projected self-test: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
}

function main() {
  const mode = process.argv[2];
  if (mode === '--self-test') return selfTest();
  if (mode !== '--write' && mode !== '--check' && mode !== '--flip') { console.error('usage: 161.22-projected.mjs --write | --check | --flip | --self-test'); process.exit(2); }
  const md = fs.readFileSync(R27, 'utf8');
  if (mode === '--flip') {
    const r28 = fs.readFileSync(R28, 'utf8');
    const f = flip(md, loadRowmap(), stepMap(r28), loadSchedule(), scriptSteps(r28));
    if (f.text !== md) fs.writeFileSync(R27, f.text);
    console.log('flipped rows ' + f.n);
    return;
  }
  const { text, cells } = project(md, loadRowmap(), loadSchedule());
  const t = tally(cells);
  const d = new Date().toISOString().slice(0, 10);
  console.log('PROJECTED: pass=' + t.pass + ' exception=' + t.exception + ' pending=' + t.pending + ' na=' + t.na + ' ' + d);
  console.log('main rows ' + t.mainRows + ', projected pass on main rows ' + t.passMain);
  if (mode === '--write') { if (text !== md) fs.writeFileSync(R27, text); return; }
  if (text !== md) { console.error('a Projected cell differs from the rule or is missing'); process.exit(1); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
