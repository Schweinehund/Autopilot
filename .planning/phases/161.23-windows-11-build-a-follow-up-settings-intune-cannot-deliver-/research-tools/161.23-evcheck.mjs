#!/usr/bin/env node
// 161.23 research tool: a phase-local, count-only check. It holds no needle, prints no matched text and is not a validator.
// It proves two things about the phase directory: every line of 161.23-EVIDENCE.md is a marker of the fixed vocabulary
// (161.23-01-PLAN.md "Shared conventions", "EVIDENCE marker vocabulary"), and no GUID-, e-mail- or SID-shaped token sits in any
// phase text file (md, mjs, txt, json, tsv, csv, ps1) outside sources/. sources/ is outside the shape scan because it holds vendor
// byte copies whose pages carry GUID and e-mail shapes; every other file counts in full. The one GUID the scan lets through is the
// all-zero GUID, a Graph default constant that is not an identifier.
//
// Usage:
//   node 161.23-evcheck.mjs                 prints "evcheck: lines=<n> outside=<n> guid=<n> mail=<n> sid=<n>"; exit 1 on any of the last four above 0, 2 when EV is missing
//   node 161.23-evcheck.mjs --lines <file>  applies the vocabulary and the three shape counts to one named file (read only) and prints
//                                           "evcheck lines: lines=<n> outside=<n> guid=<n> mail=<n> sid=<n>"; exit 1 on any count after lines above 0
//   node 161.23-evcheck.mjs --self-test
import { readFileSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE_DIR = resolve(HERE, '..');
const EV = resolve(HERE, '../161.23-EVIDENCE.md');

// GUID_RE, HEX and MAIL_RE are copied from scripts/validation/check-phase-161.16.mjs.
const HEX = '[0-9a-fA-F]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const MAIL_RE = new RegExp('[A-Za-z0-9._%+-]+' + String.fromCharCode(0x40) + '[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}', 'g');
// A domain or Entra SID: the S-1-5-21 or S-1-12-1 prefix and then a hyphenated digit run. Built from pieces so this file holds no SID literal.
const SID_RE = new RegExp('(?<![0-9A-Za-z])' + ['S', '1', '(?:5-21|12-1)'].join('-') + '(?:-\\d+)+', 'g');
// The Graph default constant (eight zeros, three groups of four, twelve zeros), built from pieces; not an identifier.
const ALL_ZERO_GUID = ['0'.repeat(8), '0000', '0000', '0000', '0'.repeat(12)].join('-');

const D = '\\d{4}-\\d{2}-\\d{2}';
const N = '\\d+';
const H = '[0-9a-f]{64}';
const BLD = '\\d+\\.\\d+'; // <B>: a Windows build
const alt = (a) => '(?:' + a.join('|') + ')';
const ci = (s) => s.split('').map((c) => (/[A-Za-z]/.test(c) ? '[' + c.toLowerCase() + c.toUpperCase() + ']' : c)).join('');
const YN = alt(['yes', 'no']);
const NU = '(?:\\d+|unset)'; // <n|unset>
const ITEM = '(?:\\d+(?:\\.\\d+)*|OC-\\d+)';
const LIST = '(?:-|' + ITEM + '(?:,' + ITEM + ')*)'; // <list>
const SVC = alt(['Browser', 'IISADMIN', 'irmon', 'FTPSVC', 'sshd', 'RpcLocator', 'RemoteAccess', 'simptcp', 'sacsvr', 'SSDPSRV', 'upnphost',
  'WMSvc', 'WMPNetworkSvc', 'icssvc', 'W3SVC', 'XboxGipSvc', 'XblAuthManager', 'XblGameSave', 'XboxNetApiSvc'].map(ci)); // <svc>, case-insensitive
const START = alt(['0', '1', '2', '3', '4', 'absent']); // <start>
const G = alt(['BEFORE', 'REQS', 'PRE', 'POST', 'CLOSE']);
const NSW = alt(['WINDOWS', 'MACOS']);
const SELF = alt(['NST', 'EVCHECK', 'GEN', 'INTAKE', 'PROJ', 'WRITE', 'PREREAD']);
const SUMMARY_RESULT = 'Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED';
const GITHUB_ROUTE = alt(['graph', 'portal']);
const READBACK = alt(['match', 'mismatch']);

const FORMS = [
  // leak control and gates (01, reused later)
  '^BASE = [0-9a-f]{40}$',
  '^OUTGOING AT BASE: ' + N + '$',
  '^SELF-TEST ' + SELF + ': ' + N + ' passed, ' + N + ' failed$',
  '^LEDGER SECTIONS: added=' + N + ' needles before=' + N + ' after=' + N + ' hits=0 ' + D + '$',
  '^NS ' + NSW + ': needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^HIT: ' + alt(['NS-W', 'NS-M', 'EVCHECK']) + ' hits=' + N + ' hitFiles=' + N + ' ' + D + '$',
  '^WIN ROWS: bullets=' + N + ' traceability=' + N + ' coverage=' + N + '$',
  '^OFFLINE ' + alt(['PRIVILEGES', 'RIGHTS', 'SERVICES', 'AUDITPOL', 'PAIRS']) + ': checked=' + N + ' ok=' + N + ' assumed=' + N + ' bad=' + N + '$',
  // gate lines: each tool paired with its own summary form
  '^GATE check-phase-54 ' + G + ': Summary: ' + N + ' passed, ' + N + ' failed, ' + N + ' skipped$',
  '^GATE apex ' + G + ': Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED \\(total checks: ' + N + '\\)$',
  '^GATE check-phase-(?:161\\.21|161\\.22|151|152) ' + G + ': ' + SUMMARY_RESULT + '$',
  '^GATE gen-selftest ' + G + ': generate-cis-policies self-test: ' + N + ' passed, ' + N + ' failed$',
  '^GATE gen-emit ' + G + ': generate-cis-policies check: ' + N + ' file\\(s\\) identical$',
  '^GATE ' + alt(['pester-check', 'pester-services']) + ' ' + G + ': pester: passed=' + N + ' failed=' + N + ' skipped=' + N + '$',
  '^GATE c17 ' + G + ': C17 summary: ' + N + ' files checked, ' + N + ' with violations, ' + N + ' total violations$',
  '^GATE nav-hub ' + G + ': check-nav-hub-links summary: ' + N + ' hub-presence failure\\(s\\), ' + N + ' corpus-link failure\\(s\\), ' + N + ' total$',
  '^GATE prose-style ' + G + ': check-prose-style summary: all assertions PASS -- ' + N + ' findings across the gated slice$',
  // keys and pre-read (02)
  '^KEYS CONFIRMED: rows=' + N + ' confirmed=' + N + ' unconfirmed=' + N + ' caseDiffers=' + N + ' ' + D + '$',
  '^PREREAD RUN: host=' + alt(['dev', 'pilot']) + ' outcome=' + alt(['ok', 'error']) + ' outside=' + N + ' leak=' + N + ' ' + D + '$',
  '^PREREAD SVC ' + SVC + ': start=' + START + ' running=' + alt(['yes', 'no', 'absent']) + ' dependents=' + N + ' ' + D + '$',
  '^PREREAD SMB1: start=' + START + ' ' + D + '$',
  '^PREREAD NAMES: otherName=' + N + ' driver=' + N + ' unresolved=' + N + ' ' + D + '$',
  '^PREREAD ENROLLMENT: enrollments=' + N + ' sidValue=' + YN + ' upnValue=' + YN + ' route=' + alt(['sid', 'upn-identitystore', 'none']) + ' userStores=' + N + ' ' + D + '$',
  '^PREREAD ENROLLMENT NAMES: ' + '[A-Za-z0-9]+=' + alt(['sid', 'upn', 'guid', 'number', 'text', 'empty']) +
    '(?:,[A-Za-z0-9]+=' + alt(['sid', 'upn', 'guid', 'number', 'text', 'empty']) + ')* ' + D + '$',
  '^PREREAD HOST: pilot by owner run, switch omitted, RUN label reads dev ' + D + '$', // 161.23-02 Task 2 attested host line (owner ran without -Pilot)
  '^PREREAD SYSVOL: netlogon=' + alt(['match', 'mismatch', 'absent']) + ' sysvol=' + alt(['match', 'mismatch', 'absent']) + ' ' + D + '$',
  '^PREREAD UPDATE: allowAutoUpdate=' + NU + ' scheduledInstallDay=' + NU + ' scheduledInstallTime=' + NU + ' qualityDeadline=' + NU + ' featureDeadline=' + NU + ' ' + D + '$',
  '^PREMISE ' + alt(['RP-1', 'RP-2', 'RP-3', 'RP-4', 'RP-5', 'RP-6', 'KEYS', 'NAMES', 'SYSVOL']) + ': ' + alt(['held', 'owner-continue', 'stop']) + ' ' + D + '$',
  // code (03 to 07)
  '^SCRIPT HASH: ' + H + ' ' + D + '$',
  '^SVC SCRIPTS: detect=' + H + ' remediate=' + H + ' keys=' + N + ' ' + D + '$',
  '^GEN EMIT: policies=' + N + ' settings=' + N + ' rows=' + N + ' ring=' + N + ' gaps=' + N + ' placeholders=' + N + ' ' + D + '$',
  // go-ahead and writes (09, 10)
  '^SIGN-IN: owner ' + D + '$',
  '^BLOCKED: ' + alt(['sign-in-declined', 'no-scope', '401', '403', 'throttled']) + ' ' + D + '$',
  '^TRIPWIRE: reads=' + N + ' tripped=' + N + ' ' + D + '$',
  '^RP-6 GROUP: members=' + N + ' pilotOnly=' + YN + ' ' + D + '$',
  '^RING REACH: devices=' + N + ' buildA=' + N + ' others=' + N + ' ' + D + '$',
  '^EXPECTED READA: rows=' + LIST + ' ' + D + '$',
  '^DRY BODIES: check=' + H + ' detect=' + H + ' remediate=' + H + ' secoptSetting=' + N + ' ringProps=' + N + ' ' + D + '$',
  '^CHECKPOINT GO: ' + alt(['GO', 'STOP']) + ' ' + D + '$',
  '^GO REQUEST: countdown=yes activeHours=yes deadlines=yes otherDevices=' + N + ' licence=yes ' + D + '$',
  '^SNAPSHOT ' + alt(['group', 'security-options', 'ring']) + ': items=' + N + ' ledger=' + YN + ' ' + D + '$',
  '^RE-READ ' + alt(['GROUP', 'SECOPT', 'RING']) + ': clean=' + YN + ' ' + D + '$',
  '^UPLOAD check: hashMatch=' + YN + ' runAsSystem=' + YN + ' bits64=' + YN + ' ' + D + '$',
  '^WRITE services: route=' + GITHUB_ROUTE + ' readback=' + READBACK + ' detectHash=' + YN + ' remediateHash=' + YN + ' ' + D + '$',
  '^ASSIGN services: targets=' + N + ' buildAOnly=' + YN + ' remediate=' + YN + ' hourly=' + N + ' ' + D + '$',
  '^WRITE security-options: route=' + GITHUB_ROUTE + ' readback=' + READBACK + ' settings=' + N + ' others=' + N + ' othersMatch=' + YN + ' ' + D + '$',
  '^RING EDIT: changed=' + N + ' readback=' + READBACK + ' devicesReached=' + N + ' mode=scheduled ' + D + '$',
  '^RING SCHEDULE: mode=[A-Za-z]+ day=[A-Za-z]+ time=\\d{2}:\\d{2} activeHours=' + alt(['gone', 'present']) + ' ' + D + '$',
  '^ROLLBACK ' + alt(['CHECK', 'SERVICES', 'SECOPT', 'RING']) + ': recorded ' + D + '$',
  // pilot runs and readings (09 to 11)
  '^RUN: ' + alt(['READA', 'SERVICES', 'FINAL']) + ' round=' + N + ' outcome=' + alt(['csv', 'no-csv', 'error', 'ran', 'not-run']) + ' ' + D + '$',
  '^READING OF RECORD: round=' + N + ' rows=' + N + ' pass=' + N + ' fail=' + N + ' manual=' + N + ' build=' + BLD + ' ' + D + '$',
  '^COMPARE PROJECTED: round=' + N + ' match=' + N + ' mismatch=' + N + ' mismatchRows=' + LIST + ' ' + D + '$',
  '^EXPLAINED: round=' + N + ' expected=' + LIST + ' unexpected=' + LIST + ' missing=' + LIST + ' ' + D + '$',
  '^SERVICES RUN: detection=' + alt(['issues', 'no-issues', 'unread']) + ' remediation=' + alt(['fixed', 'failed', 'recurred', 'not-run', 'unread']) + ' failedKeys=' + N + ' ' + D + '$',
  '^PILOT TEST ' + alt(['globalprotect', 'hotspot', 'discovery', 'fileshare']) + ': ' + alt(['works', 'fails', 'blocked', 'not-blocked']) + ' ' + D + '$',
  '^RP-4 READ: scheduledInstallDay=' + NU + ' allowAutoUpdate=' + NU + ' ' + D + '$',
  '^FILESHARE AFTER SMB1: ' + alt(['opens', 'fails']) + ' ' + D + '$',
  '^UPDATE INSTALL: ' + alt(['seen', 'none']) + ' hour=' + alt(['\\d+', '-']) + ' ' + D + '$',
  '^PILOT: ' + alt(['pending', 'declined']) + ' ' + D + '$',
  '^RULING TRIAGE: cis=' + LIST + ' kind=' + alt(['projection-fix', 'delivery-fix', 'check-read-fix', 'owner-ruled', 'carried']) + ' ' + D + '$',
  '^CLOSE GATE D27: changed=' + N + ' changedPass=' + N + ' unexpected=' + N + ' open=' + N + ' ' + D + '$',
  // recipes (08, 12)
  '^STEP18 ROWS: named=' + N + ' ' + D + '$',
  '^FLIPS: rows=' + N + ' ' + D + '$',
  '^POST-BUILD CELLS: scored=' + N + ' filled=' + N + ' ' + D + '$',
  '^PROJECTED: pass=' + N + ' exception=' + N + ' pending=' + N + ' na=' + N + ' ' + D + '$',
  '^LEDGER TOTALS: documented=' + N + ' planned=' + N + ' checkOnly=' + N + ' ciso=' + N + ' exception=' + N + ' manual=' + N + ' deferred=' + N + ' total=' + N + ' scored=' + N + ' projectedPass=' + N + '$',
  '^STYLE VERIFY: ' + alt(['run', 'not-run']) + ' defects=' + N + ' fixed=' + N + ' ' + D + '$',
  '^PROSE OVERLAP: file=' + alt(['05', '27', '28']) + ' shingles=' + N + ' ' + D + '$',
  // close (13)
  '^DOCS SCOPE: files=' + N + ' expected=' + N + ' ' + D + '$',
  '^BACKLOG ' + alt(['999\\.101', '999\\.102', '999\\.110']) + ': settled=' + N + ' carried=' + N + ' ' + D + '$',
  '^NS ' + alt(['INDEX', 'PUSH']) + ' ' + NSW + ': files=' + N + ' hits=' + N + ' hitFiles=' + N + '$',
].map((s) => new RegExp(s));

const TITLE = '# Phase 161.23 Evidence';
const POINTER = 'Markers follow 161.23-01-PLAN.md "Shared conventions".';
const HEADING = /^## Task \d+ \(161\.23-\d{2}\): [A-Za-z0-9 ,-]+$/;
const SUPERSEDED = new RegExp(' SUPERSEDED ' + D + '$');

// Count of lines that are neither blank, title, pointer, a task heading nor a vocabulary marker.
export function countOutside(text) {
  let lines = 0, outside = 0;
  for (const raw of text.split(/\r?\n/)) {
    // a superseded line is skipped whole (plan "Resuming after a halt"); the shape scan still reads it.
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
  sid: (text.match(SID_RE) ?? []).length,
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

// Sums GUID, e-mail and SID shapes over every scanned file of a phase directory.
function scanDir(dir) {
  let guid = 0, mail = 0, sid = 0;
  for (const f of phaseFiles(dir)) {
    const c = secretCounts(readFileSync(f, 'utf8'));
    guid += c.guid;
    mail += c.mail;
    sid += c.sid;
  }
  return { guid, mail, sid };
}

function selfTest() {
  let pass = 0, fail = 0;
  const check = (name, ok) => { if (ok) pass++; else { fail++; console.log('FAIL: ' + name); } };
  const vocab = ['TRIP' + 'WIRE: reads=3 tripped=0 2026-12-24', 'RING EDIT: changed=1 readback=match devicesReached=4 mode=scheduled 2026-12-24'].join('\n');
  check('case 1: 161.23 vocabulary lines built at run time count 0 outside', countOutside(vocab).outside === 0 && countOutside(vocab).lines === 2);
  check('case 2: a free-text line counts 1 outside', countOutside('the pilot ' + 'device was fine').outside === 1);
  const g = ['0a1b2c3d', '4e5f', '6a7b', '8c9d', '0e1f2a3b4c5d'].join('-');
  const mail = 'a.b' + String.fromCharCode(0x40) + 'example' + '.com';
  const sid = ['S', '1', '5', '21', '1111111111', '2222222222', '3333333333', '1001'].join('-');
  check('case 3: a GUID built from pieces in a synthetic .ps1 counts guid=1',
    (() => {
      const tmp = mkdtempSync(join(tmpdir(), 'evcheck-'));
      try { writeFileSync(join(tmp, 'a.ps1'), '$x = ' + "'" + g + "'" + '\n'); return scanDir(tmp).guid === 1; } finally { rmSync(tmp, { recursive: true, force: true }); }
    })());
  check('case 4: an e-mail built from pieces counts mail=1', secretCounts('to ' + mail).mail === 1);
  check('case 5: a SID built from pieces counts sid=1, an Entra SID too, a bare prefix 0', secretCounts('user ' + sid + ' x').sid === 1 &&
    secretCounts(['S', '1', '12', '1', '111', '222', '333', '444'].join('-')).sid === 1 && secretCounts('prefix ' + ['S', '1', '5', '21'].join('-') + '- only').sid === 0);
  check('case 6: the all-zero GUID built from pieces counts 0 and a neighbouring shape counts 1',
    secretCounts('id ' + ALL_ZERO_GUID + ' x').guid === 0 && secretCounts('id ' + ALL_ZERO_GUID.replace(/0$/, '1') + ' x').guid === 1);
  check('case 7: a 161.22-only marker counts 1 outside (vocabulary replaced, not appended)',
    countOutside('RULING ' + 'PRINT: exceptions=82.3 2026-12-22').outside === 1 && countOutside('FALSE ' + 'NEEDLE: replaced=1 needles before=1 after=1 hits=0 2026-12-22').outside === 1);
  check('case 8: a gate line with another tool\'s summary form counts 1 outside',
    countOutside('GATE apex BEFORE: Summary: 32 passed, 0 failed, 0 skipped').outside === 1 && countOutside('GATE check-phase-54 BEFORE: Summary: 32 passed, 0 failed, 0 skipped').outside === 0 &&
    countOutside('GATE pester-services BEFORE: pester: passed=9 failed=0 skipped=0').outside === 0);
  check('case 9: a two-digit plan heading is accepted and a one-digit one counts outside',
    countOutside('## Task 3 (161.23-12): Close gates').outside === 0 && countOutside('## Task 3 (161.23-1): Close').outside === 1);
  check('case 10: a line ending SUPERSEDED <date> whose body is outside the vocabulary counts 0',
    countOutside('free ' + 'text here SUPERSEDED 2026-12-24').outside === 0 && countOutside('free ' + 'text here').outside === 1);
  check('case 11: a service key matches case-insensitively and a stranger counts outside',
    countOutside('PREREAD SVC wmpnetworksvc: start=4 running=no dependents=0 2026-12-24\nPREREAD SVC LxssManager: start=4 running=no dependents=0 2026-12-24').outside === 1);
  check('case 12: the enrollment names line takes letters, digits and a shape word, and rejects a value',
    countOutside('PREREAD ENROLLMENT NAMES: ProviderID=text,UPN=upn,AADResourceID=empty 2026-12-24').outside === 0 &&
    countOutside('PREREAD ENROLLMENT NAMES: ProviderID=Contoso 2026-12-24').outside === 1);
  check('case 13: the schedule and update lines accept their forms and reject a bad time',
    countOutside('RING SCHEDULE: mode=scheduled day=everyday time=03:00 activeHours=gone 2026-12-24\nPREREAD UPDATE: allowAutoUpdate=3 scheduledInstallDay=unset scheduledInstallTime=unset qualityDeadline=2 featureDeadline=7 2026-12-24').outside === 0 &&
    countOutside('RING SCHEDULE: mode=scheduled day=everyday time=3am activeHours=gone 2026-12-24').outside === 1);
  // the walk itself: a GUID shape in a synthetic .tsv, .ps1 and .csv counts once each; the all-zero constant and sources/ stay outside.
  const tmp = mkdtempSync(join(tmpdir(), 'evcheck-'));
  try {
    mkdirSync(join(tmp, 'sources'));
    const probe = { 'x.tsv': 'a\t' + g + '\n', 'y.ps1': '$x = ' + "'" + g + "'" + '\n', 'z.csv': 'a,' + g + '\n', 'w.json': '"' + ALL_ZERO_GUID + '"\n', 'sources/v.md': g + '\n' };
    for (const [n, t] of Object.entries(probe)) writeFileSync(join(tmp, n), t);
    check('case 14: the walk counts a GUID in a .tsv, a .ps1 and a .csv, lets the all-zero constant pass and skips sources/', scanDir(tmp).guid === 3);
    // --lines: one outside line and one SID in a synthetic file exit 1; a clean file exits 0
    const bad = join(tmp, 'bad.txt'), ok = join(tmp, 'ok.txt');
    writeFileSync(bad, 'free ' + 'text here\nuser ' + sid + '\nPILOT: pending 2026-12-24\n');
    writeFileSync(ok, 'PILOT: declined 2026-12-24\n\n');
    const rb = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--lines', bad], { encoding: 'utf8' });
    const ro = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--lines', ok], { encoding: 'utf8' });
    check('case 15: --lines exits 1 on an outside line plus a SID, prints the counts (the SID line is also outside the vocabulary), and exits 0 on a clean file',
      rb.status === 1 && /^evcheck lines: lines=\d+ outside=2 guid=0 mail=0 sid=1$/m.test(rb.stdout) && ro.status === 0 && /outside=0 guid=0 mail=0 sid=0$/m.test(ro.stdout));
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  check('case 16: scanned names cover tsv, csv and ps1 and exclude sources/',
    scannedName('a.tsv') && scannedName('b.csv') && scannedName('c.ps1') && !scannedName('sources/c.ps1') && !scannedName('d.zip'));
  check('case 17: the attested pilot host line is accepted and a variant counts outside',
    countOutside('PREREAD HOST: pilot by owner run, switch omitted, RUN label reads dev 2026-12-24').outside === 0 &&
    countOutside('PREREAD HOST: pilot by owner run, switch omitted, RUN label reads pilot 2026-12-24').outside === 1);
  console.log('evcheck self-test: ' + pass + ' passed, ' + fail + ' failed');
  return fail === 0 ? 0 : 1;
}

if (process.argv[2] === '--self-test') process.exit(selfTest());
if (process.argv[2] === '--lines') {
  let text;
  try { text = readFileSync(process.argv[3], 'utf8'); } catch { console.log('evcheck lines: file missing'); process.exit(2); }
  const { lines, outside } = countOutside(text);
  const { guid, mail, sid } = secretCounts(text);
  console.log('evcheck lines: lines=' + lines + ' outside=' + outside + ' guid=' + guid + ' mail=' + mail + ' sid=' + sid);
  process.exit(outside > 0 || guid > 0 || mail > 0 || sid > 0 ? 1 : 0);
}
let ev;
try { ev = readFileSync(EV, 'utf8'); } catch { console.log('evcheck: EVIDENCE missing'); process.exit(2); }
const { lines, outside } = countOutside(ev);
const { guid, mail, sid } = scanDir(PHASE_DIR);
console.log('evcheck: lines=' + lines + ' outside=' + outside + ' guid=' + guid + ' mail=' + mail + ' sid=' + sid);
process.exit(outside > 0 || guid > 0 || mail > 0 || sid > 0 ? 1 : 0);
