#!/usr/bin/env node
// 161.18 research tool: a phase-local, count-only check. It holds no needle, prints no matched text and is not a validator.
// It proves two things about the phase directory: every line of 161.18-EVIDENCE.md is a marker of the fixed vocabulary
// (161.18-01-PLAN.md "Shared conventions"), and no GUID- or e-mail-shaped token sits in any phase file.
//
// Usage:
//   node 161.18-evcheck.mjs              prints "evcheck: lines=<n> outside=<n> guid=<n> mail=<n>"; exit 1 on any of the last three above 0, 2 when EV is missing
//   node 161.18-evcheck.mjs --self-test
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE_DIR = resolve(HERE, '..');
const EV = resolve(HERE, '../161.18-EVIDENCE.md');

// GUID_RE, HEX and MAIL_RE are copied from scripts/validation/check-phase-161.16.mjs lines 411 to 414.
const HEX = '[0-9a-fA-F]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const MAIL_RE = new RegExp('[A-Za-z0-9._%+-]+' + String.fromCharCode(0x40) + '[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}', 'g');

const D = '\\d{4}-\\d{2}-\\d{2}';
const N = '\\d+';
const alt = (a) => '(?:' + a.join('|') + ')';
const G = alt(['BEFORE', 'REQS', 'WIRED', 'CLOSE']);
const YN = alt(['yes', 'no']);
const PASSFAIL = alt(['pass', 'fail']);
const MATCH = alt(['match', 'mismatch']);
const GOSTOP = alt(['GO', 'STOP']);
const ROUTE = alt(['graph', 'portal']);

const FORMS = [
  // 161.18-01
  '^BASE = [0-9a-f]{40}$',
  '^OUTGOING AT BASE: ' + N + '$',
  '^SELF-TEST ' + alt(['NST', 'EVCHECK']) + ': ' + N + ' passed, ' + N + ' failed$',
  '^LEDGER SECTIONS: added=' + N + ' needles before=' + N + ' after=' + N + ' hits=0 ' + D + '$',
  '^NS MACOS: needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^WIN ROWS: bullets=' + N + ' traceability=' + N + ' coverage=' + N + '$',
  '^GATE check-phase-54 ' + G + ': Summary: ' + N + ' passed, ' + N + ' failed, ' + N + ' skipped$',
  '^GATE apex ' + G + ': Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED \\(total checks: ' + N + '\\)$',
  '^GATE c17 ' + G + ': C17 summary: ' + N + ' files checked, ' + N + ' with violations, ' + N + ' total violations$',
  '^GATE nav-hub ' + G + ': check-nav-hub-links summary: ' + N + ' hub-presence failure\\(s\\), ' + N + ' corpus-link failure\\(s\\), ' + N + ' total$',
  '^GATE ' + alt(['filename-map', 'publish-bundle']) + ' ' + G + ': ' + N + ' passed, ' + N + ' failed$',
  '^GATE prose-style ' + G + ': check-prose-style summary: all assertions PASS -- ' + N + ' findings across the gated slice$',
  // every tenant plan
  '^SIGN-IN: owner ' + D + '$',
  '^BLOCKED: ' + alt(['sign-in-declined', 'no-scope', '401', '403']) + ' ' + D + '$',
  '^NS WINDOWS: needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^HIT: ' + alt(['NS-W', 'NS-M', 'EVCHECK']) + ' hits=' + N + ' hitFiles=' + N + ' ' + D + '$',
  '^TRIPWIRE: reads=' + N + ' tripped=' + N + ' ' + D + '$',
  '^IDENTITY PROJECTION: reads=' + N + ' passwordsNonEmpty=' + N + ' ' + D + '$',
  // 161.18-02
  '^TOKEN PROBE: tokens=' + N + ' scopesNeeded=' + N + ' present=' + N + ' ' + D + '$',
  '^RULES REREAD: groups=' + N + ' nameRules=' + N + ' nameFilters=' + N + ' changed=' + N + ' ' + D + '$',
  '^COLLISION PREFIX: candidates=' + N + ' collisions=' + N + ' negatedTrue=' + N + ' unparsable=' + N + ' ' + D + '$',
  '^PREFIX BUDGET: candidates=' + N + ' keepPilotSerial=' + N + ' keepFleetSerial=' + N + ' needleFloor=' + N + ' ' + D + '$',
  '^PROPOSED VALUES: values=' + N + ' needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^MDM SCOPE: groups=' + N + ' member=' + N + ' ' + D + '$',
  '^ESP APPS: allDevices=' + N + ' allUsers=' + N + ' ownerGroups=' + N + ' buildA=' + N + ' harmless=' + N + ' ' + D + '$',
  '^TARGETING EXPECTED: groups=' + N + ' profiles=' + N + ' esps=' + N + ' ' + D + '$',
  '^NETWORK CLOSURE: eap=' + N + ' wifi=' + N + ' pkcs=' + N + ' root=' + N + ' proposed=' + N + ' exclusionTargets=' + N + ' ' + D + '$',
  '^NETWORK NAMES: objects=' + N + ' needles=' + N + ' public=' + N + ' hits=' + N + ' ' + D + '$',
  '^PILOT NOW: groups=' + N + ' staticDirect=' + N + ' expectedAfter=' + N + ' profileIsOld=' + YN + ' ' + D + '$',
  // 161.18-03
  '^CHECKPOINT PROFILE-ESP: ' + GOSTOP + ' ' + D + '$',
  '^WRITE ROUTE PROFILE-ESP: ' + ROUTE + ' ' + D + '$',
  '^GO VALUES: espMode=' + alt(['selected-unassigned', 'selected-alldevices', 'all']) + ' retry=' + alt(['allowed', 'blocked']) + ' qualityUpdates=' + alt(['off', 'on']) + ' prefixNeedle=' + alt(['yes', 'owner-ruled']) + ' ' + D + '$',
  '^RE-READ ' + alt(['PROFILE', 'ESP']) + ': clean=' + YN + ' ' + D + '$',
  '^WRITE PROFILE: created payload=' + alt(['new', 'legacy']) + ' readback=' + MATCH + ' fields=' + N + ' ' + D + '$',
  '^ASSIGN PROFILE: targets=' + N + ' buildAOnly=' + YN + ' ' + D + '$',
  '^WRITE ESP: created readback=' + MATCH + ' fields=' + N + ' ' + D + '$',
  '^ESP PORTAL READ: mode=' + alt(['all', 'selected']) + ' blockDeviceUse=' + YN + ' apps=' + N + ' asApproved=' + YN + ' ' + D + '$',
  '^ASSIGN ESP: targets=' + N + ' buildAOnly=' + YN + ' espsOnExpected=' + N + ' ' + D + '$',
  '^DEFAULT ESP: unchanged=' + YN + ' ' + D + '$',
  '^ROLLBACK PROFILE-ESP: unassign and delete the new profile and ESP$',
  // 161.18-04
  '^CHECKPOINT NETWORK: ' + GOSTOP + ' ' + D + '$',
  '^WRITE ROUTE NETWORK: ' + ROUTE + ' ' + D + '$',
  '^GO NETWORK: objects=' + N + ' staticGroups=' + N + ' ' + D + '$',
  '^RE-READ ' + alt(['NETWORK', 'STATIC']) + ': clean=' + YN + ' ' + D + '$',
  '^TARGET GUARD: objects=' + N + ' beforeTotal=' + N + ' afterTotal=' + N + ' added=' + N + ' lost=' + N + ' ' + D + '$',
  '^STATIC REMOVAL: groups=' + N + ' removed=' + N + ' pilotMember=' + YN + ' othersChanged=' + N + ' ' + D + '$',
  '^ROLLBACK NETWORK: remove build A from the added objects; re-add the pilot to the static groups$',
  // 161.18-05
  '^PROFILE GATE: status=' + alt(['assignedInSync', 'assignedOutOfSync', 'notAssigned', 'pending', 'failed', 'other']) + ' dated=' + YN + ' profileIsNew=' + YN + ' route=' + ROUTE + ' ' + D + '$',
  '^PRE-WIPE: staticDirect=' + N + ' buildA=' + YN + ' networkIntact=' + YN + ' ' + D + '$',
  '^CHECKPOINT WIPE: ' + GOSTOP + ' ' + D + '$',
  '^OOBE SETUP: rolesActive=' + alt(['none', 'some']) + ' network=' + alt(['wired', 'open', 'guest']) + ' account=owner ' + D + '$',
  '^WIPE: issued=yes round=' + N + ' ' + D + '$',
  '^PILOT: ' + alt(['pending', 'declined']) + ' ' + D + '$',
  '^PILOT READING: round=' + N + ' name=' + PASSFAIL + ' joined=' + PASSFAIL + ' esp=' + PASSFAIL + ' notAdmin=' + PASSFAIL + ' groups=' + PASSFAIL + ' network=' + alt(['pass', 'fail', 'outside']) + ' edition=' + alt(['enterprise', 'finding']) + ' ' + D + '$',
  '^GROUPS AFTER: round=' + N + ' expected=' + N + ' actual=' + N + ' missing=' + N + ' extra=' + N + ' ' + D + '$',
  '^NETWORK AFTER: round=' + N + ' objects=' + N + ' installed=' + N + ' wifiJoined=' + alt(['yes', 'no', 'outside']) + ' ' + D + '$',
  '^ADMIN READING: round=' + N + ' localAdmins=' + alt(['absent', 'present']) + ' oobeConfig=' + alt(['standard', 'admin', 'unread']) + ' ' + D + '$',
  '^COMPLIANCE AFTER: round=' + N + ' state=' + alt(['noncompliant', 'compliant', 'unknown']) + ' caBlock=' + alt(['yes', 'no', 'unknown']) + ' ' + D + '$',
  '^TRIAGE ROUND: round=' + N + ' failed=' + alt(['name', 'joined', 'esp', 'notAdmin', 'groups', 'network']) + ' logs=' + alt(['collected', 'none']) + ' fix=' + alt(['PROFILE', 'ESP', 'NETWORK', 'STATIC', 'OTHER']) + ' ' + D + '$',
  '^CLOSE REREAD: newObjects=' + N + ' buildATargets=' + N + ' buildBTargets=' + N + ' networkIntact=' + N + ' joinUnchanged=' + alt(['yes', 'no', 'unread']) + ' defaultEspUnchanged=' + YN + ' allDevicesOrUsers=' + N + ' ' + D + '$',
  // 161.18-06
  '^RECIPE WIRED: rows=' + N + ' approved=' + N + ' canary=' + N + ' mapRows=' + N + ' indexRow=' + YN + ' ' + D + '$',
  '^QUOTES: quoted=' + N + ' found=' + N + ' pages=' + N + ' ' + D + '$',
  '^PILOT LINES: tags=' + N + ' ' + D + '$',
  '^DOCS SCOPE: files=' + N + ' expected=' + N + ' ' + D + '$',
  '^NS ' + alt(['INDEX', 'PUSH']) + ' ' + alt(['WINDOWS', 'MACOS']) + ': files=' + N + ' hits=' + N + ' hitFiles=' + N + '$',
].map((s) => new RegExp(s));

const TITLE = '# Phase 161.18 Evidence';
const POINTER = 'Markers follow 161.18-01-PLAN.md "Shared conventions".';
const HEADING = /^## Task \d+ \(161\.18-0\d\): [A-Za-z0-9 ,-]+$/;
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

function phaseFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) phaseFiles(p, out);
    else if (/\.(md|mjs|txt|json)$/.test(name)) out.push(p);
  }
  return out;
}

function selfTest() {
  let pass = 0, fail = 0;
  const check = (name, ok) => { if (ok) pass++; else { fail++; console.log('FAIL: ' + name); } };
  const vocab = ['TRIP' + 'WIRE: reads=3 tripped=0 2026-12-16', 'ROLLBACK PROFILE-ESP: unassign and delete the new profile and ESP'].join('\n');
  check('case 1: vocabulary lines count 0 outside', countOutside(vocab).outside === 0 && countOutside(vocab).lines === 2);
  check('case 2: a free-text line counts 1 outside', countOutside('the pilot ' + 'device was fine').outside === 1);
  const g = ['0a1b2c3d', '4e5f', '6a7b', '8c9d', '0e1f2a3b4c5d'].join('-');
  check('case 3: a GUID built from pieces counts guid=1', secretCounts('id ' + g + ' x').guid === 1);
  const mail = 'a.b' + String.fromCharCode(0x40) + 'example' + '.com';
  check('case 4: an e-mail built from pieces counts mail=1', secretCounts('to ' + mail).mail === 1);
  check('case 5: a 161.17-only marker counts 1 outside (vocabulary replaced, not appended)', countOutside('PILOT ' + 'DIFF: added=1 removed=1 addedIsBuildA=yes 2026-12-16').outside === 1);
  console.log('evcheck self-test: ' + pass + ' passed, ' + fail + ' failed');
  return fail === 0 ? 0 : 1;
}

if (process.argv[2] === '--self-test') process.exit(selfTest());
let ev;
try { ev = readFileSync(EV, 'utf8'); } catch { console.log('evcheck: EVIDENCE missing'); process.exit(2); }
const { lines, outside } = countOutside(ev);
let guid = 0, mail = 0;
for (const f of phaseFiles(PHASE_DIR)) {
  const c = secretCounts(readFileSync(f, 'utf8'));
  guid += c.guid;
  mail += c.mail;
}
console.log('evcheck: lines=' + lines + ' outside=' + outside + ' guid=' + guid + ' mail=' + mail);
process.exit(outside > 0 || guid > 0 || mail > 0 ? 1 : 0);
