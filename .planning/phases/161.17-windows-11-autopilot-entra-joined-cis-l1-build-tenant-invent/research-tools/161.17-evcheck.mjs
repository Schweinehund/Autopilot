#!/usr/bin/env node
// 161.17 research tool: a phase-local, count-only check. It holds no needle, prints no matched text and is not a validator.
// It proves two things about the phase directory: every line of 161.17-EVIDENCE.md is a marker of the fixed vocabulary
// (161.17-01-PLAN.md "Shared conventions"), and no GUID- or e-mail-shaped token sits in any phase file.
//
// Usage:
//   node 161.17-evcheck.mjs              prints "evcheck: lines=<n> outside=<n> guid=<n> mail=<n>"; exit 1 on any of the last three above 0, 2 when EV is missing
//   node 161.17-evcheck.mjs --self-test
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHASE_DIR = resolve(HERE, '..');
const EV = resolve(HERE, '../161.17-EVIDENCE.md');

// GUID_RE, HEX and MAIL_RE are copied from scripts/validation/check-phase-161.16.mjs lines 411 to 414.
const HEX = '[0-9a-fA-F]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const MAIL_RE = new RegExp('[A-Za-z0-9._%+-]+' + String.fromCharCode(0x40) + '[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}', 'g');

const D = '\\d{4}-\\d{2}-\\d{2}';
const N = '\\d+';
const alt = (a) => '(?:' + a.join('|') + ')';
const FAMILY = alt(['SETTINGS-CATALOG', 'ENDPOINT-SECURITY', 'SECURITY-BASELINE', 'INTENT', 'LEGACY-PROFILE', 'UPDATE-RING', 'ADMIN-TEMPLATE', 'COMPLIANCE', 'APP', 'PLATFORM-SCRIPT', 'REMEDIATION', 'FEATURE-UPDATE', 'QUALITY-UPDATE', 'DRIVER-UPDATE', 'AUTOPILOT-PROFILE', 'ESP', 'WHFB-TENANT', 'ENROLLMENT-RESTRICTION', 'ENROLLMENT-LIMIT', 'ASSIGNMENT-FILTER', 'POLICY-SET', 'WIP-POLICY', 'WINDOWS-APP-PROTECTION', 'DYNAMIC-GROUP-RULE']);
const SETTING = alt(['DEVICE-JOIN', 'LOCAL-ADMINS', 'LAPS', 'BITLOCKER-SELF-SERVICE', 'MDM-SCOPE', 'ENROLLMENT-RESTRICTION', 'ENROLLMENT-LIMIT', 'WHFB-TENANT', 'NAMING-TEMPLATES', 'CONDITIONAL-ACCESS', 'SYNC-TYPE', 'COMPLIANCE-ALL-DEVICES']);
const CODE = alt(['401', '403', '400', '404', 'tripwire', 'no-scope']);
const COUNT_KEY = alt(['SETTINGS-CATALOG', 'LEGACY-PROFILE', 'ADMIN-TEMPLATE', 'SECURITY-BASELINE', 'AUTOPILOT-PROFILE', 'ESP']);
const GATE = alt(['BEFORE', 'AFTER', 'CLOSE']);
const GRP = alt(['GROUP-A', 'GROUP-B']);
const YN = alt(['yes', 'no']);

const FORMS = [
  // 161.17-01
  '^BASE = [0-9a-f]{40}$',
  '^OUTGOING AT BASE: ' + N + '$',
  '^SELF-TEST ' + alt(['NST', 'EVCHECK']) + ': ' + N + ' passed, ' + N + ' failed$',
  '^LEDGER SKELETON: needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^ML LINK: needles before=' + N + ' after=' + N + ' hits=0 ' + D + '$',
  '^MEMORY POINTER: present ' + D + '$',
  '^GATE check-phase-54 ' + GATE + ': Summary: ' + N + ' passed, ' + N + ' failed, ' + N + ' skipped$',
  '^GATE apex ' + GATE + ': Result: ' + N + ' PASS, ' + N + ' FAIL, ' + N + ' SKIPPED \\(total checks: ' + N + '\\)$',
  '^WIN ROWS: bullets=' + N + ' traceability=' + N + ' coverage=' + N + '$',
  // every tenant plan
  '^SIGN-IN: owner ' + D + '$',
  '^BLOCKED: ' + alt(['sign-in-declined', 'no-scope', '401']) + ' ' + D + '$',
  '^NS WINDOWS: needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^HIT: ' + alt(['NS-W', 'NS-M', 'EVCHECK']) + ' hits=' + N + ' hitFiles=' + N + ' ' + D + '$',
  // 161.17-02
  '^TOKEN PROBE: tokens=' + N + ' scopesNeeded=' + N + ' present=' + N + ' ' + D + '$',
  '^FAMILY ' + FAMILY + ': read found=' + N + ' windows=' + N + ' assigned=' + N + ' broad=' + N + ' pages=' + N + ' ' + D + '$',
  '^FAMILY ' + FAMILY + ': not read \\(' + CODE + '\\) ' + D + '$',
  '^TRIPWIRE: families=' + N + ' tripped=' + N + '$',
  '^DYNAMIC RULES: groups=' + N + ' device=' + N + ' user=' + N + ' shortlisted=' + N + ' orderIdClauses=' + N + '$',
  '^D-11 RECORDED: profiles=' + N + ' esp=' + N + '$',
  '^COUNT CHECK ' + COUNT_KEY + ': spec=' + N + ' read=' + N + ' ' + alt(['same', 'explained']) + '$',
  '^CHECKPOINT BROAD: confirmed=' + N + ' of ' + N + ' ' + D + '$',
  '^BROAD ASSIGNMENTS: allDevices=' + N + ' allUsers=' + N + ' broadGroups=' + N + ' flagged=' + N + '$',
  '^INVENTORY RECORDS: objects=' + N + ' broad=' + N + ' ' + D + '$',
  // 161.17-03
  '^SETTING ' + SETTING + ': read(?: [a-z]+=' + N + ')* ' + D + '$',
  '^SETTING ' + SETTING + ': not read \\(' + CODE + '\\) ' + D + '$',
  '^SETTING ' + SETTING + ': unknown ' + D + '$',
  '^ON-PREM FACTS: recorded ' + D + '$',
  '^DOMAIN-ADMIN ASK: ' + alt(['sent', 'drafted']) + ' ' + D + '$',
  // 161.17-04
  '^EXISTING TAGS: identities=' + N + ' tagged=' + N + ' distinct=' + N + ' pages=' + N + ' ' + D + '$',
  '^COLLISION: candidates=' + N + ' equalExisting=' + N + ' orderIdClauses=' + N + ' matching=' + N + ' unparsable=' + N + ' noTagRules=' + N + ' ' + D + '$',
  '^PROPOSED VALUES: values=' + N + ' needles=' + N + ' hits=' + N + ' ' + D + '$',
  '^PILOT PRE: identities=' + N + ' tag=' + alt(['empty', 'set']) + ' entraObjects=' + N + ' groups=' + N + ' reachingObjects=' + N + ' ' + D + '$',
  '^CHECKPOINT D-21: ' + alt(['GO', 'STOP']) + ' ' + D + '$',
  '^WRITE ROUTE: ' + alt(['graph', 'portal']) + ' ' + D + '$',
  '^WRITE ' + GRP + ': created readback=' + alt(['match', 'mismatch']) + ' ' + D + '$',
  '^WRITE TAG: set readback=' + alt(['match', 'mismatch']) + ' otherFields=' + alt(['unchanged', 'changed']) + ' ' + D + '$',
  '^PHYSICALIDS: orderId=' + alt(['present', 'pending']) + ' ' + D + '$',
  '^PROCESSING ' + GRP + ': ' + alt(['Succeeded', 'Running', 'NotStarted', 'Failed', 'pending']) + ' ' + D + '$',
  '^MEMBERS ' + GRP + ': count=' + N + ' pilot=' + YN + ' ' + D + '$',
  '^MEMBERS: pending ' + D + '$',
  '^PILOT DIFF: added=' + N + ' removed=' + N + ' addedIsBuildA=' + YN + ' ' + D + '$',
  '^PILOT DIFF: pending ' + D + '$',
  '^ROLLBACK: delete both groups; restore the recorded old tag$',
  '^PILOT RESET: none ' + D + '$',
  // 161.17-05
  '^READBACK FINAL: groupA=' + N + ' pilot=' + YN + ' groupB=' + N + ' rulesExact=' + YN + ' assignments=' + N + ' ' + D + '$',
  '^BROAD DIFF: baseline=' + N + ' fresh=' + N + ' changed=' + N + ' added=' + N + ' removed=' + N + ' byThisPhase=' + N + ' ' + D + '$',
  '^LEDGER COMPLETE: families=' + N + ' settings=' + N + ' covered=' + N + ' missing=' + N + '$',
  '^LEDGER LINKS: windowsToMac=' + YN + ' macToWindows=' + YN + ' memoryPointer=' + YN + '$',
  '^NS ' + alt(['INDEX', 'PUSH']) + ' ' + alt(['WINDOWS', 'MACOS']) + ': files=' + N + ' hits=' + N + ' hitFiles=' + N + '$',
  '^DOCS UNCHANGED: since BASE$',
].map((s) => new RegExp(s));

const TITLE = '# Phase 161.17 Evidence';
const POINTER = 'Markers follow 161.17-01-PLAN.md "Shared conventions".';
const HEADING = /^## Task \d+ \(161\.17-0\d\): [A-Za-z0-9 ,-]+$/;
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
  const vocab = ['TRIP' + 'WIRE: families=24 tripped=0', 'PILOT RESET: none 2026-12-15'].join('\n');
  check('case 1: vocabulary lines count 0 outside', countOutside(vocab).outside === 0 && countOutside(vocab).lines === 2);
  check('case 2: a free-text line counts 1 outside', countOutside('the pilot ' + 'device was fine').outside === 1);
  const g = ['0a1b2c3d', '4e5f', '6a7b', '8c9d', '0e1f2a3b4c5d'].join('-');
  check('case 3: a GUID built from pieces counts guid=1', secretCounts('id ' + g + ' x').guid === 1);
  const mail = 'a.b' + String.fromCharCode(0x40) + 'example' + '.com';
  check('case 4: an e-mail built from pieces counts mail=1', secretCounts('to ' + mail).mail === 1);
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
