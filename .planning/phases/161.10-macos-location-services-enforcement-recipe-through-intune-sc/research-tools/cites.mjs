// Scratchpad: every short:line citation in CONTEXT D-01..D-30 -> does the saved line (range) hold what CONTEXT says is there?
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FILES } from './ledger-spec.mjs';
import { load, norm } from './build-ledger.mjs';

const DOCS = 'D:/claude/Autopilot/docs/';
const DOCF = {
  eu: DOCS + 'end-user-guides/macos-setup-assistant-and-first-sign-in.md', g02: DOCS + 'admin-setup-macos/02-enrollment-profile.md',
  r16: DOCS + 'recipes/16-mac-device-name-from-serial.md', r17: DOCS + 'recipes/17-mac-defender-for-endpoint.md', r18: DOCS + 'recipes/18-mac-ddm-software-updates.md',
  r21: DOCS + 'recipes/21-mac-secure-baseline.md', lc: DOCS + 'macos-lifecycle/00-ade-lifecycle.md', mc: DOCS + 'reference/macos-commands.md',
  reg: DOCS + '_registry/RE-index.md', fmap: 'D:/claude/Autopilot/scripts/pipeline/build-filename-map.mjs', c97: 'D:/claude/Autopilot/scripts/validation/check-phase-97.mjs',
  road: 'D:/claude/Autopilot/.planning/ROADMAP.md',
};
const docLines = (k) => readFileSync(DOCF[k], 'utf8').replace(/\r\n/g, '\n').split('\n').map((t, i) => ({ n: i + 1, t }));
// [short, from, to, fragment that CONTEXT says is there, where cited]
const C = [
  ['eu', 80, 80, 'Location Services: Turn it on and keep it on', 'D-01 D-19'], ['r18', 186, 186, 'relative to the local time zone of the device', 'D-01'],
  ['r18', 263, 263, '## See Also', 'D-19'], ['r21', 417, 417, '## See Also', 'D-25'], ['g02', 164, 164, 'Location Services | 10.11 | Organization preference', 'D-19'],
  ['g02', 112, 112, 'Account type', 'D-29'], ['r16', 45, 45, '#!/bin/sh', 'D-20'], ['r16', 60, 60, 'stand-in commands', 'D-21'], ['r21', 98, 98, 'BASELINE_PILOT_GROUP', 'D-15'],
  ['r21', 358, 358, 'before you assign', 'D-24'], ['r17', 30, 30, 'PROFILES_GROUP', 'D-15'], ['lc', 355, 355, 'custom attributes', 'D-10'], ['mc', 140, 140, 'defaults read', 'D-17'],
  ['c97', 59, 64, 'DEP01-N5', 'D-19'], ['fmap', 274, 274, '252 rows', 'D-22'], ['fmap', 294, 294, 'quick 261202-cua', 'D-22'], ['fmap', 300, 300, 'exactly 252 rows', 'D-22'],
  ['fmap', 301, 301, 'rows.length === 252', 'D-22'], ['reg', 263, 263, 'RE-253', 'D-19'], ['road', 31, 31, '161.9 and 161.10', 'D-30 (N5)'],
  ['skip', 322, 329, 'The key to disable Location Services.', 'D-13'], ['skip', 323, 323, 'Disables Location Services', 'D-13'], ['ts', 10, 10, 'multiple: false', 'D-02'], ['ts', 15, 15, 'allowmanualinstall: true', 'D-02'],
  ['ts', 24, 27, 'Removing the payload will not change', 'D-02'], ['ts', 34, 38, 'America/Denver', 'D-02'], ['set', 1087, 1087, 'key: TimeZone', 'D-00 scope'], ['set', 1127, 1127, 'disables automatic time zone logic', 'D-00 scope'],
  ['aa', 4186, 4187, 'n/a', 'D-00 scope'], ['aa', 4203, 4204, 'Wi-Fi', 'D-28'], ['dt', 244, 246, 'Location Services must be turned on', 'D-01'],
  ['ls', 230, 230, 'Wi-Fi networks', 'D-12 D-28'], ['ls', 232, 235, 'Turn off Location Services', 'D-17'], ['ls', 242, 242, 'Details', 'D-14'], ['ls', 247, 247, 'Siri Suggestions or Safari Suggestions', 'D-12'],
  ['sh', 58, 58, 'macOS 12.0', 'D-09'], ['sh', 60, 60, 'proxy', 'D-09'], ['sh', 61, 61, '#!/bin/sh', 'D-20'], ['sh', 71, 71, 'restarts', 'D-05'], ['sh', 72, 72, '60 minutes', 'D-09'],
  ['sh', 85, 85, 'root user', 'D-09'], ['sh', 86, 86, 'Hide script notifications', 'D-09'], ['sh', 87, 87, 'also run after a device restart', 'D-05'], ['sh', 88, 88, 'non-zero exit code', 'D-09'],
  ['sh', 94, 94, 'user groups', 'D-15'], ['sh', 108, 108, 'only when the status changes', 'D-08'], ['sh', 163, 163, 'Custom attributes for macOS', 'D-10'], ['sh', 224, 224, 'every 8 hours', 'D-10'],
  ['sh', 243, 243, 'only reports status the first time', 'D-08'], ['sh', 255, 255, 'No script run status', 'D-30'],
  ['jcat', 67, 67, 'Catalina', 'D-04 D-30'], ['jcat', 85, 93, 'LocationServicesEnabled', 'D-04'], ['jcat', 98, 101, 'System Integrity Protection', 'D-05'], ['jcat', 148, 148, 'ByHost/com.apple.locationd LocationServicesEnabled -int 1', 'D-04'],
  ['jcat', 149, 149, 'com.apple.timezone.auto', 'D-30'], ['jcat', 159, 159, 'futile battle', 'D-02'], ['jcat', 210, 210, 'Big Sur', 'D-04'], ['jcat', 219, 219, '2nd command', 'D-06'], ['jcat', 220, 221, '[removed]', 'N2'],
  ['med', 29, 29, '-int 1', 'D-04'], ['med', 30, 30, 'killall locationd', 'D-05'], ['med', 31, 32, 'kickstart', 'D-05'], ['rf', 21, 21, 'LocationServicesEnabled', 'D-04'],
  ['j5713', 15, 15, 'no longer working', 'D-04 D-30'], ['j5713', 22, 22, 'chown -R _locationd:_locationd', 'D-04'], ['j5713', 123, 125, '-currentHost', 'D-04'], ['j5713', 151, 152, 'Could not write domain', 'D-04'],
  ['j5713', 196, 196, 'timezone.auto', 'D-06'], ['j5713', 203, 203, "didn't make a difference", 'D-06'], ['j5713', 217, 217, 'timezone.auto Active -bool YES', 'D-06'], ['j5713', 219, 219, 'TMAutomaticTimeZoneEnabled', 'D-06'],
  ['hex', 16, 16, 'third-party', 'D-04'], ['hex', 21, 21, 'LocationServicesEnabled', 'D-04'], ['hex', 30, 31, 'previously been marked', 'D-12'], ['hex', 48, 48, 'cannot be used to specify the apps', 'D-14'],
  ['hexf', 36, 45, 'Big Sur 11.2.3', 'D-06'], ['hexf', 43, 43, 'timezone.auto', 'D-06'], ['hexf', 45, 45, 'TMAutomaticTimeZoneEnabled', 'D-06'], ['hexf', 97, 97, 'Big Sur 11.2.3', 'D-05'], ['hexf', 108, 108, 'only for the older OS versions', 'D-05'],
  ['jtz17337', 19, 19, 'deprecated', 'D-06'], ['jtz17337', 21, 22, 'systemsetup -setusingnetworktime', 'D-06'], ['jtz17337', 44, 44, 'WiFi must be active', 'D-28'], ['jtz17337', 47, 47, '-int 1', 'D-04'],
  ['jtz17337', 51, 51, 'timezone.auto Active -bool YES', 'D-06'], ['jtz17337', 52, 52, 'TMAutomaticTimeOnlyEnabled', 'D-06'], ['jtz17337', 53, 53, 'TMAutomaticTimeZoneEnabled', 'D-06'],
  ['jtz17337', 381, 381, 'root:wheel', 'D-06'], ['jtz17337', 383, 383, 'datetime.plist', 'D-06'], ['jtz17337', 385, 385, 'TMAutomaticTimeZoneEnabled', 'D-06'], ['jtz17337', 386, 386, 'timezoneset', 'D-06'],
  ['jtz17337', 387, 387, 'restart is no longer required', 'D-05 D-06'], ['jtz17337', 419, 419, 'defaults delete', 'D-30'], ['jtz17337', 424, 428, 'root wheel', 'D-06 D-07'], ['jtz17337', 430, 430, 'still incorrect', 'D-30'],
  ['jtz17337', 433, 437, 'Error:-99', 'D-02'], ['jtz36304', 60, 60, 'first lookup', 'D-17'], ['jtz36304', 117, 117, 'opening up Date and Time', 'D-17'], ['jtz36304', 128, 128, 'Ethernet', 'D-28'],
  ['jtz36304', 182, 182, 'Date & Time preference pane', 'D-17 (F-31)'], ['jtz36304', 189, 189, 'SIP in Sierra', 'D-05'], ['jtz36304', 243, 243, 'System Preferences', 'D-17 (F-31)'], ['jtz36304', 244, 244, 'Sierra', 'D-04'],
  ['jtz36304', 271, 284, 'notbackedup', 'D-04'], ['jtz36304', 276, 276, 'chown -R', 'D-04'], ['jtz36304', 284, 284, 'chown -R', 'D-04'], ['jtz36304', 291, 292, 'setairportpower', 'D-28'],
  ['gjb', 13, 13, 'timezone.auto', 'D-06'], ['gjb', 15, 15, 'TMAutomaticTimeZoneEnabled', 'D-06'], ['gjb', 23, 23, 'killall locationd', 'D-05'], ['gop', 7, 7, 'com.apple.locationd.$uuid', 'D-30'], ['gop', 8, 8, 'chown -R', 'D-04'],
];
let bad = 0;
for (const [s, a, b, frag, where] of C) {
  let lines;
  if (DOCF[s]) lines = docLines(s);
  else if (FILES[s]) lines = s === 'aa' ? (() => { const raw = readFileSync(join('D:/claude/Autopilot/.planning/phases/161.10-macos-location-services-enforcement-recipe-through-intune-sc/sources', FILES[s]), 'utf8').split('\n'); return raw.map((t, i) => ({ n: i + 1, t })); })() : load(FILES[s]);
  const txt = norm(lines.filter((l) => l.n >= a && l.n <= b).map((l) => l.t).join(' '));
  const ok = txt.includes(norm(frag));
  if (!ok) { bad++; console.log('DOES NOT RESOLVE', s + ':' + a + (b !== a ? '-' + b : ''), '(' + where + ') expected "' + frag + '" ; line holds: ' + txt.slice(0, 110)); }
}
console.log('cites checked', C.length, 'unresolved', bad);
