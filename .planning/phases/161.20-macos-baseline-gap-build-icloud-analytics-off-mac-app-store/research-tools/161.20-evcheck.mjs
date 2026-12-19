#!/usr/bin/env node
// 161.20 research tool: a phase-local, count-only check. It holds no needle, prints no matched text and is not a validator.
// It proves two things about the phase directory: every line of 161.20-EVIDENCE.md is a marker of the fixed vocabulary
// (161.20-01-PLAN.md "Shared conventions"), and no GUID- or e-mail-shaped token sits in any phase text file (md, mjs, txt, json,
// tsv) outside sources/. sources/ is outside the shape scan because it holds vendor byte copies whose pages carry GUID and e-mail
// shapes (28 and 2 at planning); every other file counts in full.
//
// Usage:
//   node 161.20-evcheck.mjs              prints "evcheck: lines=<n> outside=<n> guid=<n> mail=<n>"; exit 1 on any of the last three above 0, 2 when EV is missing
//   node 161.20-evcheck.mjs --self-test
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE_DIR = resolve(HERE, '..');
const EV = resolve(HERE, '../161.20-EVIDENCE.md');

// GUID_RE, HEX and MAIL_RE are copied from scripts/validation/check-phase-161.16.mjs.
const HEX = '[0-9a-fA-F]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const MAIL_RE = new RegExp('[A-Za-z0-9._%+-]+' + String.fromCharCode(0x40) + '[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}', 'g');

const D = '\\d{4}-\\d{2}-\\d{2}';
const TS = '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z';
const N = '\\d+';
const V = '\\d+\\.\\d+(?:\\.\\d+)?';
const alt = (a) => '(?:' + a.join('|') + ')';
const B = alt(['V3\\.1', 'V3']); // the longer word first
const OBJ = alt(['APPSTORE', 'R22-SCRIPT', 'R22-ATTRIBUTE', 'R23-SCRIPT', 'R23-ATTRIBUTE', 'MINOS', 'RECLOCK', 'VPP-APP', 'ADE', 'MCX']);
const G = alt(['BEFORE', 'NOTES', 'R21', 'DOCS', 'CLOSE']);
const IDS = '[a-z0-9_]+(?: [a-z0-9_]+)*';
const IDSC = '[a-z0-9_]+(?:,[a-z0-9_]+)*';
const WORDS = '[A-Za-z0-9 ,.-]+';
const YN = alt(['yes', 'no']);
const PF = alt(['pass', 'fail']);
const GOSTOP = alt(['GO', 'STOP']);
const ST = alt(['Succeeded', 'Failed', 'Pending', 'Error']);

const FORMS = [
  // 161.20-01
  '^BASE = [0-9a-f]{40}$',
  '^OUTGOING AT BASE: ' + N + '$',
  '^EXPECTED FAIL SET: ' + IDS + '$',
  '^EXPECTED EXCLUDED: ' + IDS + '$',
  '^LEAF SELF-CHECK: ' + N + ' of ' + N + ' checks fail on their mutation$',
  '^SELF-TEST ' + alt(['NST', 'EVCHECK']) + ': ' + N + ' passed, ' + N + ' failed$',
  '^LEDGER SECTIONS: added=' + N + ' needles before=' + N + ' after=' + N + ' hits=0 ' + D + '$',
  '^NS MACOS: needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^SCOPE NOTES: roadmap=' + N + ' requirements=' + N + '$',
  '^GATE check-phase-54 ' + G + ': Summary: ' + N + ' passed, ' + N + ' failed, ' + N + ' skipped$',
  '^GATE apex ' + G + ': Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED \\(total checks: ' + N + '\\)$',
  '^GATE c17 ' + G + ': C17 summary: ' + N + ' files checked, ' + N + ' with violations, ' + N + ' total violations$',
  '^GATE nav-hub ' + G + ': check-nav-hub-links summary: ' + N + ' hub-presence failure\\(s\\), ' + N + ' corpus-link failure\\(s\\), ' + N + ' total$',
  '^GATE ' + alt(['filename-map', 'publish-bundle']) + ' ' + G + ': ' + N + ' passed, ' + N + ' failed$',
  '^GATE prose-style ' + G + ': check-prose-style summary: all assertions PASS -- ' + N + ' findings across the gated slice$',
  '^GATE check-phase-161\\.' + N + ' ' + G + ': Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED$',
  '^GATE check-phase-161\\.14-private ' + G + ': Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED$',
  '^GATE mut12 ' + G + ': MUTANTS-OK killed=' + N + ' survived=' + N + ' broken=' + N + ' control=' + PF + '$',
  // 161.20-02
  '^SOURCES ADDED: files=' + N + ' indexRows=' + N + ' ' + D + '$',
  '^SOURCE CHECK: appstoreKeyAtOlderCommit=' + YN + ' ' + D + '$',
  '^CLAIM LEDGER: rows=' + N + ' qc=' + PF + ' lc=' + PF + ' ' + D + '$',
  // every tenant or Mac plan
  '^SIGN-IN: owner ' + D + '$',
  '^BLOCKED: ' + alt(['sign-in-declined', 'no-scope', '401', '403', 'owner-away']) + ' ' + D + '$',
  '^TRIPWIRE: reads=' + N + ' tripped=' + N + ' ' + D + '$',
  '^HIT: ' + alt(['NS', 'SG', 'EVCHECK']) + ' hits=' + N + ' hitFiles=' + N + ' ' + D + '$',
  '^MEMBERS RECHECK ' + B + ': same=' + YN + ' ' + D + '$',
  '^RE-READ ' + OBJ + ': clean=' + YN + ' ' + D + '$',
  '^WRITE ROUTE ' + OBJ + ': ' + alt(['graph', 'portal']) + ' ' + D + '$',
  '^WRITE ' + OBJ + ': ' + alt(['created', 'changed']) + ' readback=' + alt(['match', 'mismatch']) + ' ' + D + '$',
  '^GUARD ' + OBJ + ' ' + B + ': before=' + N + ' after=' + N + ' added=' + N + ' lost=' + N + ' ' + D + '$',
  '^CHECKPOINT ' + OBJ + ': ' + GOSTOP + ' ' + D + '$',
  '^CHECKPOINT EXTEND ' + OBJ + ': ' + GOSTOP + ' ' + D + '$',
  '^ROLLBACK ' + OBJ + ': unassign the new assignments; delete the new object$',
  '^ROLLED BACK ' + OBJ + ': done ' + D + '$',
  '^TRIAGE ' + OBJ + ': cause=' + alt(['object', 'catalog', 'supervision', 'licensing', 'timing', 'route', 'unknown']) + ' ' + D + '$',
  '^CHECKLIST: items=' + N + ' mapped=' + N + ' unmapped=' + N + ' ' + D + '$',
  '^CLOSE REREAD: newObjects=' + N + ' buildGroupsOnly=' + YN + ' productionUnchanged=' + YN + ' recipe24Unchanged=' + YN + ' dynamic27Kept=' + YN + ' allDevicesOrUsers=' + N + ' ' + D + '$',
  // 161.20-03
  '^REF MAC: build=' + B + ' macos=' + V + ' chip=' + alt(['apple', 'intel']) + ' supervised=' + YN + ' personalAccount=' + alt(['no', 'yes']) + ' ' + D + '$',
  '^MEMBERS ' + B + ': total=' + N + ' refMac=' + YN + ' others=' + N + ' macos26=' + N + ' ' + D + '$',
  '^R18 DELAY: groups=' + N + ' read=' + YN + ' ' + D + '$',
  '^ADE MINOS: policies=' + N + ' setting=' + alt(['present', 'absent']) + ' ' + D + '$',
  '^ADE LOCATION PANE: policies=' + N + ' shown=' + N + ' ' + D + '$',
  '^RL ROLES: customRolesReadingFileVault=' + N + ' ' + D + '$',
  '^S1 AGENT: macos27=' + alt(['yes', 'no', 'unknown']) + ' ' + D + '$',
  '^CATALOG ' + alt(['APPSTORE', 'RECLOCK']) + ': listed=' + YN + ' ' + D + '$',
  '^VPP APP: deviceLicensed=' + N + ' onRef=' + YN + ' ' + D + '$',
  '^MCX PAYLOAD: timeServer=' + YN + ' timeZone=' + YN + ' ' + D + '$',
  '^ICLOUD ANALYTICS READ: personalAccount=' + alt(['no', 'yes']) + ' toggleShown=' + alt(['no', 'yes']) + ' ' + D + '$',
  '^R22 INVENTORY: timeObjects=' + N + ' locationObjects=' + N + ' ' + D + '$',
  '^R23 ROUTE ' + alt(['R23-SCRIPT', 'R23-ATTRIBUTE']) + ': targets=' + N + ' dynamic27=' + YN + ' ' + D + '$',
  '^EXISTING ' + OBJ + ': count=' + N + ' ' + D + '$',
  '^PRODUCTION BEFORE: enrollment=' + N + ' compliance=' + N + ' ' + D + '$',
  '^ROLLBACK ALL: unassign each new object and extra assignment from the build groups; delete the new objects$',
  '^CHECKPOINT MEMBERS: ' + alt(['CONFIRMED', 'STOP']) + ' ' + D + '$',
  '^RULING D-19: ' + alt(['stays', 'zone-out']) + ' ' + D + '$',
  '^RULING D-20: owner-direction ' + D + '$',
  '^RULING D-24: rbac=' + alt(['none', 'add']) + ' ' + D + '$',
  '^RULING D-34: setting=' + alt(['absent', 'present']) + ' ' + D + '$',
  '^RULING APPSTORE ROUTE: ' + alt(['catalog', 'custom']) + ' ' + D + '$',
  // 161.20-04
  '^VPP BEFORE: installed=' + YN + ' ' + D + '$',
  '^APPSTORE READ: launch=' + alt(['blocked', 'opens']) + ' companyPortal=' + PF + ' pkg=' + PF + ' vppInstall=' + PF + ' vppUpdate=' + alt(['pass', 'fail', 'not-read']) + ' swUpdate=' + alt(['pass', 'fail', 'not-read']) + ' gatekeeper=' + alt(['unchanged', 'changed']) + ' ' + D + '$',
  '^VERDICT APPSTORE: ' + alt(['pass', 'fail', 'rolled-back']) + ' ' + D + '$',
  // 161.20-05
  '^FAILURE STATE: locationOff=' + YN + ' autoTzOff=' + YN + ' wrongCity=' + YN + ' ' + D + '$',
  '^GO R22: frequencyDays=' + N + ' scriptMatch=' + YN + ' attributeMatch=' + YN + ' ' + D + '$',
  '^R22 STATUS: script=' + ST + ' attribute=' + ST + ' ' + D + '$',
  '^R22 READING: toggle=' + alt(['on', 'off']) + ' autoTz=' + alt(['on', 'off']) + ' zoneCorrected=' + YN + ' attribute=' + alt(['ok', 'other', 'missing']) + ' lsOwner=' + alt(['root', 'locationd', 'other', 'unread']) + ' timedOwner=' + alt(['timed', 'root', 'other']) + ' timeOnly=' + alt(['kept', 'changed', 'unread']) + ' timeServerKept=' + alt(['yes', 'no', 'unread']) + ' ' + D + '$',
  '^R22 OWNERS BEFORE: recorded=' + YN + ' ' + D + '$',
  '^R22 NOT READ: ' + alt(['ethernet', 'macos15', 'macos26', 'standard-user']) + ' ' + D + '$',
  '^VERDICT R22: ' + PF + ' ' + D + '$',
  // 161.20-06
  '^GO MINOS: minOs=27 otherSettings=' + N + ' scheduleAtLeastDelay=' + YN + ' ' + D + '$',
  '^R23 READ: script=' + ST + ' attribute=' + alt(['present', 'missing']) + ' ' + D + '$',
  '^MINOS READ: refMac=' + alt(['compliant', 'noncompliant', 'pending']) + ' macos26=' + alt(['in-grace', 'noncompliant', 'compliant', 'not-readable']) + ' ' + D + '$',
  '^FLEET VIEW: macs=' + N + ' reporting=' + N + ' exceptionMacs=' + N + ' ' + D + '$',
  // 161.20-07
  '^GO RECLOCK: enable=yes rotationMonths=6 otherSettings=' + N + ' ' + D + '$',
  '^RECLOCK READ: securityInfo=' + alt(['0', '1']) + ' intunePassword=' + alt(['present', 'absent']) + ' status=' + alt(['Succeeded', 'Failed', 'Pending', 'Error', 'Not applicable']) + ' ' + D + '$',
  '^RECLOCK ROTATE: action=' + alt(['sent', 'failed']) + ' checkin=' + YN + ' changed=' + alt(['yes', 'no', 'unread']) + ' recoveryOsAccepts=' + alt(['yes', 'no', 'unread']) + ' ' + D + '$',
  '^RECLOCK ACCESS: rbacChange=' + alt(['none', 'added']) + ' ' + D + '$',
  '^RECLOCK SCHEDULE: configuredMonths=6 observed=no ' + D + '$',
  // 161.20-08 and 161.20-09
  '^READING ' + B + ': date=' + D + ' build=' + V + ' rules=' + N + ' fail=' + N + ' source=attribute checked=' + TS + '$',
  '^READING ' + B + ' FAILING: ' + alt(['none', IDS]) + '$',
  '^READING ' + B + ' TIMES: boot=' + TS + ' checkin=' + TS + '$',
  '^READING ' + B + ': BLOCKED \\(' + WORDS + ' ' + D + '\\)$',
  '^COMPARE ' + B + ': expected=' + N + ' failing=' + N + ' missing=' + alt(['none', IDSC]) + ' extra=' + alt(['none', IDSC]) + ' row18=' + PF + ' row43=' + PF + ' verdict=' + alt(['pass', 'divergence']) + '$',
  '^DIVERGENCE ' + B + ': none ' + D + '$',
  '^DIVERGENCE ' + B + ' ROW ' + N + ': ' + alt(['explained', 'unexplained']) + ' ' + D + '$',
  '^PRE-WIPE: route=' + alt(['v3-flip', 'v31-rewipe']) + ' agent27=' + YN + ' objectsOnTarget=' + YN + ' adeTarget=' + YN + ' rlPresent=' + YN + ' ' + D + '$',
  '^RL COPIED: owner=yes ' + D + '$',
  '^CHECKPOINT WIPE: ' + GOSTOP + ' ' + D + '$',
  '^WIPE: issued=' + YN + ' route=' + alt(['v3-flip', 'v31-rewipe']) + ' ' + D + '$',
  '^ENROLL: build=' + B + ' macos=' + V + ' setupAssistant=' + alt(['completed', 'failed']) + ' supervised=' + YN + ' ' + D + '$',
  '^RL WIPE READ: recoveryOsPrompt=' + alt(['yes', 'no', 'unread']) + ' copiedAccepted=' + alt(['yes', 'no', 'n/a']) + ' oldObject=' + alt(['present', 'absent']) + ' newObject=' + alt(['present', 'absent', 'pending']) + ' securityInfo=' + alt(['0', '1', 'unread']) + ' ' + D + '$',
  '^RL SURVIVES: ' + alt(['yes', 'no', 'unknown']) + ' ' + D + '$',
  '^NEW OBJECT: build=' + B + ' staleLeft=yes ' + D + '$',
  '^TARGET ITEMS: build=' + B + ' appStore=' + alt(['blocked', 'opens', 'n/a']) + ' r22=' + alt(['pass', 'fail', 'not-read', 'n/a']) + ' reclock=' + alt(['set', 'pending', 'blocked', 'n/a']) + ' minos=' + alt(['compliant', 'noncompliant', 'pending', 'n/a']) + ' agent=' + alt(['running', 'absent', 'error', 'n/a']) + ' ' + D + '$',
  '^PILOT: declined ' + D + '$',
  '^VERDICT CIS ' + B + ': ' + alt(['pass', 'divergence', 'blocked']) + ' ' + D + '$',
  // 161.20-10 and 161.20-11
  '^R21 WRITE: appStore=' + alt(['written', 'rolled-back', 'stopped']) + ' recoveryLock=' + alt(['written', 'not-built']) + ' icloudAnalytics=written scopeLine=' + alt(['removed', 'kept']) + ' bannerChars=' + N + ' newTagsUnread=' + N + ' ' + D + '$',
  '^R22 WRITE: status=' + alt(['Approved', 'Draft']) + ' readings=' + N + ' d19=written privacy=written ' + D + '$',
  '^PROMOTED RE-259: publish-bundle canary 240 -> 241$',
  '^PROMOTION: none \\(' + WORDS + '\\)$',
  '^R23 WRITE: item4=written row94=written verification=written ' + D + '$',
  '^R13 WRITE: row=written step6=written ' + D + '$',
  '^R18 WRITE: sentence=written ' + D + '$',
  '^DS ' + alt(['R21', 'DOCS', 'CLOSE']) + ': introduced=' + N + ' pins=' + alt(['standing', 'other']) + ' meaning=' + PF + ' hunks=' + N + '$',
  // 161.20-12
  '^JUDGE: entries=' + N + ' supported=' + N + ' notSupported=' + N + ' ' + D + '$',
  '^REVIEW: confirmed=' + N + ' fixed=' + N + ' dispositioned=' + N + ' ' + D + '$',
  '^WORKBOOK: ' + alt(['written', 'declined']) + ' labelKept=' + alt(['yes', 'no', 'n/a']) + ' ' + D + '$',
  '^UAT: written ' + N + ' tests$',
  '^NS ' + alt(['INDEX', 'PUSH']) + ' MACOS: files=' + N + ' hits=' + N + ' hitFiles=' + N + '$',
  // every plan
  '^BACKLOG ' + alt(['FILED', 'APPENDED']) + ': 999\\.' + N + ' \\(D-' + N + '\\)$',
  '^DIFF-GUARD: ' + N + ' candidates reviewed, ' + N + ' planning IDs, references, dates or counts$',
].map((s) => new RegExp(s));

const TITLE = '# Phase 161.20 Evidence';
const POINTER = 'Markers follow 161.20-01-PLAN.md "Shared conventions".';
const HEADING = /^## Task \d+ \(161\.20-\d{2}\): [A-Za-z0-9 ,-]+$/;
const SUPERSEDED = new RegExp(' SUPERSEDED ' + D + '$');

// Count of EV lines that are neither blank, title, pointer, a task heading nor a vocabulary marker.
export function countOutside(text) {
  let lines = 0, outside = 0;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(SUPERSEDED, '');
    if (line.trim() === '' || line === TITLE || line === POINTER || HEADING.test(line)) continue;
    lines++;
    if (!FORMS.some((re) => re.test(line))) outside++;
  }
  return { lines, outside };
}

export const secretCounts = (text) => ({ guid: (text.match(GUID_RE) ?? []).length, mail: (text.match(MAIL_RE) ?? []).length });

// A relative path is scanned unless its first segment is sources (vendor byte copies); only text names are read.
export const scannedName = (rel) => rel.replace(/\\/g, '/').split('/')[0] !== 'sources' && /\.(md|mjs|txt|json|tsv)$/.test(rel);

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

function selfTest() {
  let pass = 0, fail = 0;
  const check = (name, ok) => { if (ok) pass++; else { fail++; console.log('FAIL: ' + name); } };
  const vocab = ['TRIP' + 'WIRE: reads=3 tripped=0 2026-12-18', 'ROLLBACK APPSTORE: unassign the new assignments; delete the new object'].join('\n');
  check('case 1: vocabulary lines count 0 outside', countOutside(vocab).outside === 0 && countOutside(vocab).lines === 2);
  check('case 2: a free-text line counts 1 outside', countOutside('the pilot ' + 'device was fine').outside === 1);
  const g = ['0a1b2c3d', '4e5f', '6a7b', '8c9d', '0e1f2a3b4c5d'].join('-');
  check('case 3: a GUID built from pieces counts guid=1', secretCounts('id ' + g + ' x').guid === 1);
  const mail = 'a.b' + String.fromCharCode(0x40) + 'example' + '.com';
  check('case 4: an e-mail built from pieces counts mail=1', secretCounts('to ' + mail).mail === 1);
  check('case 5: a 161.19-only marker counts 1 outside (vocabulary replaced, not appended)', countOutside('GP ' + 'GUARD: objects=1 beforeTotal=2 afterTotal=3 added=1 lost=0 2026-12-18').outside === 1);
  check('case 6: sources/ is outside the shape scan, every other text name is inside',
    !scannedName('sources/x.html') && !scannedName('sources/y.txt') && scannedName('161.20-RESEARCH.md') && scannedName('research-tools/161.20-evcheck.mjs'));
  check('case 7: a two-digit plan heading is accepted and a one-digit one counts outside',
    countOutside('## Task 3 (161.20-12): Close gates').outside === 0 && countOutside('## Task 3 (161.20-1): Close').outside === 1);
  console.log('evcheck self-test: ' + pass + ' passed, ' + fail + ' failed');
  return fail === 0 ? 0 : 1;
}

if (process.argv[2] === '--self-test') process.exit(selfTest());
let ev;
try { ev = readFileSync(EV, 'utf8'); } catch { console.log('evcheck: EVIDENCE missing'); process.exit(2); }
const { lines, outside } = countOutside(ev);
let guid = 0, mail = 0;
for (const f of phaseFiles(PHASE_DIR)) {
  const text = readFileSync(f, 'utf8');
  const c = secretCounts(text);
  guid += c.guid;
  mail += c.mail;
}
console.log('evcheck: lines=' + lines + ' outside=' + outside + ' guid=' + guid + ' mail=' + mail);
process.exit(outside > 0 || guid > 0 || mail > 0 ? 1 : 0);
