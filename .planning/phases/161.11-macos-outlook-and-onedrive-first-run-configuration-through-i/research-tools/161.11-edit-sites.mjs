#!/usr/bin/env node
// 161.11 research tool (NOT a validator, never copied into scripts/). Re-measures every R-Q11 count string and the
// other edit-site strings at the CURRENT HEAD: prints the line number(s) of each string (xN = N occurrences on a line),
// or MISSING. Run it in plan 01 before any docs edit, and again after each docs plan, to see which strings moved.
// Usage: node research-tools/161.11-edit-sites.mjs
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const R = 'docs/recipes/20-mac-microsoft-365-apps.md';
const G = 'docs/admin-setup-macos/14-microsoft-365-apps-configuration.md';
const U = 'docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md';
const I = 'docs/index.md';
const O = 'docs/admin-setup-macos/00-overview.md';

// [section, file, string]. Section COUNT = an R-Q11 row; MISS = a count string R-Q11 does not list; EDIT = another D-01..D-19 site.
const ROWS = [
  ['COUNT', R, 'five Custom preference profiles'],
  ['COUNT', R, 'Five Custom preference profiles configure them'],
  ['COUNT', R, 'Step 8 creates and assigns the five Custom profiles'],
  ['COUNT', R, 'Step 7: Build the two OneDrive profiles'],
  ['COUNT', R, "The second profile is OneDrive's background-services profile."],
  ['COUNT', G, "and a second profile carries OneDrive's background-services permission"],
  ['COUNT', R, 'Step 8: Create and assign the five profiles'],
  ['COUNT', R, 'for each of the five preference domains'],
  ['COUNT', R, 'the tenant holds six profiles while each Mac gets five'],
  ['COUNT', R, 'each of the five profiles'],
  ['COUNT', R, 'all five profiles'],
  ['COUNT', R, 'the four profiles other than Microsoft AutoUpdate'],
  ['COUNT', R, 'assign the four profiles that Step 8 gives to `<OFFICE_APP_GROUP>`'],
  ['COUNT', R, 'this puts the four profiles on Defender Macs'],
  ['COUNT', R, 'All five read **Succeeded**'],
  ['COUNT', R, 'Use the background-services profile in Step 7.'],
  ['COUNT', G, 'five Custom profiles that land first'],
  ['COUNT', G, 'The `com.microsoft.OneDrive` profile carries two keys'],
  ['COUNT', I, 'after five Custom preference profiles that configure Microsoft AutoUpdate, the Office suite, Outlook and OneDrive'],
  ['COUNT', O, 'after five Custom preference profiles that configure Microsoft AutoUpdate, the Office suite, Outlook and OneDrive'],
  ['MISS', G, 'The five domains are'],
  ['MISS', R, 'Rung 1 stops the install, rung 2 turns a deadline off, rung 3 reverses Folder Backup and rung 4 covers a profile.'],
  ['MISS', R, 'Steps 4 to 7 build the preference profiles'],
  ['MISS', R, 'for these three domains'],
  ['MISS', G, 'configures it with five Custom profiles'],
  ['EDIT', R, 'applies_to: '],
  ['EDIT', R, '### Step 6: Build the Outlook profile'],
  ['EDIT', R, 'Replace the string with the value of `<CORPORATE_DOMAIN>`, and add one string for each further domain.'],
  ['EDIT', R, 'Which OneDrive edition the Microsoft 365 suite installs is `[PILOT]`.'],
  ['EDIT', R, 'This recipe doesn\'t use `OpenAtLogin`'],
  ['EDIT', R, '| Silent |'],
  ['EDIT', R, '| `Microsoft OneDrive Background Services` | `com.apple.servicemanagement` | `<OFFICE_APP_GROUP>` |'],
  ['EDIT', R, 'give no Mac a second profile for any domain'],
  ['EDIT', R, 'Every row reads **Succeeded**.'],
  ['EDIT', R, '## Verification'],
  ['EDIT', R, '7. **An activated sign-in.**'],
  ['EDIT', R, '**Rung 4: Unassign a profile.**'],
  ['EDIT', R, '| Two profiles write one preference domain'],
  ['EDIT', R, '| Sign-in to Office fails. |'],
  ['EDIT', R, '## Version History'],
  ['EDIT', G, '## Configuration: Outlook'],
  ['EDIT', G, '## Configuration: OneDrive'],
  ['EDIT', G, '### One profile for each domain'],
  ['EDIT', G, 'Which OneDrive edition the suite installs is `[PILOT]`.'],
  ['EDIT', G, '| `KFMSilentOptIn` | Unset |'],
  ['EDIT', G, '## Verification'],
  ['EDIT', G, '## Configuration-Caused Failures'],
  ['EDIT', G, 'pairs of statements'],
  ['EDIT', G, '## Version History'],
  ['EDIT', U, '### Sign in to OneDrive'],
  ['EDIT', U, "OneDrive starts on its own shortly after you first log in."],
  ['EDIT', U, "After you sign in, OneDrive moves your Desktop and Documents folders into OneDrive automatically, and a notification tells you when it's done."],
  ['EDIT', U, 'If a prompt asks to allow OneDrive to share that you have notifications silenced when using Focus'],
  ['EDIT', U, '## Version History'],
  ['EDIT', I, '## Version History'],
  ['EDIT', O, '## Version History'],
];

const cache = new Map();
const lines = (f) => {
  if (!cache.has(f)) cache.set(f, readFileSync(resolve(ROOT, f), 'utf8').replace(/\r\n/g, '\n').split('\n'));
  return cache.get(f);
};
let missing = 0;
for (const [sec, f, s] of ROWS) {
  const hits = [];
  lines(f).forEach((l, i) => {
    let p = 0, c = 0;
    while ((p = l.indexOf(s, p)) >= 0) { c++; p += s.length; }
    if (c) hits.push(i + 1 + (c > 1 ? 'x' + c : ''));
  });
  if (!hits.length) missing++;
  console.log(sec.padEnd(5), f.split('/').pop().slice(0, 12).padEnd(13), String(hits.join(',') || 'MISSING').padEnd(10), s.slice(0, 90));
}
console.log(ROWS.length + ' strings, ' + missing + ' missing');
process.exit(missing ? 1 : 0);
