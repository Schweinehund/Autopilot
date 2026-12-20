#!/usr/bin/env node
// 161.21 research tool: a phase-local, count-only check. It holds no needle, prints no matched text and is not a validator.
// It proves two things about the phase directory: every line of 161.21-EVIDENCE.md is a marker of the fixed vocabulary
// (161.21-01-PLAN.md "Shared conventions", "EVIDENCE marker vocabulary"), and no GUID- or e-mail-shaped token sits in any phase
// text file (md, mjs, txt, json, tsv, csv, ps1) outside sources/. sources/ is outside the shape scan because it holds vendor byte
// copies whose pages carry GUID and e-mail shapes; every other file counts in full.
//
// Usage:
//   node 161.21-evcheck.mjs              prints "evcheck: lines=<n> outside=<n> guid=<n> mail=<n>"; exit 1 on any of the last three above 0, 2 when EV is missing
//   node 161.21-evcheck.mjs --self-test
import { readFileSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE_DIR = resolve(HERE, '..');
const EV = resolve(HERE, '../161.21-EVIDENCE.md');

// GUID_RE, HEX and MAIL_RE are copied from scripts/validation/check-phase-161.16.mjs.
const HEX = '[0-9a-fA-F]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const MAIL_RE = new RegExp('[A-Za-z0-9._%+-]+' + String.fromCharCode(0x40) + '[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}', 'g');

const D = '\\d{4}-\\d{2}-\\d{2}';
const N = '\\d+';
const H = '[0-9a-f]{64}';
const BLD = '\\d+\\.\\d+'; // <B>: a Windows build
const alt = (a) => '(?:' + a.join('|') + ')';
const YN = alt(['yes', 'no']);
const G = alt(['BEFORE', 'REQS', 'WIRED', 'PINS', 'CLOSE']);
const NSW = alt(['WINDOWS', 'MACOS']);

const FORMS = [
  // 161.21-01
  '^BASE = [0-9a-f]{40}$',
  '^OUTGOING AT BASE: ' + N + '$',
  '^SELF-TEST ' + alt(['NST', 'EVCHECK', 'INTAKE', 'OVERLAP']) + ': ' + N + ' passed, ' + N + ' failed$',
  '^LEDGER SECTIONS: added=' + N + ' needles before=' + N + ' after=' + N + ' hits=0 ' + D + '$',
  '^NS ' + NSW + ': needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^HIT: ' + alt(['NS-W', 'NS-M', 'EVCHECK']) + ' hits=' + N + ' hitFiles=' + N + ' ' + D + '$',
  '^WIN ROWS: bullets=' + N + ' traceability=' + N + ' coverage=' + N + '$',
  // gate lines: each tool paired with its own summary form
  '^GATE check-phase-54 ' + G + ': Summary: ' + N + ' passed, ' + N + ' failed, ' + N + ' skipped$',
  '^GATE apex ' + G + ': Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED \\(total checks: ' + N + '\\)$',
  '^GATE check-phase-161\\.(?:12|21) ' + G + ': Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED$',
  '^GATE c17 ' + G + ': C17 summary: ' + N + ' files checked, ' + N + ' with violations, ' + N + ' total violations$',
  '^GATE nav-hub ' + G + ': check-nav-hub-links summary: ' + N + ' hub-presence failure\\(s\\), ' + N + ' corpus-link failure\\(s\\), ' + N + ' total$',
  '^GATE ' + alt(['filename-map', 'publish-bundle']) + ' ' + G + ': ' + N + ' passed, ' + N + ' failed$',
  '^GATE prose-style ' + G + ': check-prose-style summary: all assertions PASS -- ' + N + ' findings across the gated slice$',
  // 161.21-02
  '^MANIFEST COUNTS: rows=' + N + ' auto=' + N + ' manual=' + N + ' l1=' + N + ' l2=' + N + ' bl=' + N + ' scored=' + N + '$',
  '^PAIR MAP: rp8=' + N + ' paired=' + N + ' default=' + N + ' cspref=' + N + ' hive=' + N + ' svc=' + N + ' backing=' + N + ' ' + D + '$',
  '^CLASSES: pm=' + N + ' pmUser=' + N + ' mdmkey=' + N + ' seceditPriv=' + N + ' seceditSys=' + N + ' auditpol=' + N + ' svc=' + N + ' hive=' + N + ' backing=' + N + ' manual=' + N + '$',
  '^CSP PAGES: fetched=' + N + ' ' + D + '$',
  // 161.21-03 and 161.21-04
  '^PESTER ' + alt(['ENGINE', 'FULL', 'OFFLINE']) + ': passed=' + N + ' failed=' + N + ' skipped=' + N + '$',
  '^SCRIPT PARSE: errors=' + N + '$',
  '^ROW TABLE: rows=' + N + ' scored=' + N + ' manual=' + N + ' oc=' + N + '$',
  '^OFFLINE ' + alt(['PRIVILEGES', 'RIGHTS', 'SERVICES', 'AUDITPOL', 'PAIRS']) + ': checked=' + N + ' ok=' + N + ' assumed=' + N + ' bad=' + N + ' ' + D + '$',
  // 161.21-05
  '^RECIPE WIRED: rows=' + N + ' approved=' + N + ' canary=' + N + ' mapRows=' + N + ' indexRow=' + alt(['yes', 'no']) + ' ' + D + '$',
  '^LEDGER TOTALS: documented=' + N + ' planned=' + N + ' checkOnly=' + N + ' ciso=' + N + ' exception=' + N + ' manual=' + N + ' deferred=' + N + ' total=' + N + ' scored=' + N + ' bOnly=' + N + ' oc=' + N + '$',
  // 161.21-06
  '^PROSE OVERLAP: shingles=' + N + ' ' + D + '$',
  '^PROSE OVERLAP R26: base=' + N + ' now=' + N + ' delta=' + N + ' ' + D + '$',
  '^STYLE VERIFY: ' + alt(['run', 'not-run']) + ' defects=' + N + ' fixed=' + N + ' ' + D + '$',
  // 161.21-07
  '^RECIPE 26 FIX: pinsOld=' + N + ' rows=' + N + ' link27=' + YN + ' status=Draft ' + D + '$',
  // 161.21-12
  '^EVCHECK 161\\.19: outside=' + N + ' guid=' + N + ' mail=' + N + ' ' + D + '$',
  '^PIN SURFACES: before=' + N + ' after=' + N + ' annotated=' + N + ' ' + D + '$',
  // 161.21-08 (tenant)
  '^SIGN-IN: owner ' + D + '$',
  '^BLOCKED: ' + alt(['sign-in-declined', 'no-scope', '401', '403']) + ' ' + D + '$',
  '^TRIPWIRE: reads=' + N + ' tripped=' + N + ' ' + D + '$',
  '^SCRIPT HASH: ' + H + ' ' + D + '$',
  '^PROPOSED NAME: values=' + N + ' needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^RP-3 GROUP: members=' + N + ' pilotOnly=' + YN + ' ' + D + '$',
  '^LICENCE: remediationsInUse=' + YN + ' pilotLicensed=' + alt(['yes', 'no', 'unknown']) + ' ' + D + '$',
  '^RING READBACK: rings=' + N + ' toBuildA=' + N + ' broad=' + N + ' ' + D + '$',
  '^RING RECIPE: ' + alt(['05', '09', '10', 'none']) + ' ' + D + '$',
  '^PREMISE ' + alt(['GROUP', 'LICENCE', 'RING']) + ': ' + alt(['owner-continue', 'stop']) + ' ' + D + '$',
  '^OC GRAPH: escrowMeta=' + alt(['yes', 'no', 'unread']) + ' graceOneDay=' + alt(['yes', 'no', 'unread']) + ' companyPortal=' + alt(['yes', 'no', 'unread']) + ' ' + D + '$',
  '^CHECKPOINT REMEDIATION: ' + alt(['GO', 'STOP']) + ' ' + D + '$',
  '^WRITE ROUTE REMEDIATION: ' + alt(['graph', 'portal']) + ' ' + D + '$',
  '^RE-READ REMEDIATION: clean=' + YN + ' ' + D + '$',
  '^WRITE REMEDIATION: readback=' + alt(['match', 'mismatch']) + ' hashMatch=' + YN + ' remediationScript=' + alt(['none', 'present']) + ' runAs=' + alt(['system', 'user']) + ' arch=' + alt(['64', '32']) + ' signature=' + alt(['off', 'on']) + ' ' + D + '$',
  '^ASSIGN REMEDIATION: targets=' + N + ' buildAOnly=' + YN + ' schedule=' + alt(['daily', 'hourly', 'once']) + ' ' + D + '$',
  '^ROLLBACK REMEDIATION: remove the assignment, then the Remediation; the CSV stays on the pilot until the Rollback step deletes it$',
  // 161.21-09 (pilot)
  '^RUN: round=' + N + ' trigger=' + alt(['on-demand', 'schedule']) + ' outcome=' + alt(['csv', 'no-csv', 'error']) + ' ' + D + '$',
  '^PILOT: ' + alt(['pending', 'declined']) + ' ' + D + '$',
  '^CSV INTAKE: round=' + N + ' rows=' + N + ' scored=' + N + ' pass=' + N + ' fail=' + N + ' manual=' + N + ' oc=' + N + ' pairUnknown=' + N + ' markerMdm=' + N + ' users=' + N + ' build=' + BLD + ' ' + D + '$',
  '^POSITIVE CONTROL: round=' + N + ' updateMarkerMdm=' + N + ' helloPresent=' + N + ' gate=' + alt(['pass', 'fail']) + ' ' + D + '$',
  '^TRIAGE ROUND: round=' + N + ' cause=' + alt(['pair', 'constant', 'service', 'store', 'marker', 'parse', 'premise', 'other']) + ' rows=' + N + ' fix=' + alt(['script', 'class', 'owner']) + ' ' + D + '$',
  '^CHECKPOINT REUPLOAD: round=' + N + ' ' + alt(['GO', 'STOP']) + ' ' + D + '$',
  '^RE-UPLOAD: round=' + N + ' hashMatch=' + YN + ' ' + D + '$',
  '^STORE RULING: backingBefore=' + N + ' switched=' + N + ' admxKept=' + N + ' redirectKept=' + N + ' held=' + N + ' ' + D + '$',
  '^FREEZE: round=' + N + ' rows=' + N + ' ' + D + '$',
  '^PILOT READING PRE-BUILD: rows=' + N + ' pass=' + N + ' fail=' + N + ' manual=' + N + ' build=' + BLD + ' ' + D + '$',
  '^PILOT CELLS: scored=' + N + ' filled=' + N + ' manual=' + N + ' ' + D + '$',
  // 161.21-10
  '^CISO SUMMARY: ciso=' + N + ' hive=' + N + ' svc=' + N + ' backing=' + N + ' ' + D + '$',
  '^WORKBOOK COPY: rows=' + N + ' written=' + N + ' mapped=' + N + ' ' + D + '$',
  '^JUDGE: entries=' + N + ' supported=' + N + ' notSupported=' + N + ' ' + D + '$',
  '^REVIEW: confirmed=' + N + ' fixed=' + N + ' dispositioned=' + N + ' ' + D + '$',
  // 161.21-11
  '^DOCS SCOPE: files=' + N + ' expected=' + N + ' ' + D + '$',
  '^NS ' + alt(['INDEX', 'PUSH']) + ' ' + NSW + ': files=' + N + ' hits=' + N + ' hitFiles=' + N + '$',
].map((s) => new RegExp(s));

const TITLE = '# Phase 161.21 Evidence';
const POINTER = 'Markers follow 161.21-01-PLAN.md "Shared conventions".';
const HEADING = /^## Task \d+ \(161\.21-\d{2}\): [A-Za-z0-9 ,-]+$/;
const SUPERSEDED = new RegExp(' SUPERSEDED ' + D + '$');

// Count of EV lines that are neither blank, title, pointer, a task heading nor a vocabulary marker.
export function countOutside(text) {
  let lines = 0, outside = 0;
  for (const raw of text.split(/\r?\n/)) {
    // a superseded line is skipped whole (plan "Resuming after a halt"); the GUID and e-mail scan still reads it.
    if (SUPERSEDED.test(raw)) continue;
    const line = raw;
    if (line.trim() === '' || line === TITLE || line === POINTER || HEADING.test(line)) continue;
    lines++;
    if (!FORMS.some((re) => re.test(line))) outside++;
  }
  return { lines, outside };
}

export const secretCounts = (text) => ({ guid: (text.match(GUID_RE) ?? []).length, mail: (text.match(MAIL_RE) ?? []).length });

// A relative path is scanned unless its first segment is sources (vendor byte copies); only text names are read.
export const scannedName = (rel) => rel.replace(/\\/g, '/').split('/')[0] !== 'sources' && /\.(md|mjs|txt|json|tsv|csv|ps1)$/.test(rel);

function phaseFiles(dir, base = '', out = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) continue;
    const p = join(dir, name);
    const rel = base + name;
    if (statSync(p).isDirectory()) { if (!(base === '' && name === 'sources')) phaseFiles(p, rel + '/', out); }
    else if (scannedName(rel)) out.push(p);
  }
  return out;
}

// Sums GUID and e-mail shapes over every scanned file of a phase directory.
function scanDir(dir) {
  let guid = 0, mail = 0;
  for (const f of phaseFiles(dir)) {
    const c = secretCounts(readFileSync(f, 'utf8'));
    guid += c.guid;
    mail += c.mail;
  }
  return { guid, mail };
}

function selfTest() {
  let pass = 0, fail = 0;
  const check = (name, ok) => { if (ok) pass++; else { fail++; console.log('FAIL: ' + name); } };
  const vocab = ['TRIP' + 'WIRE: reads=3 tripped=0 2026-12-18', 'ROLLBACK REMEDIATION: remove the assignment, then the Remediation; the CSV stays on the pilot until the Rollback step deletes it'].join('\n');
  check('case 1: 161.21 vocabulary lines count 0 outside', countOutside(vocab).outside === 0 && countOutside(vocab).lines === 2);
  check('case 2: a free-text line counts 1 outside', countOutside('the pilot ' + 'device was fine').outside === 1);
  const g = ['0a1b2c3d', '4e5f', '6a7b', '8c9d', '0e1f2a3b4c5d'].join('-');
  const mail = 'a.b' + String.fromCharCode(0x40) + 'example' + '.com';
  check('case 3: a GUID built from pieces counts guid=1', secretCounts('id ' + g + ' x').guid === 1);
  check('case 4: an e-mail built from pieces counts mail=1', secretCounts('to ' + mail).mail === 1);
  check('case 5: a 161.20-only marker counts 1 outside (vocabulary replaced, not appended)', countOutside('LEAF SELF-' + 'CHECK: 3 of 3 checks fail on their mutation').outside === 1);
  check('case 6: a 161.21-only marker counts 0 outside', countOutside('RECIPE 26 ' + 'FIX: pinsOld=2 rows=19 link27=yes status=Draft 2026-12-18').outside === 0);
  check('case 7: a gate line with another tool\'s summary form counts 1 outside',
    countOutside('GATE apex BEFORE: Summary: 32 passed, 0 failed, 0 skipped').outside === 1 && countOutside('GATE check-phase-54 BEFORE: Summary: 32 passed, 0 failed, 0 skipped').outside === 0);
  check('case 8: a two-digit plan heading is accepted and a one-digit one counts outside',
    countOutside('## Task 3 (161.21-12): Close gates').outside === 0 && countOutside('## Task 3 (161.21-1): Close').outside === 1);
  check('case 9: a line ending SUPERSEDED <date> whose body is outside the vocabulary counts 0',
    countOutside('free ' + 'text here SUPERSEDED 2026-12-18').outside === 0 && countOutside('free ' + 'text here').outside === 1);
  // the walk itself: a GUID shape in a synthetic .tsv and in a synthetic .ps1 counts once each; sources/ stays outside.
  const tmp = mkdtempSync(join(tmpdir(), 'evcheck-'));
  try {
    mkdirSync(join(tmp, 'sources'));
    const probe = { 'x.tsv': 'a\t' + g + '\n', 'y.ps1': '$x = ' + "'" + g + "'" + '\n', 'z.csv': 'a,' + g + '\n', 'sources/v.md': g + '\n' };
    for (const [n, t] of Object.entries(probe)) writeFileSync(join(tmp, n), t);
    check('case 10: the walk counts a GUID in a .tsv, a .ps1 and a .csv and skips sources/', scanDir(tmp).guid === 3);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  check('case 11: scanned names cover tsv, csv and ps1 and exclude sources/',
    scannedName('a.tsv') && scannedName('b.csv') && scannedName('c.ps1') && !scannedName('sources/c.ps1') && !scannedName('d.zip'));
  check('case 12: a store ruling line counts 0 outside and a changed field name counts 1',
    countOutside('STORE RULING: backingBefore=200 switched=20 admxKept=99 redirectKept=61 held=20 2026-12-19').outside === 0 && countOutside('STORE RULING: backingBefore=200 switched=20 kept=160 2026-12-19').outside === 1);
  check('case 13: a recipe 26 overlap delta line counts 0 outside and a changed field name counts 1',
    countOutside('PROSE OVERLAP R26: base=68 now=68 delta=0 2026-12-19').outside === 0 && countOutside('PROSE OVERLAP R26: base=68 now=68 2026-12-19').outside === 1);
  console.log('evcheck self-test: ' + pass + ' passed, ' + fail + ' failed');
  return fail === 0 ? 0 : 1;
}

if (process.argv[2] === '--self-test') process.exit(selfTest());
let ev;
try { ev = readFileSync(EV, 'utf8'); } catch { console.log('evcheck: EVIDENCE missing'); process.exit(2); }
const { lines, outside } = countOutside(ev);
const { guid, mail } = scanDir(PHASE_DIR);
console.log('evcheck: lines=' + lines + ' outside=' + outside + ' guid=' + guid + ' mail=' + mail);
process.exit(outside > 0 || guid > 0 || mail > 0 ? 1 : 0);
