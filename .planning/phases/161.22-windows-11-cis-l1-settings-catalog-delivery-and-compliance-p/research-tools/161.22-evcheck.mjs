#!/usr/bin/env node
// 161.22 research tool: a phase-local, count-only check. It holds no needle, prints no matched text and is not a validator.
// It proves two things about the phase directory: every line of 161.22-EVIDENCE.md is a marker of the fixed vocabulary
// (161.22-01-PLAN.md "Shared conventions", "EVIDENCE marker vocabulary"), and no GUID- or e-mail-shaped token sits in any phase
// text file (md, mjs, txt, json, tsv, csv, ps1) outside sources/. sources/ is outside the shape scan because it holds vendor byte
// copies whose pages carry GUID and e-mail shapes; every other file counts in full. The one GUID the scan lets through is the
// all-zero GUID, a Graph default constant that is not an identifier.
//
// Usage:
//   node 161.22-evcheck.mjs              prints "evcheck: lines=<n> outside=<n> guid=<n> mail=<n>"; exit 1 on any of the last three above 0, 2 when EV is missing
//   node 161.22-evcheck.mjs --self-test
import { readFileSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE_DIR = resolve(HERE, '..');
const EV = resolve(HERE, '../161.22-EVIDENCE.md');

// GUID_RE, HEX and MAIL_RE are copied from scripts/validation/check-phase-161.16.mjs.
const HEX = '[0-9a-fA-F]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const MAIL_RE = new RegExp('[A-Za-z0-9._%+-]+' + String.fromCharCode(0x40) + '[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}', 'g');
// The Graph default constant (eight zeros, three groups of four, twelve zeros), built from pieces; not an identifier.
const ALL_ZERO_GUID = ['0'.repeat(8), '0000', '0000', '0000', '0'.repeat(12)].join('-');

const D = '\\d{4}-\\d{2}-\\d{2}';
const N = '\\d+';
const H = '[0-9a-f]{64}';
const BLD = '\\d+\\.\\d+'; // <B>: a Windows build
const alt = (a) => '(?:' + a.join('|') + ')';
const YN = alt(['yes', 'no']);
const ITEM = '(?:\\d+(?:\\.\\d+)*|OC-\\d+|SA-\\d+\\.\\d+\\.\\d+)';
const LIST = '(?:-|' + ITEM + '(?:,' + ITEM + ')*)'; // <list>
const KEY = alt(['audit', 'system-csp', 'system-admx', 'store-apps', 'firewall', 'bitlocker', 'laps', 'account-policy', 'user-rights',
  'security-options', 'services', 'printing', 'account-lockout-custom', 'local-admins', 'compliance', 'alldevices-compliance', 'ring']); // <key>
const SCOPE = alt(['WAVE1', 'WAVE2', 'PRINT', 'COMPLIANCE', 'RING', 'D22', 'FIX', 'WIPE', 'REUPLOAD', 'TRIAGE', 'LOCALADMIN']); // <scope>
const RUN = alt(['WAVE1', 'WAVE2', 'PRINT', 'RECORD']); // <run>
const G = alt(['BEFORE', 'REQS', 'PRE', 'POST', 'CLOSE']);
const NSW = alt(['WINDOWS', 'MACOS']);
const SELF = alt(['NST', 'EVCHECK', 'GEN', 'READ', 'WRITE', 'INTAKE', 'PROJ']);
const LEAF = 'check-phase-161\\.\\d+';

const FORMS = [
  // leak control and gates (01, reused later)
  '^BASE = [0-9a-f]{40}$',
  '^OUTGOING AT BASE: ' + N + '$',
  '^FALSE NEEDLE: replaced=' + N + ' needles before=' + N + ' after=' + N + ' hits=' + N + ' ' + D + '$',
  '^SELF-TEST ' + SELF + ': ' + N + ' passed, ' + N + ' failed$',
  '^LEDGER SECTIONS: added=' + N + ' needles before=' + N + ' after=' + N + ' hits=0 ' + D + '$',
  '^NS ' + NSW + ': needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^HIT: ' + alt(['NS-W', 'NS-M', 'EVCHECK']) + ' hits=' + N + ' hitFiles=' + N + ' ' + D + '$',
  '^WIN ROWS: bullets=' + N + ' traceability=' + N + ' coverage=' + N + '$',
  // gate lines: each tool paired with its own summary form
  '^GATE check-phase-54 ' + G + ': Summary: ' + N + ' passed, ' + N + ' failed, ' + N + ' skipped$',
  '^GATE apex ' + G + ': Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED \\(total checks: ' + N + '\\)$',
  '^GATE check-phase-161\\.(?:21|22) ' + G + ': Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED$',
  '^GATE c17 ' + G + ': C17 summary: ' + N + ' files checked, ' + N + ' with violations, ' + N + ' total violations$',
  '^GATE nav-hub ' + G + ': check-nav-hub-links summary: ' + N + ' hub-presence failure\\(s\\), ' + N + ' corpus-link failure\\(s\\), ' + N + ' total$',
  '^GATE ' + alt(['filename-map', 'publish-bundle']) + ' ' + G + ': ' + N + ' passed, ' + N + ' failed$',
  '^GATE prose-style ' + G + ': check-prose-style summary: all assertions PASS -- ' + N + ' findings across the gated slice$',
  '^GATE leaves161 ' + G + ': leaves161: files=' + N + ' pass=' + N + ' fail=' + N + ' skipped=' + N + ' failing=(?:-|' + LEAF + '(?:,' + LEAF + ')*)$',
  // generator (02, 04)
  '^GEN DERIVE: planned=' + N + ' rows=' + N + ' pair=' + N + ' map=' + N + ' ring=' + N + ' skipped=' + N + ' gaps=' + N + ' request=' + N + ' ' + D + '$',
  '^FIXTURE: settings=' + N + ' templates=' + N + ' guids=' + N + ' owned=' + N + ' ' + D + '$',
  '^GEN EMIT: policies=' + N + ' settings=' + N + ' rows=' + N + ' ring=' + N + ' gaps=' + N + ' placeholders=' + N + ' ' + D + '$',
  // tenant reads (03; RP-3 and TRIPWIRE in every tenant plan)
  '^SIGN-IN: owner ' + D + '$',
  '^BLOCKED: ' + alt(['sign-in-declined', 'no-scope', '401', '403', 'throttled']) + ' ' + D + '$',
  '^TRIPWIRE: reads=' + N + ' tripped=' + N + ' ' + D + '$',
  '^RP-3 GROUP: members=' + N + ' pilotOnly=' + YN + ' ' + D + '$',
  '^CATALOG READ: requested=' + N + ' found=' + N + ' missing=' + N + ' scopeDiffers=' + N + ' ' + D + '$',
  '^TEMPLATES READ: families=' + N + ' settings=' + N + ' outside=' + N + ' ' + D + '$',
  '^RP-7 READ: nodes=' + N + ' found=' + N + ' lockout=' + alt(['string', 'fields', 'absent']) + ' ' + D + '$',
  '^LAPS TENANT: entraLaps=' + alt(['on', 'off', 'unread']) + ' lapsPolicies=' + N + ' ' + D + '$',
  '^OVERLAP READ: policies=' + N + ' settings=' + N + ' plannedOverlap=' + N + ' ' + D + '$',
  '^RING READBACK: rings=' + N + ' toBuildA=' + N + ' recipe=' + alt(['05', '09', '10', 'none']) + ' devicesReached=' + N + ' scheduledMode=' + YN + ' ' + D + '$',
  '^COMPLIANCE ALLDEVICES: settings=' + N + ' conflicts=' + N + ' tightens=' + N + ' ' + D + '$',
  '^PRINT INVENTORY: serverlessApp=' + YN + ' directIpApps=' + N + ' printServers=' + N + ' ' + D + '$',
  '^PREMISE ' + alt(['GROUP', 'RING', 'LAPS', 'CATALOG', 'STORE']) + ': ' + alt(['owner-continue', 'stop']) + ' ' + D + '$',
  // rulings (any plan, the owner's own word)
  '^RULING RP5: rows=' + LIST + ' choice=' + alt(['gap-named', 'check-only', 'mixed']) + ' ' + D + '$',
  '^RULING A11: ' + alt(['custom-profile', 'stop', 'not-needed']) + ' ' + D + '$',
  '^RULING D22: ' + alt(['live-with', 'edit', 'not-needed']) + ' ' + D + '$',
  '^RULING D27: rows=' + LIST + ' choice=' + alt(['deliver', 'exception', 'check-only']) + ' ' + D + '$',
  '^RULING D21: ' + alt(['keep-av', 'drop-av']) + ' ' + D + '$',
  '^RULING 104\\.4: ' + alt(['scheduled-mode', 'gap-named', 'exception']) + ' ' + D + '$',
  // 161.22-10 amendment 2026-12-22: the owner ruled row 49.26 an exception while plan 10 ran.
  '^RULING 49\\.26: exception ' + D + '$',
  '^RULING PRINT: exceptions=' + LIST + ' ' + D + '$',
  // 161.22-08 amendment 2026-12-22: the owner carried two print routes to backlog and deferred the print test.
  '^RULING PRINT-ROUTES: server=' + alt(['delivered', 'carried']) + ' directip=' + alt(['delivered', 'carried']) + ' serverless=' + alt(['delivered', 'carried']) + ' tests=' + alt(['run', 'deferred']) + ' ' + D + '$',
  // 161.22-11 amendment 2026-12-22: projection-fix is a row the device passes and only recipe 27's Projected cell had wrong.
  '^RULING TRIAGE: cis=' + LIST + ' kind=' + alt(['delivery-fix', 'check-read-fix', 'projection-fix', 'ciso', 'carried']) + ' ' + D + '$',
  // recipe 27 (05, 08, 09, 13)
  '^LEDGER TOTALS: documented=' + N + ' planned=' + N + ' checkOnly=' + N + ' ciso=' + N + ' exception=' + N + ' manual=' + N + ' deferred=' + N + ' total=' + N + ' scored=' + N + ' projectedPass=' + N + '$',
  '^PROJECTED: pass=' + N + ' exception=' + N + ' pending=' + N + ' na=' + N + ' ' + D + '$',
  '^ACCOUNT CONTROLS: rows=' + N + ' planned=' + N + ' documented=' + N + ' ' + D + '$',
  '^STYLE VERIFY: ' + alt(['run', 'not-run']) + ' defects=' + N + ' fixed=' + N + ' ' + D + '$',
  '^PROSE OVERLAP: file=' + alt(['27', '28']) + ' shingles=' + N + ' ' + D + '$',
  '^FLIPS: rows=' + N + ' oc=' + N + ' account=' + N + ' ' + D + '$',
  '^POST-BUILD CELLS: scored=' + N + ' filled=' + N + ' ' + D + '$',
  // writes (06 to 09, 11)
  '^CHECKPOINT ' + SCOPE + ': ' + alt(['GO', 'STOP']) + ' ' + D + '$',
  '^RE-READ ' + SCOPE + ': clean=' + YN + ' ' + D + '$',
  '^PLACEHOLDERS: filled=' + N + ' ledgerFirst=' + YN + ' ' + D + '$',
  '^WRITE ' + KEY + ': route=' + alt(['graph', 'portal']) + ' readback=' + alt(['match', 'mismatch']) + ' settings=' + N + ' ' + D + '$',
  '^ASSIGN ' + KEY + ': targets=' + N + ' buildAOnly=' + YN + ' ' + D + '$',
  '^ROLLBACK ' + SCOPE + ': recorded ' + D + '$',
  '^INPLACE READ: wave=' + alt(['1', '2', 'print']) + ' rows=' + N + ' pass=' + N + ' fail=' + N + ' delivered=' + N + ' deliveredPass=' + N + ' ' + D + '$',
  '^RP-4 READ: companyPortal=' + alt(['opens', 'fails']) + ' storeAppInstall=' + alt(['ok', 'fails', 'not-tested']) + ' ' + D + '$',
  '^PRINT ROUTE ' + alt(['server', 'directip', 'serverless']) + ': ' + alt(['assigned', 'created', 'existing', 'none']) + ' ' + D + '$',
  '^PRINT TEST: model=' + alt(['server', 'directip', 'serverless']) + ' result=' + alt(['works', 'fails', 'unread']) + ' ' + D + '$',
  '^PRINT SYSTEM: serverlessServiceSystem=' + alt(['yes', 'no', 'unread']) + ' ' + D + '$',
  '^RING EDIT: changed=' + N + ' readback=' + alt(['match', 'mismatch']) + ' devicesReached=' + N + ' mode=' + alt(['kept', 'scheduled']) + ' ' + D + '$',
  // pilot runs and reading of record (06 to 11)
  '^RUN: ' + RUN + ' round=' + N + ' outcome=' + alt(['csv', 'no-csv', 'error']) + ' ' + D + '$',
  '^PILOT: ' + alt(['pending', 'declined']) + ' ' + D + '$',
  '^WIPE: route=' + alt(['intune', 'manual']) + ' result=' + alt(['ok', 'failed']) + ' ' + D + '$',
  '^SNAPSHOT: ' + alt(['taken', 'licence-blocked', 'skipped']) + ' pass=' + N + ' fail=' + N + ' ' + D + '$',
  '^POLICY STATUS: policies=' + N + ' succeeded=' + N + ' source=' + alt(['graph', 'portal']) + ' ' + D + '$',
  '^BITLOCKER GATE: protection=' + alt(['on', 'off']) + ' encrypted=' + alt(['full', 'partial']) + ' method=' + alt(['match', 'mismatch']) + ' backupBeforeStart=' + alt(['yes', 'no', 'unread']) + ' cipherProof=' + alt(['held', 'failed']) + ' ' + D + '$',
  '^READING OF RECORD: round=' + N + ' rows=' + N + ' pass=' + N + ' fail=' + N + ' manual=' + N + ' build=' + BLD + ' ' + D + '$',
  '^COMPARE PROJECTED: round=' + N + ' match=' + N + ' mismatch=' + N + ' mismatchRows=' + LIST + ' ' + D + '$',
  '^ACCOUNT POLICY READ: values=' + N + ' match=' + N + ' keysConfirmed=' + N + ' ' + D + '$',
  '^LAPS ACCOUNT: lockedOut=' + YN + ' rotatedAfterUse=' + alt(['yes', 'no', 'pending']) + ' ' + D + '$',
  // 161.22-10 amendment 2026-12-22: the owner holds LAPS, so no managed account exists to read.
  '^LAPS ACCOUNT: held ' + D + '$',
  '^COMPLIANCE STATE: ' + alt(['compliant', 'noncompliant', 'unread']) + ' ' + D + '$',
  '^SCRIPT HASH: ' + H + ' ' + D + '$',
  '^RE-UPLOAD: round=' + N + ' hashMatch=' + YN + ' ' + D + '$',
  '^BACKLOG 999\\.101: settled=' + LIST + ' carried=' + LIST + ' ' + D + '$',
  '^BACKLOG 999\\.102: settled=' + N + ' carried=' + N + ' ' + D + '$',
  // recipe 28, review and close (12, 14, 15)
  '^RECIPE WIRED: rows=' + N + ' canary=' + N + ' mapRows=' + N + ' indexRow=' + YN + ' ' + D + '$',
  '^LEARN SOURCE: pages=' + N + ' ' + D + '$',
  '^JUDGE: entries=' + N + ' supported=' + N + ' notSupported=' + N + ' ' + D + '$',
  '^REVIEW: confirmed=' + N + ' fixed=' + N + ' dispositioned=' + N + ' ' + D + '$',
  '^DOCS SCOPE: files=' + N + ' expected=' + N + ' ' + D + '$',
  '^NS ' + alt(['INDEX', 'PUSH']) + ' ' + NSW + ': files=' + N + ' hits=' + N + ' hitFiles=' + N + '$',
].map((s) => new RegExp(s));

const TITLE = '# Phase 161.22 Evidence';
const POINTER = 'Markers follow 161.22-01-PLAN.md "Shared conventions".';
const HEADING = /^## Task \d+ \(161\.22-\d{2}\): [A-Za-z0-9 ,-]+$/;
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

// guid counts every GUID shape except the all-zero Graph default constant (a public constant, not an identifier).
export const secretCounts = (text) => ({
  guid: (text.match(GUID_RE) ?? []).filter((x) => x !== ALL_ZERO_GUID).length,
  mail: (text.match(MAIL_RE) ?? []).length,
});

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
  const vocab = ['TRIP' + 'WIRE: reads=3 tripped=0 2026-12-20', 'RING EDIT: changed=1 readback=match devicesReached=4 mode=kept 2026-12-20'].join('\n');
  check('case 1: 161.22 vocabulary lines built at run time count 0 outside', countOutside(vocab).outside === 0 && countOutside(vocab).lines === 2);
  check('case 2: a free-text line counts 1 outside', countOutside('the pilot ' + 'device was fine').outside === 1);
  const g = ['0a1b2c3d', '4e5f', '6a7b', '8c9d', '0e1f2a3b4c5d'].join('-');
  const mail = 'a.b' + String.fromCharCode(0x40) + 'example' + '.com';
  check('case 3: a GUID built from pieces counts guid=1', secretCounts('id ' + g + ' x').guid === 1);
  check('case 4: an e-mail built from pieces counts mail=1', secretCounts('to ' + mail).mail === 1);
  check('case 5: a 161.21-only marker counts 1 outside (vocabulary replaced, not appended)', countOutside('RECIPE 26 ' + 'FIX: pinsOld=2 rows=19 link27=yes status=Draft 2026-12-18').outside === 1);
  check('case 6: the all-zero GUID built from pieces counts 0 and a neighbouring shape counts 1',
    secretCounts('id ' + ALL_ZERO_GUID + ' x').guid === 0 && secretCounts('id ' + ALL_ZERO_GUID.replace(/0$/, '1') + ' x').guid === 1);
  check('case 7: a gate line with another tool\'s summary form counts 1 outside',
    countOutside('GATE apex BEFORE: Summary: 32 passed, 0 failed, 0 skipped').outside === 1 && countOutside('GATE check-phase-54 BEFORE: Summary: 32 passed, 0 failed, 0 skipped').outside === 0);
  check('case 8: a two-digit plan heading is accepted and a one-digit one counts outside',
    countOutside('## Task 3 (161.22-12): Close gates').outside === 0 && countOutside('## Task 3 (161.22-1): Close').outside === 1);
  check('case 9: a line ending SUPERSEDED <date> whose body is outside the vocabulary counts 0',
    countOutside('free ' + 'text here SUPERSEDED 2026-12-20').outside === 0 && countOutside('free ' + 'text here').outside === 1);
  check('case 10: list, key and leaves forms accept their members and reject a stranger',
    countOutside('RULING RP5: rows=4.11.7.2.6,OC-8,SA-1.1.1 choice=mixed 2026-12-20\nWRITE audit: route=graph readback=match settings=3 2026-12-20\nGATE leaves161 BEFORE: leaves161: files=20 pass=19 fail=1 skipped=0 failing=check-phase-161.12').outside === 0 &&
    countOutside('WRITE ' + 'tenant-x: route=graph readback=match settings=3 2026-12-20').outside === 1 &&
    countOutside('WRITE local-admins: route=graph readback=match settings=1 2026-12-22\nCHECKPOINT LOCALADMIN: GO 2026-12-22').outside === 0);
  check('case 13: a deferred print test and the print-routes ruling are accepted and a stranger value is rejected',
    countOutside('PRINT TEST: model=server result=unread 2026-12-22\nRULING PRINT-ROUTES: server=carried directip=carried serverless=delivered tests=deferred 2026-12-22').outside === 0 &&
    countOutside('RULING PRINT-ROUTES: server=dropped directip=carried serverless=delivered tests=deferred 2026-12-22\nPRINT TEST: model=server result=maybe 2026-12-22').outside === 2);
  check('case 14: a held LAPS account is accepted, and a held reading with fields or an unknown word is rejected',
    countOutside('LAPS ACCOUNT: held 2026-12-22').outside === 0 &&
    countOutside('LAPS ACCOUNT: held rotatedAfterUse=pending 2026-12-22\nLAPS ACCOUNT: skipped 2026-12-22').outside === 2);
  check('case 15: the 49.26 exception ruling is accepted and another choice is rejected',
    countOutside('RULING 49.26: exception 2026-12-22').outside === 0 && countOutside('RULING 49.26: deliver 2026-12-22').outside === 1);
  check('case 16: a projection-fix ruling is accepted and an unknown kind is rejected',
    countOutside('RULING TRIAGE: cis=33.2 kind=projection-fix 2026-12-22').outside === 0 && countOutside('RULING TRIAGE: cis=33.2 kind=other-fix 2026-12-22').outside === 1);
  // the walk itself: a GUID shape in a synthetic .tsv, .ps1 and .csv counts once each; the all-zero constant and sources/ stay outside.
  const tmp = mkdtempSync(join(tmpdir(), 'evcheck-'));
  try {
    mkdirSync(join(tmp, 'sources'));
    const probe = { 'x.tsv': 'a\t' + g + '\n', 'y.ps1': '$x = ' + "'" + g + "'" + '\n', 'z.csv': 'a,' + g + '\n', 'w.json': '"' + ALL_ZERO_GUID + '"\n', 'sources/v.md': g + '\n' };
    for (const [n, t] of Object.entries(probe)) writeFileSync(join(tmp, n), t);
    check('case 11: the walk counts a GUID in a .tsv, a .ps1 and a .csv, lets the all-zero constant pass and skips sources/', scanDir(tmp).guid === 3);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  check('case 12: scanned names cover tsv, csv and ps1 and exclude sources/',
    scannedName('a.tsv') && scannedName('b.csv') && scannedName('c.ps1') && !scannedName('sources/c.ps1') && !scannedName('d.zip'));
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
