// Scratchpad simulation of the leaf's D-21 check: extract fences from a markdown file, run sh -n and bash -n,
// run the enforcement script against stubs in a temp dir (relative stub paths, cwd = temp dir), assert 3+2 cases.
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, chmodSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
const md = readFileSync(process.argv[2], 'utf8').replace(/\r\n/g, '\n');
const fences = [...md.matchAll(/^```sh\n([\s\S]*?)^```/gm)].map((m) => m[1]);
console.log('sh fences:', fences.length);
const [enforce, report] = fences;
const STUBS = {
  defaults: readFileSync('stubs/defaults', 'utf8'), stat: readFileSync('stubs/stat', 'utf8'), chown: readFileSync('stubs/chown', 'utf8'),
  killall: readFileSync('stubs/killall', 'utf8'), readlink: readFileSync('stubs/readlink', 'utf8'), sed: 'exec sed "$@"\n',
};
function syntax(name, text) {
  const d = mkdtempSync(join(tmpdir(), 'loc-')); writeFileSync(join(d, 'x.sh'), text);
  const out = [];
  for (const sh of ['sh', 'bash']) { const r = spawnSync(sh, ['-n', 'x.sh'], { cwd: d, encoding: 'utf8' }); out.push(sh + ' -n ' + name + ' rc=' + r.status + (r.error ? ' ' + r.error.code : '')); }
  rmSync(d, { recursive: true, force: true }); return out;
}
function run(text, setup, env = {}) {
  const d = mkdtempSync(join(tmpdir(), 'loc-')); mkdirSync(join(d, 'stubs')); mkdirSync(join(d, 'store/val'), { recursive: true }); mkdirSync(join(d, 'store/own'), { recursive: true });
  for (const [n, body] of Object.entries(STUBS)) { writeFileSync(join(d, 'stubs', n), (body.startsWith('#!') ? '' : '#!/bin/sh\n') + body); chmodSync(join(d, 'stubs', n), 0o755); }
  const rewritten = text.replace(/\/usr\/(?:bin|sbin)\/(defaults|stat|chown|killall|readlink|sed)\b/g, './stubs/$1');
  writeFileSync(join(d, 'copy.sh'), rewritten);
  const key = (p, k) => join(d, 'store/val', (p + '|' + k).replace(/[\/|: ]/g, '_'));
  const own = (p, o) => writeFileSync(join(d, 'store/own', (p + '|own').replace(/[\/|: ]/g, '_')), o + '\n');
  setup({ d, key: (p, k, v) => writeFileSync(key(p, k), v + '\n'), own });
  const r = spawnSync('sh', ['copy.sh'], { cwd: d, encoding: 'utf8', env: { ...process.env, STORE: join(d, 'store').split(sep).join('/'), ...env } });
  let calls = ''; try { calls = readFileSync(join(d, 'store/calls.log'), 'utf8'); } catch {}
  rmSync(d, { recursive: true, force: true });
  return { rc: r.status, err: r.error && r.error.code, writes: calls.split('\n').filter((l) => /^(defaults write|chown|killall)/.test(l)) };
}
const LS = '/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd', TZA = '/Library/Preferences/com.apple.timezone.auto';
const T = '/private/var/db/timed/Library/Preferences/com.apple.timed.plist', D = '/private/var/db/timed/Library/Preferences/com.apple.preferences.datetime.plist';
const allOn = ({ key, own }) => { key(LS, 'LocationServicesEnabled', 1); key(TZA, 'Active', 1); key(T, 'TMAutomaticTimeZoneEnabled', 1); own(T, '_timed:_timed'); key(D, 'timezoneset', 1); own(D, '_timed:_timed'); };
console.log(syntax('enforce', enforce), syntax('report', report));
const c1 = run(enforce, allOn); console.log('all on      ', c1.rc, c1.writes.length, 'writes (want 0 rc 0)');
const c2 = run(enforce, () => {}); console.log('all off     ', c2.rc, c2.writes.length, 'writes incl killall:', c2.writes.some((l) => l.startsWith('killall')), '(want rc 0, 7 writes)');
const c3 = run(enforce, () => {}, { STUB_IGNORE_WRITE: 'Active' }); console.log('mismatch    ', c3.rc, '(want 1)');
const c4 = run(enforce, (s) => { allOn(s); s.own(T, 'root:wheel'); }); console.log('root-owned  ', c4.rc, c4.writes, '(want rc 0, 1 write + 1 chown, no killall)');
const c5 = run(enforce, () => {}, { STUB_CHOWN_FAIL: '1' }); console.log('chown fails ', c5.rc, '(want 1)');
