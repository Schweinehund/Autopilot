#!/usr/bin/env node
// 161.19 research tool: a phase-local, count-only check. It holds no needle, prints no matched text and is not a validator.
// It proves two things about the phase directory: every line of 161.19-EVIDENCE.md is a marker of the fixed vocabulary
// (161.19-01-PLAN.md "Shared conventions"), and no GUID- or e-mail-shaped token sits in any phase file (md, mjs, txt, json, ps1),
// apart from the pinned public pair in 161.19-RESEARCH.md (see guidCountFor).
//
// Usage:
//   node 161.19-evcheck.mjs              prints "evcheck: lines=<n> outside=<n> guid=<n> mail=<n>"; exit 1 on any of the last three above 0, 2 when EV is missing
//   node 161.19-evcheck.mjs --self-test
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE_DIR = resolve(HERE, '..');
const EV = resolve(HERE, '../161.19-EVIDENCE.md');

// GUID_RE, HEX and MAIL_RE are copied from scripts/validation/check-phase-161.16.mjs lines 411 to 414.
const HEX = '[0-9a-fA-F]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const MAIL_RE = new RegExp('[A-Za-z0-9._%+-]+' + String.fromCharCode(0x40) + '[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}', 'g');

const D = '\\d{4}-\\d{2}-\\d{2}';
const N = '\\d+';
const alt = (a) => '(?:' + a.join('|') + ')';
const G = alt(['BEFORE', 'REQS', 'WIRED', 'CLOSE']);
const YN = alt(['yes', 'no']);
const NU = alt([N, 'unread']);
const GOSTOP = alt(['GO', 'STOP']);
const ROUTE = alt(['graph', 'portal']);
const MATCH = alt(['match', 'mismatch']);
const PASSFAIL = alt(['pass', 'fail']);

const FORMS = [
  // 161.19-01
  '^BASE = [0-9a-f]{40}$',
  '^OUTGOING AT BASE: ' + N + '$',
  '^SELF-TEST ' + alt(['NST', 'EVCHECK', 'ADREAD']) + ': ' + N + ' passed, ' + N + ' failed$',
  '^ADREAD PARSE: errors=' + N + '$',
  '^LEDGER SECTIONS: added=' + N + ' needles before=' + N + ' after=' + N + ' hits=0 ' + D + '$',
  '^NS MACOS: needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^WIN ROWS: bullets=' + N + ' traceability=' + N + ' coverage=' + N + '$',
  '^GATE check-phase-54 ' + G + ': Summary: ' + N + ' passed, ' + N + ' failed, ' + N + ' skipped$',
  '^GATE apex ' + G + ': Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED \\(total checks: ' + N + '\\)$',
  '^GATE c17 ' + G + ': C17 summary: ' + N + ' files checked, ' + N + ' with violations, ' + N + ' total violations$',
  '^GATE nav-hub ' + G + ': check-nav-hub-links summary: ' + N + ' hub-presence failure\\(s\\), ' + N + ' corpus-link failure\\(s\\), ' + N + ' total$',
  '^GATE ' + alt(['filename-map', 'publish-bundle']) + ' ' + G + ': ' + N + ' passed, ' + N + ' failed$',
  '^GATE prose-style ' + G + ': check-prose-style summary: all assertions PASS -- ' + N + ' findings across the gated slice$',
  // every tenant or directory plan
  '^SIGN-IN: owner ' + D + '$',
  '^BLOCKED: ' + alt(['sign-in-declined', 'no-scope', '401', '403']) + ' ' + D + '$',
  '^NS WINDOWS: needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^HIT: ' + alt(['NS-W', 'NS-M', 'EVCHECK']) + ' hits=' + N + ' hitFiles=' + N + ' ' + D + '$',
  '^TRIPWIRE: reads=' + N + ' tripped=' + N + ' ' + D + '$',
  '^IDENTITY PROJECTION: reads=' + N + ' passwordsNonEmpty=' + N + ' ' + D + '$',
  // 161.19-02
  '^TOKEN PROBE: tokens=' + N + ' scopesNeeded=' + N + ' present=' + N + ' ' + D + '$',
  '^ENTRA READ: syncEngine=' + alt(['connect', 'cloud', 'both', 'unknown']) + ' syncedUsers=' + N + ' userDomains=' + N + ' ' + D + '$',
  '^OWNER ACCOUNT: synced=' + YN + ' onPremAttrs=' + N + ' mfa=' + YN + ' ' + D + '$',
  '^PIN RESET APPS: present=' + N + ' ' + D + '$',
  '^AD READ: domains=' + N + ' readFailed=' + N + ' objectDomains=' + N + ' krbtgtDomains=' + N + ' homeHasObject=' + YN + ' homeMatchesEntra=' + YN + ' ' + D + '$',
  '^OWNER AD: deniedDefaultHits=' + N + ' objectDenyHits=' + NU + ' adminCount=' + alt(['0', '1', 'unset']) + ' disabled=' + YN + ' pwdExpired=' + YN + ' ' + D + '$',
  '^ONPREM NAMES: names=' + N + ' needles=' + N + ' public=' + N + ' hits=' + N + ' ' + D + '$',
  '^TENANT HELLO: state=' + alt(['disabled', 'enabled', 'notConfigured']) + ' allDevices=' + YN + ' ' + D + '$',
  '^HELLO POLICIES: catalogWithHello=' + N + ' legacyProfiles=' + N + ' intents=' + N + ' reachBuildAOrOwner=' + N + ' ' + D + '$',
  '^GP INVENTORY: apps=' + N + ' win32=' + N + ' msi=' + N + ' vpnProfiles=' + N + ' configObjects=' + N + ' proposed=' + N + ' ' + D + '$',
  '^GP CONNECT: portalInCommandLine=' + alt(['yes', 'no', 'unread']) + ' connectMethod=' + alt(['user-logon', 'pre-logon', 'on-demand', 'unknown']) + ' ' + D + '$',
  '^GP NAMES: objects=' + N + ' needles=' + N + ' public=' + N + ' hits=' + N + ' ' + D + '$',
  '^ESP NOW: selected=' + N + ' ' + D + '$',
  '^PROPOSED NAME: values=' + N + ' needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^CIS PIN: version=' + N + '\\.' + N + '\\.' + N + ' latest=' + YN + ' source=' + alt(['pdf', 'mirror']) + ' ' + D + '$',
  '^CIS CONFIRMED: rowsChecked=' + N + ' helloRows=' + N + ' differ=' + N + ' ' + D + '$',
  // 161.19-03
  '^OBJECT ROUTE: ' + alt(['existing', 'domain-admin']) + ' ' + D + '$',
  '^OBJECT ASK: sent=yes ' + D + '$',
  '^OBJECT CREATE: attempt=' + N + ' outcome=' + alt(['created', 'failed', 'pending']) + ' ' + D + '$',
  '^OBJECT READBACK: homeObject=' + YN + ' homeKrbtgt=' + YN + ' cmdletMatch=' + alt(['yes', 'no', 'unread']) + ' objectDenyGroups=' + NU + ' ownerInDenyList=' + NU + ' ' + D + '$',
  '^DOMAINS OWED: userDomains=' + N + ' withObject=' + N + ' owed=' + N + ' ' + D + '$',
  "^ROLLBACK OBJECT: the object stays; removal is the domain admin's call$",
  // 161.19-04
  '^CHECKPOINT POLICY: ' + GOSTOP + ' ' + D + '$',
  '^WRITE ROUTE POLICY: ' + ROUTE + ' ' + D + '$',
  '^GO POLICY: settings=' + N + ' policies=' + N + ' pinRecovery=' + alt(['on', 'off']) + ' minPin=' + N + ' nameNeedle=' + alt(['yes', 'owner-ruled']) + ' ' + D + '$',
  '^RE-READ POLICY: clean=' + YN + ' ' + D + '$',
  '^WRITE POLICY: created readback=' + MATCH + ' settings=' + N + ' extra=' + N + ' ' + D + '$',
  '^ASSIGN POLICY: policies=' + N + ' targets=' + N + ' buildAOnly=' + YN + ' ' + D + '$',
  '^PREMISE RP-1: helloEnabled=' + YN + ' cloudTrust=' + YN + ' ticketRetrieval=' + YN + ' deviceStatus=' + alt(['succeeded', 'pending', 'error', 'conflict']) + ' ' + D + '$',
  '^TENANT HELLO AFTER: unchanged=' + YN + ' ' + D + '$',
  '^ROLLBACK POLICY: unassign and delete the new policy$',
  // 161.19-05
  '^CHECKPOINT GP: ' + GOSTOP + ' ' + D + '$',
  '^WRITE ROUTE GP: ' + ROUTE + ' ' + D + '$',
  '^GO GP: objects=' + N + ' espAdd=' + YN + ' ' + D + '$',
  '^RE-READ GP: clean=' + YN + ' ' + D + '$',
  '^GP GUARD: objects=' + N + ' beforeTotal=' + N + ' afterTotal=' + N + ' added=' + N + ' lost=' + N + ' ' + D + '$',
  '^RE-READ ESP: clean=' + YN + ' ' + D + '$',
  '^ESP LIST: before=' + N + ' after=' + N + ' added=' + N + ' lost=' + N + ' ' + D + '$',
  '^ESP PORTAL READ: mode=' + alt(['all', 'selected']) + ' apps=' + N + ' asApproved=' + YN + ' ' + D + '$',
  '^ROLLBACK GP: remove build A from the GlobalProtect objects; remove GlobalProtect from the build A ESP list$',
  // 161.19-06
  '^PRE-WIPE: object=' + YN + ' policy=' + YN + ' premise=' + YN + ' gp=' + YN + ' espList=' + YN + ' profile=' + YN + ' ' + D + '$',
  '^OWNER RECHECK: synced=' + YN + ' mfa=' + YN + ' deniedHits=' + N + ' pwdExpired=' + YN + ' ' + D + '$',
  '^CHECKPOINT WIPE: ' + GOSTOP + ' ' + D + '$',
  '^OOBE SETUP: rolesActive=' + alt(['none', 'some']) + ' network=' + alt(['wired', 'open', 'guest']) + ' account=owner ' + D + '$',
  '^WIPE: issued=' + YN + ' round=' + N + ' ' + D + '$',
  '^PILOT: ' + alt(['pending', 'declined']) + ' ' + D + '$',
  '^PILOT READING: round=' + N + ' esp=' + PASSFAIL + ' helloPrompt=' + alt(['pass', 'fail', 'carried']) + ' ngcSet=' + PASSFAIL + ' cloudTgt=' + PASSFAIL + ' onPremTgt=' + PASSFAIL + ' cloudDebug=' + PASSFAIL + ' share=' + alt(['pass', 'fail', 'outside']) + ' printer=' + alt(['pass', 'fail', 'outside', 'waived']) + ' ' + D + '$',
  // owner ruling 2026-12-17 (161.19-06): the printer reading may be waived, only with this line
  '^WAIVER PRINTER: owner=yes reason=noPrintServer ' + D + '$',
  '^PILOT CONTEXT: round=' + N + ' network=' + alt(['private', 'other']) + ' gp=' + alt(['connected', 'failed']) + ' gpAuth=' + alt(['sso', 'prompted', 'unknown']) + ' fullTgt=' + alt(['yes', 'no', 'unread']) + ' cifsTicket=' + alt(['yes', 'no', 'unread']) + ' canReset=' + alt(['destructiveOnly', 'both', 'unread']) + ' ' + D + '$',
  '^HARDWARE: round=' + N + ' tpmVersion=' + alt(['2\\.0', '1\\.2', 'none', 'unread']) + ' faceSensor=' + alt(['yes', 'no', 'unread']) + ' fingerprintSensor=' + alt(['yes', 'no', 'unread']) + ' windowsBuild=' + alt([N + '\\.' + N, 'unread']) + ' ' + D + '$',
  '^TRIAGE ROUND: round=' + N + ' failed=' + alt(['esp', 'helloPrompt', 'ngcSet', 'cloudTgt', 'onPremTgt', 'cloudDebug', 'share', 'printer']) + ' logs=' + alt(['collected', 'none']) + ' fix=' + alt(['OBJECT', 'POLICY', 'GP', 'ESP', 'NETWORK', 'OTHER']) + ' ' + D + '$',
  '^OUTSIDE: round=' + N + ' reading=' + alt(['share', 'printer']) + ' cause=' + alt(['routing', 'dns', 'firewall', 'other']) + ' ' + D + '$',
  '^COMPLIANCE AFTER: round=' + N + ' state=' + alt(['noncompliant', 'compliant', 'unknown']) + ' caBlock=' + alt(['yes', 'no', 'unknown']) + ' ' + D + '$',
  '^CLOSE REREAD: newPolicies=' + N + ' buildAOnly=' + YN + ' gpIntact=' + N + ' espListIntact=' + YN + ' tenantHelloUnchanged=' + YN + ' buildBTargets=' + N + ' allDevicesOrUsers=' + N + ' ' + D + '$',
  // 161.19-07
  '^RECIPE WIRED: rows=' + N + ' approved=' + N + ' canary=' + N + ' mapRows=' + N + ' indexRow=' + YN + ' ' + D + '$',
  '^QUOTES: quoted=' + N + ' found=' + N + ' pages=' + N + ' ' + D + '$',
  '^PILOT LINES: tags=' + N + ' ' + D + '$',
  '^CIS EXCEPTIONS: exceptions=' + N + ' checked=' + N + ' source=' + alt(['pdf', 'mirror']) + ' ' + D + '$',
  // 161.19-08
  '^RECIPE 25 UPDATE: pilotLinesSame=' + YN + ' links=' + N + ' status=Draft ' + D + '$',
  '^DOCS SCOPE: files=' + N + ' expected=' + N + ' ' + D + '$',
  '^NS ' + alt(['INDEX', 'PUSH']) + ' ' + alt(['WINDOWS', 'MACOS']) + ': files=' + N + ' hits=' + N + ' hitFiles=' + N + '$',
].map((s) => new RegExp(s));

const TITLE = '# Phase 161.19 Evidence';
const POINTER = 'Markers follow 161.19-01-PLAN.md "Shared conventions".';
const HEADING = /^## Task \d+ \(161\.19-0\d\): [A-Za-z0-9 ,-]+$/;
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

// Pinned exemption: RESEARCH cites the two public PIN reset application ids twice each, so exactly 4 GUID shapes in that
// one file count as 0. Any other count in that file, and every count in every other file, counts in full.
export function guidCountFor(name, text) {
  const n = secretCounts(text).guid;
  return name === '161.19-RESEARCH.md' && n === 4 ? 0 : n;
}

function phaseFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) phaseFiles(p, out);
    else if (/\.(md|mjs|txt|json|ps1)$/.test(name)) out.push(p);
  }
  return out;
}

function selfTest() {
  let pass = 0, fail = 0;
  const check = (name, ok) => { if (ok) pass++; else { fail++; console.log('FAIL: ' + name); } };
  const vocab = ['TRIP' + 'WIRE: reads=3 tripped=0 2026-12-17', 'ROLLBACK POLICY: unassign and delete the new policy'].join('\n');
  check('case 1: vocabulary lines count 0 outside', countOutside(vocab).outside === 0 && countOutside(vocab).lines === 2);
  check('case 2: a free-text line counts 1 outside', countOutside('the pilot ' + 'device was fine').outside === 1);
  const g = ['0a1b2c3d', '4e5f', '6a7b', '8c9d', '0e1f2a3b4c5d'].join('-');
  check('case 3: a GUID built from pieces counts guid=1', secretCounts('id ' + g + ' x').guid === 1);
  const mail = 'a.b' + String.fromCharCode(0x40) + 'example' + '.com';
  check('case 4: an e-mail built from pieces counts mail=1', secretCounts('to ' + mail).mail === 1);
  check('case 5: a 161.18-only marker counts 1 outside (vocabulary replaced, not appended)', countOutside('PROFILE ' + 'GATE: status=assignedInSync dated=yes profileIsNew=yes route=graph 2026-12-17').outside === 1);
  const four = [1, 2, 3, 4].map((i) => 'id ' + g.replace('0a1b2c3d', '0a1b2c3' + i)).join('\n');
  const five = four + '\nid ' + g.replace('0a1b2c3d', '0a1b2c35');
  check('case 6: the RESEARCH exemption is exactly 4 GUID shapes in that one basename',
    guidCountFor('161.19-RESEARCH.md', four) === 0 && guidCountFor('161.19-RESEARCH.md', five) === 5 && guidCountFor('161.19-CONTEXT.md', four) === 4);
  check('case 7: printer=waived and its owner waiver line count 0 outside', countOutside('PILOT READING: round=1 esp=pass helloPrompt=pass ngcSet=pass cloudTgt=pass onPremTgt=pass cloudDebug=pass share=pass printer=waived 2026-12-17\nWAIVER PRINTER: owner=yes reason=noPrintServer 2026-12-17').outside === 0);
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
  guid += guidCountFor(basename(f), text);
  mail += secretCounts(text).mail;
}
console.log('evcheck: lines=' + lines + ' outside=' + outside + ' guid=' + guid + ' mail=' + mail);
process.exit(outside > 0 || guid > 0 || mail > 0 ? 1 : 0);
